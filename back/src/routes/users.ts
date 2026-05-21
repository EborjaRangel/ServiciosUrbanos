import { hash, compare } from "bcryptjs";
import { Router } from "express";
import { ValidationError } from "yup";
import { EstadoReporte, RolUsuario } from "../generated/prisma/enums.js";
import { prisma } from "../lib/prisma.js";
import { nivelSemaforoGestionPorHoras } from "../lib/semaforoGestionHoras.js";
import { esquemaCambiarContrasena } from "../lib/validaciones.js";
import { loadUserRol, type AuthedRequestWithRol } from "../middleware/loadUserRol.js";
import { requireAuth, type AuthedRequest } from "../middleware/requireAuth.js";

const MS_HORA = 60 * 60 * 1000;

export const usersRouter = Router();

/**
 * Panel administrativo: todos los usuarios y conteos de gestiones por semáforo (48 h / 96 h).
 */
usersRouter.get("/control-panel", requireAuth, loadUserRol, async (req: AuthedRequest, res) => {
  const rol = (req as AuthedRequestWithRol).rol;
  if (rol !== RolUsuario.ADMIN) {
    res.status(403).json({ error: "Solo el personal administrador puede consultar este panel." });
    return;
  }

  try {
    const [usuarios, reportes] = await Promise.all([
      prisma.user.findMany({
        orderBy: [{ apellidoPaterno: "asc" }, { apellidoMaterno: "asc" }, { nombre: "asc" }],
        select: {
          id: true,
          nombre: true,
          apellidoPaterno: true,
          apellidoMaterno: true,
          email: true,
          telefono: true,
          rol: true,
        },
      }),
      prisma.reporte.findMany({
        select: {
          userId: true,
          estado: true,
          createdAt: true,
          fechaAtencion: true,
        },
      }),
    ]);

    type Conteo = { verde: number; amarillo: number; rojo: number };

    type AcumuladoUsuario = {
      recibidos: number;
      enSeguimiento: number;
      atendidos: number;
      cerradasPorSemaforo: Conteo;
      abiertasPorSemaforo: Conteo;
    };

    function vacíoConteo(): Conteo {
      return { verde: 0, amarillo: 0, rojo: 0 };
    }

    const porUsuario = new Map<string, AcumuladoUsuario>();
    for (const u of usuarios) {
      porUsuario.set(u.id, {
        recibidos: 0,
        enSeguimiento: 0,
        atendidos: 0,
        cerradasPorSemaforo: vacíoConteo(),
        abiertasPorSemaforo: vacíoConteo(),
      });
    }

    const ahora = Date.now();

    for (const r of reportes) {
      const acc = porUsuario.get(r.userId);
      if (!acc) {
        continue;
      }

      if (r.estado === EstadoReporte.RECIBIDO) {
        acc.recibidos += 1;
      } else if (r.estado === EstadoReporte.EN_SEGUIMIENTO) {
        acc.enSeguimiento += 1;
      } else if (r.estado === EstadoReporte.ATENDIDO) {
        acc.atendidos += 1;
      }

      if (
        r.estado === EstadoReporte.RECIBIDO ||
        r.estado === EstadoReporte.EN_SEGUIMIENTO ||
        r.estado === EstadoReporte.ATENDIDO
      ) {
        if (r.estado === EstadoReporte.ATENDIDO && r.fechaAtencion) {
          const ms = Math.max(0, r.fechaAtencion.getTime() - r.createdAt.getTime());
          const horas = ms / MS_HORA;
          const nivel = nivelSemaforoGestionPorHoras(horas);
          acc.cerradasPorSemaforo[nivel] += 1;
        }

        if (r.estado === EstadoReporte.RECIBIDO || r.estado === EstadoReporte.EN_SEGUIMIENTO) {
          const msAbierto = Math.max(0, ahora - r.createdAt.getTime());
          const horasAbierto = msAbierto / MS_HORA;
          const nivelAbierto = nivelSemaforoGestionPorHoras(horasAbierto);
          acc.abiertasPorSemaforo[nivelAbierto] += 1;
        }
      }
    }

    const filas = usuarios.map((u) => {
      const agg = porUsuario.get(u.id)!;
      const totalGestiones = agg.recibidos + agg.enSeguimiento + agg.atendidos;
      return {
        id: u.id,
        nombre: u.nombre,
        apellidoPaterno: u.apellidoPaterno,
        apellidoMaterno: u.apellidoMaterno,
        nombreCompleto: [u.nombre, u.apellidoPaterno, u.apellidoMaterno].filter(Boolean).join(" ").trim(),
        email: u.email,
        telefono: u.telefono,
        rol: u.rol,
        cuentaReportes: {
          recibidos: agg.recibidos,
          enSeguimiento: agg.enSeguimiento,
          atendidos: agg.atendidos,
          total: totalGestiones,
        },
        /** Gestiones cerradas con fecha de atención: tiempo entre registro y atención. */
        semaforoGestionesCerradas: agg.cerradasPorSemaforo,
        /** Gestiones abiertas (recibidas o en seguimiento): tiempo transcurrido desde el registro. */
        semaforoGestionesAbiertas: agg.abiertasPorSemaforo,
      };
    });

    res.json({
      usuarios: filas,
      leyendaHorasSemaforo: {
        verdeMenorAh: 48,
        amarilloHastaAhInclusive: 96,
        texto:
          "Verde: menor a 48 h · Amarillo: de 48 h a 96 h · Rojo: más de 96 h (tanto tiempo abierto como tiempo hasta atención en cerradas).",
      },
    });
  } catch (e) {
    console.error("[GET /users/control-panel]", e);
    res.status(500).json({ error: "No se pudo cargar el panel de usuarios" });
  }
});

usersRouter.get("/me", requireAuth, async (req: AuthedRequest, res) => {
  const id = req.userId;
  if (!id) {
    res.status(401).json({ error: "No autorizado" });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      nombre: true,
      apellidoPaterno: true,
      apellidoMaterno: true,
      email: true,
      direccion: true,
      telefono: true,
      codigoPostal: true,
      colonia: true,
      seccion: true,
      rol: true,
    },
  });

  if (!user) {
    res.status(404).json({ error: "Usuario no encontrado" });
    return;
  }

  res.json({ user });
});

usersRouter.patch("/me/password", requireAuth, async (req: AuthedRequest, res) => {
  const id = req.userId;
  if (!id) {
    res.status(401).json({ error: "No autorizado" });
    return;
  }

  let body: { contrasenaActual: string; password: string; confirmarContrasena: string };
  try {
    body = await esquemaCambiarContrasena.validate(req.body, { abortEarly: false, stripUnknown: true });
  } catch (e) {
    if (e instanceof ValidationError) {
      res.status(400).json({ error: e.errors[0] ?? "Datos inválidos" });
      return;
    }
    console.error("[PATCH /users/me/password]", e);
    res.status(500).json({ error: "No se pudo validar los datos" });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id },
    select: { passwordHash: true },
  });

  if (!user) {
    res.status(404).json({ error: "Usuario no encontrado" });
    return;
  }

  const actualOk = await compare(body.contrasenaActual, user.passwordHash);
  if (!actualOk) {
    res.status(401).json({ error: "La contraseña actual no es correcta" });
    return;
  }

  const nuevoHash = await hash(body.password, 12);

  await prisma.user.update({
    where: { id },
    data: { passwordHash: nuevoHash },
  });

  res.json({ ok: true });
});
