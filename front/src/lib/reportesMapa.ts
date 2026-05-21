import { cabeceraAuthorization } from "./authCookie";
import type { EstadoReporte } from "./reporteEstado";

import type { TipoServicioUrbanoCodigo } from "./tiposServicioUrbano";

export type ReporteMapaVista = {
  id: string;
  numeroConsecutivo: number;
  tipoServicio: TipoServicioUrbanoCodigo | null;
  estado: EstadoReporte;
  titulo: string;
  latitud: number;
  longitud: number;
  esMio: boolean;
};

export async function obtenerReportesMapaDesdeApi(): Promise<ReporteMapaVista[] | null> {
  const back = process.env.BACK_URL;
  if (!back) {
    throw new Error("BACK_URL no está definida");
  }

  const auth = await cabeceraAuthorization();
  if (!auth) {
    return null;
  }

  const res = await fetch(`${back}/reportes/mapa`, {
    headers: { Authorization: auth },
    cache: "no-store",
  });

  if (!res.ok) {
    return null;
  }

  const data = (await res.json()) as { reportes?: ReporteMapaVista[] };
  return data.reportes ?? [];
}
