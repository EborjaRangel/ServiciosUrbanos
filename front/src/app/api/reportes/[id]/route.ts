import { NextResponse } from "next/server";

import { cabeceraAuthorization } from "@/lib/authCookie";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const back = process.env.BACK_URL;
  if (!back) {
    return NextResponse.json({ error: "Falta BACK_URL" }, { status: 500 });
  }

  const auth = await cabeceraAuthorization();
  if (!auth) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id } = await ctx.params;

  const r = await fetch(`${back}/reportes/${encodeURIComponent(id)}`, {
    headers: { Authorization: auth },
    cache: "no-store",
  });

  const data = (await r.json().catch(() => ({}))) as { reporte?: unknown; error?: string };
  if (!r.ok) {
    return NextResponse.json(
      { error: typeof data.error === "string" ? data.error : "Reporte no encontrado" },
      { status: r.status },
    );
  }

  return NextResponse.json({ reporte: data.reporte });
}

export async function PATCH(request: Request, ctx: Ctx) {
  const back = process.env.BACK_URL;
  if (!back) {
    return NextResponse.json({ error: "Falta BACK_URL" }, { status: 500 });
  }

  const auth = await cabeceraAuthorization();
  if (!auth) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id } = await ctx.params;
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    const r = await fetch(`${back}/reportes/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { Authorization: auth },
      body: formData,
    });
    const data = (await r.json().catch(() => ({}))) as { reporte?: unknown; error?: string };
    if (!r.ok) {
      return NextResponse.json(
        { error: typeof data.error === "string" ? data.error : "Error al actualizar" },
        { status: r.status },
      );
    }
    return NextResponse.json({ reporte: data.reporte });
  }

  const body = await request.json();

  const r = await fetch(`${back}/reportes/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: {
      Authorization: auth,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = (await r.json().catch(() => ({}))) as { reporte?: unknown; error?: string };
  if (!r.ok) {
    return NextResponse.json(
      { error: typeof data.error === "string" ? data.error : "Error al actualizar" },
      { status: r.status },
    );
  }

  return NextResponse.json({ reporte: data.reporte });
}
