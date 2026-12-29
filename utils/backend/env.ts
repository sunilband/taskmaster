import "server-only";

type Name = "MONGO_URI" | "JWT_SECRET" | "MAILER_ID" | "MAILER_PASS" | "RECOVERY_URL";

/** Reads a server secret, falling back to the old NEXT_PUBLIC_ name so existing deployments keep working. */
export function env(name: Name): string {
  const value = process.env[name] || process.env[`NEXT_PUBLIC_${name}`];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}
