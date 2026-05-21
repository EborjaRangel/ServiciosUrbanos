"use client";

import L from "leaflet";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  GeoJSON,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

import { colorPinTipoServicio, LEYENDA_MAPA } from "@/lib/coloresTipoServicioMapa";
import type { ReporteMapaVista } from "@/lib/reportesMapa";
import { etiquetaEstadoReporte } from "@/lib/reporteEstado";
import {
  GEOJSON_COLONIAS_ROAD_CLEAN,
  MAPA_TILES_ATTRIBUTION_ROAD_CLEAN,
  MAPA_TILES_URL_ROAD_CLEAN,
} from "@/lib/mapaTilesCoyoacan";
import { etiquetaTipoServicio } from "@/lib/tiposServicioUrbano";

const COYO_CENTER: [number, number] = [19.3469, -99.1611];
const COYO_ZOOM = 13;

let iconosCorregidos = false;

function asegurarIconosLeaflet() {
  if (iconosCorregidos || typeof window === "undefined") return;
  const proto = L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown };
  delete proto._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });
  iconosCorregidos = true;
}

function iconoPinColor(hex: string) {
  return L.divIcon({
    className: "su-pin-map",
    html: `<div style="width:15px;height:15px;border-radius:50%;background:${hex};border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35)"></div>`,
    iconSize: [15, 15],
    iconAnchor: [7, 7],
    popupAnchor: [0, -8],
  });
}

type Props = {
  reportes: ReporteMapaVista[];
  embedGoogleMyMapsUrl?: string | null;
  modoAdministrador?: boolean;
};

function hrefDetalleDesdeMapa(
  modoAdministrador: boolean,
  r: ReporteMapaVista,
): { href: string; puedeVerDetalle: boolean } {
  const qs = `estado=${encodeURIComponent(r.estado)}&numero=${encodeURIComponent(String(r.numeroConsecutivo))}&desde=mapa`;
  if (modoAdministrador) {
    const base = `/dashboard/admin/reportes?${qs}`;
    return {
      puedeVerDetalle: true,
      href: r.estado === "RECIBIDO" ? `${base}#seguimiento` : base,
    };
  }
  if (r.esMio) {
    const base = `/dashboard/reportes?${qs}`;
    return {
      puedeVerDetalle: true,
      href: r.estado === "RECIBIDO" ? `${base}#info-seguimiento-ciudadano` : base,
    };
  }
  return { puedeVerDetalle: false, href: "#" };
}

function AjustarVista({
  reportes,
  coloniasFC,
}: {
  reportes: ReporteMapaVista[];
  coloniasFC: GeoJSON.FeatureCollection | null;
}) {
  const map = useMap();

  useEffect(() => {
    let bounds: L.LatLngBounds | null = null;

    for (const r of reportes) {
      const ll = L.latLng(r.latitud, r.longitud);
      bounds = bounds ? bounds.extend(ll) : L.latLngBounds(ll, ll);
    }

    if (!bounds?.isValid() && coloniasFC?.features?.length) {
      const capa = L.geoJSON(coloniasFC);
      const b = capa.getBounds();
      if (b.isValid()) {
        bounds = bounds ? bounds.extend(b) : b;
      }
    }

    if (bounds?.isValid()) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: coloniasFC?.features?.length ? 15 : 16 });
    }
  }, [map, reportes, coloniasFC]);

  return null;
}

export default function MapaServiciosDashboard({
  reportes,
  embedGoogleMyMapsUrl,
  modoAdministrador = false,
}: Props) {
  const [colonias, setColonias] = useState<GeoJSON.FeatureCollection | null>(null);
  const [cargaGeoError, setCargaGeoError] = useState<string | null>(null);
  const [mostrarEmbed, setMostrarEmbed] = useState(false);

  useEffect(() => {
    asegurarIconosLeaflet();
  }, []);

  useEffect(() => {
    let cancel = false;
    (async () => {
      let okCol = false;

      try {
        const resCol = await fetch("/geo/coyoacan-colonias.geojson");
        if (resCol.ok) {
          const dataCol = (await resCol.json()) as GeoJSON.FeatureCollection;
          if (!cancel) {
            setColonias(dataCol);
            okCol = true;
          }
        }
      } catch {
        /* sin colonias */
      }

      if (!cancel && !okCol) {
        setCargaGeoError("No se pudieron cargar los datos geográficos de apoyo en el mapa.");
      }
    })();
    return () => {
      cancel = true;
    };
  }, []);

  const estiloColonias = useMemo(() => ({ ...GEOJSON_COLONIAS_ROAD_CLEAN }), []);

  const enCadaColonia = useCallback((_feature: GeoJSON.Feature, layer: L.Layer) => {
    const p = _feature.properties as Record<string, string | undefined> | null | undefined;
    const nombre = p?.colonia ?? p?.nombre ?? "Colonia";
    layer.bindTooltip(nombre, { sticky: true, direction: "center", className: "su-colonia-tip" });
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        {cargaGeoError ? (
          <p className="mb-3 text-xs text-amber-700 dark:text-amber-300">{cargaGeoError}</p>
        ) : null}

        <MapContainer
          center={COYO_CENTER}
          zoom={COYO_ZOOM}
          className="z-0 h-[min(70vh,520px)] w-full overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700"
          scrollWheelZoom
        >
          <TileLayer attribution={MAPA_TILES_ATTRIBUTION_ROAD_CLEAN} url={MAPA_TILES_URL_ROAD_CLEAN} />
          {colonias ? (
            <GeoJSON data={colonias} style={estiloColonias} onEachFeature={enCadaColonia} />
          ) : null}
          <AjustarVista reportes={reportes} coloniasFC={colonias} />
          {reportes.map((r) => {
            const { href, puedeVerDetalle } = hrefDetalleDesdeMapa(modoAdministrador, r);
            return (
              <Marker
                key={r.id}
                position={[r.latitud, r.longitud]}
                icon={iconoPinColor(colorPinTipoServicio(r.tipoServicio))}
              >
                <Popup>
                  <div className="min-w-[180px] text-sm">
                    <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                      Folio #{r.numeroConsecutivo}
                      {r.esMio ? (
                        <span className="ml-1 text-xs font-normal text-emerald-700 dark:text-emerald-400">
                          (tuyo)
                        </span>
                      ) : null}
                    </p>
                    <p className="text-zinc-700 dark:text-zinc-300">{etiquetaTipoServicio(r.tipoServicio)}</p>
                    <p className="mt-1 text-[13px] font-medium leading-snug text-zinc-800 dark:text-zinc-200">
                      {r.titulo}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{etiquetaEstadoReporte(r.estado)}</p>
                    {puedeVerDetalle ? (
                      <Link
                        href={href}
                        className="mt-2 inline-block text-xs font-medium text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-400"
                      >
                        Ver detalle en el panel →
                      </Link>
                    ) : (
                      <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                        Solo el autor puede abrir el detalle.
                      </p>
                    )}
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
          {LEYENDA_MAPA.map((row) => (
            <span key={row.label} className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
              <span
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-white shadow"
                style={{ background: row.hex }}
                aria-hidden
              />
              {row.label}
            </span>
          ))}
        </div>
      </div>

      {embedGoogleMyMapsUrl ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <button
            type="button"
            onClick={() => setMostrarEmbed((v) => !v)}
            className="text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
          >
            {mostrarEmbed ? "Ocultar" : "Mostrar"} mapa embebido de Google My Maps
          </button>
          {mostrarEmbed ? (
            <iframe
              title="Google My Maps"
              src={embedGoogleMyMapsUrl}
              className="mt-2 h-72 w-full rounded-lg border border-zinc-200 dark:border-zinc-700"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

