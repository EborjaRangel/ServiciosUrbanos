import { redirect } from "next/navigation";

import { DashboardNav } from "@/components/DashboardNav";
import { obtenerResumenParaNavbar } from "@/lib/reportes";
import { getUsuarioActual, nombreCompletoDesdeUsuario } from "@/lib/usuario";

/** Navbar y resumen: recalcular tras `router.refresh()` (ej. tras marcar atendido). */
export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getUsuarioActual();
  if (!user) {
    redirect("/login");
  }

  const nombreCompleto = nombreCompletoDesdeUsuario(user);
  const esAdmin = user.rol === "ADMIN";
  const conteosNavbar = await obtenerResumenParaNavbar();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <DashboardNav
        key={`nav-resumen-${conteosNavbar.recibidos}-${conteosNavbar.enSeguimiento}-${conteosNavbar.atendidos}`}
        nombreCompleto={nombreCompleto}
        esAdmin={esAdmin}
        resumenNavegacion={conteosNavbar}
      />
      <main className="isolate flex min-h-0 flex-1 flex-col">{children}</main>
    </div>
  );
}
