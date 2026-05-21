import { randomBytes } from "node:crypto";

const HORAS_VALIDEZ = 48;

export function nuevoTokenVerificacionEmail(): { token: string; expiresAt: Date } {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + HORAS_VALIDEZ * 60 * 60 * 1000);
  return { token, expiresAt };
}
