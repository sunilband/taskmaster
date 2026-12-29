import "server-only";
import nodemailer from "nodemailer";
import { env } from "./env";

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

export async function sendRecoveryMail(to: string, name: string, link: string) {
  const user = env("MAILER_ID");
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass: env("MAILER_PASS") },
  });

  await transporter.sendMail({
    from: user,
    to,
    subject: "Reset your Task Master password",
    text: `Hi ${name},\n\nReset your password here (the link works for one hour):\n${link}\n\nIf you didn't ask for this, you can ignore this email.`,
    html: `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:32px 16px;background:#f5f5f5;font-family:Arial,sans-serif;color:#0a0a0a">
    <div style="max-width:480px;margin:0 auto;padding:32px;background:#fff;border-radius:8px">
      <h1 style="margin:0 0 16px;font-size:22px">Reset your password</h1>
      <p style="line-height:1.5">Hi ${escapeHtml(name)}, use the button below to choose a new Task Master password. The link works for one hour.</p>
      <p style="margin:24px 0"><a href="${escapeHtml(link)}" style="display:inline-block;padding:12px 20px;background:#171717;color:#fff;border-radius:6px;text-decoration:none">Choose a new password</a></p>
      <p style="line-height:1.5;font-size:13px;color:#737373">If you didn't ask for this, you can ignore this email.</p>
    </div>
  </body>
</html>`,
  });
}
