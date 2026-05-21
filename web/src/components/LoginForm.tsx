"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { esquemaLogin, type ValoresLogin } from "@/lib/validaciones";

const valoresIniciales: ValoresLogin = {
  email: "",
  password: "",
};

export function LoginForm() {
  const router = useRouter();
  const [errorServidor, setErrorServidor] = useState<string | null>(null);

  return (
    <Formik
      initialValues={valoresIniciales}
      validationSchema={esquemaLogin}
      onSubmit={async (values, { setSubmitting }) => {
        setErrorServidor(null);
        const res = await signIn("credentials", {
          email: values.email,
          password: values.password,
          redirect: false,
        });
        setSubmitting(false);
        if (res?.error) {
          setErrorServidor("Correo o contraseña incorrectos.");
          return;
        }
        router.push("/dashboard");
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
