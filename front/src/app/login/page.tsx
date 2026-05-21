import Link from "next/link";
import { LoginForm } from "@/components/LoginForm";
import { safeNextPath } from "@/lib/safeNextPath";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ registrado?: string; verificar?: string; verificado?: string; correo_aviso?: string; next?: string }>;
}) {
  const { registrado, verificar, verificado, correo_aviso, next } = await searchParams;
  const redirectTo = safeNextPath(next);

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
      <div className="mb-6 w-full max-w-md">
        <Link
          href="/"
          className="text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          ← Volver al inicio
        </Link>
      </div>
      {registrado === "1" && verificar === "1" ? (
        <p
          className="mb-6 w-full max-w-md rounded-lg border border-[#004a33] bg-[#006847] px-4 py-3 text-sm leading-relaxed text-white shadow-[0_12px_32px_-12px_rgb(0_52_41_/_0.55)]"
          role="status"
        >
          <strong className="font-semibold">Registro recibido.</strong> Te enviamos un correo de verificación al
          correo que indicaste. Abre el enlace del mensaje para activar tu cuenta; después podrás iniciar sesión.
          {correo_aviso ? (
            <span className="mt-2 block text-xs text-emerald-100/95">
              Aviso del servidor: {correo_aviso}
            </span>
          ) : null}
        </p>
      ) : registrado === "1" ? (
        <p
          className="mb-6 w-full max-w-md rounded-lg border border-[#004a33] bg-[#006847] px-4 py-3 text-sm leading-relaxed text-white shadow-[0_12px_32px_-12px_rgb(0_52_41_/_0.55)]"
          role="status"
        >
          <strong className="font-semibold">Registro completado.</strong> Revisa tu correo si aún no verificaste la
          cuenta.
        </p>
      ) : null}
      {verificado === "1" ? (
        <p
          className="mb-6 w-full max-w-md rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-50"
          role="status"
        >
          <strong className="font-semibold">Correo verificado.</strong> Ya puedes iniciar sesión.
        </p>
      ) : null}
      <LoginForm redirectTo={redirectTo} />
    </div>
  );
}
