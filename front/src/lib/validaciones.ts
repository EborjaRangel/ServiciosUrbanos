import * as Yup from "yup";

import { CP_COYOACAN_VALORES } from "./codigosPostalesCoyoacan";
import { SECCIONES_COYOACAN_VALORES } from "./seccionesCoyoacan";

/**
 * Esquemas Yup para usar como `validationSchema` en Formik (login, registro, reportes).
 * @see https://formik.org/docs/guides/validation#validationschema-and-yup
 */

export const esquemaRegistro = Yup.object({
  nombre: Yup.string()
    .trim()
    .required("El nombre es obligatorio")
    .max(100, "Máximo 100 caracteres"),
  apellidoPaterno: Yup.string()
    .trim()
    .min(1, "El apellido paterno es obligatorio")
    .max(100, "Máximo 100 caracteres"),
  apellidoMaterno: Yup.string()
    .trim()
    .min(1, "El apellido materno es obligatorio")
    .max(100, "Máximo 100 caracteres"),
  email: Yup.string()
    .trim()
    .email("Correo electrónico no válido")
    .required("El correo electrónico es obligatorio"),
  direccion: Yup.string()
    .trim()
    .min(1, "La dirección es obligatoria")
    .max(500, "Máximo 500 caracteres"),
  telefono: Yup.string()
    .trim()
    .required("El teléfono es obligatorio")
    .max(30, "Máximo 30 caracteres")
    .test("min-digitos", "El teléfono debe tener al menos 8 dígitos", (v) =>
      (v ?? "").replace(/\D/g, "").length >= 8,
    ),
  codigoPostal: Yup.string()
    .trim()
    .required("Elige un código postal")
    .oneOf(CP_COYOACAN_VALORES, "Código postal no válido para Coyoacán"),
  seccion: Yup.string()
    .trim()
    .required("Elige tu sección electoral")
    .oneOf(SECCIONES_COYOACAN_VALORES, "Debe ser una sección electoral válida de Coyoacán"),
  password: Yup.string()
    .min(6, "La contraseña debe tener al menos 6 caracteres")
    .required("La contraseña es obligatoria"),
  confirmarContrasena: Yup.string()
    .oneOf([Yup.ref("password")], "Las contraseñas no coinciden")
    .required("Confirma tu contraseña"),
});

export const esquemaLogin = Yup.object({
  email: Yup.string()
    .trim()
    .email("Correo electrónico no válido")
    .required("El correo electrónico es obligatorio"),
  password: Yup.string()
    .min(6, "La contraseña debe tener al menos 6 caracteres")
    .required("La contraseña es obligatoria"),
});

import { CODIGOS_TIPO_SERVICIO_URBANO } from "./tiposServicioUrbano";

export const esquemaNuevoReporte = Yup.object({
  tipoServicio: Yup.string()
    .oneOf([...CODIGOS_TIPO_SERVICIO_URBANO], "Elige un tipo de servicio")
    .required("El tipo de servicio es obligatorio"),
  descripcion: Yup.string()
    .trim()
    .min(1, "Describe la problemática")
    .max(5000, "Máximo 5000 caracteres")
    .required("La descripción es obligatoria"),
  codigoPostal: Yup.string()
    .trim()
    .required("Elige un código postal")
    .oneOf(CP_COYOACAN_VALORES, "Código postal no válido para Coyoacán"),
  ubicacion: Yup.string()
    .trim()
    .max(500, "Máximo 500 caracteres")
    .optional()
    .transform((v) => (v === "" ? undefined : v)),
  calle: Yup.string()
    .trim()
    .max(200, "Máximo 200 caracteres")
    .optional()
    .transform((v) => (v === "" ? undefined : v)),
  numeroExterior: Yup.string()
    .trim()
    .max(30, "Máximo 30 caracteres")
    .optional()
    .transform((v) => (v === "" ? undefined : v)),
  numeroInterior: Yup.string()
    .trim()
    .max(30, "Máximo 30 caracteres")
    .optional()
    .transform((v) => (v === "" ? undefined : v)),
  entreCalle1Id: Yup.string()
    .trim()
    .optional()
    .transform((v) => (v === "" ? undefined : v)),
  entreCalle2Id: Yup.string()
    .trim()
    .optional()
    .transform((v) => (v === "" ? undefined : v)),
  latitud: Yup.number()
    .typeError("Marca la ubicación en el mapa o usa tu ubicación")
    .required("La ubicación geográfica es obligatoria")
    .test("finite", "Marca la ubicación en el mapa o usa tu ubicación", (v) => typeof v === "number" && Number.isFinite(v))
    .min(-90)
    .max(90),
  longitud: Yup.number()
    .typeError("Marca la ubicación en el mapa o usa tu ubicación")
    .required("La ubicación geográfica es obligatoria")
    .test("finite", "Marca la ubicación en el mapa o usa tu ubicación", (v) => typeof v === "number" && Number.isFinite(v))
    .min(-180)
    .max(180),
  fotoAntes: Yup.mixed<File>()
    .required("Sube una foto que muestre la problemática")
    .test("file", "Selecciona una imagen", (v) => v instanceof File)
    .test("size", "La foto no puede superar 5 MB", (v) => !(v instanceof File) || v.size <= 5 * 1024 * 1024)
    .test("type", "Usa JPG, PNG o WebP", (v) => !(v instanceof File) || /^image\/(jpeg|png|webp)$/i.test(v.type)),
}).test("calles-distintas", "Entre calle y y calle deben ser distintas", (vals) => {
  const a = vals.entreCalle1Id;
  const b = vals.entreCalle2Id;
  if (!a || !b) {
    return true;
  }
  return a !== b;
});

export type ValoresRegistro = Yup.InferType<typeof esquemaRegistro>;
export type ValoresLogin = Yup.InferType<typeof esquemaLogin>;
export type ValoresNuevoReporte = Yup.InferType<typeof esquemaNuevoReporte>;
