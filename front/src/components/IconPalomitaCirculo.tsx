/**
 * Ícono decorativo “éxito”: palomita dentro de un círculo (sobre fondo oscuro/contrastado).
 */
export function IconPalomitaCirculo({ className }: { className?: string }) {
  return (
    <svg
      className={className ?? "h-10 w-10 shrink-0"}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <circle cx="20" cy="20" r="17.25" stroke="currentColor" strokeWidth="2" fill="rgb(255 255 255 / 0.12)" />
      <path
        d="M12 21.25 17.65 26.42 29.42 13.92"
        stroke="currentColor"
        strokeWidth="2.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
