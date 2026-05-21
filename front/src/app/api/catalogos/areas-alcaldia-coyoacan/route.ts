import { NextResponse } from "next/server";

import { cabeceraAuthorization } from "@/lib/authCookie";

export async function GET() {
  const back = process.env.BACK_URL;
  if (!back) {
    return NextResponse.json({ error: "Falta BACK_URL" }, { status: 500 });
  }

  const auth = await cabeceraAuthorization();
  if (!auth) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const r = await fetch(`${back}/catalogos/areas-alcaldia-coyoacan`, {
    headers: { Authorization: auth },
    cache: "no-store",
  });

  const data = (await r.json().catch(() => ({}))) as { areas?: unknown; error?: string };
  if (!r.ok) {
    return NextResponse.json(
      { error: typeof data.error === "string" ? data.error : "Error al cargar áreas" },
      { status: r.status },
    );
  }

  return NextResponse.json({ areas: Array.isArray(data.areas) ? data.areas : [] });
}
