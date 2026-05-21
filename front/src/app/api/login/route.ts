import { NextResponse } from "next/server";

import { sessionCookieSecure } from "@/lib/sessionCookieSecure";

const COOKIE_SESSION = "session";

export async function POST(request: Request) {
  const back = process.env.BACK_URL;
  if (!back) {
    return NextResponse.json(
      { error: "Falta BACK_URL en el entorno del front" },
      { status: 500 },
    );
  }

  const body = await request.json();

  const r = await fetch(`${back}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = (await r.json().catch(() => ({}))) as {
    token?: string;
    error?: string;
    code?: string;
  };

  if (!r.ok) {
    return NextResponse.json(
      {
        error: typeof data.error === "string" ? data.error : "Error al iniciar sesión",
        ...(typeof data.code === "string" ? { code: data.code } : {}),
      },
      { status: r.status },
    );
  }

  const token = typeof data.token === "string" ? data.token : null;
  if (!token) {
    return NextResponse.json({ error: "Respuesta inválida del servidor" }, { status: 502 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_SESSION, token, {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    secure: sessionCookieSecure(),
  });
  return res;
}
