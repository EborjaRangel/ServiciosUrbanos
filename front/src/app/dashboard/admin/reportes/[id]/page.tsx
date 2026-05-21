import { notFound, redirect } from "next/navigation";

import { getUsuarioActual } from "@/lib/usuario";
import { obtenerReportePorId, type EstadoReporte } from "@/lib/reportes";

export default async function AdminReporteDetalleRedirigePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ folio?: string; desde?: string; estado?: string }>;
}) {
  const user = await getUsuarioActual();
  if (!user) {
    redirect("/login");
  }
  if (user.rol !== "ADMIN") {
    redirect("/dashboard");
  }

  const { id } = await params;
  const sp = await searchParams;

  const resultado = await obtenerReportePorId(id);
  if (!resultado.ok) {
    if (resultado.status === 401) {
      redirect("/login");
    }
    notFound();
  }

  const reporte = resultado.reporte;
  const estado = String(reporte.estado).toUpperCase() as EstadoReporte;

  const qs = new URLSearchParams();
  qs.set("estado", estado);
  qs.set("numero", String(reporte.numeroConsecutivo));

  if (sp.desde === "mapa") {
    qs.set("desde", "mapa");
  } else if (estado === "EN_SEGUIMIENTO" || estado === "ATENDIDO") {
    qs.set("desde", "qr");
  }

  const folioParam = typeof sp.folio === "string" ? sp.folio.trim() : "";
  if (folioParam !== "" && folioParam === String(reporte.numeroConsecutivo) && sp.desde !== "mapa") {
    qs.set("destacarAlta", "1");
  }

  if (sp.desde === "mapa" && typeof sp.estado === "string" && sp.estado === "ATENDIDO" && estado !== "ATENDIDO") {
    notFound();
  }

  if (sp.desde === "mapa" && folioParam !== "" && folioParam !== String(reporte.numeroConsecutivo)) {
    notFound();
  }

  redirect(`/dashboard/admin/reportes?${qs.toString()}`);
}
