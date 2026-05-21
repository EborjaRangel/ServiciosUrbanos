/**
 * URL para mostrar recursos del backend (p. ej. fotos) en el navegador.
 * Usa el proxy `/api/uploads/...` del front para que las imágenes carguen con el mismo host
 * (evita fallos si el usuario abre el sitio desde otra máquina y `localhost:4000` no aplica).
 */
export function urlRecursoBack(ruta: string | null | undefined): string | null {
  if (!ruta) return null;
  if (ruta.startsWith("http://") || ruta.startsWith("https://")) return ruta;
  const norm = ruta.startsWith("/") ? ruta.slice(1) : ruta;
  if (norm.startsWith("uploads/")) {
    return `/api/uploads/${norm.slice("uploads/".length)}`;
  }
  return `/api/uploads/${norm}`;
}

/**
 * Misma ruta que guarda el backend (`/uploads/...`) resuelta contra `BACK_URL`.
 * Útil como respaldo en el navegador si el proxy devuelve error.
 */
export function urlAbsolutaBack(ruta: string | null | undefined): string | null {
  if (!ruta) return null;
  if (ruta.startsWith("http://") || ruta.startsWith("https://")) return null;
  const base = process.env.BACK_URL?.replace(/\/$/, "");
  if (!base) return null;
  const path = ruta.startsWith("/") ? ruta : `/${ruta}`;
  return `${base}${path}`;
}
