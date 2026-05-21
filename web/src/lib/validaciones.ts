import * as Yup from "yup";

export const esquemaRegistro = Yup.object({
  nombre: Yup.string()
    .trim()
    .min(1, "El nombre es obligatorio")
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
    .required("El correo es obligatorio"),
  direccion: Yup.string()
    .trim()
    .min(1, "La dirección es obligatoria")
    .max(500, "Máximo 500 caracteres"),
  telefono: Yup.string()
    .trim()
    .min(8, "Teléfono no válido")
    .max(20, "Máximo 20 caracteres"),
  seccion: Yup.string()
    .trim()
    .min(1, "La sección es obligatoria")
    .max(100, "Máximo 100 caracteres"),
  password: Yup.string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .required("La contraseña es obligatoria"),
  confirmarContrasena: Yup.string()
    .oneOf([Yup.ref("password")], "Las contraseñas no coinciden")
    .required("Confirma tu contraseña"),
});

export const esquemaLogin = Yup.object({
  email: Yup.string()
    .trim()
    .email("Correo electrónico no válido")
    .required("El correo es obligatorio"),
  password: Yup.string().required("La contraseña es obligatoria"),
});

export type ValoresRegistro = Yup.InferType<typeof esquemaRegistro>;
export type ValoresLogin = Yup.InferType<typeof esquemaLogin>;
