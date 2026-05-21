import { Router } from "express";
import { hash, compare } from "bcryptjs";
import { ValidationError } from "yup";
import { prisma } from "../lib/prisma.js";
import { mensajeErrorConexionDb } from "../lib/prismaErrors.js";
import { signAccessToken } from "../lib/jwt.js";
import { textoColoniasPorCp } from "../lib/codigosPostalesCoyoacan.js";
import { normalizarTelefono } from "../lib/telefono.js";
import { esquemaLogin, esquemaRegistro } from "../lib/validaciones.js";
import { enviarCorreoVerificacionCuenta } from "../lib/correoVerificacion.js";
import { nuevoTokenVerificacionEmail } from "../lib/tokensVerificacion.js";

export const authRouter = Router();

const CODIGO_EMAIL_NO_VERIFICADO = "EMAIL_NOT_VERIFIED";

function cuentaVerificada(emailVerifiedAt: Date | null): boolean {
  return emailVerifiedAt != null;
}

const ERROR_CORREO_YA_REGISTRADO =
  "Este correo electrónico ya está registrado. No se puede crear otra cuenta con el mismo correo; si ya tienes cuenta, inicia sesión.";

/** El correo es llave única: no insertar si ya existe (verificada o pendiente). */
async function respuestaSiCorreoYaExiste(
  emailNorm: string,
): Promise<{ bloquear: true; body: Record<string, unknown> } | { bloquear: false }> {
  const existente = await prisma.user.findUnique({
    where: { email: emailNorm },
    select: { emailVerifiedAt: true },
  });
  if (!existente) {
    return { bloquear: false };
  }
  if (!cuentaVerificada(existente.emailVerifiedAt)) {
    return {
      bloquear: true,
      body: {
        error:
          "Este correo ya tiene un registro pendiente de verificación. Revisa tu bandeja o solicita un nuevo correo desde iniciar sesión.",
        code: CODIGO_EMAIL_NO_VERIFICADO,
      },
    };
  }
  return {
    bloquear: true,
    body: { error: ERROR_CORREO_YA_REGISTRADO, code: "EMAIL_ALREADY_REGISTERED" },
  };
}

authRouter.post("/register", async (req, res) => {
  try {
    await esquemaRegistro.validate(req.body, { abortEarly: false });
    const {
      nombre,
      apellidoPaterno,
      apellidoMaterno,
      email,
      direccion,
      telefono,
      codigoPostal,
      seccion,
      password,
    } = req.body as Record<string, unknown>;

    const emailNorm = String(email).toLowerCase().trim();

    const correoDuplicado = await respuestaSiCorreoYaExiste(emailNorm);
    if (correoDuplicado.bloquear) {
      res.status(409).json(correoDuplicado.body);
      return;
    }

    const cpNorm = String(codigoPostal).trim();
    const colonia = textoColoniasPorCp(cpNorm);
    if (!colonia) {
      res.status(400).json({ error: "Código postal sin colonia en catálogo" });
      return;
    }

    const telefonoNorm = normalizarTelefono(telefono);

    if (telefonoNorm.length < 8) {
      res.status(400).json({ error: "El teléfono debe tener al menos 8 dígitos" });
      return;
    }

    const existeTelefono = await prisma.user.findUnique({ where: { telefono: telefonoNorm } });
    if (existeTelefono) {
      res.status(409).json({ error: "Ya existe una cuenta con este número de teléfono" });
      return;
    }

    const passwordHash = await hash(String(password), 12);
    const { token, expiresAt } = nuevoTokenVerificacionEmail();
    const nombreTrim = String(nombre).trim();

    try {
      await prisma.user.create({
        data: {
          nombre: nombreTrim,
          apellidoPaterno: String(apellidoPaterno).trim(),
          apellidoMaterno: String(apellidoMaterno).trim(),
          email: emailNorm,
          direccion: String(direccion).trim(),
          telefono: telefonoNorm,
          codigoPostal: cpNorm,
          colonia,
          seccion: String(seccion).trim(),
          passwordHash,
          emailVerificationToken: token,
          emailVerificationExpiresAt: expiresAt,
        },
      });
    } catch (err: unknown) {
      if (
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        (err as { code: string }).code === "P2002"
      ) {
        const meta = (err as { meta?: { target?: string[] } }).meta;
        const rawTarget = meta?.target;
        const targets = Array.isArray(rawTarget)
          ? rawTarget.map(String)
          : rawTarget != null
            ? [String(rawTarget)]
            : [];
        if (targets.some((t) => t.includes("telefono"))) {
          res.status(409).json({ error: "Ya existe una cuenta con este número de teléfono" });
          return;
        }
        if (targets.some((t) => t.includes("email"))) {
          res.status(409).json({ error: ERROR_CORREO_YA_REGISTRADO, code: "EMAIL_ALREADY_REGISTERED" });
          return;
        }
        res.status(409).json({ error: "No se pudo registrar: un dato ya está en uso." });
        return;
      }
      throw err;
    }

    const envio = await enviarCorreoVerificacionCuenta(emailNorm, nombreTrim, token);

    res.status(201).json({
      ok: true,
      requiereVerificacionEmail: true,
      correoEnviado: envio.ok,
      ...(envio.ok
        ? { mensaje: "Revisa tu correo y abre el enlace para activar tu cuenta." }
        : {
            mensaje:
              "Cuenta creada, pero no se pudo enviar el correo de verificación. Configura SMTP en el servidor o solicita reenvío desde inicio de sesión.",
            avisoCorreo: envio.causa,
          }),
    });
  } catch (e) {
    if (e instanceof ValidationError) {
      res.status(400).json({ error: e.errors[0] ?? "Datos no válidos" });
      return;
    }
    const dbMsg = mensajeErrorConexionDb(e);
    if (dbMsg) {
      console.error(e);
      res.status(503).json({ error: dbMsg });
      return;
    }
    console.error(e);
    res.status(500).json({ error: "Error al registrar" });
  }
});

authRouter.get("/verify-email", async (req, res) => {
  const raw = typeof req.query.token === "string" ? req.query.token.trim() : "";
  if (!raw || raw.length < 32) {
    res.status(400).json({ error: "Enlace de verificación inválido." });
    return;
  }

  try {
    const user = await prisma.user.findUnique({
      where: { emailVerificationToken: raw },
      select: {
        id: true,
        emailVerifiedAt: true,
        emailVerificationExpiresAt: true,
      },
    });

    if (!user) {
      res.status(404).json({ error: "El enlace no es válido o ya fue utilizado." });
      return;
    }

    if (cuentaVerificada(user.emailVerifiedAt)) {
      res.json({ ok: true, yaVerificada: true, mensaje: "Esta cuenta ya estaba verificada." });
      return;
    }

    const expira = user.emailVerificationExpiresAt;
    if (expira && expira.getTime() < Date.now()) {
      res.status(410).json({
        error: "El enlace caducó. Solicita un nuevo correo de verificación desde inicio de sesión.",
        code: "TOKEN_EXPIRED",
      });
      return;
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerifiedAt: new Date(),
        emailVerificationToken: null,
        emailVerificationExpiresAt: null,
      },
    });

    res.json({ ok: true, mensaje: "Cuenta verificada correctamente. Ya puedes iniciar sesión." });
  } catch (e) {
    const dbMsg = mensajeErrorConexionDb(e);
    if (dbMsg) {
      console.error(e);
      res.status(503).json({ error: dbMsg });
      return;
    }
    console.error(e);
    res.status(500).json({ error: "No se pudo verificar la cuenta" });
  }
});

authRouter.post("/resend-verification", async (req, res) => {
  const emailNorm =
    typeof req.body?.email === "string" ? req.body.email.toLowerCase().trim() : "";

  if (!emailNorm) {
    res.status(400).json({ error: "Indica el correo electrónico." });
    return;
  }

  const mensajeGenerico =
    "Si existe una cuenta pendiente de verificación con ese correo, enviaremos un nuevo enlace.";

  try {
    const user = await prisma.user.findUnique({
      where: { email: emailNorm },
      select: {
        id: true,
        nombre: true,
        email: true,
        emailVerifiedAt: true,
      },
    });

    if (!user || cuentaVerificada(user.emailVerifiedAt)) {
      res.json({ ok: true, mensaje: mensajeGenerico });
      return;
    }

    const { token, expiresAt } = nuevoTokenVerificacionEmail();
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerificationToken: token,
        emailVerificationExpiresAt: expiresAt,
      },
    });

    const envio = await enviarCorreoVerificacionCuenta(user.email, user.nombre, token);

    res.json({
      ok: true,
      mensaje: mensajeGenerico,
      correoEnviado: envio.ok,
      ...(envio.ok ? {} : { avisoCorreo: envio.causa }),
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "No se pudo procesar la solicitud" });
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    await esquemaLogin.validate(req.body, { abortEarly: false });
    const { email, password } = req.body as { email: string; password: string };
    const emailNorm = String(email).toLowerCase().trim();

    const user = await prisma.user.findUnique({ where: { email: emailNorm } });
    if (!user) {
      res.status(401).json({ error: "Correo o contraseña incorrectos" });
      return;
    }

    const valido = await compare(String(password), user.passwordHash);
    if (!valido) {
      res.status(401).json({ error: "Correo o contraseña incorrectos" });
      return;
    }

    if (!cuentaVerificada(user.emailVerifiedAt)) {
      res.status(403).json({
        error:
          "Debes verificar tu correo antes de iniciar sesión. Revisa tu bandeja (y spam) o solicita un nuevo enlace.",
        code: CODIGO_EMAIL_NO_VERIFICADO,
      });
      return;
    }

    const token = await signAccessToken(user.id, user.email, user.rol);

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        nombre: user.nombre,
        apellidoPaterno: user.apellidoPaterno,
        rol: user.rol,
      },
    });
  } catch (e) {
    if (e instanceof ValidationError) {
      res.status(400).json({ error: e.errors[0] ?? "Datos no válidos" });
      return;
    }
    const dbMsg = mensajeErrorConexionDb(e);
    if (dbMsg) {
      console.error(e);
      res.status(503).json({ error: dbMsg });
      return;
    }
    console.error(e);
    res.status(500).json({ error: "Error al iniciar sesión" });
  }
});
