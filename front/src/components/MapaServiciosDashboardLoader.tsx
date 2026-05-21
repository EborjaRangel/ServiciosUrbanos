"use client";

import dynamic from "next/dynamic";

import type { ReporteMapaVista } from "@/lib/reportesMapa";

const MapaServiciosDashboard = dynamic(() => import("@/components/MapaServiciosDashboard"), {
  ssr: false,
  loading: () => (
    <div
      className="flex h-[min(70vh,520px)] w-full animate-pulse items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100 text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400"
      role="status"
    >
      Cargando mapa…
    </div>
  ),
});

type Props = {
  reportes: ReporteMapaVista[];
  embedGoogleMyMapsUrl?: string | null;
  /** Cuando es administrador, cada marcador enlaza al detalle en el panel correspondiente (todos los folios). */
  modoAdministrador?: boolean;
};

export function MapaServiciosDashboardLoader({
  reportes,
  embedGoogleMyMapsUrl,
  modoAdministrador = false,
}: Props) {
  return (
    <MapaServiciosDashboard
      reportes={reportes}
      embedGoogleMyMapsUrl={embedGoogleMyMapsUrl}
      modoAdministrador={modoAdministrador}
    />
  );
}
