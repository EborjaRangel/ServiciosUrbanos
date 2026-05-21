/** Niveles coherentes con el panel administrativo de gestiones reportadas. */

export type NivelSemaforoGestionHoras = "verde" | "amarillo" | "rojo";

/**
 * Verde: menor a 48 h · Amarillo: de 48 h a 96 h inclusive · Rojo: más de 96 h.
 * `h` = horas decimales (tiempo entre dos instantes).
 */
export function nivelSemaforoGestionPorHoras(h: number): NivelSemaforoGestionHoras {
  if (Number.isNaN(h) || h < 0) {
    return "verde";
  }
  if (h < 48) {
    return "verde";
  }
  if (h <= 96) {
    return "amarillo";
  }
  return "rojo";
}
