/** URL pública del front (enlace de verificación en correos). Misma base que CORS (`FRONT_ORIGIN`). */
export function urlPublicaApp(): string {
  const raw = process.env.FRONT_ORIGIN?.trim() || process.env.APP_PUBLIC_URL?.trim() || "http://localhost:3000";
  return raw.replace(/\/$/, "");
}
