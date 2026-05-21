/**
 * Catálogo de áreas de Grupo Coyoacán (turno a seguimiento).
 * Debe coincidir con `back/src/lib/areasAlcaldiaCoyoacan.ts`.
 */
export const OPCIONES_AREA_ALCALDIA_COYOACAN = [
  "Servicios urbanos",
  "Obras",
  "Territorial Culhuacanes",
  "Territorial Pedregales",
  "Territorial Centro",
  "Territorial Taxqueña",
] as const;

export type AreaAlcaldiaCoyoacanValor = (typeof OPCIONES_AREA_ALCALDIA_COYOACAN)[number];
