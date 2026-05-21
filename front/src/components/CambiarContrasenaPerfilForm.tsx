"use client";

import { useState } from "react";

import { IconPalomitaCirculo } from "@/components/IconPalomitaCirculo";
import { fetchApiCliente } from "@/lib/fetchApiCliente";

export function CambiarContrasenaPerfilForm() {
  const [contrasenaActual, setContrasenaActual] = useState("");
  const [password, setPassword] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const [mensajeOk, setMensajeOk] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    setError(null);
    setMensajeOk(null);

    const p = password.trim();
    const c = confirmarContrasena.trim();
    const a = contrasenaActual;

    if (p.length < 6) {
      setError("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (p !== c) {
      setError("La confirmación no coincide con la nueva contraseña.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetchApiCliente("/api/users/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contrasenaActual: a,
          password: p,
          confirmarContrasena: c,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "No se pudo actualizar la contraseña.");
        return;
      }
      setContrasenaActual("");
      setPassword("");
      setConfirmarContrasena("");
      setMensajeOk("Contraseña actualizada. En el próximo inicio de sesión usa la nueva.");
    } catch {
      setError("No se pudo completar la petición. Revisa tu conexión e intenta de nuevo.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        Cambiar contraseña
      </h2>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Indica tu contraseña actual y la nueva dos veces. Así podrás entrar al sistema la próxima vez con datos
        actualizados.
      </p>
      <form onSubmit={onSubmit} className="mt-4 flex max-w-md flex-col gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="perfil-cont-actual" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            Contraseña actual
          </label>
          <input
            id="perfil-cont-actual"
            name="contrasenaActual"
            type="password"
            autoComplete="current-password"
            required
            value={contrasenaActual}
            onChange={(ev) => setContrasenaActual(ev.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="perfil-cont-nueva" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            Nueva contraseña
          </label>
          <input
            id="perfil-cont-nueva"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={password}
            onChange={(ev) => setPassword(ev.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="perfil-cont-confirm" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            Confirmar nueva contraseña
          </label>
          <input
            id="perfil-cont-confirm"
            name="confirmarContrasena"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={confirmarContrasena}
            onChange={(ev) => setConfirmarContrasena(ev.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
        {error ? (
          <p className="text-sm text-red-700 dark:text-red-300" role="alert">
            {error}
          </p>
        ) : null}
        {mensajeOk ? (
          <div
            className="flex gap-3 rounded-xl border border-emerald-200 bg-emerald-50/95 px-4 py-3 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-50"
            role="status"
          >
            <IconPalomitaCirculo className="mt-0.5 h-9 w-9 shrink-0 text-emerald-700 dark:text-emerald-300" />
            <p className="flex-1 text-sm leading-relaxed">{mensajeOk}</p>
          </div>
        ) : null}
        <button
          type="submit"
          disabled={submitting}
          className="mt-1 inline-flex w-fit items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Guardando…" : "Guardar nueva contraseña"}
        </button>
      </form>
    </section>
  );
}
