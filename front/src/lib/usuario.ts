import { baseBackUrl, lanzarSiFetchBackFallido } from "./backUrl";
import { obtenerTokenSesion } from "./authCookie";

export type RolUsuario = "CIUDADANO" | "ADMIN";

export type UsuarioPerfil = {
  id: string;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  email: string;
  direccion: string;
  telefono: string;
  codigoPostal: string;
  colonia: string;
  seccion: string;
  rol: RolUsuario;
};

/** Nombre mostrado en navbar/perfil (omite campos vacíos). */
export function nombreCompletoDesdeUsuario(
  u: Pick<UsuarioPerfil, "nombre" | "apellidoPaterno" | "apellidoMaterno">,
): string {
  return [u.nombre, u.apellidoPaterno, u.apellidoMaterno].map((p) => p.trim()).filter(Boolean).join(" ");
}

export async function getUsuarioActual(): Promise<UsuarioPerfil | null> {
  const back = baseBackUrl();

  const token = await obtenerTokenSesion();
  if (!token) {
    return null;
  }

  let res: Response;
  try {
    res = await fetch(`${back}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
  } catch (e) {
    lanzarSiFetchBackFallido(e, back, "users/me");
  }

  if (!res.ok) {
    return null;
  }

  const data = (await res.json()) as {
    user?: UsuarioPerfil & { rol?: string; id?: string };
  };
  const u = data.user;
  if (!u) return null;

  return {
    id: typeof u.id === "string" ? u.id : "",
    nombre: u.nombre,
    apellidoPaterno: u.apellidoPaterno,
    apellidoMaterno: u.apellidoMaterno,
    email: u.email,
    direccion: u.direccion,
    telefono: u.telefono,
    codigoPostal: u.codigoPostal,
    colonia: u.colonia,
    seccion: u.seccion,
    rol: u.rol === "ADMIN" ? "ADMIN" : "CIUDADANO",
  };
}
