"use server";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ActionResponse } from "@/types";
import { env } from "@/utils/backend/env";
import { sendRecoveryMail } from "@/utils/backend/mail";
import { connectDB } from "@/utils/backend/mongoDB";
import { countAttempt, countRecoveryMail } from "@/utils/backend/rateLimit";
import { createSession, getCurrentUser, isOutdated, SESSION_COOKIE, verifyToken } from "@/utils/backend/session";
import { TaskModel } from "@/utils/backend/taskModel";
import { UserModel } from "@/utils/backend/userModel";

const MIN_PASSWORD = 6;
const LOGGED_OUT = "You're logged out. Log in and try again.";

// Server actions are public endpoints, so a field may be missing or a file.
const text = (formData: FormData, name: string) => {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
};

function failure(error: unknown): string {
  if (error instanceof mongoose.Error.ValidationError) {
    return Object.values(error.errors)[0].message;
  }
  console.error(error);
  return "Something went wrong on our side. Try again in a moment.";
}

function passwordProblem(password: string, confirmPassword: string) {
  if (password.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters for your password.`;
  if (password !== confirmPassword) return "The two passwords don't match.";
}

/** Finds the user if the password is right, limiting how often it can be guessed. */
async function authenticate(filter: { email: string; _id?: string }, password: string, mismatch: string) {
  await connectDB();
  const attempt = await countAttempt(filter.email);
  if (attempt.blocked) return { error: "Too many attempts. Try again in 15 minutes." };

  const user = await UserModel.findOne(filter).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) return { error: mismatch };
  await attempt.refund();
  return { user };
}

const setPassword = async (id: string, password: string) =>
  UserModel.findByIdAndUpdate(id, {
    password: await bcrypt.hash(password, 10),
    // Whole seconds, because that is all a token's issue time holds.
    passwordChangedAt: new Date(Math.floor(Date.now() / 1000) * 1000),
  });

export async function loginAction(_prev: ActionResponse, formData: FormData): Promise<ActionResponse> {
  const email = text(formData, "email");
  const password = text(formData, "password");
  const values = { email };
  if (!email || !password) return { error: "Enter your email and password.", values };

  try {
    const { user, error } = await authenticate({ email }, password, "That email and password don't match.");
    if (!user) return { error, values };
    await createSession(user._id.toString());
  } catch (error) {
    return { error: failure(error), values };
  }
  redirect("/tasks");
}

export async function signupAction(_prev: ActionResponse, formData: FormData): Promise<ActionResponse> {
  const name = text(formData, "name").trim();
  const email = text(formData, "email");
  const password = text(formData, "password");
  const values = { name, email };
  if (!name || !email) return { error: "Enter your name and email.", values };

  const problem = passwordProblem(password, text(formData, "confirmPassword"));
  if (problem) return { error: problem, values };

  try {
    await connectDB();
    if (await UserModel.exists({ email })) {
      return { error: "That email already has an account. Log in instead.", values };
    }
    const user = await UserModel.create({ name, email, password: await bcrypt.hash(password, 10) });
    await createSession(user._id.toString());
  } catch (error) {
    return { error: failure(error), values };
  }
  redirect("/tasks");
}

export async function sendRecoveryEmailAction(_prev: ActionResponse, formData: FormData): Promise<ActionResponse> {
  const email = text(formData, "email");
  const values = { email };
  if (!email) return { error: "Enter your email.", values };

  try {
    await connectDB();
    const user = await UserModel.findOne({ email });
    if (!user) return { error: "No account uses that email.", values };

    const token = jwt.sign({ _id: user._id.toString() }, env("JWT_SECRET"), { expiresIn: "1h" });
    const link = `${env("RECOVERY_URL")}?verifyToken=${token}`;

    const mail = await countRecoveryMail(email);
    if (mail.blocked) {
      return {
        error: "We already sent two reset links to this email in the last day. Check your spam folder, or try again tomorrow.",
        values,
      };
    }
    try {
      await sendRecoveryMail(email, user.name, link);
    } catch (error) {
      await mail.refund();
      throw error;
    }
    return { message: `We sent a reset link to ${email}. It works for one hour.` };
  } catch (error) {
    return { error: failure(error), values };
  }
}

export async function resetPasswordAction(_prev: ActionResponse, formData: FormData): Promise<ActionResponse> {
  const password = text(formData, "password");
  const problem = passwordProblem(password, text(formData, "confirmPassword"));
  if (problem) return { error: problem };

  try {
    const claims = verifyToken(text(formData, "token"));
    // Links sent by the old app never expire, so only accept tokens that do.
    if (!claims?._id || !claims.exp) return { error: "This reset link has expired. Request a new one." };

    await connectDB();
    const user = await UserModel.findById(claims._id);
    if (!user) return { error: "That account no longer exists." };
    if (isOutdated(claims, user.passwordChangedAt)) return { error: "This reset link was already used. Request a new one." };
    await setPassword(user._id.toString(), password);
    await createSession(user._id.toString());
  } catch (error) {
    return { error: failure(error) };
  }
  redirect("/tasks");
}

export async function logoutAction() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}

export async function updateNameAction(_prev: ActionResponse, formData: FormData): Promise<ActionResponse> {
  const name = text(formData, "name").trim();
  const values = { name };
  if (!name) return { error: "Enter your name.", values };

  try {
    const user = await getCurrentUser();
    if (!user) return { error: LOGGED_OUT, values };
    await UserModel.updateOne({ _id: user.id }, { name });
    refresh(); // The header shows the name too.
    return { message: "Name saved.", values };
  } catch (error) {
    return { error: failure(error), values };
  }
}

export async function changePasswordAction(_prev: ActionResponse, formData: FormData): Promise<ActionResponse> {
  const password = text(formData, "password");
  const problem = passwordProblem(password, text(formData, "confirmPassword"));
  if (problem) return { error: problem };

  try {
    const current = await getCurrentUser();
    if (!current) return { error: LOGGED_OUT };
    const { user, error } = await authenticate(
      { _id: current.id, email: current.email },
      text(formData, "currentPassword"),
      "That isn't your current password.",
    );
    if (!user) return { error };
    await setPassword(current.id, password);
    await createSession(current.id); // Every other session just became invalid; keep this one.
    return { message: "Password changed. Your other devices are logged out." };
  } catch (error) {
    return { error: failure(error) };
  }
}

export async function deleteAccountAction(_prev: ActionResponse, formData: FormData): Promise<ActionResponse> {
  try {
    const current = await getCurrentUser();
    if (!current) return { error: LOGGED_OUT };
    const { user, error } = await authenticate(
      { _id: current.id, email: current.email },
      text(formData, "currentPassword"),
      "That isn't your current password.",
    );
    if (!user) return { error };
    // Tasks first: if this fails halfway, the account is still there to try again.
    await TaskModel.deleteMany({ user: current.id });
    await UserModel.deleteOne({ _id: current.id });
    (await cookies()).delete(SESSION_COOKIE);
  } catch (error) {
    return { error: failure(error) };
  }
  redirect("/");
}
