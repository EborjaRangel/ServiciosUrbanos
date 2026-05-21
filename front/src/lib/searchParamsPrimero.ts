/** Next.js puede entregar valores como string[] cuando la clave aparece repetida. */
export function primeraCadenaDeQuery(value: unknown): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (Array.isArray(value)) {
    const u = value[0];
    return typeof u === "string" ? u : undefined;
  }
  if (typeof value === "string") {
    return value;
  }
  return undefined;
}
