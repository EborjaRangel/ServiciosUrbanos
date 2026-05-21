import { baseBackUrl, lanzarSiFetchBackFallido } from "./backUrl";
import { cabeceraAuthorization } from "./authCookie";
import type { EstadoReporte } from "./reporteEstado";

import type { TipoServicioUrbanoCodigo } from "./tiposServicioUrbano";

export type { EstadoReporte } from "./reporteEstado";
export { etiquetaEstadoReporte, etiquetaEstadoReportePestana, reporteMuestraQr } from "./reporteEstado";
export type UsuarioCapturaVista = {
  id: string;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  email: string;
};

export type ReporteVista = {
  id: string;
  numeroConsecutivo: number;
  tipoServicio: TipoServicioUrbanoCodigo | null;
  titulo: string;
  descripcion: string;
  ubicacion: string | null;
  /** Código postal del incidente (catálogo Coyoacán); ausente en reportes anteriores. */
  codigoPostal: string | null;
  entreCalle1: { id: string; nombre: string } | null;
  entreCalle2: { id: string; nombre: string } | null;
  fotoAntesUrl: string | null;
  latitud: number;
  longitud: number;
  estado: EstadoReporte;
  areaAlcaldia: string | null;
  fechaTurno: string | null;
  responsableArea: string | null;
  fotoDespuesUrl: string | null;
  /** Cuadrilla que ejecutó la atención (Cuadrilla 1 … 10). */
  cuadrillaAtencion: string | null;
  /** Duplicado con la cuadrilla para reportes antiguos u optimistas. */
  atendidoPor: string | null;
  fechaAtencion: string | null;
  createdAt: string;
  updatedAt: string;
  user: UsuarioCapturaVista;
  /** Usuario en sesión que registró el cierre a atendido. */
  marcoAtendidoPor: UsuarioCapturaVista | null;
};

export function nombreCapturador(u: UsuarioCapturaVista): string {
  return [u.nombre, u.apellidoPaterno, u.apellidoMaterno].filter(Boolean).join(" ").trim();
}

export type ResumenReportesUsuario = {
  recibidos: number;
  enSeguimiento: number;
  atendidos: number;
};

/** Igual definición que usa `GET /reportes/resumen` (RECIBIDO / EN_SEGUIMIENTO / ATENDIDO). */
export const RESUMEN_REPORTES_CERO: ResumenReportesUsuario = {
  recibidos: 0,
  enSeguimiento: 0,
  atendidos: 0,
};

/**
 * Conteos del navbar: mismos valores que los reportes por estado en servidor.
 * Admin = todos los folios; ciudadano = solo los propios (`where userId` en el back).
 */
export async function obtenerResumenParaNavbar(): Promise<ResumenReportesUsuario> {
  const r = await obtenerResumenReportesDesdeApi();
  return r ?? RESUMEN_REPORTES_CERO;
}

export async function obtenerResumenReportesDesdeApi(): Promise<ResumenReportesUsuario | null> {
  const back = baseBackUrl();

  const auth = await cabeceraAuthorization();
  if (!auth) {
    return null;
  }

  let res: Response;
  try {
    res = await fetch(`${back}/reportes/resumen`, {
      headers: { Authorization: auth },
      cache: "no-store",
    });
  } catch (e) {
    lanzarSiFetchBackFallido(e, back, "reportes");
  }

  if (!res.ok) {
    return null;
  }

  const data = (await res.json()) as Partial<ResumenReportesUsuario>;
  return {
    recibidos: typeof data.recibidos === "number" ? data.recibidos : 0,
    enSeguimiento: typeof data.enSeguimiento === "number" ? data.enSeguimiento : 0,
    atendidos: typeof data.atendidos === "number" ? data.atendidos : 0,
  };
}

const MAX_TEXTO_BUSQUEDA_CAPTURO = 120;

export async function obtenerReportesDesdeApi(
  estado?: EstadoReporte,
  numeroFolio?: number,
  /** Solo administrador: texto en nombre, apellidos o correo de quien capturó el reporte. */
  capturoBusqueda?: string,
): Promise<ReporteVista[] | null> {
  const back = baseBackUrl();

  const auth = await cabeceraAuthorization();
  if (!auth) {
    return null;
  }

  const capturoTrim = capturoBusqueda?.trim().slice(0, MAX_TEXTO_BUSQUEDA_CAPTURO) ?? "";

  const params = new URLSearchParams();
  if (estado) {
    params.set("estado", estado);
  }
  if (numeroFolio !== undefined && Number.isInteger(numeroFolio) && numeroFolio > 0) {
    params.set("numero", String(numeroFolio));
  }
  if (capturoTrim) {
    params.set("capturo", capturoTrim);
  }
  const qs = params.toString() ? `?${params.toString()}` : "";

  let res: Response;
  try {
    res = await fetch(`${back}/reportes${qs}`, {
      headers: { Authorization: auth },
      cache: "no-store",
    });
  } catch (e) {
    lanzarSiFetchBackFallido(e, back, "reportes");
  }

  if (!res.ok) {
    return null;
  }

  const data = (await res.json()) as { reportes?: ReporteVista[] };
  return data.reportes ?? [];
}

export type ResultadoReportePorId =
  | { ok: true; reporte: ReporteVista }
  | { ok: false; status: number };

export async function obtenerReportePorId(id: string): Promise<ResultadoReportePorId> {
  const back = baseBackUrl();

  const auth = await cabeceraAuthorization();
  if (!auth) {
    return { ok: false, status: 401 };
  }

  let res: Response;
  try {
    res = await fetch(`${back}/reportes/${encodeURIComponent(id)}`, {
      headers: { Authorization: auth },
      cache: "no-store",
    });
  } catch (e) {
    lanzarSiFetchBackFallido(e, back, "reportes");
  }

  if (res.status === 401) {
    return { ok: false, status: 401 };
  }
  if (res.status === 404) {
    return { ok: false, status: 404 };
  }
  if (!res.ok) {
    return { ok: false, status: res.status };
  }

  const data = (await res.json()) as { reporte?: ReporteVista };
  const reporte = data.reporte;
  if (!reporte) {
    return { ok: false, status: 404 };
  }

  return { ok: true, reporte };
}
