"use client";

import { Formik, Form, Field, type FormikErrors, type FormikHelpers } from "formik";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import type { PosicionMapa } from "@/components/MapaUbicacionReporte";
import { ComboCallesCoyoacan, type CalleCatalogoOpcion } from "@/components/ComboCallesCoyoacan";
import { CP_COYOACAN_CATALOGO, textoColoniasPorCp } from "@/lib/codigosPostalesCoyoacan";
import { comprimirImagenParaReporte } from "@/lib/comprimirImagenCliente";
import { fetchApiCliente } from "@/lib/fetchApiCliente";
import { OPCIONES_TIPO_SERVICIO_FORMULARIO } from "@/lib/tiposServicioUrbano";
import { esquemaNuevoReporte } from "@/lib/validaciones";

const OPCIONES_CP_REPORTE: CalleCatalogoOpcion[] = CP_COYOACAN_CATALOGO.map(({ cp, colonias }) => ({
  id: cp,
  nombre: `${cp} — ${colonias.join(" · ")}`,
}));

const MapaUbicacionReporte = dynamic(() => import("@/components/MapaUbicacionReporte"), {
  ssr: false,
  loading: () => (
    <div className="h-72 w-full animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800" />
  ),
});

type ValoresFormulario = {
  tipoServicio: string;
  descripcion: string;
  codigoPostal: string;
  colonia: string;
  ubicacion: string;
  entreCalle1Id: string;
  entreCalle2Id: string;
  calle: string;
  numeroExterior: string;
  numeroInterior: string;
  latitud?: number;
  longitud?: number;
  fotoAntes: File | null;
};

const valoresIniciales: ValoresFormulario = {
  tipoServicio: "",
  descripcion: "",
  codigoPostal: "",
  colonia: "",
  ubicacion: "",
  entreCalle1Id: "",
  entreCalle2Id: "",
  calle: "",
  numeroExterior: "",
  numeroInterior: "",
  fotoAntes: null,
};

type FieldsProps = {
  ubicacionAutomaticaDesdeMapa: boolean;
  errorServidor: string | null;
  isSubmitting: boolean;
  submitCount: number;
  errors: FormikErrors<ValoresFormulario>;
  values: ValoresFormulario;
  setFieldValue: FormikHelpers<ValoresFormulario>["setFieldValue"];
  calles: CalleCatalogoOpcion[];
  cargandoCalles: boolean;
  errorCalles: string | null;
};

function recogerMensajesValidacion(errors: FormikErrors<ValoresFormulario>): string[] {
  const acc: string[] = [];
  const walk = (o: unknown): void => {
    if (o == null) {
      return;
    }
    if (typeof o === "string") {
      acc.push(o);
      return;
    }
    if (Array.isArray(o)) {
      for (const x of o) {
        walk(x);
      }
      return;
    }
    if (typeof o === "object") {
      for (const v of Object.values(o)) {
        walk(v);
      }
    }
  };
  walk(errors);
  return [...new Set(acc)];
}

/** Una sola vez: si el usuario llegó desde Mapa (?desde=mapa), solicita GPS y propone marcador inicial. */
function GeolocalizarAlAbrirDesdeMapa({
  activo,
  setFieldValue,
  valoresLatLon,
}: {
  activo: boolean;
  setFieldValue: FormikHelpers<ValoresFormulario>["setFieldValue"];
  valoresLatLon: { latitud?: number; longitud?: number };
}) {
  const [mensaje, setMensaje] = useState<string | null>(null);
  const yaSolicito = useRef(false);

  useEffect(() => {
    if (!activo || yaSolicito.current) return;
    const { latitud, longitud } = valoresLatLon;
    if (
      typeof latitud === "number" &&
      typeof longitud === "number" &&
      Number.isFinite(latitud) &&
      Number.isFinite(longitud)
    ) {
      yaSolicito.current = true;
      return;
    }
    yaSolicito.current = true;
    setMensaje("Obteniendo tu ubicación…");
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setMensaje("Tu navegador no permite geolocalización. Marca el punto en el mapa o usa «Usar mi ubicación actual».");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        void setFieldValue("latitud", lat);
        void setFieldValue("longitud", lng);
        setMensaje(
          "Ubicación del dispositivo aplicada como punto inicial. Revísala en el mapa y ajústala si hace falta.",
        );
      },
      () => {
        setMensaje(
          "No se pudo leer tu ubicación. Permite el acceso cuando el navegador lo pida o elige el punto en el mapa.",
        );
      },
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 30_000 },
    );
  }, [activo, setFieldValue, valoresLatLon.latitud, valoresLatLon.longitud]);

  if (!activo || !mensaje) {
    return null;
  }

  const esAdvertencia =
    mensaje.includes("No se pudo") || mensaje.includes("no permite");

  return (
    <p
      className={`text-xs ${
        esAdvertencia
          ? "text-amber-800 dark:text-amber-200"
          : mensaje.includes("Obteniendo")
            ? "text-zinc-600 dark:text-zinc-400"
            : "text-emerald-800 dark:text-emerald-300"
      }`}
      role={esAdvertencia ? "alert" : "status"}
    >
      {mensaje}
    </p>
  );
}

function NuevoReporteFormCampos({
  ubicacionAutomaticaDesdeMapa,
  errorServidor,
  isSubmitting,
  submitCount,
  errors,
  values,
  setFieldValue,
  calles,
  cargandoCalles,
  errorCalles,
}: FieldsProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const avisosEnvioRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!values.fotoAntes) {
      setPreviewUrl(null);
      return;
    }
    const u = URL.createObjectURL(values.fotoAntes);
    setPreviewUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [values.fotoAntes]);

  const posicion: PosicionMapa | null =
    typeof values.latitud === "number" && typeof values.longitud === "number"
      ? { lat: values.latitud, lng: values.longitud }
      : null;

  const mensajesValidacion = submitCount > 0 ? recogerMensajesValidacion(errors) : [];
  const hayAvisosEnvio =
    mensajesValidacion.length > 0 || Boolean(errorServidor);

  useEffect(() => {
    if (!hayAvisosEnvio) {
      return;
    }
    avisosEnvioRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [hayAvisosEnvio, submitCount, errorServidor, mensajesValidacion.length]);

  return (
    <Form className="flex w-full max-w-2xl flex-col gap-5 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Nuevo reporte</h1>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="tipoServicio" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
          Tipo de servicio urbano
        </label>
        <Field
          id="tipoServicio"
          name="tipoServicio"
          as="select"
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-zinc-900 outline-none ring-emerald-600/20 transition focus:border-emerald-600 focus:ring-4 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        >
          <option value="">Selecciona una opción</option>
          {OPCIONES_TIPO_SERVICIO_FORMULARIO.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Field>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="descripcion" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
          Descripción de la problemática
        </label>
        <Field
          id="descripcion"
          name="descripcion"
          as="textarea"
          rows={2}
          className="min-h-0 resize-y rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-zinc-900 outline-none ring-emerald-600/20 transition placeholder:text-zinc-400 focus:border-emerald-600 focus:ring-4 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          placeholder="Explica qué ocurre, desde cuándo o cualquier dato útil para el equipo de servicios."
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
          Foto del incidente (antes) <span className="font-normal text-zinc-500">— obligatoria</span>
        </span>
        <input
          id="fotoAntes"
          name="fotoAntes"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="text-sm text-zinc-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-emerald-700 dark:text-zinc-400"
          onChange={(e) => {
            const f = e.target.files?.[0] ?? null;
            void setFieldValue("fotoAntes", f);
          }}
        />
        {previewUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={previewUrl}
            alt="Vista previa del incidente"
            className="mt-2 max-h-56 w-full rounded-lg border border-zinc-200 object-contain dark:border-zinc-700"
          />
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="codigoPostal" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
          Código postal <span className="font-normal text-zinc-500">(Coyoacán)</span>
        </label>
        <ComboCallesCoyoacan
          id="codigoPostal"
          value={values.codigoPostal}
          onChange={(cp) => {
            void setFieldValue("codigoPostal", cp);
            // Establecer colonia por defecto (primera del catálogo) cuando se selecciona CP
            const entrada = CP_COYOACAN_CATALOGO.find((e) => e.cp === cp);
            const primera = entrada?.colonias?.[0] ?? "";
            void setFieldValue("colonia", primera);
          }}
          calles={OPCIONES_CP_REPORTE}
          disabled={isSubmitting}
          placeholder="Escribe CP o colonia para filtrar…"
        />
        {values.codigoPostal ? (
          <p
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm leading-relaxed text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            role="status"
          >
            <span className="font-medium text-zinc-900 dark:text-zinc-50">Colonias (catálogo): </span>
            {textoColoniasPorCp(values.codigoPostal)}
          </p>
        ) : null}
        {/* Campo oculto para colonia seleccionado por defecto */}
        <input type="hidden" name="colonia" value={values.colonia} />
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Lista completa de códigos postales del Grupo Coyoacán; escribe para localizar uno rápido.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-zinc-800 dark:text-zinc-200">Dirección / referencia</label>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field
            id="calle"
            name="calle"
            type="text"
            placeholder="Calle"
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-zinc-900 outline-none ring-emerald-600/20 transition placeholder:text-zinc-400 focus:border-emerald-600 focus:ring-4 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
          <Field
            id="numeroExterior"
            name="numeroExterior"
            type="text"
            placeholder="Número exterior"
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-zinc-900 outline-none ring-emerald-600/20 transition placeholder:text-zinc-400 focus:border-emerald-600 focus:ring-4 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
          <Field
            id="numeroInterior"
            name="numeroInterior"
            type="text"
            placeholder="Número interior"
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-zinc-900 outline-none ring-emerald-600/20 transition placeholder:text-zinc-400 focus:border-emerald-600 focus:ring-4 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
        <label htmlFor="ubicacion" className="mt-2 text-sm font-medium text-zinc-800 dark:text-zinc-200">
          Referencia adicional <span className="font-normal text-zinc-500">(opcional, ej. frente a paletería)</span>
        </label>
        <Field
          id="ubicacion"
          name="ubicacion"
          type="text"
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-zinc-900 outline-none ring-emerald-600/20 transition placeholder:text-zinc-400 focus:border-emerald-600 focus:ring-4 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          placeholder="Referencia, por ejemplo 'frente a paletería'"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="entreCalle1Id" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            Entre calle <span className="font-normal text-zinc-500">(catálogo Coyoacán)</span>
          </label>
          <ComboCallesCoyoacan
            id="entreCalle1Id"
            value={values.entreCalle1Id}
            onChange={(id) => void setFieldValue("entreCalle1Id", id)}
            calles={calles}
            disabled={isSubmitting || cargandoCalles || calles.length === 0}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="entreCalle2Id" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            Y calle <span className="font-normal text-zinc-500">(catálogo Coyoacán)</span>
          </label>
          <ComboCallesCoyoacan
            id="entreCalle2Id"
            value={values.entreCalle2Id}
            onChange={(id) => void setFieldValue("entreCalle2Id", id)}
            calles={calles}
            disabled={isSubmitting || cargandoCalles || calles.length === 0}
          />
        </div>
      </div>

      {cargandoCalles ? <p className="text-sm text-zinc-500">Cargando calles del catálogo…</p> : null}
      {errorCalles ? (
        <p className="text-sm text-amber-800 dark:text-amber-200" role="alert">
          {errorCalles}
        </p>
      ) : null}

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">Ubicación en el mapa</span>
        <GeolocalizarAlAbrirDesdeMapa
          activo={ubicacionAutomaticaDesdeMapa}
          setFieldValue={setFieldValue}
          valoresLatLon={{ latitud: values.latitud, longitud: values.longitud }}
        />
        <MapaUbicacionReporte
          position={posicion}
          onPositionChange={(p) => {
            void setFieldValue("latitud", p.lat);
            void setFieldValue("longitud", p.lng);
          }}
        />
      </div>

      {(mensajesValidacion.length > 0 || errorServidor) && (
        <div ref={avisosEnvioRef} className="flex flex-col gap-3 scroll-mt-24" tabIndex={-1}>
          {mensajesValidacion.length > 0 ? (
            <div
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
              role="alert"
            >
              <p className="mb-2 font-medium">Revisa lo siguiente antes de enviar:</p>
              <ul className="list-inside list-disc space-y-1">
                {mensajesValidacion.map((msg) => (
                  <li key={msg}>{msg}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {errorServidor ? (
            <p
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
              role="alert"
            >
              {errorServidor}
            </p>
          ) : null}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Comprimiendo y enviando…" : "Enviar reporte"}
        </button>
        <Link
          href="/dashboard/reportes"
          className="inline-flex items-center justify-center rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          Cancelar
        </Link>
      </div>
    </Form>
  );
}

type PropsFormularioReporte = {
  /** Viene desde el mapa (?desde=mapa): proponemos lat/lng con la geolocalización del navegador. */
  ubicacionAutomaticaDesdeMapa?: boolean;
};

export function NuevoReporteForm({ ubicacionAutomaticaDesdeMapa = false }: PropsFormularioReporte) {
  const router = useRouter();
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [calles, setCalles] = useState<CalleCatalogoOpcion[]>([]);
  const [cargandoCalles, setCargandoCalles] = useState(true);
  const [errorCalles, setErrorCalles] = useState<string | null>(null);

  useEffect(() => {
    let cancel = false;
    (async () => {
      setCargandoCalles(true);
      setErrorCalles(null);
      try {
        const res = await fetchApiCliente("/api/catalogos/calles-coyoacan", { cache: "no-store" });
        const data = (await res.json().catch(() => ({}))) as { calles?: CalleCatalogoOpcion[]; error?: string };
        if (cancel) {
          return;
        }
        if (!res.ok) {
          setErrorCalles(typeof data.error === "string" ? data.error : "No se pudo cargar el catálogo de calles.");
          setCalles([]);
          return;
        }
        setCalles(Array.isArray(data.calles) ? data.calles : []);
        if (!data.calles?.length) {
          setErrorCalles(
            "Aún no hay calles en el catálogo. Un administrador debe cargarlas en la base de datos (tabla calle_coyoacan).",
          );
        }
      } catch {
        if (!cancel) {
          setErrorCalles("No se pudo cargar el catálogo de calles.");
          setCalles([]);
        }
      } finally {
        if (!cancel) {
          setCargandoCalles(false);
        }
      }
    })();
    return () => {
      cancel = true;
    };
  }, []);

  return (
    <Formik
      initialValues={valoresIniciales}
      validationSchema={esquemaNuevoReporte}
      onSubmit={async (values, { setSubmitting }) => {
        setErrorServidor(null);
        if (!(values.fotoAntes instanceof File)) {
          setSubmitting(false);
          return;
        }

        try {
          const fotoOptimizada = await comprimirImagenParaReporte(values.fotoAntes);
          if (
            typeof values.latitud !== "number" ||
            typeof values.longitud !== "number" ||
            !Number.isFinite(values.latitud) ||
            !Number.isFinite(values.longitud)
          ) {
            setErrorServidor("Debes marcar la ubicación en el mapa o usar tu ubicación actual antes de enviar.");
            setSubmitting(false);
            return;
          }
          const fd = new FormData();
          fd.append("tipoServicio", values.tipoServicio);
          fd.append("descripcion", values.descripcion);
          fd.append("codigoPostal", values.codigoPostal.trim());
          const ubic = values.ubicacion.trim();
          if (ubic) {
            fd.append("ubicacion", ubic);
          }
          const id1 = values.entreCalle1Id.trim();
          if (id1) {
            fd.append("entreCalle1Id", id1);
          }
          const id2 = values.entreCalle2Id.trim();
          if (id2) {
            fd.append("entreCalle2Id", id2);
          }
          const colonia = values.colonia.trim();
          if (colonia) {
            fd.append("colonia", colonia);
          }
          const calle = values.calle.trim();
          if (calle) {
            fd.append("calle", calle);
          }
          const numExt = values.numeroExterior.trim();
          if (numExt) {
            fd.append("numeroExterior", numExt);
          }
          const numInt = values.numeroInterior.trim();
          if (numInt) {
            fd.append("numeroInterior", numInt);
          }
          fd.append("latitud", String(values.latitud));
          fd.append("longitud", String(values.longitud));
          fd.append("fotoAntes", fotoOptimizada);

          const res = await fetchApiCliente("/api/reportes", {
            method: "POST",
            body: fd,
            signal: AbortSignal.timeout(180_000),
          });
          const data = (await res.json().catch(() => ({}))) as {
            error?: string;
            causa?: string;
            reporte?: { id?: string; numeroConsecutivo?: number };
          };
          if (!res.ok) {
            const parteTecnica = typeof data.causa === "string" && data.causa.trim() ? ` (${data.causa.trim()})` : "";
            setErrorServidor(`${data.error ?? "No se pudo crear el reporte."}${parteTecnica}`);
            return;
          }
          const id = data.reporte?.id;
          const folio = data.reporte?.numeroConsecutivo;
          if (id) {
            const q = typeof folio === "number" ? `?folio=${folio}` : "";
            router.push(`/dashboard/reportes/${id}${q}`);
          } else {
            router.push("/dashboard/reportes");
          }
          router.refresh();
        } catch (e) {
          if (e instanceof Error && e.name === "AbortError") {
            setErrorServidor("El envío tardó demasiado (p. ej. red o ngrok). Reduce el tamaño de la foto o inténtalo de nuevo.");
          } else {
            setErrorServidor("No se pudo completar el envío. Comprueba tu conexión e intenta de nuevo.");
          }
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {({ isSubmitting, submitCount, errors, values, setFieldValue }) => (
        <NuevoReporteFormCampos
          ubicacionAutomaticaDesdeMapa={ubicacionAutomaticaDesdeMapa}
          errorServidor={errorServidor}
          isSubmitting={isSubmitting}
          submitCount={submitCount}
          errors={errors}
          values={values}
          setFieldValue={setFieldValue}
          calles={calles}
          cargandoCalles={cargandoCalles}
          errorCalles={errorCalles}
        />
      )}
    </Formik>
  );
}
