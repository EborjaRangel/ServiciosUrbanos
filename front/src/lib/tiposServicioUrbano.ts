export const CODIGOS_TIPO_SERVICIO_URBANO = [
  "PODA_ARBOLES",
  "DESAZOLVE_COLADERAS",
  "BACHEO",
  "REPARACION_LUMINARIA",
  "BALIZAMIENTO",
  "FUGA_AGUA",
  "PIPA_AGUA",
] as const;

export type TipoServicioUrbanoCodigo = (typeof CODIGOS_TIPO_SERVICIO_URBANO)[number];

export const ETIQUETA_TIPO_SERVICIO: Record<TipoServicioUrbanoCodigo, string> = {
  PODA_ARBOLES: "Poda de árboles",
  DESAZOLVE_COLADERAS: "Desazolve de coladeras",
  BACHEO: "Bacheo",
  REPARACION_LUMINARIA: "Reparación de luminaria",
  BALIZAMIENTO: "Balizamiento",
  FUGA_AGUA: "Fuga de agua",
  PIPA_AGUA: "Pipa de agua",
};

export const OPCIONES_TIPO_SERVICIO_FORMULARIO = CODIGOS_TIPO_SERVICIO_URBANO.map((value) => ({
  value,
  label: ETIQUETA_TIPO_SERVICIO[value],
}));

export function etiquetaTipoServicio(tipo: TipoServicioUrbanoCodigo | null | undefined): string {
  if (!tipo) return "Servicio urbano";
  return ETIQUETA_TIPO_SERVICIO[tipo];
}
