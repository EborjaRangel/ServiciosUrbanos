import type { TipoServicioUrbano } from "../generated/prisma/enums.js";

export const TITULO_POR_TIPO_SERVICIO: Record<TipoServicioUrbano, string> = {
  PODA_ARBOLES: "Poda de árboles",
  DESAZOLVE_COLADERAS: "Desazolve de coladeras",
  BACHEO: "Bacheo",
  REPARACION_LUMINARIA: "Reparación de luminaria",
  BALIZAMIENTO: "Balizamiento",
  FUGA_AGUA: "Fuga de agua",
  PIPA_AGUA: "Pipa de agua",
};
