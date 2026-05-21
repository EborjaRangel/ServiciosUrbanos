import Link from "next/link";

import { ImagenConFallback } from "@/components/ImagenConFallback";
import { ReporteQr } from "@/components/ReporteQr";
import { SemaforoAtencionLuces } from "@/components/SemaforoAtencionLuces";
import { urlAbsolutaBack, urlRecursoBack } from "@/lib/backPublicUrl";
import {
  etiquetaEstadoReporte,
  nombreCapturador,
  reporteMuestraQr,
  type ReporteVista,
} from "@/lib/reportes";
import { etiquetaTipoServicio } from "@/lib/tiposServicioUrbano";
import {
  fraseHorasDesdeRegistroHastaAtencion,
  horasEntreRegistroYAtencion,
  nivelSemaforoPorHoras,
} from "@/lib/semaforoTiempoAtencion";

type Props = {
  reporte: ReporteVista;
  origin: string;
  /** Si se define, la tarjeta lleva a «Mis reportes» con ese estado y folio (misma presentación que las pestañas). */
  hrefTarjeta?: string;
  /** En detalle del folio el seguimiento ámbar ampliado va aparte; no repetir el recuadro compacto de la lista. */
  mostrarBloqueSeguimientoAmbar?: boolean;
};

export function ReporteTarjetaEstiloLista({
  reporte: r,
  origin,
  hrefTarjeta,
  mostrarBloqueSeguimientoAmbar = true,
}: Props) {
  const fotoAntesLista = urlRecursoBack(r.fotoAntesUrl);
  const fotoDespuesLista =
    String(r.estado).toUpperCase() === "ATENDIDO" ? urlRecursoBack(r.fotoDespuesUrl) : null;
  const horasAt = r.fechaAtencion ? horasEntreRegistroYAtencion(r.createdAt, r.fechaAtencion) : null;
  const nivelAt = horasAt !== null ? nivelSemaforoPorHoras(horasAt) : null;
  const fraseHorasLista = fraseHorasDesdeRegistroHastaAtencion(r.createdAt, r.fechaAtencion);
  const mostrarQr = reporteMuestraQr(r.estado);
  const qrValue = `${origin.replace(/\/$/, "")}/dashboard/reportes/${encodeURIComponent(r.id)}`;

  const esAtendidoLista = String(r.estado).toUpperCase() === "ATENDIDO";
  const esRecibidoLista = String(r.estado).toUpperCase() === "RECIBIDO";
  const esSeguimientoLista = String(r.estado).toUpperCase() === "EN_SEGUIMIENTO";
  /** Misma densidad en las tres columnas (Todos / Recibidos / Seguimiento / Atendidos) para lista homogénea. */
  const compactoVertical = esRecibidoLista || esSeguimientoLista || esAtendidoLista;
  /** Fondo distintivo ATENDIDO: verde seguimiento (154.449), texto claro. */
  const fondoOklchAtendido = esAtendidoLista;
  /** Fondo distintivo RECIBIDO: violeta/azul (251.813), texto claro. */
  const fondoOklchRecibido = esRecibidoLista;
  /** Fondo distintivo EN SEGUIMIENTO: gris atendido (264.531), texto claro. */
  const fondoOklchSeguimiento = esSeguimientoLista;
  /** Texto blanco sobre fondos oscuros (recibido / seguimiento / atendido). */
  const tarjetaTextoBlanco = fondoOklchRecibido || fondoOklchAtendido || fondoOklchSeguimiento;
  const cl = {
    folio: tarjetaTextoBlanco
      ? "text-xs font-medium uppercase tracking-wide text-white/80"
      : "text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400",
    tipo: tarjetaTextoBlanco
      ? "text-xs font-medium text-emerald-200"
      : "text-xs font-medium text-emerald-700 dark:text-emerald-400",
    titulo: tarjetaTextoBlanco
      ? compactoVertical
        ? "block text-[15px] font-medium leading-snug text-white"
        : "font-medium text-white"
      : compactoVertical
        ? "block text-[15px] font-medium leading-snug text-zinc-900 dark:text-zinc-50"
        : "font-medium text-zinc-900 dark:text-zinc-50",
    badge: tarjetaTextoBlanco
      ? compactoVertical
        ? "shrink-0 rounded-full bg-white/20 px-2 py-px text-[10px] font-medium text-white backdrop-blur-[2px]"
        : "shrink-0 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur-[2px]"
      : compactoVertical
        ? "shrink-0 rounded-full bg-zinc-100 px-2 py-px text-[10px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
        : "shrink-0 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200",
    desc: tarjetaTextoBlanco
      ? compactoVertical
        ? "line-clamp-1 text-xs leading-snug text-white/90"
        : "line-clamp-2 text-sm text-white/90"
      : compactoVertical
        ? "line-clamp-1 text-xs leading-snug text-zinc-600 dark:text-zinc-400"
        : "line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400",
    pie: tarjetaTextoBlanco
      ? compactoVertical
        ? "text-[11px] leading-tight text-white/75"
        : "text-xs text-white/70"
      : compactoVertical
        ? "text-[11px] leading-tight text-zinc-600 dark:text-zinc-400"
        : "text-xs text-zinc-500 dark:text-zinc-500",
    pieStrong: tarjetaTextoBlanco
      ? "font-medium text-white"
      : "font-medium text-zinc-700 dark:text-zinc-300",
    imgPh: fondoOklchAtendido
      ? "bg-[oklch(42%_0.11_154.449)] dark:bg-[oklch(44%_0.065_154.449)]"
      : fondoOklchRecibido
        ? "bg-[oklch(42%_0.09_251.813)] dark:bg-[oklch(44%_0.06_251.813)]"
        : fondoOklchSeguimiento
          ? "bg-[oklch(44%_0.018_264.531)] dark:bg-[oklch(41%_0.004_264.531)]"
          : "bg-zinc-100 dark:bg-zinc-800",
  };
  /** Miniatura y separación más chicas en vista compacta */
  const fotoBox = compactoVertical ? "h-14 w-14" : "h-20 w-20";
  /** Marco fijo cuadrado; la imagen rellena y recorta (object-cover) para un tamaño uniforme en todos los dispositivos. */
  const fotoMarco = `${fotoBox} relative shrink-0 overflow-hidden rounded-lg`;
  const fotoImgLista = "absolute inset-0 block h-full w-full object-cover object-center";
  /** Anillo fuera del recorte para que no se mangue por overflow:hidden */
  const fotoMarcoDespuesConAnillo = `${fotoBox} relative shrink-0 rounded-lg ring-2 ring-emerald-300/90 ring-offset-0 dark:ring-emerald-700/80`;
  const sepLineaCompactaLista = compactoVertical ? "mt-0.5" : "mt-1";

  const muestraAtencionLista =
    esAtendidoLista &&
    Boolean(
      r.cuadrillaAtencion ||
        r.atendidoPor ||
        r.fechaAtencion ||
        r.marcoAtendidoPor ||
        r.fotoDespuesUrl,
    );
  const alinearSegundaMiniConSemaforo = Boolean(fotoDespuesLista);

  const recuadroAtencionConSemaforo = muestraAtencionLista ? (
    <div
      className={`rounded-lg border border-emerald-200/90 bg-emerald-50/70 text-emerald-950 dark:border-emerald-800/50 dark:bg-emerald-950/30 dark:text-emerald-50/95 ${
        compactoVertical ? "px-2 py-1.5 text-[11px] leading-snug" : "px-2.5 py-2 text-xs"
      } ${alinearSegundaMiniConSemaforo ? "" : compactoVertical ? "mt-1.5" : "mt-2"}`}
    >
      <div className={`flex min-w-0 flex-col ${compactoVertical ? "gap-1" : "gap-2"}`}>
        <p
          className={`font-semibold uppercase tracking-wide text-emerald-900 dark:text-emerald-200 ${
            compactoVertical ? "text-[10px] leading-none" : ""
          }`}
        >
          Atención
        </p>
        <div className={`flex flex-wrap items-center ${compactoVertical ? "gap-1.5" : "gap-2"}`}>
          <SemaforoAtencionLuces nivel={nivelAt} tamano={compactoVertical ? "compact" : "default"} />
          <span
            className={`block min-w-0 max-w-[16rem] leading-snug text-emerald-800/85 sm:max-w-none dark:text-emerald-200/80 ${
              compactoVertical ? "text-[10px]" : "text-[11px]"
            }`}
          >
            {fraseHorasLista ?? "Sin fecha y hora de atención registrada; no se puede calcular el tiempo desde el registro."}
          </span>
        </div>
        {(r.cuadrillaAtencion ?? r.atendidoPor) ? (
          <p>
            <span className="font-semibold text-emerald-900 dark:text-emerald-200">Cuadrilla:{" "}</span>
            {r.cuadrillaAtencion ?? r.atendidoPor}
          </p>
        ) : null}
        {r.fechaAtencion ? (
          <p className={(r.cuadrillaAtencion ?? r.atendidoPor) ? sepLineaCompactaLista : ""}>
            <span className="font-semibold text-emerald-900 dark:text-emerald-200">Ejecutado:{" "}</span>
            {new Date(r.fechaAtencion).toLocaleString("es-MX", {
              dateStyle: "short",
              timeStyle: "short",
            })}
          </p>
        ) : null}
        {r.marcoAtendidoPor ? (
          <p className={sepLineaCompactaLista}>
            <span className="font-semibold text-emerald-900 dark:text-emerald-200">Cierre registró:{" "}</span>
            {nombreCapturador(r.marcoAtendidoPor)}
          </p>
        ) : null}
      </div>
    </div>
  ) : null;

  const cuerpoTarjeta = alinearSegundaMiniConSemaforo ? (
    <>
      <div className="self-start sm:col-start-1 sm:row-start-1">
        {fotoAntesLista ? (
          <div className={fotoMarco}>
            <ImagenConFallback
              srcProxy={fotoAntesLista}
              srcDirecto={urlAbsolutaBack(r.fotoAntesUrl)}
              alt=""
              className={fotoImgLista}
            />
          </div>
        ) : (
          <div className={`${fotoMarco} ${cl.imgPh}`} aria-hidden />
        )}
      </div>
      <div
        className={`min-w-0 self-start ${compactoVertical ? "space-y-1" : "space-y-2"} sm:col-start-2 sm:row-start-1`}
      >
        <div className={`flex flex-wrap items-start justify-between ${compactoVertical ? "gap-1.5" : "gap-2"}`}>
          <div className="min-w-0 flex-1">
            <p className={cl.folio}>Folio #{r.numeroConsecutivo}</p>
            <p className={cl.tipo}>{etiquetaTipoServicio(r.tipoServicio)}</p>
            <span className={cl.titulo}>{r.titulo}</span>
          </div>
          <span className={cl.badge}>{etiquetaEstadoReporte(r.estado)}</span>
        </div>
        <p className={cl.desc}>{r.descripcion}</p>
        {mostrarBloqueSeguimientoAmbar && (r.areaAlcaldia || r.responsableArea || r.fechaTurno) ? (
          <div
            className={`rounded-lg border border-amber-200/90 bg-amber-50/70 text-amber-950 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-50/95 ${compactoVertical ? "px-2 py-1.5 text-[11px] leading-snug" : "px-2.5 py-2 text-xs"}`}
          >
            <p
              className={`font-semibold uppercase tracking-wide text-amber-900 dark:text-amber-200 ${compactoVertical ? "mb-0.5 text-[10px] leading-none" : "mb-1.5"}`}
            >
              Seguimiento a cargo de
            </p>
            {r.areaAlcaldia ? (
              <p>
                <span className="font-semibold text-amber-900 dark:text-amber-200">Área:{" "}</span>
                {r.areaAlcaldia}
              </p>
            ) : null}
            {r.responsableArea ? (
              <p className={r.areaAlcaldia ? sepLineaCompactaLista : ""}>
                <span className="font-semibold text-amber-900 dark:text-amber-200">
                  {compactoVertical ? "Resp.:" : "Responsable:"}{" "}
                </span>
                {r.responsableArea}
              </p>
            ) : null}
            {r.fechaTurno ? (
              <p className={r.areaAlcaldia || r.responsableArea ? sepLineaCompactaLista : ""}>
                <span className="font-semibold text-amber-900 dark:text-amber-200">Turno:{" "}</span>
                {new Date(r.fechaTurno).toLocaleString("es-MX", { dateStyle: "short", timeStyle: "short" })}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="self-start sm:col-start-1 sm:row-start-2">
        <div className={fotoMarcoDespuesConAnillo}>
          <div className="absolute inset-0 overflow-hidden rounded-lg">
            <ImagenConFallback
              srcProxy={fotoDespuesLista as string}
              srcDirecto={urlAbsolutaBack(r.fotoDespuesUrl)}
              alt="Seguimiento — después de atender"
              className={fotoImgLista}
            />
          </div>
        </div>
      </div>
      <div className="min-w-0 self-start sm:col-start-2 sm:row-start-2">{recuadroAtencionConSemaforo}</div>
      <p
        className={`col-span-full min-w-0 self-start ${compactoVertical ? "sm:mt-0.5" : "sm:mt-1"} ${cl.pie} sm:col-span-1 sm:col-start-2 sm:row-start-3`}
      >
        Capturó: <span className={cl.pieStrong}>{nombreCapturador(r.user)}</span>
        {" · "}
        {new Date(r.createdAt).toLocaleString("es-MX")}
      </p>
    </>
  ) : (
    <>
      <div className="shrink-0 self-start">
        {fotoAntesLista ? (
          <div className={fotoMarco}>
            <ImagenConFallback
              srcProxy={fotoAntesLista}
              srcDirecto={urlAbsolutaBack(r.fotoAntesUrl)}
              alt=""
              className={fotoImgLista}
            />
          </div>
        ) : (
          <div className={`${fotoMarco} ${cl.imgPh}`} aria-hidden />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className={`flex flex-wrap items-start justify-between ${compactoVertical ? "gap-1.5" : "gap-2"}`}>
          <div className="min-w-0">
            <p className={cl.folio}>Folio #{r.numeroConsecutivo}</p>
            <p className={cl.tipo}>{etiquetaTipoServicio(r.tipoServicio)}</p>
            <span className={cl.titulo}>{r.titulo}</span>
          </div>
          <span className={cl.badge}>{etiquetaEstadoReporte(r.estado)}</span>
        </div>
        <p className={`${compactoVertical ? "mt-1" : "mt-2"} ${cl.desc}`}>{r.descripcion}</p>
        {mostrarBloqueSeguimientoAmbar && (r.areaAlcaldia || r.responsableArea || r.fechaTurno) ? (
          <div
            className={`rounded-lg border border-amber-200/90 bg-amber-50/70 text-amber-950 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-50/95 ${compactoVertical ? "mt-1.5 px-2 py-1.5 text-[11px] leading-snug" : "mt-2 px-2.5 py-2 text-xs"}`}
          >
            <p
              className={`font-semibold uppercase tracking-wide text-amber-900 dark:text-amber-200 ${compactoVertical ? "mb-0.5 text-[10px] leading-none" : "mb-1.5"}`}
            >
              Seguimiento a cargo de
            </p>
            {r.areaAlcaldia ? (
              <p>
                <span className="font-semibold text-amber-900 dark:text-amber-200">Área:{" "}</span>
                {r.areaAlcaldia}
              </p>
            ) : null}
            {r.responsableArea ? (
              <p className={r.areaAlcaldia ? sepLineaCompactaLista : ""}>
                <span className="font-semibold text-amber-900 dark:text-amber-200">
                  {compactoVertical ? "Resp.:" : "Responsable:"}{" "}
                </span>
                {r.responsableArea}
              </p>
            ) : null}
            {r.fechaTurno ? (
              <p className={r.areaAlcaldia || r.responsableArea ? sepLineaCompactaLista : ""}>
                <span className="font-semibold text-amber-900 dark:text-amber-200">Turno:{" "}</span>
                {new Date(r.fechaTurno).toLocaleString("es-MX", { dateStyle: "short", timeStyle: "short" })}
              </p>
            ) : null}
          </div>
        ) : null}
        {recuadroAtencionConSemaforo}
        <p className={`${compactoVertical ? "mt-1" : "mt-2"} ${cl.pie}`}>
          Capturó: <span className={cl.pieStrong}>{nombreCapturador(r.user)}</span>
          {" · "}
          {new Date(r.createdAt).toLocaleString("es-MX")}
        </p>
      </div>
    </>
  );

  const baseContenedor = alinearSegundaMiniConSemaforo
    ? compactoVertical
      ? "grid min-w-0 w-full flex-1 grid-cols-1 gap-y-2 gap-x-3 px-2.5 py-2 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-y-1"
      : "grid min-w-0 w-full flex-1 grid-cols-1 gap-y-3 gap-x-4 p-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-y-2"
    : compactoVertical
      ? "flex min-h-0 min-w-0 w-full flex-1 flex-col gap-2.5 px-2.5 py-2 sm:flex-row sm:items-start sm:gap-2.5"
      : "flex min-h-0 min-w-0 w-full flex-1 flex-col gap-3 p-4 sm:flex-row sm:items-start sm:gap-4";
  const hoverContenedor = fondoOklchAtendido
    ? " transition hover:border-[oklch(48%_0.11_154.449)] hover:bg-[oklch(44%_0.115_154.449)] dark:hover:border-[oklch(52%_0.085_154.449)] dark:hover:bg-[oklch(47%_0.075_154.449)]"
    : fondoOklchRecibido
      ? " transition hover:border-[oklch(48%_0.1_251.813)] hover:bg-[oklch(44%_0.102_251.813)] dark:hover:border-[oklch(54%_0.08_251.813)] dark:hover:bg-[oklch(50%_0.075_251.813)]"
      : fondoOklchSeguimiento
        ? " transition hover:border-[oklch(52%_0.02_264.531)] hover:bg-[oklch(48%_0.019_264.531)] dark:hover:border-[oklch(52%_0.0045_264.531)] dark:hover:bg-[oklch(47%_0.0045_264.531)]"
        : " transition hover:border-emerald-500/40 hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40";
  const claseContenedorPrincipal = baseContenedor + hoverContenedor;

  const envoltorio =
    hrefTarjeta ? (
      <Link href={hrefTarjeta} className={claseContenedorPrincipal}>
        {cuerpoTarjeta}
      </Link>
    ) : (
      <div className={baseContenedor}>{cuerpoTarjeta}</div>
    );

  return (
    <div
      className={
        fondoOklchAtendido
          ? "flex min-h-0 w-full flex-col overflow-hidden rounded-xl border border-[oklch(40%_0.11_154.449)] bg-[oklch(44%_0.12_154.449)] shadow-sm dark:border-[oklch(42%_0.07_154.449)] dark:bg-[oklch(48%_0.08_154.449)] sm:flex-row"
          : fondoOklchRecibido
            ? "flex min-h-0 w-full flex-col overflow-hidden rounded-xl border border-[oklch(40%_0.095_251.813)] bg-[oklch(44%_0.1_251.813)] shadow-sm dark:border-[oklch(46%_0.07_251.813)] dark:bg-[oklch(52%_0.075_251.813)] sm:flex-row"
            : fondoOklchSeguimiento
              ? "flex min-h-0 w-full flex-col overflow-hidden rounded-xl border border-[oklch(42%_0.017_264.531)] bg-[oklch(46%_0.018_264.531)] shadow-sm dark:border-[oklch(45%_0.0045_264.531)] dark:bg-[oklch(49%_0.0048_264.531)] sm:flex-row"
              : "flex min-h-0 w-full flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:flex-row"
      }
    >
      {envoltorio}
      {mostrarQr ? (
        <div
          className={`flex w-full shrink-0 flex-row items-center justify-center gap-3 border-t px-3 py-2 sm:w-[92px] sm:flex-col sm:gap-0 sm:border-l sm:border-t-0 sm:px-1.5 sm:py-2 ${
            fondoOklchAtendido
              ? "border-[oklch(42%_0.11_154.449)] bg-[oklch(46%_0.115_154.449)] dark:border-[oklch(44%_0.068_154.449)] dark:bg-[oklch(46%_0.072_154.449)]"
              : fondoOklchRecibido
                ? "border-[oklch(42%_0.095_251.813)] bg-[oklch(46%_0.099_251.813)] dark:border-[oklch(48%_0.068_251.813)] dark:bg-[oklch(48%_0.065_251.813)]"
                : fondoOklchSeguimiento
                  ? "border-[oklch(44%_0.017_264.531)] bg-[oklch(47%_0.018_264.531)] dark:border-[oklch(46%_0.0045_264.531)] dark:bg-[oklch(45%_0.0045_264.531)]"
                  : "border-zinc-200 bg-zinc-50/90 dark:border-zinc-800 dark:bg-zinc-900/60"
          }`}
        >
          <ReporteQr value={qrValue} size={68} label={`Código QR folio ${r.numeroConsecutivo}`} />
          <p
            className={`text-center text-[10px] leading-tight sm:mt-1 ${
              tarjetaTextoBlanco
                ? "text-white/75"
                : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            Folio #{r.numeroConsecutivo}
          </p>
        </div>
      ) : null}
    </div>
  );
}
