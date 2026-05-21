import type { NivelSemaforoAtencion } from "@/lib/semaforoTiempoAtencion";

type TamanoSemaforo = "compact" | "default" | "large";

type Props = {
  nivel: NivelSemaforoAtencion | null;
  tamano?: TamanoSemaforo;
};

const TAMANO: Record<TamanoSemaforo, { size: string; gap: string; ring: string; offset: string }> = {
  compact: {
    size: "h-3.5 w-3.5",
    gap: "gap-1.5",
    ring: "ring-2",
    offset: "ring-offset-1 ring-offset-white dark:ring-offset-zinc-900",
  },
  default: {
    size: "h-6 w-6",
    gap: "gap-2",
    ring: "ring-2",
    offset: "ring-offset-2 ring-offset-white dark:ring-offset-emerald-950",
  },
  large: {
    size: "h-8 w-8",
    gap: "gap-2.5",
    ring: "ring-[3px]",
    offset: "ring-offset-[3px] ring-offset-white dark:ring-offset-emerald-950",
  },
};

export function SemaforoAtencionLuces({ nivel, tamano = "default" }: Props) {
  const t = TAMANO[tamano];
  const activeRing = `${t.ring} ring-zinc-900 dark:ring-emerald-100 ${t.offset}`;

  const base = `${t.size} shrink-0 rounded-full border border-black/25 shadow-md dark:border-white/35`;
  const dim = "opacity-40";
  const active = (target: NivelSemaforoAtencion) =>
    nivel === target ? `${activeRing} z-10 scale-110 opacity-100` : dim;

  return (
    <div className={`flex items-center ${t.gap}`} aria-hidden>
      <span className={`${base} bg-emerald-500 ${active("verde")}`} title="Verde: menos de 48 horas" />
      <span className={`${base} bg-amber-400 ${active("amarillo")}`} title="Amarillo: 48 h a 96 h" />
      <span className={`${base} bg-red-500 ${active("rojo")}`} title="Rojo: más de 96 horas" />
    </div>
  );
}
