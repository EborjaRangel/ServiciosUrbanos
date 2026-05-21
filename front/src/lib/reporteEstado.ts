export type EstadoReporte = "RECIBIDO" | "EN_SEGUIMIENTO" | "ATENDIDO";

/** Folio con QR en “Mis reportes” y detalle: a partir de en seguimiento o atendido. */
export function reporteMuestraQr(estado: EstadoReporte): boolean {
  return estado === "EN_SEGUIMIENTO" || estado === "ATENDIDO";
}

export function etiquetaEstadoReporte(estado: EstadoReporte): string {
  switch (estado) {
    case "RECIBIDO":
      return "Recibido";
    case "EN_SEGUIMIENTO":
      return "En seguimiento";
    case "ATENDIDO":
      return "Atendido";
    default:
      return estado;
  }
}

/** Pestañas del navbar y títulos de vista agrupada (plural / sin “En”). */
export function etiquetaEstadoReportePestana(estado: EstadoReporte): string {
  switch (estado) {
    case "RECIBIDO":
      return "Recibidos";
    case "EN_SEGUIMIENTO":
      return "Seguimiento";
    case "ATENDIDO":
      return "Atendidos";
    default:
      return estado;
  }
}
