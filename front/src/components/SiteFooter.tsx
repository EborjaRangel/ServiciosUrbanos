export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer
      role="contentinfo"
      className="shrink-0 border-t border-zinc-200 bg-white py-3.5 text-center text-[11px] leading-relaxed text-zinc-600 dark:border-zinc-200 dark:bg-white dark:text-zinc-600 sm:text-xs"
    >
      <p className="text-xs font-semibold tracking-tight text-emerald-700 sm:text-sm dark:text-emerald-700">
        Servicios Urbanos
      </p>
      <p className="mt-0.5 px-4">
        Portal para el registro y seguimiento de solicitudes de servicios urbanos.
      </p>
      <p className="mt-0.5 tabular-nums text-zinc-500 dark:text-zinc-500">{year}</p>
    </footer>
  );
}
