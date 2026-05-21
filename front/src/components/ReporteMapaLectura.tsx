"use client";

import dynamic from "next/dynamic";

const MapaUbicacionReporte = dynamic(() => import("@/components/MapaUbicacionReporte"), {
  ssr: false,
  loading: () => (
    <div className="h-72 w-full animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800" />
  ),
});

type Props = {
  lat: number;
  lng: number;
  className?: string;
};

export function ReporteMapaLectura({ lat, lng, className }: Props) {
  return <MapaUbicacionReporte position={{ lat, lng }} className={className} />;
}
