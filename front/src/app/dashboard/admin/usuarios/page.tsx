import Link from "next/link";

import { redirect } from "next/navigation";



import { UsuarioPanelTabla } from "@/components/UsuarioPanelTabla";

import { obtenerPanelUsuariosDesdeApi } from "@/lib/usuariosControlPanel";

import { getUsuarioActual } from "@/lib/usuario";



export default async function AdminPanelUsuariosPage() {

  const sessionUser = await getUsuarioActual();

  if (!sessionUser) {

    redirect("/login");

  }

  if (sessionUser.rol !== "ADMIN") {

    redirect("/dashboard");

  }



  const panel = await obtenerPanelUsuariosDesdeApi();

  if (!panel) {

    redirect("/dashboard");

  }



  const filasOrdenadas = [...panel.usuarios].sort((a, b) => {

    const rA = a.rol === "ADMIN" ? 0 : 1;

    const rB = b.rol === "ADMIN" ? 0 : 1;

    return rA - rB || a.nombreCompleto.localeCompare(b.nombreCompleto, "es");

  });



  const totalesGestiones = filasOrdenadas.reduce(

    (acc, u) => ({

      recibidos: acc.recibidos + u.cuentaReportes.recibidos,

      enSeguimiento: acc.enSeguimiento + u.cuentaReportes.enSeguimiento,

      atendidos: acc.atendidos + u.cuentaReportes.atendidos,

      total: acc.total + u.cuentaReportes.total,

    }),

    { recibidos: 0, enSeguimiento: 0, atendidos: 0, total: 0 },

  );



  return (

    <div className="mx-auto flex w-full max-w-[min(96rem,calc(100vw-2rem))] flex-1 flex-col gap-8 px-4 py-10">

      <div className="flex flex-wrap items-end justify-between gap-4">

        <div>

          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">

            Panel de usuarios y gestiones

          </h1>

          <p className="mt-1 max-w-3xl text-sm text-zinc-600 dark:text-zinc-400">

            Una fila por cuenta con resumen de folios por estado; pulsa{" "}

            <span className="font-medium text-zinc-800 dark:text-zinc-200">Detalle</span> para ver el desglose por

            semáforo en folios abiertos y en folios atendidos.

          </p>

          <p

            className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50/95 px-3 py-2 text-xs text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-50"

            role="note"

          >

            {panel.leyendaHorasSemaforo.texto}

          </p>

        </div>

        <Link

          href="/dashboard/admin/reportes"

          className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"

        >

          Administración · Reportes

        </Link>

      </div>



      <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">

        <UsuarioPanelTabla usuarios={filasOrdenadas} totalesGestiones={totalesGestiones} />

      </div>



      <p className="text-xs text-zinc-500 dark:text-zinc-400">

        Leyenda en detalle · <span className="font-medium text-emerald-800 dark:text-emerald-400">V</span> Verde ·{" "}

        <span className="font-medium text-amber-900 dark:text-amber-300">A</span> Amarillo ·{" "}

        <span className="font-medium text-red-800 dark:text-red-400">R</span> Rojo ({panel.leyendaHorasSemaforo.verdeMenorAh} h /{" "}

        {panel.leyendaHorasSemaforo.amarilloHastaAhInclusive} h umbrales).

      </p>

    </div>

  );

}

