import "server-only";
import { createHash } from "node:crypto";
import mongoose from "mongoose";
import { headers } from "next/headers";

const LOGIN_WINDOW = 15 * 60 * 1000;
const RECOVERY_WINDOW = 24 * 60 * 60 * 1000;
const MAX_RECOVERY_MAILS = 2;

const schema = new mongoose.Schema({
  _id: String,
  count: { type: Number, required: true },
  // MongoDB deletes each record once this time has passed.
  expiresAt: { type: Date, required: true, expires: 0 },
});
const createModel = () => mongoose.model("LoginAttempt", schema);
const LoginAttempt = (mongoose.models.LoginAttempt as ReturnType<typeof createModel>) ?? createModel();

/** Adds one to a counter that starts over once its time window ends. */
async function hit(key: string, window: number) {
  const _id = createHash("sha256").update(key).digest("hex");
  const running = { $gt: ["$expiresAt", "$$NOW"] };
  const { count } = await LoginAttempt.findOneAndUpdate(
    { _id },
    [
      {
        $set: {
          count: { $cond: [running, { $add: ["$count", 1] }, 1] },
          expiresAt: { $cond: [running, "$expiresAt", { $add: ["$$NOW", window] }] },
        },
      },
    ],
    { upsert: true, returnDocument: "after", updatePipeline: true },
  );
  return { _id, count };
}

const undo = async (ids: string[]) => {
  await LoginAttempt.updateMany({ _id: { $in: ids } }, { $inc: { count: -1 } });
};

/** Counts a password reset email before it is sent. */
export async function countRecoveryMail(email: string) {
  const { _id, count } = await hit(`recover ${email}`, RECOVERY_WINDOW);
  return {
    blocked: count > MAX_RECOVERY_MAILS,
    /** Call when sending failed, so only delivered emails count. */
    refund: () => undo([_id]),
  };
}

/** Counts a password attempt before it is checked, so parallel guesses can't slip through. */
export async function countAttempt(email: string) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";

  // Narrowest first, stopping at the first one hit: one blocked visitor must not
  // use up the account-wide limit and lock the real owner out.
  const limits: [key: string, max: number][] = [
    [`${ip} ${email}`, 10],
    [`ip ${ip}`, 50],
    [`email ${email}`, 100],
  ];
  const counted: string[] = [];

  for (const [key, max] of limits) {
    const { _id, count } = await hit(key, LOGIN_WINDOW);
    if (count > max) return { blocked: true, refund: async () => {} };
    counted.push(_id);
  }

  return {
    blocked: false,
    /** Call after a correct password, so only failures count. */
    refund: () => undo(counted),
  };
}
