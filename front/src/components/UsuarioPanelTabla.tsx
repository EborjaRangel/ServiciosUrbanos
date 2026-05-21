"use client";

import { useState } from "react";

import type { ConteoSemaforoPanel, UsuarioPanelControlFila } from "@/lib/usuariosControlPanel";

function etiquetaRol(rol: string): string {
  if (rol === "ADMIN") {
    return "Administrador";
  }
  return "Ciudadano";
}

function ConteoPorSemaforo({ titulo, c }: { titulo: string; c: ConteoSemaforoPanel }) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        {titulo}
      </p>
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs tabular-nums">
        <span className="inline-flex items-center gap-1 font-medium text-emerald-800 dark:text-emerald-300">
          <span
            className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 shadow-sm ring-1 ring-black/15 dark:ring-white/20"
            aria-hidden
          />{" "}
          V {c.verde}
        </span>
        <span className="inline-flex items-center gap-1 font-medium text-amber-900 dark:text-amber-200">
          <span
            className="h-2 w-2 shrink-0 rounded-full bg-amber-400 shadow-sm ring-1 ring-black/15 dark:ring-white/20"
            aria-hidden
          />{" "}
          A {c.amarillo}
        </span>
        <span className="inline-flex items-center gap-1 font-medium text-red-800 dark:text-red-300">
          <span
            className="h-2 w-2 shrink-0 rounded-full bg-red-500 shadow-sm ring-1 ring-black/15 dark:ring-white/20"
            aria-hidden
          />{" "}
          R {c.rojo}
        </span>
      </div>
    </div>
  );
}

type Props = {
  usuarios: UsuarioPanelControlFila[];
  totalesGestiones: {
    recibidos: number;
    enSeguimiento: number;
    atendidos: number;
    total: number;
  };
};

export function UsuarioPanelTabla({ usuarios, totalesGestiones }: Props) {
  return (
    <table className="min-w-[44rem] w-full border-collapse text-left text-sm">
      <thead>
        <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900/80">
          <th className="whitespace-nowrap px-4 py-3 font-semibold text-zinc-800 dark:text-zinc-100">Usuario</th>
          <th className="min-w-[12rem] px-4 py-3 font-semibold text-zinc-800 dark:text-zinc-100">Contacto</th>
          <th className="whitespace-nowrap px-4 py-3 font-semibold text-zinc-800 dark:text-zinc-100">Rol</th>
          <th className="min-w-[14rem] px-4 py-3 font-semibold text-zinc-800 dark:text-zinc-100">Gestiones</th>
          <th className="whitespace-nowrap px-4 py-3 text-center font-semibold text-zinc-800 dark:text-zinc-100">
            Detalle
          </th>
        </tr>
      </thead>
      <tbody>
        {usuarios.map((u) => (
          <FilaUsuarioPanel key={u.id} usuario={u} />
        ))}
      </tbody>
      <tfoot>
        <tr className="border-t-2 border-zinc-300 bg-zinc-100 font-semibold dark:border-zinc-600 dark:bg-zinc-900/90">
          <td colSpan={3} className="px-4 py-3 text-zinc-800 dark:text-zinc-100">
            Totales (todos los usuarios)
          </td>
          <td className="px-4 py-3 text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
            Rec.: {totalesGestiones.recibidos} · Seg.: {totalesGestiones.enSeguimiento} · Atend.:{" "}
            {totalesGestiones.atendidos} — Total {totalesGestiones.total}
          </td>
          <td className="px-4 py-3 text-center" aria-hidden />
        </tr>
      </tfoot>
    </table>
  );
}

function FilaUsuarioPanel({ usuario }: { usuario: UsuarioPanelControlFila }) {
  const [detalleAbierto, setDetalleAbierto] = useState(false);
  const c = usuario.cuentaReportes;

  const labelBoton = detalleAbierto ? "Ocultar detalle" : "Detalle";

  return (
    <>
      <tr className="border-b border-zinc-100 hover:bg-zinc-50/80 dark:border-zinc-800/80 dark:hover:bg-zinc-900/50">
        <td className="max-w-[12rem] px-4 py-3 font-medium text-zinc-900 dark:text-zinc-50">
          <span className="line-clamp-2">{usuario.nombreCompleto}</span>
        </td>
        <td className="px-4 py-3 text-xs text-zinc-700 dark:text-zinc-300">
          <div className="break-all">{usuario.email}</div>
          <div className="mt-0.5 tabular-nums text-zinc-600 dark:text-zinc-400">{usuario.telefono}</div>
        </td>
        <td className="px-4 py-3">
          <span
            className={
              usuario.rol === "ADMIN"
                ? "rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-950/70 dark:text-amber-50"
                : "rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100"
            }
          >
            {etiquetaRol(usuario.rol)}
          </span>
        </td>
        <td className="px-4 py-3 text-xs tabular-nums leading-relaxed text-zinc-800 dark:text-zinc-200">
          <span className="whitespace-nowrap">
            Rec.: {c.recibidos} · Seg.: {c.enSeguimiento} · Atend.: {c.atendidos}
          </span>
          <span className="block font-semibold text-zinc-900 dark:text-zinc-50">Total folios {c.total}</span>
        </td>
        <td className="whitespace-nowrap px-4 py-3 text-center">
          <button
            type="button"
            onClick={() => setDetalleAbierto((v) => !v)}
            aria-expanded={detalleAbierto}
            aria-controls={`panel-detalle-${usuario.id}`}
            id={`btn-detalle-${usuario.id}`}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
          >
            {labelBoton}
          </button>
        </td>
      </tr>
      {detalleAbierto ? (
        <tr className="border-b border-zinc-100 bg-zinc-50/90 dark:border-zinc-800/80 dark:bg-zinc-900/40">
          <td id={`panel-detalle-${usuario.id}`} colSpan={5} className="px-4 py-4" role="region" aria-labelledby={`btn-detalle-${usuario.id}`}>
            <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:gap-8">
              <div className="min-w-[min(100%,14rem)]">
                <ConteoPorSemaforo titulo="Folios abiertos" c={usuario.semaforoGestionesAbiertas} />
              </div>
              <div className="min-w-[min(100%,14rem)]">
                <ConteoPorSemaforo titulo="Folios atendidos" c={usuario.semaforoGestionesCerradas} />
              </div>
            </div>
            <p className="mt-3 text-[11px] text-zinc-500 dark:text-zinc-400">
              V/A/R según tiempo transcurrido; mismos datos que aparecían antes en columnas extendidas del listado.
            </p>
          </td>
        </tr>
      ) : null}
    </>
  );
}
