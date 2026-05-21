import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { CerrarSesionButton } from "@/components/CerrarSesionButton";
import { prisma } from "@/lib/prisma";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      nombre: true,
      apellidoPaterno: true,
      apellidoMaterno: true,
      email: true,
      direccion: true,
      telefono: true,
      seccion: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-4 py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Panel</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Hola, {user.nombre} {user.apellidoPaterno}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/"
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Inicio
          </Link>
          <CerrarSesionButton />
        </div>
      </div>

      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Tus datos
        </h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Nombre completo</dt>
            <dd className="mt-0.5 text-sm text-zinc-900 dark:text-zinc-100">
              {user.nombre} {user.apellidoPaterno} {user.apellidoMaterno}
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
            <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Sección</dt>
            <dd className="mt-0.5 text-sm text-zinc-900 dark:text-zinc-100">{user.seccion}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
