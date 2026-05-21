import nodemailer from "nodemailer";

import { urlPublicaApp } from "./urlPublicaApp.js";

function smtpConfigurado(): boolean {
  return Boolean(process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim());
}

function crearTransporte() {
  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT ?? 587);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const user = process.env.SMTP_USER!.trim();
  const pass = process.env.SMTP_PASS!.trim();

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
}

function remitentePorDefecto(): string {
  const from = process.env.SMTP_FROM?.trim();
  if (from) return from;
  const user = process.env.SMTP_USER?.trim() || "correocel9474@gmail.com";
  return `Servicios Urbanos <${user}>`;
}

export type ResultadoEnvioCorreo = { ok: true } | { ok: false; causa: string };

/** Mensaje claro para el front cuando Gmail rechaza la contraseña normal. */
function causaAmigableSmtp(raw: string): string {
  const bajo = raw.toLowerCase();
  if (
    bajo.includes("application-specific password") ||
    bajo.includes("invalidsecondfactor") ||
    (bajo.includes("534") && bajo.includes("5.7.9"))
  ) {
    return (
      "Gmail exige una contraseña de aplicación (no la contraseña de inicio de sesión). " +
      "En Google: Seguridad → Verificación en 2 pasos → Contraseñas de aplicaciones → crea una para «Correo» " +
      "y pégala en SMTP_PASS en back/.env (cuenta correocel9474@gmail.com). Reinicia el backend."
    );
  }
  if (bajo.includes("username and password not accepted") || bajo.includes("invalid login")) {
    return (
      "Usuario o contraseña SMTP incorrectos. En back/.env usa SMTP_USER=correocel9474@gmail.com " +
      "y SMTP_PASS con una contraseña de aplicación de 16 caracteres de Google."
    );
  }
  return raw.length > 280 ? `${raw.slice(0, 280)}…` : raw;
}

export async function enviarCorreoVerificacionCuenta(
  destinatario: string,
  nombre: string,
  token: string,
): Promise<ResultadoEnvioCorreo> {
  if (!smtpConfigurado()) {
    return {
      ok: false,
      causa:
        "SMTP no configurado en el servidor (SMTP_USER y SMTP_PASS en back/.env). Usa una contraseña de aplicación de Gmail.",
    };
  }

  const base = urlPublicaApp();
  const enlace = `${base}/verificar-cuenta?token=${encodeURIComponent(token)}`;
  const nombreSeguro = nombre.trim() || "Usuario";

  const html = `
    <div style="font-family:system-ui,sans-serif;max-width:32rem;color:#18181b;line-height:1.5">
      <p>Hola <strong>${escapeHtml(nombreSeguro)}</strong>,</p>
      <p>Gracias por registrarte en <strong>Servicios Urbanos</strong>. Para activar tu cuenta, confirma tu correo con el botón siguiente:</p>
      <p style="margin:1.5rem 0">
        <a href="${enlace}" style="display:inline-block;background:#059669;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600">
          Verificar mi cuenta
        </a>
      </p>
      <p style="font-size:0.875rem;color:#52525b">Si el botón no funciona, copia y pega este enlace en el navegador:<br/>
        <a href="${enlace}" style="word-break:break-all;color:#047857">${enlace}</a>
      </p>
      <p style="font-size:0.875rem;color:#71717a">El enlace caduca en 48 horas. Si no solicitaste este registro, ignora este mensaje.</p>
    </div>
  `.trim();

  const text = [
    `Hola ${nombreSeguro},`,
    "",
    "Gracias por registrarte en Servicios Urbanos.",
    "Abre el siguiente enlace para verificar tu cuenta:",
    enlace,
    "",
    "El enlace caduca en 48 horas.",
  ].join("\n");

  try {
    const transport = crearTransporte();
    await transport.sendMail({
      from: remitentePorDefecto(),
      to: destinatario,
      subject: "Verifica tu cuenta — Servicios Urbanos",
      text,
      html,
    });
    return { ok: true };
  } catch (e) {
    const raw = e instanceof Error ? e.message : String(e);
    console.error("[correo verificación]", raw);
    return { ok: false, causa: causaAmigableSmtp(raw) };
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
