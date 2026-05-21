import { cookies } from "next/headers";

const COOKIE_SESSION = "session";

export async function obtenerTokenSesion(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(COOKIE_SESSION)?.value ?? null;
}

export async function cabeceraAuthorization(): Promise<string | null> {
  const token = await obtenerTokenSesion();
  if (!token) {
    return null;
  }
  return `Bearer ${token}`;
}
