"use client";

import { useRouter } from "next/navigation";

import { fetchApiCliente } from "@/lib/fetchApiCliente";

type Props = {
  className?: string;
};

export function CerrarSesionButton({ className }: Props) {
  const router = useRouter();
  const base =
    "rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-300 dark:bg-white dark:text-zinc-800 dark:hover:bg-zinc-50";

  return (
    <button
      type="button"
      onClick={async () => {
        await fetchApiCliente("/api/logout", { method: "POST" });
        router.push("/");
        router.refresh();
      }}
      className={className ? `${base} ${className}` : base}
    >
      Cerrar sesión
    </button>
  );
}
