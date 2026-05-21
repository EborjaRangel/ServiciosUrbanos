import Link from "next/link";

import { CambiarContrasenaPerfilForm } from "@/components/CambiarContrasenaPerfilForm";
import { getUsuarioActual, nombreCompletoDesdeUsuario } from "@/lib/usuario";

export default async function PerfilPage() {
  const user = await getUsuarioActual();
  if (!user) {
    return null;
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Perfil</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Tus datos de registro.</p>
        </div>
        <Link
          href="/dashboard"
          className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          Volver al panel
        </Link>
      </div>

      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Tus datos
        </h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Nombre completo</dt>
            <dd className="mt-0.5 text-sm text-zinc-900 dark:text-zinc-100">
              {nombreCompletoDesdeUsuario(user)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Correo</dt>
            <dd className="mt-0.5 text-sm text-zinc-900 dark:text-zinc-100">{user.email}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Dirección</dt>
            <dd className="mt-0.5 text-sm text-zinc-900 dark:text-zinc-100">{user.direccion}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Teléfono</dt>
            <dd className="mt-0.5 text-sm text-zinc-900 dark:text-zinc-100">{user.telefono}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Código postal</dt>
            <dd className="mt-0.5 text-sm text-zinc-900 dark:text-zinc-100">{user.codigoPostal}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Colonia</dt>
            <dd className="mt-0.5 text-sm text-zinc-900 dark:text-zinc-100">{user.colonia}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Sección electoral</dt>
            <dd className="mt-0.5 text-sm text-zinc-900 dark:text-zinc-100">
              Sección electoral {String(user.seccion).padStart(4, "0")} — Coyoacán
            </dd>
          </div>
        </dl>
      </section>

      <CambiarContrasenaPerfilForm />
    </div>
  );
}
