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

function hrefListaPorFolio(
  estado: EstadoReporte,
  numero: number,
  opts?: { desdeMapa?: boolean; desdeQr?: boolean },
  usarAnclaGestionAdministrador?: boolean,
): string {
  const qs = new URLSearchParams();
  qs.set("estado", estado);
  qs.set("numero", String(numero));
  if (opts?.desdeMapa) {
    qs.set("desde", "mapa");
  } else if (opts?.desdeQr && (estado === "EN_SEGUIMIENTO" || estado === "ATENDIDO")) {
    qs.set("desde", "qr");
  }
  const base = `/dashboard/reportes?${qs.toString()}`;
  if (estado !== "RECIBIDO") {
    return base;
  }
  return `${base}#${usarAnclaGestionAdministrador ? "seguimiento" : "info-seguimiento-ciudadano"}`;
}

export default async function ReportesListaPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string | string[]; numero?: string | string[]; desde?: string | string[]; destacarAlta?: string | string[] }>;
}) {
  const sessionUser = await getUsuarioActual();
  if (!sessionUser) {
    redirect("/login");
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

  const reportes = await obtenerReportesDesdeApi(filtro, numeroFolio);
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

  const unicoPorFolio = filtroNumeroActivo && reportes.length === 1;
  const reporteUnico = unicoPorFolio ? reportes[0] : null;
  /** Pasar a seguimiento y marcar atendido solo en panel administrador (backend también lo exige). */
  const puedeGestiónEstado = reporteUnico != null && sessionUser.rol === "ADMIN";
  const esAdministradorSesion = sessionUser.rol === "ADMIN";

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-10">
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
          Consulta iniciada desde el <strong className="font-semibold">código QR del folio</strong>. Aquí ves el detalle del
          reporte (ubicación en mapa y referencias cuando apliquen), sin opciones para cambiar el estado del trámite.
        </p>
      ) : null}

      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {esAdministradorSesion ? "Todos los reportes" : "Mis reportes"}
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          {esAdministradorSesion ? (
            <>
              Como administrador ves aquí todos los folios ciudadanos (el servidor filtra igual en mapa y resumen).
              Gestión amplia por capturador:{" "}
              <Link
                href="/dashboard/admin/reportes"
                className="font-medium text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-600"
              >
                Administración · Reportes
              </Link>
              .
            </>
          ) : (
            "Solo ves los reportes que tú mismo registraste; otro ciudadano no accede a tus folios desde su sesión."
          )}
        </p>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Vista: {tituloFiltro}
          {filtroNumeroActivo ? (
            <>
              {" "}
              · Folio <span className="font-medium text-zinc-800 dark:text-zinc-200">#{numeroFolio}</span>
            </>
          ) : null}
        </p>
      </div>

      {!filtro && resumen ? (
        <div
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
          aria-label="Resumen de reportes por estado"
        >
          <Link
            href="/dashboard/reportes?estado=RECIBIDO"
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
            href="/dashboard/reportes?estado=EN_SEGUIMIENTO"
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
            href="/dashboard/reportes?estado=ATENDIDO"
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
        action="/dashboard/reportes"
        method="get"
        className="flex flex-wrap items-end gap-2 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
      >
        <div className="flex min-w-[160px] flex-1 flex-col gap-1">
          <label htmlFor="buscar-folio" className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Buscar por folio
          </label>
          <input
            id="buscar-folio"
            name="numero"
            type="number"
            min={1}
            step={1}
            placeholder="Ej. 42"
            defaultValue={filtroNumeroActivo ? numeroFolio : ""}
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
        {filtroNumeroActivo ? (
          <Link
            href={filtro ? `/dashboard/reportes?estado=${filtro}` : "/dashboard/reportes"}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Quitar folio
          </Link>
        ) : null}
      </form>

      {destacarAltaReciente && filtroNumeroActivo && reporteUnico ? (
        <div
          className="flex gap-3 rounded-xl border border-[#004a33] bg-[#006847] px-4 py-3 text-white shadow-[0_12px_32px_-12px_rgb(0_52_41_/_0.55)]"
          role="status"
        >
          <IconPalomitaCirculo className="mt-0.5 h-10 w-10 shrink-0 text-white" />
          <p className="flex-1 text-sm leading-relaxed">
            Reporte registrado. Conserva tu folio{" "}
            <strong className="font-semibold">#{reporteUnico.numeroConsecutivo}</strong> para consultar el estado;
            gestión interna lo hace Alcaldía.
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
                  hrefTarjeta={hrefListaPorFolio(
                    r.estado,
                    r.numeroConsecutivo,
                    {
                      desdeMapa: vistaDesdeMapa,
                      desdeQr:
                        vistaDesdeQr && (r.estado === "EN_SEGUIMIENTO" || r.estado === "ATENDIDO"),
                    },
                    sessionUser.rol === "ADMIN",
                  )}
                />
              </li>
            ))}
          </ul>
          {reporteUnico && vistaDesdeQr && reporteUnico.estado === "EN_SEGUIMIENTO" ? (
            <ReporteUbicacionLecturaQr reporte={reporteUnico} />
          ) : null}
          {reporteUnico &&
          sessionUser.rol !== "ADMIN" &&
          !vistaDesdeQr &&
          (reporteUnico.estado === "RECIBIDO" || reporteUnico.estado === "EN_SEGUIMIENTO") ? (
            <div
              className="scroll-mt-28 rounded-2xl border border-zinc-200 bg-zinc-50 px-5 py-4 dark:border-zinc-700 dark:bg-zinc-900/50"
              id="info-seguimiento-ciudadano"
            >
              <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                En esta vista solo puedes <span className="font-medium text-zinc-900 dark:text-zinc-100">consultar</span>{" "}
                el estado del folio. Registrar el seguimiento interno del Grupo Coyoacán y marcar como atendido lo
                hace únicamente el personal del panel administrador.
              </p>
            </div>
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
