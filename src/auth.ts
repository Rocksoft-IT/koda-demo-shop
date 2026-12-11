import { randomBytes } from "node:crypto";

export interface Mailer {
  send(to: string, subject: string, body: string): Promise<void>;
}

const resetTokens = new Map<string, { email: string; expiresAt: number }>();

export async function requestPasswordReset(email: string, mailer: Mailer): Promise<void> {
  const token = randomBytes(24).toString("hex");
  resetTokens.set(token, { email, expiresAt: Date.now() + 30 * 60 * 1000 });
  await mailer.send(email, "Reset your password", `Use this link: https://shop.example/reset/${token}`);
}

export function consumeResetToken(token: string): string | null {
  const entry = resetTokens.get(token);
  resetTokens.delete(token);
  if (!entry || entry.expiresAt < Date.now()) return null;
  return entry.email;
}
