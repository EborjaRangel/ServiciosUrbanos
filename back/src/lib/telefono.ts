/** Solo dígitos; permite detectar duplicados aunque el usuario use espacios o guiones. */
export function normalizarTelefono(input: unknown): string {
  return String(input ?? "").replace(/\D/g, "");
}
