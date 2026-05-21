import { headers } from "next/headers";

/** Origen público de la app (p. ej. para armar URLs en códigos QR). Solo en Server Components. */
export async function appPublicOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  if (!host) {
    return "http://localhost:3000";
  }
  const proto =
    h.get("x-forwarded-proto") ?? (host.includes("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function urlReporteDashboard(reporteId: string): Promise<string> {
  const base = await appPublicOrigin();
  return `${base.replace(/\/$/, "")}/dashboard/reportes/${encodeURIComponent(reporteId)}`;
}
