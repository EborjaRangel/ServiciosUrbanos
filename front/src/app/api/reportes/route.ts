import { NextResponse } from "next/server";

import { cabeceraAuthorization } from "@/lib/authCookie";

export async function GET(request: Request) {
  const back = process.env.BACK_URL;
  if (!back) {
    return NextResponse.json({ error: "Falta BACK_URL" }, { status: 500 });
  }

  const auth = await cabeceraAuthorization();
  if (!auth) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const url = new URL(request.url);
  const estado = url.searchParams.get("estado");
  const numero = url.searchParams.get("numero");
  const capturo = url.searchParams.get("capturo");
  const params = new URLSearchParams();
  if (estado) {
    params.set("estado", estado);
  }
  if (numero && /^\d+$/.test(numero.trim())) {
    params.set("numero", numero.trim());
  }
  if (capturo?.trim()) {
    params.set("capturo", capturo.trim().slice(0, 120));
  }
  const qs = params.toString() ? `?${params.toString()}` : "";

  const r = await fetch(`${back}/reportes${qs}`, {
    headers: { Authorization: auth },
    cache: "no-store",
  });

  const data = (await r.json().catch(() => ({}))) as { reportes?: unknown; error?: string };
  if (!r.ok) {
    return NextResponse.json(
      { error: typeof data.error === "string" ? data.error : "Error al listar reportes" },
      { status: r.status },
    );
  }

  return NextResponse.json({ reportes: data.reportes ?? [] });
}

export async function POST(request: Request) {
  const back = process.env.BACK_URL;
  if (!back) {
    return NextResponse.json({ error: "Falta BACK_URL" }, { status: 500 });
  }

  const auth = await cabeceraAuthorization();
  if (!auth) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("multipart/form-data")) {
    return NextResponse.json(
      { error: "Envía el reporte como formulario multipart (incluye la foto)." },
      { status: 400 },
    );
  }

  const body = await request.formData();

  const r = await fetch(`${back}/reportes`, {
    method: "POST",
    headers: { Authorization: auth },
    body,
  });

  const data = (await r.json().catch(() => ({}))) as { reporte?: unknown; error?: string };
  if (!r.ok) {
    return NextResponse.json(
      { error: typeof data.error === "string" ? data.error : "Error al crear reporte" },
      { status: r.status },
    );
  }

  return NextResponse.json({ reporte: data.reporte }, { status: 201 });
}
