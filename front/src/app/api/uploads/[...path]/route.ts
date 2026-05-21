import { NextResponse } from "next/server";

/** Evita traversal; solo rutas bajo uploads/ permitidas vía el proxy. */
function subrutaUploadsSegura(segments: string[]): string | null {
  if (segments.length < 2) {
    return null;
  }
  if (segments.some((s) => !s || s === "." || s === ".." || s.includes("/") || s.includes("\\"))) {
    return null;
  }
  if (segments[0] !== "reportes") {
    return null;
  }
  return segments.join("/");
}

type Ctx = { params: Promise<{ path: string[] }> };

export async function GET(_request: Request, ctx: Ctx) {
  const back = process.env.BACK_URL;
  if (!back) {
    return NextResponse.json({ error: "Falta BACK_URL" }, { status: 500 });
  }

  const { path: raw } = await ctx.params;
  const rel = subrutaUploadsSegura(raw);
  if (!rel) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }

  const target = `${back.replace(/\/$/, "")}/uploads/${rel}`;
  const r = await fetch(target, { cache: "no-store" });
  if (!r.ok) {
    return new NextResponse(null, { status: r.status === 404 ? 404 : 502 });
  }

  const body = await r.arrayBuffer();
  const contentType = r.headers.get("content-type") ?? "image/jpeg";
  return new NextResponse(body, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=60",
    },
  });
}
