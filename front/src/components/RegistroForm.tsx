"use client";

/**
 * Registro: estado y envío con **Formik**; validación del lado del cliente con **Yup** (`esquemaRegistro`).
 */
import { Formik, Form, Field, ErrorMessage } from "formik";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CP_COYOACAN_CATALOGO, textoColoniasPorCp } from "@/lib/codigosPostalesCoyoacan";
import { fetchApiCliente } from "@/lib/fetchApiCliente";
import { textoColoniasPorSeccion } from "@/lib/seccionColoniasCoyoacan";
import { SECCIONES_COYOACAN } from "@/lib/seccionesCoyoacan";
import { esquemaRegistro, type ValoresRegistro } from "@/lib/validaciones";

const valoresIniciales: ValoresRegistro = {
  nombre: "",
  apellidoPaterno: "",
  apellidoMaterno: "",
  email: "",
  direccion: "",
  telefono: "",
  codigoPostal: "",
  seccion: "",
  password: "",
  confirmarContrasena: "",
};

const inputClass =
  "rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-zinc-900 outline-none ring-emerald-600/20 transition placeholder:text-zinc-400 focus:border-emerald-600 focus:ring-4 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

const selectClass =
  "cursor-pointer rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-zinc-900 outline-none ring-emerald-600/20 transition focus:border-emerald-600 focus:ring-4 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

const labelClass = "text-sm font-medium text-zinc-800 dark:text-zinc-200";

export function RegistroForm() {
  const router = useRouter();
  const [errorServidor, setErrorServidor] = useState<string | null>(null);

  return (
    <Formik
      initialValues={valoresIniciales}
      validationSchema={esquemaRegistro}
      onSubmit={async (values, { setSubmitting }) => {
        setErrorServidor(null);
        try {
          const res = await fetchApiCliente("/api/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(values),
          });
          const raw = await res.text();
          let data: { error?: string } = {};
          if (raw) {
            try {
              data = JSON.parse(raw) as { error?: string };
            } catch {
              data = {};
            }
          }

          if (!res.ok) {
            let msg =
              typeof data.error === "string" && data.error.length > 0
                ? data.error
                : `No se pudo completar el registro (código ${res.status}).`;

            if (
              res.status === 409 &&
              (data as { code?: string }).code === "EMAIL_ALREADY_REGISTERED"
            ) {
              msg =
                typeof data.error === "string" && data.error.length > 0
                  ? data.error
                  : "Este correo ya está registrado. Usa otro correo o inicia sesión.";
            }

            if (res.status === 500 && msg === "Error al registrar") {
              msg =
                "Error al registrar en el servidor. Suele deberse a la base de datos: confirma que PostgreSQL está encendido, que `DATABASE_URL` en el back es correcta y que ejecutaste las migraciones (`npx prisma migrate deploy` en la carpeta back).";
            }

            setErrorServidor(msg);
            return;
          }

          const avisoCorreo =
            typeof (data as { avisoCorreo?: string }).avisoCorreo === "string"
              ? (data as { avisoCorreo: string }).avisoCorreo
              : "";
          const qs = new URLSearchParams({ registrado: "1", verificar: "1" });
          if (avisoCorreo) {
            qs.set("correo_aviso", avisoCorreo.slice(0, 200));
          }
          router.replace(`/login?${qs.toString()}`);
          router.refresh();
        } catch {
          setErrorServidor(
            "No se pudo enviar el formulario. Comprueba tu conexión, recarga la página e intenta de nuevo.",
          );
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {({ isSubmitting, values }) => (
        <Form className="flex w-full max-w-2xl flex-col gap-6 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Crear cuenta
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Completa tus datos. Te enviaremos un correo con un enlace para activar tu cuenta.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="nombre" className={labelClass}>
                Nombre
              </label>
              <Field id="nombre" name="nombre" type="text" className={inputClass} autoComplete="given-name" />
              <ErrorMessage name="nombre" component="p" className="text-sm text-red-600 dark:text-red-400" />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="apellidoPaterno" className={labelClass}>
                Apellido paterno
              </label>
              <Field
                id="apellidoPaterno"
                name="apellidoPaterno"
                type="text"
                className={inputClass}
                autoComplete="family-name"
              />
              <ErrorMessage
                name="apellidoPaterno"
                component="p"
                className="text-sm text-red-600 dark:text-red-400"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="apellidoMaterno" className={labelClass}>
                Apellido materno
              </label>
              <Field
                id="apellidoMaterno"
                name="apellidoMaterno"
                type="text"
                className={inputClass}
                autoComplete="additional-name"
              />
              <ErrorMessage
                name="apellidoMaterno"
                component="p"
                className="text-sm text-red-600 dark:text-red-400"
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="email" className={labelClass}>
                Correo electrónico
              </label>
              <Field id="email" name="email" type="email" className={inputClass} autoComplete="email" />
              <ErrorMessage name="email" component="p" className="text-sm text-red-600 dark:text-red-400" />
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="direccion" className={labelClass}>
                Dirección
              </label>
              <Field
                id="direccion"
                name="direccion"
                type="text"
                className={inputClass}
                autoComplete="street-address"
              />
              <ErrorMessage name="direccion" component="p" className="text-sm text-red-600 dark:text-red-400" />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="telefono" className={labelClass}>
                Teléfono
              </label>
              <Field id="telefono" name="telefono" type="tel" className={inputClass} autoComplete="tel" />
              <ErrorMessage name="telefono" component="p" className="text-sm text-red-600 dark:text-red-400" />
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="codigoPostal" className={labelClass}>
                Código postal (Coyoacán)
              </label>
              <Field id="codigoPostal" name="codigoPostal" as="select" className={selectClass}>
                <option value="">Selecciona un código postal…</option>
                {CP_COYOACAN_CATALOGO.map(({ cp }) => (
                  <option key={cp} value={cp}>
                    {cp}
                  </option>
                ))}
              </Field>
              {values.codigoPostal ? (
                <p
                  className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm leading-relaxed text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                  role="status"
                >
                  <span className="font-medium text-zinc-900 dark:text-zinc-50">Colonia: </span>
                  {textoColoniasPorCp(values.codigoPostal)}
                </p>
              ) : null}
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Solo códigos postales del Grupo Coyoacán. La colonia se muestra según el catálogo (referencia
                territorial).
              </p>
              <ErrorMessage name="codigoPostal" component="p" className="text-sm text-red-600 dark:text-red-400" />
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="seccion" className={labelClass}>
                Sección electoral (Coyoacán)
              </label>
              <Field id="seccion" name="seccion" as="select" className={selectClass}>
                <option value="">Selecciona una sección…</option>
                {SECCIONES_COYOACAN.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Field>
              {values.seccion ? (
                <p
                  className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm leading-relaxed text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                  role="status"
                >
                  <span className="font-medium text-zinc-900 dark:text-zinc-50">
                    Colonia(s) en esta sección electoral:{" "}
                  </span>
                  {textoColoniasPorSeccion(values.seccion) || "—"}
                </p>
              ) : null}
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Catálogo de 403 secciones electorales de la demarcación.
              </p>
              <ErrorMessage name="seccion" component="p" className="text-sm text-red-600 dark:text-red-400" />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className={labelClass}>
                Contraseña
              </label>
              <Field id="password" name="password" type="password" className={inputClass} autoComplete="new-password" />
              <ErrorMessage name="password" component="p" className="text-sm text-red-600 dark:text-red-400" />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="confirmarContrasena" className={labelClass}>
                Confirmar contraseña
              </label>
              <Field
                id="confirmarContrasena"
                name="confirmarContrasena"
                type="password"
                className={inputClass}
                autoComplete="new-password"
              />
              <ErrorMessage
                name="confirmarContrasena"
                component="p"
                className="text-sm text-red-600 dark:text-red-400"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Registrando…" : "Registrarme"}
            </button>
            {errorServidor ? (
              <p
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
                role="alert"
              >
                {errorServidor}
              </p>
            ) : null}
          </div>

          <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
            ¿Ya tienes cuenta?{" "}
            <Link href="/login" className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
              Inicia sesión
            </Link>
          </p>
        </Form>
      )}
    </Formik>
  );
}
