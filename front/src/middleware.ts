import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { safeNextPath } from "@/lib/safeNextPath";

const COOKIE_SESSION = "session";

function getSecretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET no está definida");
  }
  return new TextEncoder().encode(secret);
}

export async function middleware(request: NextRequest) {
  const token = request.cookies.get(COOKIE_SESSION)?.value;
  const path = request.nextUrl.pathname;

  let loggedIn = false;
  /** Rol desde el mismo JWT que envía el back al hacer login (`SignJWT({ email, rol })`). */
  let rolDesdeJwt: string | undefined;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, getSecretKey());
      loggedIn = true;
      rolDesdeJwt = typeof payload.rol === "string" ? payload.rol : undefined;
    } catch {
      loggedIn = false;
    }
  }

  if (path.startsWith("/dashboard") && !loggedIn) {
    const loginUrl = new URL("/login", request.url);
    const dest = path + request.nextUrl.search;
    const next = safeNextPath(dest);
    if (next) loginUrl.searchParams.set("next", next);
    return NextResponse.redirect(loginUrl);
  }

  if (path.startsWith("/dashboard/admin") && rolDesdeJwt !== "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if ((path === "/login" || path === "/registro") && loggedIn) {
    const nextRaw = request.nextUrl.searchParams.get("next");
    const to = safeNextPath(nextRaw ?? undefined) ?? "/dashboard";
    return NextResponse.redirect(new URL(to, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
