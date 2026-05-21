import Link from "next/link";
import { redirect } from "next/navigation";

import { IconPalomitaCirculo } from "@/components/IconPalomitaCirculo";
import { ReporteEstadoAcciones } from "@/components/ReporteEstadoAcciones";
import { ReporteTarjetaEstiloLista } from "@/components/ReporteTarjetaEstiloLista";
import { ReporteUbicacionLecturaQr } from "@/components/ReporteUbicacionLecturaQr";
import { appPublicOrigin } from "@/lib/appPublicOrigin";
import {
  etiquetaEstadoReportePestana,
  obtenerReportesDesdeApi,
  obtenerResumenParaNavbar,
  type EstadoReporte,
  type ResumenReportesUsuario,
} from "@/lib/reportes";
import { primeraCadenaDeQuery } from "@/lib/searchParamsPrimero";
import { getUsuarioActual } from "@/lib/usuario";

const ESTADOS: EstadoReporte[] = ["RECIBIDO", "EN_SEGUIMIENTO", "ATENDIDO"];

function esEstado(v: string | undefined): v is EstadoReporte {
  return v !== undefined && ESTADOS.includes(v as EstadoReporte);
}

function hrefListaAdminPorFolio(
  estado: EstadoReporte,
  numero: number,
  opts?: { desdeMapa?: boolean; desdeQr?: boolean },
): string {
  const qs = new URLSearchParams();
  qs.set("estado", estado);
  qs.set("numero", String(numero));
  if (opts?.desdeMapa) {
    qs.set("desde", "mapa");
  } else if (opts?.desdeQr && (estado === "EN_SEGUIMIENTO" || estado === "ATENDIDO")) {
    qs.set("desde", "qr");
  }
  const base = `/dashboard/admin/reportes?${qs.toString()}`;
  return estado === "RECIBIDO" ? `${base}#seguimiento` : base;
}

export default async function AdminReportesListaPage({
  searchParams,
}: {
  searchParams: Promise<{
    estado?: string | string[];
    numero?: string | string[];
    capturo?: string | string[];
    desde?: string | string[];
    destacarAlta?: string | string[];
  }>;
}) {
  const sessionUser = await getUsuarioActual();
  if (!sessionUser) {
    redirect("/login");
  }
  if (sessionUser.rol !== "ADMIN") {
    redirect("/dashboard");
  }

  const sp = (await searchParams) as Record<string, unknown>;
  const vistaDesdeMapa = primeraCadenaDeQuery(sp.desde)?.trim() === "mapa";
  const vistaDesdeQr = primeraCadenaDeQuery(sp.desde)?.trim() === "qr";
  const destacarAltaReciente = primeraCadenaDeQuery(sp.destacarAlta)?.trim() === "1";
  const rawEstado = primeraCadenaDeQuery(sp.estado)?.trim();
  const filtro = rawEstado && esEstado(rawEstado) ? rawEstado : undefined;
  const rawNum = primeraCadenaDeQuery(sp.numero)?.trim() ?? "";
  const numeroFolio =
    rawNum !== "" && /^\d+$/.test(rawNum) ? parseInt(rawNum, 10) : undefined;

  const textoCapturo = (primeraCadenaDeQuery(sp.capturo)?.trim() ?? "").slice(0, 120);

  const reportes = await obtenerReportesDesdeApi(filtro, numeroFolio, textoCapturo || undefined);
  if (reportes === null) {
    redirect("/login");
  }

  let resumen: ResumenReportesUsuario | null = null;
  /** Igual que el navbar: conteos desde /reportes/resumen (agrupación en servidor). */
  if (!filtro) {
    resumen = await obtenerResumenParaNavbar();
  }

  const origin = await appPublicOrigin();

  const tituloFiltro = filtro ? etiquetaEstadoReportePestana(filtro) : "Todos";
  const filtroNumeroActivo = numeroFolio !== undefined;
  const capturoActivo = textoCapturo !== "";
  const hayBusquedaLista = filtroNumeroActivo || capturoActivo;

  const unicoPorFolio = filtroNumeroActivo && reportes.length === 1;
  const reporteUnico = unicoPorFolio ? reportes[0] : null;
  const puedeGestiónEstado = reporteUnico != null && sessionUser.rol === "ADMIN";

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-10">
      <p
        className="rounded-lg border border-amber-200 bg-amber-50/95 px-3 py-2 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100/95"
        role="status"
      >
        <strong className="font-semibold">Modo administrador.</strong> Aquí ves{" "}
        <span className="font-medium">todos los reportes</span> registrados por los usuarios. Al abrir un folio en{" "}
        <span className="font-medium">Recibidos</span>, puedes activar el seguimiento desde el apartado inferior.
      </p>

      {vistaDesdeMapa && filtroNumeroActivo ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link
            href="/dashboard/mapa"
            className="text-sm font-medium text-sky-700 hover:underline dark:text-sky-400"
          >
            ← Mapa
          </Link>
        </div>
      ) : null}
      {vistaDesdeQr && filtroNumeroActivo ? (
        <p
          className="rounded-lg border border-teal-200 bg-teal-50/90 px-3 py-2 text-sm text-teal-950 dark:border-teal-800 dark:bg-teal-950/35 dark:text-teal-100/95"
          role="status"
        >
          Vista iniciada por <strong className="font-semibold">código QR del folio</strong>: solo consulta del detalle del
          reporte. Para registrar seguimiento o atención use el mismo folio desde el listado habitual (entre por el panel,
          sin abrir desde el QR).
        </p>
      ) : null}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Administración · Reportes
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Vista: {tituloFiltro}
            {filtroNumeroActivo ? (
              <>
                {" "}
                · Folio <span className="font-medium text-zinc-800 dark:text-zinc-200">#{numeroFolio}</span>
              </>
            ) : null}
            {capturoActivo ? (
              <>
                {" "}
                · Capturador:{" "}
                <span className="font-medium text-zinc-800 dark:text-zinc-200">«{textoCapturo}»</span>
              </>
            ) : null}
          </p>
        </div>
        <Link
          href="/dashboard/reportes/nuevo"
          className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          Nuevo reporte (ciudadano)
        </Link>
      </div>

      {!filtro && resumen ? (
        <div
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
          aria-label="Resumen global de reportes por estado"
        >
          <Link
            href="/dashboard/admin/reportes?estado=RECIBIDO"
            className="rounded-xl border border-zinc-200 bg-white px-4 pt-4 pb-0 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
          >
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {etiquetaEstadoReportePestana("RECIBIDO")}
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums leading-none text-zinc-900 dark:text-zinc-50">
              {resumen.recibidos}
            </p>
          </Link>
          <Link
            href="/dashboard/admin/reportes?estado=EN_SEGUIMIENTO"
            className="rounded-xl border border-zinc-200 bg-white px-4 pt-4 pb-0 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
          >
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {etiquetaEstadoReportePestana("EN_SEGUIMIENTO")}
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums leading-none text-zinc-900 dark:text-zinc-50">
              {resumen.enSeguimiento}
            </p>
          </Link>
          <Link
            href="/dashboard/admin/reportes?estado=ATENDIDO"
            className="rounded-xl border border-zinc-200 bg-white px-4 pt-4 pb-0 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
          >
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {etiquetaEstadoReportePestana("ATENDIDO")}
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums leading-none text-zinc-900 dark:text-zinc-50">
              {resumen.atendidos}
            </p>
          </Link>
        </div>
      ) : null}

      <form
        action="/dashboard/admin/reportes"
        method="get"
        className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
      >
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          Puedes filtrar por número de folio, por texto en el nombre o apellidos de quien capturó el reporte (o por su
          correo), o combinar ambos.
        </p>
        <div className="flex flex-wrap items-end gap-2">
          <div className="flex min-w-[140px] flex-1 flex-col gap-1">
            <label htmlFor="buscar-folio-admin" className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Folio
            </label>
            <input
              id="buscar-folio-admin"
              name="numero"
              type="number"
              min={1}
              step={1}
              placeholder="Ej. 42"
              defaultValue={filtroNumeroActivo ? numeroFolio : ""}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>
          <div className="flex min-w-[200px] flex-[2] flex-col gap-1">
            <label htmlFor="buscar-capturo-admin" className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Quién capturó (nombre, apellidos o correo)
            </label>
            <input
              id="buscar-capturo-admin"
              name="capturo"
              type="search"
              autoComplete="off"
              placeholder="Ej. María, López o correo@…"
              defaultValue={capturoActivo ? textoCapturo : ""}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>
          {filtro ? <input type="hidden" name="estado" value={filtro} /> : null}
          {vistaDesdeQr && (filtro === "EN_SEGUIMIENTO" || filtro === "ATENDIDO") ? (
            <input type="hidden" name="desde" value="qr" />
          ) : null}
          <button
            type="submit"
            className="rounded-lg bg-zinc-800 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-900 dark:bg-zinc-200 dark:text-zinc-900 dark:hover:bg-white"
          >
            Buscar
          </button>
          {hayBusquedaLista ? (
            <Link
              href={(() => {
                const qs = new URLSearchParams();
                if (filtro) {
                  qs.set("estado", filtro);
                }
                if (vistaDesdeQr && (filtro === "EN_SEGUIMIENTO" || filtro === "ATENDIDO")) {
                  qs.set("desde", "qr");
                }
                const s = qs.toString();
                return s ? `/dashboard/admin/reportes?${s}` : "/dashboard/admin/reportes";
              })()}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Quitar búsqueda
            </Link>
          ) : null}
        </div>
      </form>

      {destacarAltaReciente && filtroNumeroActivo && reporteUnico ? (
        <div
          className="flex gap-3 rounded-xl border border-[#004a33] bg-[#006847] px-4 py-3 text-white shadow-[0_12px_32px_-12px_rgb(0_52_41_/_0.55)]"
          role="status"
        >
          <IconPalomitaCirculo className="mt-0.5 h-10 w-10 shrink-0 text-white" />
          <p className="flex-1 text-sm leading-relaxed">
            Reporte <strong className="font-semibold">#{reporteUnico.numeroConsecutivo}</strong> (alta reciente).
          </p>
        </div>
      ) : null}

      {reportes.length === 0 ? (
        <p className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
          No hay reportes en esta vista.
        </p>
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {reportes.map((r) => (
              <li key={r.id}>
                <ReporteTarjetaEstiloLista
                  reporte={r}
                  origin={origin}
                  hrefTarjeta={hrefListaAdminPorFolio(r.estado, r.numeroConsecutivo, {
                    desdeMapa: vistaDesdeMapa,
                    desdeQr:
                      vistaDesdeQr && (r.estado === "EN_SEGUIMIENTO" || r.estado === "ATENDIDO"),
                  })}
                />
              </li>
            ))}
          </ul>
          {reporteUnico && vistaDesdeQr && reporteUnico.estado === "EN_SEGUIMIENTO" ? (
            <ReporteUbicacionLecturaQr reporte={reporteUnico} />
          ) : null}
          {reporteUnico && puedeGestiónEstado && !vistaDesdeQr ? (
            <div
              id="seguimiento"
              className="scroll-mt-28 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
            >
              <ReporteEstadoAcciones
                reporteId={reporteUnico.id}
                estado={reporteUnico.estado}
                numeroConsecutivo={reporteUnico.numeroConsecutivo}
                listadoHrefBase="/dashboard/admin/reportes"
                turnoAsignado={
                  reporteUnico.estado === "EN_SEGUIMIENTO"
                    ? {
                        areaAlcaldia: reporteUnico.areaAlcaldia,
                        responsableArea: reporteUnico.responsableArea,
                        fechaTurno: reporteUnico.fechaTurno,
                      }
                    : undefined
                }
              />
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
