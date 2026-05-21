import Link from "next/link";

async function verificarTokenEnBack(token: string): Promise<{
  ok: boolean;
  status: number;
  mensaje: string;
  yaVerificada?: boolean;
}> {
  const back = process.env.BACK_URL;
  if (!back) {
    return {
      ok: false,
      status: 500,
      mensaje: "El servidor no está configurado (falta BACK_URL en el front).",
    };
  }

  const qs = new URLSearchParams({ token });
  let res: Response;
  try {
    res = await fetch(`${back}/auth/verify-email?${qs}`, { cache: "no-store" });
  } catch {
    return {
      ok: false,
      status: 503,
      mensaje: "No hubo respuesta del servidor. Comprueba que el backend esté en ejecución.",
    };
  }

  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    mensaje?: string;
    yaVerificada?: boolean;
  };

  const mensaje =
    typeof data.mensaje === "string"
      ? data.mensaje
      : typeof data.error === "string"
        ? data.error
        : res.ok
          ? "Cuenta verificada."
          : "No se pudo verificar la cuenta.";

  return {
    ok: res.ok,
    status: res.status,
    mensaje,
    yaVerificada: data.yaVerificada === true,
  };
}

export async function VerificarCuentaResultado({ token }: { token: string }) {
  if (!token) {
    return (
      <div
        className="w-full max-w-md rounded-2xl border border-amber-200 bg-amber-50 px-6 py-8 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-50"
        role="alert"
      >
        <h1 className="text-lg font-semibold">Enlace incompleto</h1>
        <p className="mt-2">
          Abre el enlace completo que recibiste por correo o solicita uno nuevo desde{" "}
          <Link href="/login" className="font-medium underline">
            iniciar sesión
          </Link>
          .
        </p>
      </div>
    );
  }

  const resultado = await verificarTokenEnBack(token);
  const exito = resultado.ok;

  return (
    <div
      className={`w-full max-w-md rounded-2xl border px-6 py-8 text-sm shadow-sm ${
        exito
          ? "border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-50"
          : "border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-100"
      }`}
      role="status"
    >
      <h1 className="text-lg font-semibold">{exito ? "Cuenta verificada" : "No se pudo verificar"}</h1>
      <p className="mt-2 leading-relaxed">{resultado.mensaje}</p>
      {resultado.yaVerificada ? (
        <p className="mt-2 text-xs opacity-90">Puedes iniciar sesión con normalidad.</p>
      ) : null}
      <p className="mt-6">
        <Link
          href={exito ? "/login?verificado=1" : "/login"}
          className="inline-flex rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
        >
          {exito ? "Ir a iniciar sesión" : "Volver a iniciar sesión"}
        </Link>
      </p>
    </div>
  );
}
