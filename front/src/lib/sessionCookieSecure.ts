/**
 * Cookies `Secure` en HTTPS (p. ej. túnel ngrok con `next dev`).
 * En local sin HTTPS, dejar sin definir `COOKIE_SECURE` para que la sesión siga funcionando en http://localhost.
 */
export function sessionCookieSecure(): boolean {
  const v = process.env.COOKIE_SECURE?.trim().toLowerCase();
  return process.env.NODE_ENV === "production" || v === "1" || v === "true" || v === "yes";
}
