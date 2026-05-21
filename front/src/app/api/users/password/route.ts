import { NextResponse } from "next/server";

import { cabeceraAuthorization } from "@/lib/authCookie";

export async function PATCH(request: Request) {
  const back = process.env.BACK_URL;
  if (!back) {
    return NextResponse.json({ error: "Falta BACK_URL en el entorno del front" }, { status: 500 });
  }

  const auth = await cabeceraAuthorization();
  if (!auth) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));

  const r = await fetch(`${back.replace(/\/$/, "")}/users/me/password`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: auth,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const data = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
  if (!r.ok) {
    return NextResponse.json(
      { error: typeof data.error === "string" ? data.error : "No se pudo cambiar la contraseña" },
      { status: r.status },
    );
  }

  return NextResponse.json({ ok: data.ok === true });
}
