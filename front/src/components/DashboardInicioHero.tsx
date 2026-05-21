"use client";



/**

 * Hero de bienvenida del panel: animación con CSS (globales).

 */

export function DashboardInicioHero() {

  return (

    <div className="relative mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-14 sm:py-20">

      <div

        className="su-hero-card relative overflow-hidden rounded-[2rem] border border-zinc-200/90 bg-white/80 px-8 py-14 shadow-[0_25px_70px_-30px_rgba(5,46,22,0.35)] backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/70 dark:shadow-[0_25px_70px_-30px_rgba(0,0,0,0.55)] sm:px-12 sm:py-16"

        aria-label="Bienvenida al panel de Servicios Urbanos"

      >

        <div className="su-hero-glow-ring pointer-events-none absolute inset-0 rounded-[2rem] opacity-70" aria-hidden />



        <div

          className="su-hero-blob su-hero-blob-1 pointer-events-none absolute -left-32 top-0 h-[min(28rem,85vw)] w-[min(28rem,85vw)] rounded-full bg-emerald-400/25 blur-3xl dark:bg-emerald-500/15"

          aria-hidden

        />

        <div

          className="su-hero-blob su-hero-blob-2 pointer-events-none absolute -right-36 bottom-12 h-[min(26rem,80vw)] w-[min(26rem,80vw)] rounded-full bg-teal-400/20 blur-3xl dark:bg-cyan-950/40"

          aria-hidden

        />

        <div

          className="su-hero-blob su-hero-blob-3 pointer-events-none absolute left-1/2 top-1/2 h-64 w-[min(90%,24rem)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime-300/10 blur-3xl dark:bg-emerald-950/30"

          aria-hidden

        />



        <div className="relative z-[1] mx-auto max-w-xl pb-14 text-center sm:pb-16">

          <p className="su-hero-fade-up su-hero-fade-up-1 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-700/90 dark:text-emerald-400/90">

            Grupo Coyoacán · CDMX

          </p>

          <h1 className="su-hero-fade-up su-hero-fade-up-2 mt-5 text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">

            Servicios{" "}

            <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 bg-clip-text text-transparent dark:from-emerald-400 dark:via-teal-300 dark:to-emerald-400">

              Urbanos

            </span>

          </h1>

          <p className="su-hero-fade-up su-hero-fade-up-3 mt-5 text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">

            Coordina el cuidado del entorno desde un mismo panel: reportes, seguimiento y mapa del territorio de

            Coyoacán.

          </p>

          <p className="su-hero-fade-up su-hero-fade-up-4 mt-8 text-sm italic text-zinc-500 dark:text-zinc-500">

            “Espacios más verdes, claros y ordenados para quienes vivimos Coyoacán.”

          </p>

        </div>



        <DecoracionLineaUrbana />

      </div>

    </div>

  );

}



function pineTreeTransform(x: number, scale = 1) {

  return `translate(${x}, 72) scale(${scale})`;

}



/**

 * Lamparitas: base en línea urbana (~y = 72). Halos sincronizan “encendido” en cascada vía delays en CSS.

 */

function Farol({ cx, seqClass }: { cx: number; seqClass: string }) {

  return (

    <g transform={`translate(${cx}, 72)`} fill="none">

      <line className="su-hero-lamp-post" x1={0} y1={0} x2={0} y2={-30} strokeWidth={2} strokeLinecap="round" />

      <ellipse className="su-hero-lamp-arm-top" cx={0} cy={-30} rx={9} ry={4} strokeWidth={1} />

      <circle className={`su-hero-lamp-core ${seqClass}`} cx={0} cy={-38} r={4} />

      <circle className={`su-hero-lamp-halo ${seqClass}`} cx={0} cy={-38} r={14} />

    </g>

  );

}



/** Pino estilizado (tres niveles); pie en origen tras translate exterior. */

function PinoInterior({ claseSway }: { claseSway: string }) {

  return (

    <g className={claseSway}>

      <path className="su-hero-tree-tier" d="M0 -54 L-26 -17 L26 -17 Z" fill="currentColor" fillOpacity={0.82} />

      <path className="su-hero-tree-tier" d="M0 -40 L-20 -13 L20 -13 Z" fill="currentColor" fillOpacity={0.92} />

      <path className="su-hero-tree-tier" d="M0 -29 L-15 -10 L15 -10 Z" fill="currentColor" fillOpacity={1} />

      <rect className="su-hero-tree-trunk" x={-3} y={-12} width={6} height={12} rx={1} ry={1} />

    </g>

  );

}



function DecoracionLineaUrbana() {

  return (

    <svg

      className="su-hero-svg pointer-events-none absolute bottom-0 left-0 right-0 h-24 w-full text-emerald-700 dark:text-emerald-400 [&_.su-hero-tree-trunk]:fill-[rgb(78_121_93)] [&_.su-hero-tree-trunk]:dark:fill-[rgb(45_112_71)]"

      preserveAspectRatio="none"

      viewBox="0 0 800 96"

      aria-hidden

    >

      <g opacity={0.92} stroke="none">

        <g transform={pineTreeTransform(96, 0.92)} className="text-emerald-800 dark:text-emerald-400">

          <PinoInterior claseSway="su-hero-pine-sway" />

        </g>

        <g transform={pineTreeTransform(706, 0.74)} className="text-emerald-800 dark:text-emerald-400">

          <PinoInterior claseSway="su-hero-pine-sway su-hero-pine-sway--delayed" />

        </g>

      </g>



      <path

        className="su-hero-svg-stroke"

        d="M0 72 L120 72 L140 48 L180 48 L200 72 L320 72 L360 40 L400 40 L420 72 L560 72 L600 52 L640 52 L660 72 L800 72"

        fill="none"

        stroke="currentColor"

        strokeWidth="1.5"

        strokeLinecap="round"

        strokeLinejoin="round"

      />



      <g opacity={1} stroke="none" className="text-amber-100">

        <Farol cx={174} seqClass="su-hero-lamp-seq-a" />

        <Farol cx={348} seqClass="su-hero-lamp-seq-b" />

        <Farol cx={512} seqClass="su-hero-lamp-seq-c" />

        <Farol cx={678} seqClass="su-hero-lamp-seq-d" />

      </g>



      <circle className="su-hero-svg-dot su-hero-svg-dot--1" cx="200" cy="58" r="3" fill="currentColor" />

      <circle className="su-hero-svg-dot su-hero-svg-dot--2" cx="520" cy="58" r="3" fill="currentColor" />

      <circle className="su-hero-svg-dot su-hero-svg-dot--3" cx="660" cy="58" r="3" fill="currentColor" />

    </svg>

  );

}

