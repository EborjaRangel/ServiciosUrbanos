"use client";

import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { CerrarSesionButton } from "@/components/CerrarSesionButton";
import type { ResumenReportesUsuario } from "@/lib/reportes";
import { etiquetaEstadoReportePestana } from "@/lib/reporteEstado";

const enlacesCiudadano = [
  { href: "/dashboard/mapa", label: "Mapa" },
  { href: "/dashboard/reportes/nuevo", label: "Nuevo reporte" },
  { href: "/dashboard/reportes", label: "Todos" },
  { href: "/dashboard/reportes?estado=RECIBIDO", label: etiquetaEstadoReportePestana("RECIBIDO") },
  { href: "/dashboard/reportes?estado=EN_SEGUIMIENTO", label: etiquetaEstadoReportePestana("EN_SEGUIMIENTO") },
  { href: "/dashboard/reportes?estado=ATENDIDO", label: etiquetaEstadoReportePestana("ATENDIDO") },
  { href: "/dashboard/perfil", label: "Perfil" },
] as const;

type EnlaceNav = { href: string; label: string };

/** Ancho mínimo a partir del cual los enlaces van en línea horizontal (tabletas pequeñas usan menú hamburguesa). */
const BP_ESCRITORIO_NAV = "(min-width: 1024px)";

/**
 * En navegación cliente entre pestañas de reportes el layout puede conservarse sin re-ejecutar el Server Component,
 * dejando el resumen del navbar desfasado respecto a la lista. Un refresh al cambiar ruta/consulta alinea conteos.
 */
function NavRefreshResumenReportesSync() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const consulta = searchParams.toString();

  useEffect(() => {
    const esListaReportes =
      pathname === "/dashboard/reportes" || pathname === "/dashboard/admin/reportes";
    if (!esListaReportes) return;

    router.refresh();
  }, [pathname, router, consulta]);

  return null;
}

/**
 * Etiquetas del menú con número delante: valores idénticos a `GET /reportes/resumen`
 * (`recibidos` → estado RECIBIDO, `enSeguimiento` → EN_SEGUIMIENTO, `atendidos` → ATENDIDO).
 */
function enlacesCiudadanoConTotales(resumen: ResumenReportesUsuario): EnlaceNav[] {
  return enlacesCiudadano.map((e) => {
    const { href } = e;
    if (href === "/dashboard/reportes") {
      const totalTodos = resumen.recibidos + resumen.enSeguimiento + resumen.atendidos;
      return { href, label: `${totalTodos} Todos` };
    }
    if (href === "/dashboard/reportes?estado=RECIBIDO") {
      return { href, label: `${resumen.recibidos} ${etiquetaEstadoReportePestana("RECIBIDO")}` };
    }
    if (href === "/dashboard/reportes?estado=EN_SEGUIMIENTO") {
      return { href, label: `${resumen.enSeguimiento} ${etiquetaEstadoReportePestana("EN_SEGUIMIENTO")}` };
    }
    if (href === "/dashboard/reportes?estado=ATENDIDO") {
      return { href, label: `${resumen.atendidos} ${etiquetaEstadoReportePestana("ATENDIDO")}` };
    }
    return { href, label: e.label };
  });
}

function enlacesParaNav(esAdmin: boolean, resumen: ResumenReportesUsuario): EnlaceNav[] {
  const ciudadano = enlacesCiudadanoConTotales(resumen);
  if (!esAdmin) {
    return ciudadano;
  }
  const out: EnlaceNav[] = [];
  out.push(ciudadano[0]!);
  out.push({ href: "/dashboard/admin/reportes", label: "Administración" });
  out.push({ href: "/dashboard/admin/usuarios", label: "Usuarios" });
  for (let i = 1; i < ciudadano.length; i++) {
    out.push(ciudadano[i]!);
  }
  return out;
}

function claseTabularNumsHrefEstados(href: string): string {
  if (
    href === "/dashboard/reportes" ||
    href === "/dashboard/reportes?estado=RECIBIDO" ||
    href === "/dashboard/reportes?estado=EN_SEGUIMIENTO" ||
    href === "/dashboard/reportes?estado=ATENDIDO"
  ) {
    return "tabular-nums";
  }
  return "";
}

const ESTADOS_FILTRO = new Set<string>(["RECIBIDO", "EN_SEGUIMIENTO", "ATENDIDO"]);

const claseInactivo =
  "rounded-md px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 hover:text-zinc-900 sm:text-sm";

const claseActivo =
  "rounded-md px-2.5 py-1 text-xs font-medium bg-zinc-900 text-white transition sm:text-sm";

const navRecibido =
  "rounded-md border px-2.5 py-1 text-xs font-medium text-white transition hover:border-[oklch(48%_0.1_251.813)] hover:bg-[oklch(44%_0.102_251.813)] sm:text-sm border-[oklch(40%_0.095_251.813)] bg-[oklch(44%_0.1_251.813)] dark:border-[oklch(46%_0.07_251.813)] dark:bg-[oklch(52%_0.075_251.813)] dark:hover:border-[oklch(54%_0.08_251.813)] dark:hover:bg-[oklch(50%_0.075_251.813)]";

const navSeguimiento =
  "rounded-md border px-2.5 py-1 text-xs font-medium text-white transition hover:border-[oklch(52%_0.02_264.531)] hover:bg-[oklch(48%_0.019_264.531)] sm:text-sm border-[oklch(42%_0.017_264.531)] bg-[oklch(46%_0.018_264.531)] dark:border-[oklch(45%_0.0045_264.531)] dark:bg-[oklch(49%_0.0048_264.531)] dark:hover:border-[oklch(52%_0.0045_264.531)] dark:hover:bg-[oklch(47%_0.0045_264.531)]";

const navAtendido =
  "rounded-md border px-2.5 py-1 text-xs font-medium text-white transition hover:border-[oklch(48%_0.11_154.449)] hover:bg-[oklch(44%_0.115_154.449)] sm:text-sm border-[oklch(40%_0.11_154.449)] bg-[oklch(44%_0.12_154.449)] dark:border-[oklch(42%_0.07_154.449)] dark:bg-[oklch(48%_0.08_154.449)] dark:hover:border-[oklch(52%_0.085_154.449)] dark:hover:bg-[oklch(47%_0.075_154.449)]";

const resalteTipoNav = "ring-2 ring-white/45 dark:ring-white/35";

const claseMovilBase =
  "flex min-h-11 w-full items-center rounded-lg px-3 py-2.5 text-sm font-medium justify-start";

/** Base visual tipo botón para Mapa / Nuevo reporte / Todos / Perfil (desktop). */
const claseBotonNavDesk =
  "inline-flex items-center justify-center gap-1 rounded-lg border px-3 py-2 text-sm font-semibold shadow-sm transition shrink-0 whitespace-nowrap";

/** Panel móvil: botón ancho completo (sin inner-flex conflictivo). */
const shellBotonNavMovil =
  "flex min-h-11 w-full touch-manipulation items-center justify-center gap-1 rounded-xl border px-4 py-3 text-sm font-semibold shadow-sm transition";

/** Colores para Mapa · Nuevo reporte · Todos · Perfil. */
function pinturaAccionesTipoBotón(href: string, activo: boolean): string | undefined {
  if (href === "/dashboard/mapa") {
    return activo
      ? "border-sky-900 bg-sky-900 text-white ring-2 ring-sky-400/40 dark:border-sky-700 dark:bg-sky-900 dark:ring-sky-500/35"
      : "border-sky-600 bg-sky-600 text-white hover:bg-sky-700 hover:border-sky-700 active:bg-sky-800 dark:border-sky-500 dark:bg-sky-600 dark:hover:bg-sky-500 dark:hover:border-sky-500";
  }

  if (href === "/dashboard/reportes/nuevo") {
    return activo
      ? "border-emerald-800 bg-emerald-800 text-white ring-2 ring-emerald-400/45 dark:border-emerald-700 dark:bg-emerald-900"
      : "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700 hover:border-emerald-700 active:bg-emerald-800 dark:border-emerald-500 dark:bg-emerald-600 dark:hover:bg-emerald-500 dark:hover:border-emerald-500";
  }

  if (href === "/dashboard/reportes") {
    return activo
      ? "border-zinc-900 bg-zinc-900 text-white ring-2 ring-zinc-400/35 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
      : "border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-50 active:bg-zinc-100 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900";
  }

  if (href === "/dashboard/perfil") {
    return activo
      ? "border-emerald-950 bg-emerald-950 text-white ring-2 ring-emerald-400/30 dark:border-emerald-300 dark:bg-emerald-950 dark:text-emerald-50 dark:ring-emerald-700/50"
      : "border-emerald-700/40 bg-white text-emerald-900 hover:bg-emerald-50 hover:border-emerald-700/55 active:bg-emerald-100/90 dark:border-emerald-800 dark:bg-zinc-950 dark:text-emerald-100 dark:hover:bg-emerald-950/35";
  }

  return undefined;
}

function claseEnlacesRestantes(href: string, activo: boolean): string {
  if (href === "/dashboard/admin/reportes" || href === "/dashboard/admin/usuarios") {
    return activo
      ? `${claseActivo} ring-2 ring-amber-500/50`
      : "rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-950 transition hover:bg-amber-100 sm:text-sm dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-50 dark:hover:bg-amber-950/70";
  }
  if (href === "/dashboard/reportes?estado=RECIBIDO") {
    return `${navRecibido}${activo ? ` ${resalteTipoNav}` : ""}`;
  }
  if (href === "/dashboard/reportes?estado=EN_SEGUIMIENTO") {
    return `${navSeguimiento}${activo ? ` ${resalteTipoNav}` : ""}`;
  }
  if (href === "/dashboard/reportes?estado=ATENDIDO") {
    return `${navAtendido}${activo ? ` ${resalteTipoNav}` : ""}`;
  }
  return activo ? claseActivo : claseInactivo;
}

function claseMovilParaEnlace(href: string, activo: boolean): string {
  const pint = pinturaAccionesTipoBotón(href, activo);
  if (pint !== undefined) {
    return `${shellBotonNavMovil} ${pint}`;
  }
  return `${claseMovilBase} ${claseEnlacesRestantes(href, activo)}`;
}

function claseParaEnlace(href: string, activo: boolean): string {
  const pint = pinturaAccionesTipoBotón(href, activo);
  if (pint !== undefined) {
    return `${claseBotonNavDesk} ${pint}`;
  }
  return claseEnlacesRestantes(href, activo);
}

function vistaListaReportes(pathname: string): boolean {
  return pathname === "/dashboard/reportes" || pathname === "/dashboard/admin/reportes";
}

function linkResaltado(href: string, pathname: string, estado: string | null): boolean {
  if (href === "/dashboard/admin/reportes") {
    return pathname.startsWith("/dashboard/admin/reportes");
  }
  if (href === "/dashboard/admin/usuarios") {
    return pathname === "/dashboard/admin/usuarios" || pathname.startsWith("/dashboard/admin/usuarios/");
  }
  if (href === "/dashboard") {
    return pathname === "/dashboard";
  }
  if (href === "/dashboard/mapa") {
    return pathname === "/dashboard/mapa";
  }
  if (href === "/dashboard/reportes/nuevo") {
    return pathname.startsWith("/dashboard/reportes/nuevo");
  }
  if (href === "/dashboard/perfil") {
    return pathname === "/dashboard/perfil";
  }
  const enListaReportes = vistaListaReportes(pathname);
  if (href === "/dashboard/reportes") {
    return enListaReportes && (estado == null || !ESTADOS_FILTRO.has(estado));
  }
  if (href === "/dashboard/reportes?estado=RECIBIDO") {
    return enListaReportes && estado === "RECIBIDO";
  }
  if (href === "/dashboard/reportes?estado=EN_SEGUIMIENTO") {
    return enListaReportes && estado === "EN_SEGUIMIENTO";
  }
  if (href === "/dashboard/reportes?estado=ATENDIDO") {
    return enListaReportes && estado === "ATENDIDO";
  }
  return false;
}

function IconoMenuAbrir() {
  return (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function IconoMenuCerrar() {
  return (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

/** Enlaces escritorio + panel móvil fijo sin solapes (usa mismo pathname / estado). */
function CapaEnlacesNavDashboard({
  enlaces,
  menuMovilAbierto,
  alCerrarMenuMovil,
  altoBarraCabeceraPx,
}: {
  enlaces: EnlaceNav[];
  menuMovilAbierto: boolean;
  alCerrarMenuMovil: () => void;
  altoBarraCabeceraPx: number;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const estado = searchParams.get("estado");

  /** Top del panel inferior al borde inferior de la cabecera (evita contenido detrás sticky). */
  const topPx = altoBarraCabeceraPx > 0 ? `${altoBarraCabeceraPx}px` : "4.6rem";

  return (
    <>
      {/*
        Escritorio: enlaces centrados entre marca e izquierda y «Cerrar sesión» a la derecha.
        `w-max max-w-full` + overflow permite scroll horizontal si no caben sin perder el centrado cuando sí caben.
      */}
      <div className="relative z-50 hidden min-h-11 min-w-0 flex-1 flex-row items-center gap-3 lg:flex">
        <div className="flex min-w-0 flex-1 items-center justify-center">
          <nav
            className="flex w-max max-w-full flex-nowrap items-center justify-center gap-x-1 overflow-x-auto overflow-y-visible py-0.5 [scrollbar-width:thin] supports-[scrollbar-gutter:stable]:pb-px [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-zinc-300 dark:[&::-webkit-scrollbar-thumb]:bg-zinc-600"
            aria-label="Principal"
          >
            {enlaces.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={[claseParaEnlace(href, linkResaltado(href, pathname, estado)), claseTabularNumsHrefEstados(href), "touch-manipulation", "shrink-0 whitespace-nowrap"]
                  .filter(Boolean)
                  .join(" ")}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <CerrarSesionButton className="shrink-0 text-xs sm:text-sm" />
      </div>

      {menuMovilAbierto ? (
        <>
          <button
            type="button"
            aria-label="Cerrar menú de navegación"
            className="fixed inset-0 z-40 bg-zinc-900/40 lg:hidden dark:bg-black/50"
            onClick={alCerrarMenuMovil}
          />
          <div
            id="dashboard-menu-movil"
            role="navigation"
            aria-label="Menú principal"
            className="fixed left-0 right-0 bottom-0 z-[45] flex flex-col overscroll-contain border-t border-zinc-200 bg-white pb-[max(env(safe-area-inset-bottom,0px),0.75rem)] shadow-xl lg:hidden dark:border-zinc-700 dark:bg-zinc-950"
            style={{
              top: topPx,
            }}
          >
            <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-contain px-4 py-4">
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                Opciones del panel
              </p>
              {enlaces.map(({ href, label }) => {
                const activo = linkResaltado(href, pathname, estado);
                return (
                  <Link
                    key={`m-${href}`}
                    href={href}
                    onClick={alCerrarMenuMovil}
                    className={[claseMovilParaEnlace(href, activo), claseTabularNumsHrefEstados(href), "touch-manipulation"]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {label}
                  </Link>
                );
              })}
              <CerrarSesionButton className="mt-3 inline-flex w-full flex-none items-center justify-center px-4 py-2.5 text-sm" />
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}

function NavCarga() {
  return (
    <div
      className="hidden min-h-11 min-w-0 flex-1 flex-row items-center gap-3 lg:flex"
      aria-hidden
    >
      <div className="flex min-w-0 flex-1 justify-center">
        <div className="h-[2.375rem] w-[min(28rem,100%)] max-w-full animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
      </div>
      <div className="h-10 w-[7.5rem] shrink-0 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-700" />
    </div>
  );
}

export function DashboardNav({
  nombreCompleto,
  esAdmin = false,
  resumenNavegacion,
}: {
  nombreCompleto: string;
  esAdmin?: boolean;
  /** Conteos por estado: mismo origen que `/reportes/resumen` en el servidor. */
  resumenNavegacion: ResumenReportesUsuario;
}) {
  const pathname = usePathname();
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const enlaces = enlacesParaNav(esAdmin, resumenNavegacion);
  const filaCabeceraRef = useRef<HTMLDivElement>(null);
  const [altoBarraPx, setAltoBarraPx] = useState(0);

  useLayoutEffect(() => {
    const el = filaCabeceraRef.current;
    if (!el || typeof ResizeObserver === "undefined") {
      setAltoBarraPx(76);
      return;
    }

    function medir() {
      const nodo = filaCabeceraRef.current;
      if (!nodo) return;
      const rect = nodo.getBoundingClientRect();
      setAltoBarraPx(rect.height || 76);
    }
    medir();
    const ro = new ResizeObserver(() => {
      medir();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [nombreCompleto, menuMovilAbierto]);

  useEffect(() => {
    setMenuMovilAbierto(false);
  }, [pathname]);

  useEffect(() => {
    const mq = window.matchMedia(BP_ESCRITORIO_NAV);
    function alCambiarMq() {
      if (mq.matches) {
        setMenuMovilAbierto(false);
      }
    }
    mq.addEventListener("change", alCambiarMq);
    return () => mq.removeEventListener("change", alCambiarMq);
  }, []);

  useEffect(() => {
    if (!menuMovilAbierto) return;
    const mq = window.matchMedia(BP_ESCRITORIO_NAV);
    if (mq.matches) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [menuMovilAbierto]);

  useEffect(() => {
    if (!menuMovilAbierto) return;
    function alEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuMovilAbierto(false);
      }
    }
    document.addEventListener("keydown", alEscape);
    return () => document.removeEventListener("keydown", alEscape);
  }, [menuMovilAbierto]);

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-950">
      <div className="relative w-full px-3 sm:px-4 lg:px-6">
        <div ref={filaCabeceraRef} className="flex w-full flex-col gap-2 py-3 lg:flex-row lg:flex-nowrap lg:items-center lg:gap-3">
          <div className="flex w-full shrink-0 items-start justify-between gap-2 lg:w-auto lg:max-w-[min(100%,28rem)] lg:min-w-0 lg:flex-shrink-0 lg:justify-start">
            <div className="min-w-0 flex-1 text-left lg:min-w-0 lg:flex-none lg:text-left">
              <Link
                href="/dashboard"
                className="block w-fit max-w-full text-left text-base font-semibold tracking-tight text-emerald-700 sm:text-lg dark:text-emerald-600"
              >
                Servicios Urbanos
              </Link>
              <p className="mt-0.5 line-clamp-2 text-left text-xs text-zinc-600 sm:text-sm dark:text-zinc-400">
                <span className="font-medium text-zinc-900 dark:text-zinc-100">{nombreCompleto}</span>
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2 lg:hidden">
              <button
                type="button"
                className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-800 shadow-sm transition hover:bg-zinc-50 active:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
                aria-expanded={menuMovilAbierto}
                aria-controls="dashboard-menu-movil"
                aria-label={menuMovilAbierto ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
                aria-haspopup="true"
                onClick={() => setMenuMovilAbierto((v) => !v)}
              >
                {menuMovilAbierto ? <IconoMenuCerrar /> : <IconoMenuAbrir />}
              </button>
            </div>
          </div>

          <Suspense fallback={<NavCarga />}>
            <NavRefreshResumenReportesSync />
            <div className="flex min-w-0 flex-1 flex-col lg:min-h-11 lg:flex-row lg:items-center">
              <CapaEnlacesNavDashboard
                enlaces={enlaces}
                menuMovilAbierto={menuMovilAbierto}
                alCerrarMenuMovil={() => setMenuMovilAbierto(false)}
                altoBarraCabeceraPx={altoBarraPx}
              />
            </div>
          </Suspense>
        </div>
      </div>
    </header>
  );
}
