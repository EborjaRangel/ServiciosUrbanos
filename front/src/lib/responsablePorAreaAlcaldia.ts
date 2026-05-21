import type { AreaAlcaldiaCoyoacanValor } from "./areasAlcaldiaCoyoacan";

/** Responsable predeterminado al elegir el área (se puede editar antes de enviar). */
export const RESPONSABLE_PREDETERMINADO_POR_AREA: Record<AreaAlcaldiaCoyoacanValor, string> = {
  "Servicios urbanos": "Héctor Canseco",
  Obras: "Juan Velasco",
  "Territorial Culhuacanes": "Alejandro Juvera",
  "Territorial Pedregales": "Jorge Barcenas",
  "Territorial Centro": "Oliver Dominguez",
  "Territorial Taxqueña": "Irma Velasco",
};

export function responsablePredeterminadoParaArea(
  area: string,
): string | undefined {
  if (!area) return undefined;
  return (RESPONSABLE_PREDETERMINADO_POR_AREA as Record<string, string>)[area];
}
