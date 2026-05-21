/**
 * Áreas de Grupo Coyoacán a las que puede turnarse un reporte (catálogo fijo).
 * Valores guardados en `Reporte.areaAlcaldia` tal cual (texto estable para informes).
 * Mantener alineado con `front/src/lib/areasAlcaldiaCoyoacan.ts` (mismo orden y texto).
 */
export const AREA_ALCALDIA_COYOACAN_VALORES = [
  "Servicios urbanos",
  "Obras",
  "Territorial Culhuacanes",
  "Territorial Pedregales",
  "Territorial Centro",
  "Territorial Taxqueña",
] as const;

export type AreaAlcaldiaCoyoacan = (typeof AREA_ALCALDIA_COYOACAN_VALORES)[number];

export function esAreaAlcaldiaCoyoacanValida(s: string): s is AreaAlcaldiaCoyoacan {
  return (AREA_ALCALDIA_COYOACAN_VALORES as readonly string[]).includes(s);
}
