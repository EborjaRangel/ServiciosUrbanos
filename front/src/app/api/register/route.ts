import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const back = process.env.BACK_URL;
  if (!back) {
    return NextResponse.json(
      { error: "Falta BACK_URL en el entorno del front (.env)." },
      { status: 500 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Petición inválida." }, { status: 400 });
  }

  let r: Response;
  try {
    r = await fetch(`${back}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "No hubo respuesta del servidor de la aplicación. Comprueba que el backend esté en ejecución (por ejemplo, `npm run dev` en la carpeta `back`) y que `BACK_URL` en `.env` del front apunte a la misma URL (p. ej. http://localhost:4000).",
      },
      { status: 503 },
    );
  }

  const text = await r.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      data = {
        error: `El servidor respondió de forma inesperada (código ${r.status}). Revisa la consola del backend.`,
      };
    }
  }

  return NextResponse.json(data, { status: r.status });
}
