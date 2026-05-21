/**
 * URL base del API Express (BACK_URL). Uso desde Server Components / Route Handlers.
 */
export function baseBackUrl(): string {
  const raw = process.env.BACK_URL;
  if (!raw?.trim()) {
    throw new Error(
      'Falta BACK_URL en front/.env (p. ej. BACK_URL=http://127.0.0.1:4000). Reinicia "npm run dev" del front después de guardar.',
    );
  }
  return raw.trim().replace(/\/+$/, "");
}

/** Re-lanza con mensaje claro ante ECONNREFUSED / fetch failed. */
export function lanzarSiFetchBackFallido(causa: unknown, apiBase: string, etiqueta?: string): never {
  const pref = etiqueta ? `[${etiqueta}]` : "[front→back]";
  console.error(`${pref} fetch al API:`, causa);
  throw new Error(
    `No se pudo conectar al API en ${apiBase}. Dejá corriendo el back (carpeta back → npm run dev, puerto 4000 por defecto) y comprobá BACK_URL en front/.env.`,
  );
}
