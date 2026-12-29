import "server-only";
import jwt from "jsonwebtoken";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { cache } from "react";
import { env } from "./env";
import { connectDB } from "./mongoDB";
import { UserModel } from "./userModel";

export const SESSION_COOKIE = "taskmastertoken";
const MAX_AGE = 15 * 24 * 60 * 60;

/** Returns the claims of a token we signed, or null when it is invalid or expired. */
export function verifyToken(token: string): jwt.JwtPayload | null {
  const secret = env("JWT_SECRET");
  try {
    const claims = jwt.verify(token, secret);
    return typeof claims === "string" ? null : claims;
  } catch {
    return null;
  }
}

/** True when the password changed after this token was issued. */
export const isOutdated = (claims: jwt.JwtPayload, passwordChangedAt?: Date | null) =>
  !!passwordChangedAt && (claims.iat ?? 0) * 1000 < passwordChangedAt.getTime();

export async function createSession(userId: string) {
  const token = jwt.sign({ id: userId }, env("JWT_SECRET"), { expiresIn: MAX_AGE });
  (await cookies()).set(SESSION_COOKIE, token, {
    path: "/",
    maxAge: MAX_AGE,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}

export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  // Checking expiry reads the clock, which a prefetch render must not do.
  await io();
  const claims = token && verifyToken(token);
  if (!claims || !claims.id) return null;

  await connectDB();
  const user = await UserModel.findById(claims.id).lean();
  if (!user || isOutdated(claims, user.passwordChangedAt)) return null;
  return { id: user._id.toString(), name: user.name, email: user.email };
});
