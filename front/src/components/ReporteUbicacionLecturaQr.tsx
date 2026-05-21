"use client";

import dynamic from "next/dynamic";

import type { ReporteVista } from "@/lib/reportes";
import { textoColoniasPorCp } from "@/lib/codigosPostalesCoyoacan";

const MapaUbicacionReporte = dynamic(() => import("@/components/MapaUbicacionReporte"), {
  ssr: false,
  loading: () => (
    <div className="h-72 w-full animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800" />
  ),
});

type Props = {
  reporte: ReporteVista;
};

export function ReporteUbicacionLecturaQr({ reporte: r }: Props) {
  const refUbic = r.ubicacion?.trim();
  const c1 = r.entreCalle1?.nombre?.trim();
  const c2 = r.entreCalle2?.nombre?.trim();
  const tieneCoords =
    typeof r.latitud === "number" &&
    typeof r.longitud === "number" &&
    Number.isFinite(r.latitud) &&
    Number.isFinite(r.longitud);

  const posicion = tieneCoords ? { lat: r.latitud, lng: r.longitud } : null;

  return (
    <section
      className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
      aria-label="Detalle de ubicación del reporte"
    >
      <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        Ubicación y referencias
      </h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Vista ampliada al acceder con el código QR del folio <span className="font-semibold">#{r.numeroConsecutivo}</span>.
      </p>

      <dl className="mt-4 space-y-3 text-sm">
        {r.codigoPostal?.trim() ? (
          <div>
            <dt className="font-medium text-zinc-700 dark:text-zinc-300">Código postal</dt>
            <dd className="mt-0.5 text-zinc-600 dark:text-zinc-400">
              <span className="font-medium tabular-nums">{r.codigoPostal.trim()}</span>
              {textoColoniasPorCp(r.codigoPostal.trim()) ? (
                <span className="block text-zinc-500 dark:text-zinc-400">
                  Colonias (referencia): {textoColoniasPorCp(r.codigoPostal.trim())}
                </span>
              ) : null}
            </dd>
          </div>
        ) : null}
        {refUbic ? (
          <div>
            <dt className="font-medium text-zinc-700 dark:text-zinc-300">Referencia de ubicación</dt>
            <dd className="mt-0.5 text-zinc-600 dark:text-zinc-400">{refUbic}</dd>
          </div>
        ) : null}
        {c1 || c2 ? (
          <div>
            <dt className="font-medium text-zinc-700 dark:text-zinc-300">Entre calles (catálogo)</dt>
            <dd className="mt-0.5 text-zinc-600 dark:text-zinc-400">
              {[c1, c2].filter(Boolean).join(" · ") || "—"}
            </dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-5">
        <p className="mb-2 text-sm font-medium text-zinc-800 dark:text-zinc-200">Mapa</p>
        {posicion ? (
          <MapaUbicacionReporte position={posicion} className="" />
        ) : (
          <p className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-8 text-center text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            Este reporte no tiene coordenadas guardadas en el mapa.
          </p>
        )}
      </div>
    </section>
  );
}
