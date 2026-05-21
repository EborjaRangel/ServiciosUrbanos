import * as Yup from "yup";

import { AREA_ALCALDIA_COYOACAN_VALORES } from "./areasAlcaldiaCoyoacan.js";
import { CP_COYOACAN_VALORES } from "./codigosPostalesCoyoacan.js";
import { SECCIONES_COYOACAN_VALORES } from "./seccionesCoyoacan.js";

export const esquemaRegistro = Yup.object({
  nombre: Yup.string().trim().required("El nombre es obligatorio").max(100),
  apellidoPaterno: Yup.string().trim().min(1).max(100).required(),
  apellidoMaterno: Yup.string().trim().min(1).max(100).required(),
  email: Yup.string().trim().email().required("El correo electrónico es obligatorio"),
  direccion: Yup.string().trim().min(1).max(500).required(),
  telefono: Yup.string()
    .trim()
    .required("El teléfono es obligatorio")
    .max(30)
    .test("min-digitos", "El teléfono debe tener al menos 8 dígitos", (v) =>
      (v ?? "").replace(/\D/g, "").length >= 8,
    ),
  codigoPostal: Yup.string()
    .trim()
    .required()
    .oneOf(CP_COYOACAN_VALORES, "Código postal no válido para Coyoacán"),
  seccion: Yup.string()
    .trim()
    .required()
    .oneOf(SECCIONES_COYOACAN_VALORES, "Sección no válida para Coyoacán"),
  password: Yup.string()
    .min(6, "La contraseña debe tener al menos 6 caracteres")
    .required("La contraseña es obligatoria"),
  confirmarContrasena: Yup.string()
    .oneOf([Yup.ref("password")], "Las contraseñas no coinciden")
    .required(),
});

export const esquemaLogin = Yup.object({
  email: Yup.string().trim().email().required("El correo electrónico es obligatorio"),
  password: Yup.string()
    .min(6, "La contraseña debe tener al menos 6 caracteres")
    .required("La contraseña es obligatoria"),
});

/** Cambiar contraseña autenticado: verifica contraseña actual y exige repetición igual a la nueva. */
export const esquemaCambiarContrasena = Yup.object({
  contrasenaActual: Yup.string()
    .min(6, "La contraseña actual debe tener al menos 6 caracteres")
    .required("Indica tu contraseña actual"),
  password: Yup.string()
    .min(6, "La nueva contraseña debe tener al menos 6 caracteres")
    .required("La nueva contraseña es obligatoria"),
  confirmarContrasena: Yup.string()
    .oneOf([Yup.ref("password")], "La confirmación no coincide con la nueva contraseña")
    .required("Confirma la nueva contraseña"),
}).test(
  "distinta-no-actual",
  "La nueva contraseña debe ser distinta a la actual",
  (vals) =>
    vals == null ||
    typeof vals.password !== "string" ||
    typeof vals.contrasenaActual !== "string" ||
    vals.password !== vals.contrasenaActual,
);

const TIPOS_SERVICIO_URBANO = [
  "PODA_ARBOLES",
  "DESAZOLVE_COLADERAS",
  "BACHEO",
  "REPARACION_LUMINARIA",
  "BALIZAMIENTO",
  "FUGA_AGUA",
  "PIPA_AGUA",
] as const;

export const esquemaCamposCrearReporte = Yup.object({
  tipoServicio: Yup.string()
    .oneOf([...TIPOS_SERVICIO_URBANO], "Tipo de servicio no válido")
    .required("El tipo de servicio es obligatorio"),
  descripcion: Yup.string().trim().min(1, "Describe la problemática").max(5000).required(),
  codigoPostal: Yup.string()
    .trim()
    .required("Elige un código postal")
    .oneOf(CP_COYOACAN_VALORES, "Código postal no válido para Coyoacán"),
  ubicacion: Yup.string().trim().max(500).optional().transform((v) => (v === "" ? undefined : v)),
  colonia: Yup.string().trim().max(200).optional().transform((v) => (v === "" ? undefined : v)),
  calle: Yup.string().trim().max(200).optional().transform((v) => (v === "" ? undefined : v)),
  numeroExterior: Yup.string().trim().max(30).optional().transform((v) => (v === "" ? undefined : v)),
  numeroInterior: Yup.string().trim().max(30).optional().transform((v) => (v === "" ? undefined : v)),
  entreCalle1Id: Yup.string().trim().optional().transform((v) => (v === "" ? undefined : v)),
  entreCalle2Id: Yup.string().trim().optional().transform((v) => (v === "" ? undefined : v)),
  latitud: Yup.number()
    .typeError("Indica la ubicación en el mapa")
    .test("finite", "Indica la ubicación en el mapa", Number.isFinite)
    .min(-90)
    .max(90)
    .required("La latitud es obligatoria"),
  longitud: Yup.number()
    .typeError("Indica la ubicación en el mapa")
    .test("finite", "Indica la ubicación en el mapa", Number.isFinite)
    .min(-180)
    .max(180)
    .required("La longitud es obligatoria"),
}).test("calles-distintas", "Entre calle y y calle deben ser distintas", (vals) => {
  const a = vals.entreCalle1Id;
  const b = vals.entreCalle2Id;
  if (!a || !b) {
    return true;
  }
  return a !== b;
});

export const CUADRILLAS_ATENCION_VALORES = [
  "Cuadrilla 1",
  "Cuadrilla 2",
  "Cuadrilla 3",
  "Cuadrilla 4",
  "Cuadrilla 5",
  "Cuadrilla 6",
  "Cuadrilla 7",
  "Cuadrilla 8",
  "Cuadrilla 9",
  "Cuadrilla 10",
] as const;

export function cuadrillaAtencionValida(raw: string): raw is (typeof CUADRILLAS_ATENCION_VALORES)[number] {
  const v = raw.trim();
  return (CUADRILLAS_ATENCION_VALORES as readonly string[]).includes(v);
}

export const esquemaActualizarReporte = Yup.object({
  estado: Yup.string()
    .oneOf(["RECIBIDO", "EN_SEGUIMIENTO", "ATENDIDO"], "Estado no válido")
    .required("El estado es obligatorio"),
  areaAlcaldia: Yup.string()
    .trim()
    .when("estado", {
      is: "EN_SEGUIMIENTO",
      then: (schema) =>
        schema
          .oneOf([...AREA_ALCALDIA_COYOACAN_VALORES], "Elige un área del catálogo del Grupo Coyoacán")
          .required("Indica el área del Grupo Coyoacán a la que se turna el reporte"),
      otherwise: (schema) => schema.optional().max(200),
    }),
  fechaTurno: Yup.string()
    .trim()
    .when("estado", {
      is: "EN_SEGUIMIENTO",
      then: (schema) => schema.required("Indica la fecha y hora del turno"),
      otherwise: (schema) => schema.optional(),
    }),
  responsableArea: Yup.string()
    .trim()
    .max(200)
    .when("estado", {
      is: "EN_SEGUIMIENTO",
      then: (schema) =>
        schema
          .min(1, "Indica el nombre del responsable en el área")
          .required("Indica el nombre del responsable en el área"),
      otherwise: (schema) => schema.optional(),
    }),
});
