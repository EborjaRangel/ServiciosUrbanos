"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { OPCIONES_AREA_ALCALDIA_COYOACAN } from "@/lib/areasAlcaldiaCoyoacan";
import { OPCIONES_CUADRILLA_ATENCION } from "@/lib/cuadrillasAtencion";
import { comprimirImagenParaReporte } from "@/lib/comprimirImagenCliente";
import { fetchApiCliente } from "@/lib/fetchApiCliente";
import { responsablePredeterminadoParaArea } from "@/lib/responsablePorAreaAlcaldia";
import type { EstadoReporte } from "@/lib/reportes";

function valorDatetimeLocalAhora(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

type Props = {
  reporteId: string;
  estado: EstadoReporte;
  /** Para abrir la pestaña correcta con el folio tras actualizar estado. */
  numeroConsecutivo?: number;
  /**
   * Ruta lista de reportes tras cambiar estado (sin `?`). Ej. `/dashboard/admin/reportes` para el panel administrador.
   */
  listadoHrefBase?: string;
  /** Si el reporte está en «en seguimiento», datos guardados del turno (área y responsable). */
  turnoAsignado?: {
    areaAlcaldia: string | null;
    responsableArea: string | null;
    fechaTurno: string | null;
  } | null;
};

function formatoFechaTurnoParaMostrar(iso: string | null): string | null {
  if (!iso?.trim()) {
    return null;
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return iso;
  }
  return d.toLocaleString("es-MX", { dateStyle: "short", timeStyle: "short" });
}

export function ReporteEstadoAcciones({
  reporteId,
  estado,
  numeroConsecutivo,
  listadoHrefBase = "/dashboard/reportes",
  turnoAsignado,
}: Props) {
  const router = useRouter();
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [areaAlcaldia, setAreaAlcaldia] = useState("");
  const [fechaTurno, setFechaTurno] = useState(valorDatetimeLocalAhora);
  const [responsableArea, setResponsableArea] = useState("");
  const [cuadrillaAtencion, setCuadrillaAtencion] = useState("");
  const [fechaAtencion, setFechaAtencion] = useState(valorDatetimeLocalAhora);
  const [fotoDespues, setFotoDespues] = useState<File | null>(null);

  async function navegarListaTrasActualizacion(estadoDestino: "EN_SEGUIMIENTO" | "ATENDIDO") {
    const qs = new URLSearchParams({ estado: estadoDestino });
    if (numeroConsecutivo != null) {
      qs.set("numero", String(numeroConsecutivo));
    }
    const destino = `${listadoHrefBase}?${qs.toString()}`;
    router.refresh();
    await router.push(destino);
    router.refresh();
  }

  async function pasarASeguimiento() {
    setMensaje(null);
    const area = areaAlcaldia.trim();
    const resp = responsableArea.trim();
    if (!area) {
      setMensaje("Indica el área del Grupo Coyoacán a la que se turna el reporte.");
      return;
    }
    if (!resp) {
      setMensaje("Indica el nombre del responsable en el área.");
      return;
    }
    if (!fechaTurno.trim()) {
      setMensaje("Indica la fecha y hora del turno.");
      return;
    }
    setCargando(true);
    try {
      const res = await fetchApiCliente(`/api/reportes/${encodeURIComponent(reporteId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          estado: "EN_SEGUIMIENTO",
          areaAlcaldia: area,
          fechaTurno,
          responsableArea: resp,
        }),
        signal: AbortSignal.timeout(120_000),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setMensaje(data.error ?? "No se pudo actualizar el estado.");
        return;
      }
      await navegarListaTrasActualizacion("EN_SEGUIMIENTO");
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") {
        setMensaje("La petición tardó demasiado. Revisa la red o ngrok e intenta de nuevo.");
      } else {
        setMensaje("No se pudo conectar con el servidor.");
      }
    } finally {
      setCargando(false);
    }
  }

  async function marcarAtendido() {
    setMensaje(null);
    if (!fotoDespues) {
      setMensaje("Adjunta la fotografía de cómo quedó resuelto.");
      return;
    }
    if (!cuadrillaAtencion.trim()) {
      setMensaje("Selecciona la cuadrilla que atendió el reporte.");
      return;
    }
    if (!fechaAtencion.trim()) {
      setMensaje("Indica la fecha y hora en que se atendió.");
      return;
    }
    setCargando(true);
    try {
      const optimizada = await comprimirImagenParaReporte(fotoDespues);
      const fd = new FormData();
      fd.append("estado", "ATENDIDO");
      fd.append("cuadrilla", cuadrillaAtencion.trim());
      fd.append("fechaAtencion", fechaAtencion);
      fd.append("fotoDespues", optimizada, optimizada.name || "despues.jpg");

      const res = await fetchApiCliente(`/api/reportes/${encodeURIComponent(reporteId)}`, {
        method: "PATCH",
        body: fd,
        signal: AbortSignal.timeout(180_000),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setMensaje(data.error ?? "No se pudo actualizar el estado.");
        return;
      }
      await navegarListaTrasActualizacion("ATENDIDO");
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") {
        setMensaje("La petición tardó demasiado (p. ej. ngrok). Reduce el tamaño de la foto o reintenta.");
      } else {
        setMensaje("No se pudo conectar con el servidor.");
      }
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="mt-6 flex flex-col gap-3 border-t border-zinc-200 pt-6 dark:border-zinc-800">
      <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Seguimiento</h3>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        {estado === "RECIBIDO"
          ? "Al pasar a en seguimiento queda registrado a cargo de qué área del Grupo Coyoacán está el folio y el responsable en esa área (se completa solo al elegir área y lo puedes ajustar), además de la fecha y hora del turno."
          : estado === "EN_SEGUIMIENTO"
            ? "En el recuadro destacado queda registrado qué área del Grupo Coyoacán y qué responsable tienen el seguimiento del folio y cuándo se registró el turno (si están guardados). Al marcar como atendido sube la foto del resultado, elige la cuadrilla que atendió y cuándo se ejecutó el trabajo."
            : "Este reporte está cerrado."}
      </p>
      {mensaje ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          {mensaje}
        </p>
      ) : null}
      {estado === "RECIBIDO" ? (
        <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-700 dark:bg-zinc-900/40">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-zinc-800 dark:text-zinc-200">Área del Grupo Coyoacán</span>
            <select
              value={areaAlcaldia}
              onChange={(e) => {
                const v = e.target.value;
                setAreaAlcaldia(v);
                const pred = responsablePredeterminadoParaArea(v);
                setResponsableArea(pred ?? "");
              }}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
              disabled={cargando}
              required
            >
              <option value="">Selecciona un área</option>
              {OPCIONES_AREA_ALCALDIA_COYOACAN.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-zinc-800 dark:text-zinc-200">Fecha y hora del turno</span>
            <input
              type="datetime-local"
              value={fechaTurno}
              onChange={(e) => setFechaTurno(e.target.value)}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
              disabled={cargando}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-zinc-800 dark:text-zinc-200">Responsable en el área</span>
            <input
              type="text"
              value={responsableArea}
              onChange={(e) => setResponsableArea(e.target.value)}
              placeholder="Se rellena al elegir el área"
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
              disabled={cargando}
              autoComplete="off"
            />
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Puedes corregir el nombre si el turno corresponde a otra persona.
            </span>
          </label>
          <button
            type="button"
            disabled={cargando || !areaAlcaldia.trim()}
            onClick={() => void pasarASeguimiento()}
            className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-700 disabled:opacity-60"
          >
            Pasar a en seguimiento
          </button>
        </div>
      ) : null}
      {estado === "EN_SEGUIMIENTO" &&
      turnoAsignado &&
      (turnoAsignado.areaAlcaldia?.trim() ||
        turnoAsignado.responsableArea?.trim() ||
        turnoAsignado.fechaTurno?.trim()) ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50/95 px-3 py-3 text-sm text-amber-950 shadow-sm dark:border-amber-800/60 dark:bg-amber-950/45 dark:text-amber-50/98">
          <p className="mb-2 font-semibold uppercase tracking-wide text-amber-900 dark:text-amber-200">
            Seguimiento a cargo de
          </p>
          {turnoAsignado.areaAlcaldia?.trim() ? (
            <p>
              <span className="font-semibold text-amber-900 dark:text-amber-200">Área: </span>
              {turnoAsignado.areaAlcaldia.trim()}
            </p>
          ) : null}
          {turnoAsignado.responsableArea?.trim() ? (
            <p className={turnoAsignado.areaAlcaldia?.trim() ? "mt-1" : ""}>
              <span className="font-semibold text-amber-900 dark:text-amber-200">Responsable: </span>
              {turnoAsignado.responsableArea.trim()}
            </p>
          ) : null}
          {formatoFechaTurnoParaMostrar(turnoAsignado.fechaTurno) ? (
            <p
              className={
                turnoAsignado.areaAlcaldia?.trim() || turnoAsignado.responsableArea?.trim() ? "mt-1" : ""
              }
            >
              <span className="font-semibold text-amber-900 dark:text-amber-200">Turno registrado: </span>
              {formatoFechaTurnoParaMostrar(turnoAsignado.fechaTurno)}
            </p>
          ) : null}
        </div>
      ) : null}
      {estado === "EN_SEGUIMIENTO" ? (
        <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-700 dark:bg-zinc-900/40">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-zinc-800 dark:text-zinc-200">Fotografía: cómo quedó resuelto</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="text-sm text-zinc-700 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white dark:text-zinc-300"
              disabled={cargando}
              onChange={(e) => setFotoDespues(e.target.files?.[0] ?? null)}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-zinc-800 dark:text-zinc-200">Cuadrilla que atendió</span>
            <select
              value={cuadrillaAtencion}
              onChange={(e) => setCuadrillaAtencion(e.target.value)}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
              disabled={cargando}
              required
            >
              <option value="">Selecciona cuadrilla</option>
              {OPCIONES_CUADRILLA_ATENCION.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-zinc-800 dark:text-zinc-200">Día y hora de la atención</span>
            <input
              type="datetime-local"
              value={fechaAtencion}
              onChange={(e) => setFechaAtencion(e.target.value)}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
              disabled={cargando}
            />
          </label>
          <button
            type="button"
            disabled={cargando || !cuadrillaAtencion.trim()}
            onClick={() => void marcarAtendido()}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-60"
          >
            Marcar como atendido
          </button>
        </div>
      ) : null}
      {estado === "ATENDIDO" ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Este reporte ya figura como atendido.</p>
      ) : null}
    </div>
  );
}
