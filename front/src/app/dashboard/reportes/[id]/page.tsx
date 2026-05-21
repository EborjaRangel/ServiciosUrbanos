import { notFound, redirect } from "next/navigation";

import { obtenerReportePorId, type EstadoReporte } from "@/lib/reportes";

/**
 * Abre siempre la misma vista que «Mis reportes» con estado Recibido / En seguimiento / Atendido en la URL
 * y búsqueda por folio, sin duplicar la ficha en otra página.
 */
export default async function ReporteDetalleRedirigeAListaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ folio?: string; desde?: string; estado?: string }>;
}) {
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

  redirect(`/dashboard/reportes?${qs.toString()}`);
}
