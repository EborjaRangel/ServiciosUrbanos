import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const back = process.env.BACK_URL;
  if (!back) {
    return NextResponse.json({ error: "Falta BACK_URL en el entorno del front." }, { status: 500 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Petición inválida." }, { status: 400 });
  }

  let r: Response;
  try {
    r = await fetch(`${back}/auth/resend-verification`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return NextResponse.json(
      { error: "No hubo respuesta del servidor. Comprueba que el backend esté en ejecución." },
      { status: 503 },
    );
  }

  const text = await r.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      data = { error: "Respuesta inesperada del servidor." };
    }
  }

  return NextResponse.json(data, { status: r.status });
}
