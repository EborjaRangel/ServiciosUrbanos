/**
 * Ruta interna segura para `next` tras login. Evita redirecciones abiertas y bucles con /login.
 */
export function safeNextPath(raw: string | null | undefined): string | null {
  if (raw == null || typeof raw !== "string") return null;
  const t = raw.trim();
  if (!t.startsWith("/") || t.startsWith("//")) return null;
  if (t.includes("\\") || t.includes("\0")) return null;
  const pathOnly = t.split("?")[0]?.split("#")[0] ?? "";
  const lower = pathOnly.toLowerCase();
  if (lower === "/login" || lower.startsWith("/login/")) return null;
  if (lower === "/registro" || lower.startsWith("/registro/")) return null;
  return t;
}
