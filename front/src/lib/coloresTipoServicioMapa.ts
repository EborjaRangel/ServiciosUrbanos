import type { TipoServicioUrbanoCodigo } from "./tiposServicioUrbano";

/** Color del pin en el mapa por categoría de servicio urbano. */
export const COLOR_PIN_POR_TIPO: Record<TipoServicioUrbanoCodigo, string> = {
  DESAZOLVE_COLADERAS: "#ea580c",
  PODA_ARBOLES: "#16a34a",
  BACHEO: "#2563eb",
  REPARACION_LUMINARIA: "#7c3aed",
  BALIZAMIENTO: "#dc2626",
  FUGA_AGUA: "#eab308",
  PIPA_AGUA: "#0ea5e9",
};

export const COLOR_PIN_SIN_TIPO = "#64748b";

export function colorPinTipoServicio(tipo: TipoServicioUrbanoCodigo | null | undefined): string {
  if (!tipo) {
    return COLOR_PIN_SIN_TIPO;
  }
  return COLOR_PIN_POR_TIPO[tipo] ?? COLOR_PIN_SIN_TIPO;
}

export const LEYENDA_MAPA: { tipo: TipoServicioUrbanoCodigo | "OTRO"; hex: string; label: string }[] = [
  { tipo: "DESAZOLVE_COLADERAS", hex: COLOR_PIN_POR_TIPO.DESAZOLVE_COLADERAS, label: "Desazolve de coladeras" },
  { tipo: "PODA_ARBOLES", hex: COLOR_PIN_POR_TIPO.PODA_ARBOLES, label: "Poda de árboles" },
  { tipo: "BACHEO", hex: COLOR_PIN_POR_TIPO.BACHEO, label: "Bacheo" },
  { tipo: "REPARACION_LUMINARIA", hex: COLOR_PIN_POR_TIPO.REPARACION_LUMINARIA, label: "Reparación de luminaria" },
  { tipo: "BALIZAMIENTO", hex: COLOR_PIN_POR_TIPO.BALIZAMIENTO, label: "Balizamiento" },
  { tipo: "FUGA_AGUA", hex: COLOR_PIN_POR_TIPO.FUGA_AGUA, label: "Fuga de agua" },
  { tipo: "PIPA_AGUA", hex: COLOR_PIN_POR_TIPO.PIPA_AGUA, label: "Pipa de agua" },
  { tipo: "OTRO", hex: COLOR_PIN_SIN_TIPO, label: "Sin tipo" },
];
