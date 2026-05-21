"use client";

import L from "leaflet";
import { useEffect, useState } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";

import "leaflet/dist/leaflet.css";

import { MAPA_TILES_ATTRIBUTION_ROAD_CLEAN, MAPA_TILES_URL_ROAD_CLEAN } from "@/lib/mapaTilesCoyoacan";

const DEFAULT_CENTER: [number, number] = [19.3469, -99.1611];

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

function MapClickHandler({ onClick }: { onClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function MapRecenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], Math.max(map.getZoom(), 16));
  }, [lat, lng, map]);
  return null;
}

export type PosicionMapa = { lat: number; lng: number };

type Props = {
  position: PosicionMapa | null;
  onPositionChange?: (p: PosicionMapa) => void;
  className?: string;
};

export default function MapaUbicacionReporte({ position, onPositionChange, className }: Props) {
  const [mensajeGeo, setMensajeGeo] = useState<string | null>(null);

  useEffect(() => {
    asegurarIconosLeaflet();
  }, []);

  const center: [number, number] = position ? [position.lat, position.lng] : DEFAULT_CENTER;
  const editable = Boolean(onPositionChange);

  return (
    <div className={className}>
      <MapContainer
        center={center}
        zoom={position ? 17 : 14}
        className="z-0 h-72 w-full overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700"
        scrollWheelZoom
      >
        <TileLayer attribution={MAPA_TILES_ATTRIBUTION_ROAD_CLEAN} url={MAPA_TILES_URL_ROAD_CLEAN} />
        {editable ? (
          <MapClickHandler
            onClick={(lat, lng) => {
              setMensajeGeo(null);
              onPositionChange?.({ lat, lng });
            }}
          />
        ) : null}
        {position ? (
          <>
            {editable ? <MapRecenter lat={position.lat} lng={position.lng} /> : null}
            <Marker
              position={[position.lat, position.lng]}
              draggable={editable}
              eventHandlers={
                editable
                  ? {
                      dragend: (e) => {
                        const ll = e.target.getLatLng();
                        onPositionChange?.({ lat: ll.lat, lng: ll.lng });
                      },
                    }
                  : undefined
              }
            />
          </>
        ) : null}
      </MapContainer>

      {editable ? (
        <div className="mt-2 flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              onClick={() => {
                setMensajeGeo(null);
                if (!navigator.geolocation) {
                  setMensajeGeo("Tu navegador no permite geolocalización.");
                  return;
                }
                navigator.geolocation.getCurrentPosition(
                  (pos) => {
                    onPositionChange?.({
                      lat: pos.coords.latitude,
                      lng: pos.coords.longitude,
                    });
                  },
                  () => {
                    setMensajeGeo(
                      "No se pudo obtener tu ubicación. Permite el acceso en el navegador o marca el punto en el mapa.",
                    );
                  },
                  { enableHighAccuracy: true, timeout: 12_000 },
                );
              }}
            >
              Usar mi ubicación actual
            </button>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              También puedes tocar el mapa o arrastrar el marcador.
            </span>
          </div>
          {mensajeGeo ? (
            <p className="text-xs text-amber-800 dark:text-amber-200">{mensajeGeo}</p>
          ) : null}
        </div>
      ) : null}

      {position ? (
        <p className="mt-2 font-mono text-xs text-zinc-500 dark:text-zinc-400">
          {position.lat.toFixed(6)}, {position.lng.toFixed(6)}
        </p>
      ) : editable ? (
        <p className="mt-2 text-xs text-zinc-500">Aún no hay coordenadas; usa el botón o el mapa.</p>
      ) : null}
    </div>
  );
}
