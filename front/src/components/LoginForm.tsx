"use client";

/**
 * Inicio de sesión: estado y envío con **Formik**; validación del lado del cliente con **Yup** (`esquemaLogin`).
 */
import { Formik, Form, Field, ErrorMessage } from "formik";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { fetchApiCliente } from "@/lib/fetchApiCliente";
import { esquemaLogin, type ValoresLogin } from "@/lib/validaciones";

const valoresIniciales: ValoresLogin = {
  email: "",
  password: "",
};

type LoginFormProps = {
  /** Ruta interna ya validada (p. ej. seguimiento tras escanear QR). */
  redirectTo?: string | null;
};

export function LoginForm({ redirectTo = null }: LoginFormProps) {
  const router = useRouter();
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [pendienteVerificacion, setPendienteVerificacion] = useState(false);
  const [emailParaReenvio, setEmailParaReenvio] = useState("");
  const [mensajeReenvio, setMensajeReenvio] = useState<string | null>(null);
  const [reenviando, setReenviando] = useState(false);

  async function reenviarVerificacion() {
    if (!emailParaReenvio.trim()) return;
    setReenviando(true);
    setMensajeReenvio(null);
    try {
      const res = await fetchApiCliente("/api/reenviar-verificacion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailParaReenvio.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { mensaje?: string; avisoCorreo?: string };
      const base =
        typeof data.mensaje === "string"
          ? data.mensaje
          : res.ok
            ? "Si la cuenta está pendiente, recibirás un nuevo correo."
            : "No se pudo enviar el correo.";
      setMensajeReenvio(
        typeof data.avisoCorreo === "string" ? `${base} (${data.avisoCorreo})` : base,
      );
    } catch {
      setMensajeReenvio("No se pudo contactar al servidor. Intenta más tarde.");
    } finally {
      setReenviando(false);
    }
  }

  return (
    <Formik
      initialValues={valoresIniciales}
      validationSchema={esquemaLogin}
      onSubmit={async (values, { setSubmitting }) => {
        setErrorServidor(null);
        setPendienteVerificacion(false);
        setMensajeReenvio(null);
        const res = await fetchApiCliente("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string; code?: string };
        setSubmitting(false);
        if (!res.ok) {
          if (data.code === "EMAIL_NOT_VERIFIED") {
            setPendienteVerificacion(true);
            setEmailParaReenvio(values.email.trim());
          }
          setErrorServidor(data.error ?? "Correo o contraseña incorrectos.");
          return;
        }
        router.push(redirectTo ?? "/dashboard");
        router.refresh();
      }}
    >
      {({ isSubmitting }) => (
        <Form className="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Iniciar sesión
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Accede con tu correo y contraseña.
            </p>
          </div>

          {errorServidor ? (
            <p
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
              role="alert"
            >
              {errorServidor}
            </p>
          ) : null}

          {pendienteVerificacion ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-3 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
              <p className="font-medium">Cuenta sin verificar</p>
              <p className="mt-1 text-xs leading-relaxed opacity-95">
                Revisa tu bandeja y la carpeta de spam. Si no llegó el correo, puedes solicitar otro enlace.
              </p>
              <button
                type="button"
                disabled={reenviando || !emailParaReenvio}
                onClick={() => void reenviarVerificacion()}
                className="mt-3 inline-flex rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-950 transition hover:bg-amber-100 disabled:opacity-60 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-50 dark:hover:bg-amber-900"
              >
                {reenviando ? "Enviando…" : "Reenviar correo de verificación"}
              </button>
              {mensajeReenvio ? (
                <p className="mt-2 text-xs text-amber-900 dark:text-amber-200" role="status">
                  {mensajeReenvio}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Correo electrónico
            </label>
            <Field
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-zinc-900 outline-none ring-emerald-600/20 transition placeholder:text-zinc-400 focus:border-emerald-600 focus:ring-4 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              placeholder="tu@correo.com"
            />
            <ErrorMessage name="email" component="p" className="text-sm text-red-600 dark:text-red-400" />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Contraseña
            </label>
            <Field
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-zinc-900 outline-none ring-emerald-600/20 transition focus:border-emerald-600 focus:ring-4 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
            <ErrorMessage name="password" component="p" className="text-sm text-red-600 dark:text-red-400" />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-1 inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Entrando…" : "Entrar"}
          </button>

          <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
            ¿No tienes cuenta?{" "}
            <Link href="/registro" className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
              Regístrate
            </Link>
          </p>
        </Form>
      )}
    </Formik>
  );
}
