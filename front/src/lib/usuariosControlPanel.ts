import { baseBackUrl } from "./backUrl";
import { cabeceraAuthorization } from "./authCookie";

export type ConteoSemaforoPanel = {
  verde: number;
  amarillo: number;
  rojo: number;
};

export type UsuarioPanelControlFila = {
  id: string;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  nombreCompleto: string;
  email: string;
  telefono: string;
  rol: string;
  cuentaReportes: {
    recibidos: number;
    enSeguimiento: number;
    atendidos: number;
    total: number;
  };
  semaforoGestionesCerradas: ConteoSemaforoPanel;
  semaforoGestionesAbiertas: ConteoSemaforoPanel;
};

export type PanelUsuariosRespuesta = {
  usuarios: UsuarioPanelControlFila[];
  leyendaHorasSemaforo: {
    verdeMenorAh: number;
    amarilloHastaAhInclusive: number;
    texto: string;
  };
};

export async function obtenerPanelUsuariosDesdeApi(): Promise<PanelUsuariosRespuesta | null> {
  const back = baseBackUrl();
  const auth = await cabeceraAuthorization();
  if (!auth) {
    return null;
  }

  let res: Response;
  try {
    res = await fetch(`${back}/users/control-panel`, {
      headers: { Authorization: auth },
      cache: "no-store",
    });
  } catch (e) {
    console.error("[obtenerPanelUsuariosDesdeApi] fetch:", e);
    return null;
  }

  if (res.status === 403 || res.status === 401) {
    return null;
  }

  if (!res.ok) {
    return null;
  }

  const data = (await res.json().catch(() => ({}))) as Partial<PanelUsuariosRespuesta>;
  const usuarios = Array.isArray(data.usuarios) ? data.usuarios : [];

  const leyendaFallback: PanelUsuariosRespuesta["leyendaHorasSemaforo"] = {
    verdeMenorAh: 48,
    amarilloHastaAhInclusive: 96,
    texto: "Verde: menor a 48 h · Amarillo: de 48 h a 96 h · Rojo: más de 96 h.",
  };

  const leyenda =
    data.leyendaHorasSemaforo != null &&
    typeof data.leyendaHorasSemaforo === "object" &&
    typeof (data.leyendaHorasSemaforo as { texto?: unknown }).texto === "string"
      ? (data.leyendaHorasSemaforo as PanelUsuariosRespuesta["leyendaHorasSemaforo"])
      : leyendaFallback;

  return { usuarios: usuarios as UsuarioPanelControlFila[], leyendaHorasSemaforo: leyenda };
}
