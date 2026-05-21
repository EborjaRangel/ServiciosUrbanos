/**
 * Etiqueta mostrada en selects del catálogo: sin “Calle / Callejón / Avenida” al inicio.
 * Los valores en BD siguen siendo el nombre completo; solo afecta la respuesta de listado.
 */
const RE_PREFIJO_TIPO_VIAL = /^(?:callej[oó]n|calle|avenida)\s+/i;

export function nombreCalleCatalogoSinPrefijo(nombre: string): string {
  const t = nombre.trim();
  const sinPrefijo = t.replace(RE_PREFIJO_TIPO_VIAL, "").trim();
  return sinPrefijo.length > 0 ? sinPrefijo : t;
}
