import { redirect } from "next/navigation";

import { MapaServiciosDashboardLoader } from "@/components/MapaServiciosDashboardLoader";
import { obtenerReportesMapaDesdeApi } from "@/lib/reportesMapa";
import { getUsuarioActual } from "@/lib/usuario";

export default async function MapaDashboardPage() {
  const [usuario, reportes] = await Promise.all([getUsuarioActual(), obtenerReportesMapaDesdeApi()]);
  if (!usuario || reportes === null) {
    redirect("/login");
  }

  const modoAdministrador = usuario.rol === "ADMIN";

  const embedGoogleMyMapsUrl = process.env.NEXT_PUBLIC_GOOGLE_MY_MAP_EMBED_URL?.trim() || null;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Mapa</h1>
        {modoAdministrador ? (
          <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50/95 px-3 py-2 text-sm text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-50/96">
            <strong className="font-semibold">Modo administrador.</strong> Puedes abrir el detalle completo de{" "}
            <span className="font-medium">cualquier reporte del mapa</span> tocando el marcador y usando el enlace del
            recuadro.
          </p>
        ) : (
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Toque en un marcador para ver tipo de servicio, estado y, si es tu reporte, el enlace al detalle.
          </p>
        )}
      </div>

      <MapaServiciosDashboardLoader
        reportes={reportes}
        embedGoogleMyMapsUrl={embedGoogleMyMapsUrl}
        modoAdministrador={modoAdministrador}
      />
    </div>
  );
}
