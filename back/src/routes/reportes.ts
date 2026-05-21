import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { NextFunction, Response } from "express";
import { Router } from "express";
import multer from "multer";
import { EstadoReporte, RolUsuario, TipoServicioUrbano } from "../generated/prisma/enums.js";
import { prisma } from "../lib/prisma.js";
import { TITULO_POR_TIPO_SERVICIO } from "../lib/tituloServicioUrbano.js";
import { cuadrillaAtencionValida, esquemaActualizarReporte, esquemaCamposCrearReporte } from "../lib/validaciones.js";
import { loadUserRol, type AuthedRequestWithRol } from "../middleware/loadUserRol.js";
import { requireAuth, type AuthedRequest } from "../middleware/requireAuth.js";

export const reportesRouter = Router();

const ESTADOS: EstadoReporte[] = [
  EstadoReporte.RECIBIDO,
  EstadoReporte.EN_SEGUIMIENTO,
  EstadoReporte.ATENDIDO,
];

const uploadsDir = path.join(process.cwd(), "uploads", "reportes");
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safe = [".jpg", ".jpeg", ".png", ".webp"].includes(ext) ? ext : ".jpg";
    cb(null, `${randomUUID()}${safe}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
    if (!ok) {
      cb(new Error("La foto debe ser JPG, PNG o WebP."));
      return;
    }
    cb(null, true);
  },
});

type RequestConArchivo = AuthedRequest & { file?: Express.Multer.File };

function uploadFotoDespuesIfMultipart(req: AuthedRequest, res: Response, next: NextFunction) {
  const ct = req.headers["content-type"] ?? "";
  if (!ct.includes("multipart/form-data")) {
    next();
    return;
  }
  upload.single("fotoDespues")(req, res, (err: unknown) => {
    if (err) {
      const msg = err instanceof Error ? err.message : "No se pudo procesar la foto";
      res.status(400).json({ error: msg });
      return;
    }
    next();
  });
}

function uploadMiddleware(req: AuthedRequest, res: Response, next: NextFunction) {
  upload.single("fotoAntes")(req, res, (err: unknown) => {
    if (err) {
      const msg = err instanceof Error ? err.message : "No se pudo procesar la foto";
      res.status(400).json({ error: msg });
      return;
    }
    next();
  });
}

function puedeTransicionar(de: EstadoReporte, a: EstadoReporte): boolean {
  if (de === a) {
    return true;
  }
  if (de === "RECIBIDO" && a === "EN_SEGUIMIENTO") {
    return true;
  }
  if (de === "EN_SEGUIMIENTO" && a === "ATENDIDO") {
    return true;
  }
  return false;
}

const selectReporte = {
  id: true,
  numeroConsecutivo: true,
  tipoServicio: true,
  titulo: true,
  descripcion: true,
  ubicacion: true,
  entreCalle1: {
    select: { id: true, nombre: true },
  },
  entreCalle2: {
    select: { id: true, nombre: true },
  },
  codigoPostal: true,
  colonia: true,
  calle: true,
  numeroExterior: true,
  numeroInterior: true,
  fotoAntesUrl: true,
  latitud: true,
  longitud: true,
  estado: true,
  areaAlcaldia: true,
  fechaTurno: true,
  responsableArea: true,
  fotoDespuesUrl: true,
  cuadrillaAtencion: true,
  atendidoPor: true,
  fechaAtencion: true,
  createdAt: true,
  updatedAt: true,
  user: {
    select: {
      id: true,
      nombre: true,
      apellidoPaterno: true,
      apellidoMaterno: true,
      email: true,
    },
  },
  marcoAtendidoPor: {
    select: {
      id: true,
      nombre: true,
      apellidoPaterno: true,
      apellidoMaterno: true,
      email: true,
    },
  },
} as const;

reportesRouter.post("/", requireAuth, uploadMiddleware, async (req: RequestConArchivo, res) => {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ error: "No autorizado" });
    return;
  }

  if (!req.file) {
    res.status(400).json({ error: "La foto del incidente es obligatoria" });
    return;
  }

  const raw = req.body as Record<string, string | undefined>;
  const parseCoord = (v: string | undefined) => {
    if (v === undefined || v === "") {
      return NaN;
    }
    const n = Number(v);
    return Number.isFinite(n) ? n : NaN;
  };
  const payload = {
    tipoServicio: raw.tipoServicio,
    descripcion: raw.descripcion,
    codigoPostal: raw.codigoPostal,
    ubicacion: raw.ubicacion,
    colonia: raw.colonia,
    calle: raw.calle,
    numeroExterior: raw.numeroExterior,
    numeroInterior: raw.numeroInterior,
    entreCalle1Id: raw.entreCalle1Id,
    entreCalle2Id: raw.entreCalle2Id,
    latitud: parseCoord(raw.latitud),
    longitud: parseCoord(raw.longitud),
  };

  let body: {
    tipoServicio: string;
    descripcion: string;
    codigoPostal: string;
    colonia?: string;
    calle?: string;
    numeroExterior?: string;
    numeroInterior?: string;
    ubicacion?: string;
    entreCalle1Id?: string;
    entreCalle2Id?: string;
    latitud: number;
    longitud: number;
  };
  try {
    body = await esquemaCamposCrearReporte.validate(payload, { abortEarly: false, stripUnknown: true });
  } catch (e: unknown) {
    fs.unlink(req.file.path, () => {});
    const err = e as { errors?: string[] };
    if (Array.isArray(err.errors)) {
      res.status(400).json({ error: err.errors[0] ?? "Datos inválidos" });
      return;
    }
    res.status(400).json({ error: "Datos inválidos" });
    return;
  }

  const latitud = Math.round(body.latitud * 1e6) / 1e6;
  const longitud = Math.round(body.longitud * 1e6) / 1e6;

  if (body.entreCalle1Id && body.entreCalle2Id && body.entreCalle1Id === body.entreCalle2Id) {
    fs.unlink(req.file.path, () => {});
    res.status(400).json({ error: "Entre calle y y calle deben ser calles distintas." });
    return;
  }

  if (body.entreCalle1Id) {
    const existe1 = await prisma.calleCoyoacan.findFirst({
      where: { id: body.entreCalle1Id, activa: true },
    });
    if (!existe1) {
      fs.unlink(req.file.path, () => {});
      res.status(400).json({ error: "La calle (entre calle) no está en el catálogo de Coyoacán." });
      return;
    }
  }
  if (body.entreCalle2Id) {
    const existe2 = await prisma.calleCoyoacan.findFirst({
      where: { id: body.entreCalle2Id, activa: true },
    });
    if (!existe2) {
      fs.unlink(req.file.path, () => {});
      res.status(400).json({ error: "La calle (y calle) no está en el catálogo de Coyoacán." });
      return;
    }
  }

  const tipo = body.tipoServicio as TipoServicioUrbano;
  const titulo = TITULO_POR_TIPO_SERVICIO[tipo];
  const fotoAntesUrl = `/uploads/reportes/${req.file.filename}`;

  try {
    const reporte = await prisma.reporte.create({
      data: {
        userId,
        tipoServicio: tipo,
        titulo,
        descripcion: body.descripcion,
        codigoPostal: body.codigoPostal,
          colonia: body.colonia ?? null,
          calle: body.calle ?? null,
          numeroExterior: body.numeroExterior ?? null,
          numeroInterior: body.numeroInterior ?? null,
          ubicacion: body.ubicacion ?? null,
        entreCalle1Id: body.entreCalle1Id ?? null,
        entreCalle2Id: body.entreCalle2Id ?? null,
        fotoAntesUrl,
        latitud,
        longitud,
      },
      select: selectReporte,
    });
    res.status(201).json({ reporte });
  } catch (e: unknown) {
    fs.unlink(req.file.path, () => {});
    console.error("[POST /reportes] prisma.reporte.create:", e);
    const esDev = process.env.NODE_ENV !== "production";
    const causa = e instanceof Error ? e.message : String(e);
    res.status(500).json({
      error: "No se pudo guardar el reporte",
      ...(esDev ? { causa } : {}),
    });
  }
});

const MAX_TEXTO_BUSQUEDA_CAPTURO = 120;

/** Lista de reportes: administrador sin filtro `userId` (ve todos los folios); otro usuario solo donde `userId` = sesión. */
reportesRouter.get("/", requireAuth, loadUserRol, async (req: AuthedRequest, res) => {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ error: "No autorizado" });
    return;
  }

  const rol = (req as AuthedRequestWithRol).rol;
  const esAdmin = rol === RolUsuario.ADMIN;

  const raw = typeof req.query.estado === "string" ? req.query.estado : undefined;
  const estado = raw && ESTADOS.includes(raw as EstadoReporte) ? (raw as EstadoReporte) : undefined;

  const rawNum = typeof req.query.numero === "string" ? req.query.numero.trim() : undefined;
  const numeroFolio =
    rawNum !== undefined && rawNum !== "" && /^\d+$/.test(rawNum) ? parseInt(rawNum, 10) : undefined;

  const rawCapturo = typeof req.query.capturo === "string" ? req.query.capturo.trim().slice(0, MAX_TEXTO_BUSQUEDA_CAPTURO) : "";
  const filtroPorCapturo =
    esAdmin && rawCapturo !== ""
      ? {
          user: {
            OR: [
              { nombre: { contains: rawCapturo, mode: "insensitive" as const } },
              { apellidoPaterno: { contains: rawCapturo, mode: "insensitive" as const } },
              { apellidoMaterno: { contains: rawCapturo, mode: "insensitive" as const } },
              { email: { contains: rawCapturo, mode: "insensitive" as const } },
            ],
          },
        }
      : {};

  const reportes = await prisma.reporte.findMany({
    where: {
      ...(esAdmin ? {} : { userId }),
      ...(estado ? { estado } : {}),
      ...(numeroFolio !== undefined ? { numeroConsecutivo: numeroFolio } : {}),
      ...filtroPorCapturo,
    },
    /** Folio mayor arriba, menor abajo (Todos, Recibidos, Seguimiento y Atendidos). */
    orderBy: { numeroConsecutivo: "desc" },
    select: selectReporte,
  });

  res.json({ reportes });
});

/** Conteos por estado (RECIBIDO / EN_SEGUIMIENTO / ATENDIDO): mismo agregado que deben usar navbar y fichas «Todos». */
reportesRouter.get("/resumen", requireAuth, loadUserRol, async (req: AuthedRequest, res) => {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ error: "No autorizado" });
    return;
  }

  const rol = (req as AuthedRequestWithRol).rol;
  const esAdmin = rol === RolUsuario.ADMIN;

  const filas = await prisma.reporte.groupBy({
    by: ["estado"],
    where: esAdmin ? {} : { userId },
    _count: { id: true },
  });

  const vacio: Record<EstadoReporte, number> = {
    [EstadoReporte.RECIBIDO]: 0,
    [EstadoReporte.EN_SEGUIMIENTO]: 0,
    [EstadoReporte.ATENDIDO]: 0,
  };
  for (const f of filas) {
    vacio[f.estado] = f._count.id;
  }

  res.json({
    recibidos: vacio[EstadoReporte.RECIBIDO],
    enSeguimiento: vacio[EstadoReporte.EN_SEGUIMIENTO],
    atendidos: vacio[EstadoReporte.ATENDIDO],
  });
});

/** Reportes georreferenciados para el mapa: administrador ve todos los reportes; demás usuarios solo los propios (sin datos personales). */
reportesRouter.get("/mapa", requireAuth, loadUserRol, async (req: AuthedRequest, res) => {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ error: "No autorizado" });
    return;
  }

  const rol = (req as AuthedRequestWithRol).rol;
  const esAdmin = rol === RolUsuario.ADMIN;

  const filas = await prisma.reporte.findMany({
    where: esAdmin ? {} : { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      numeroConsecutivo: true,
      tipoServicio: true,
      estado: true,
      titulo: true,
      latitud: true,
      longitud: true,
      userId: true,
    },
  });

  const reportes = filas.map((r) => ({
    id: r.id,
    numeroConsecutivo: r.numeroConsecutivo,
    tipoServicio: r.tipoServicio,
    estado: r.estado,
    titulo: r.titulo,
    latitud: r.latitud,
    longitud: r.longitud,
    esMio: r.userId === userId,
  }));

  res.json({ reportes });
});

reportesRouter.get("/por-numero/:numero", requireAuth, loadUserRol, async (req: AuthedRequest, res) => {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ error: "No autorizado" });
    return;
  }

  const rol = (req as AuthedRequestWithRol).rol;
  const esAdmin = rol === RolUsuario.ADMIN;

  const raw = req.params.numero;
  if (!/^\d+$/.test(raw)) {
    res.status(400).json({ error: "Número de reporte inválido" });
    return;
  }
  const n = parseInt(raw, 10);
  const reporte = await prisma.reporte.findFirst({
    where: { numeroConsecutivo: n, ...(esAdmin ? {} : { userId }) },
    select: selectReporte,
  });

  if (!reporte) {
    res.status(404).json({ error: "Reporte no encontrado" });
    return;
  }

  res.json({ reporte });
});

reportesRouter.get("/:id", requireAuth, loadUserRol, async (req: AuthedRequest, res) => {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ error: "No autorizado" });
    return;
  }

  const rol = (req as AuthedRequestWithRol).rol;
  const esAdmin = rol === RolUsuario.ADMIN;

  const { id } = req.params;
  const reporte = await prisma.reporte.findFirst({
    where: esAdmin ? { id } : { id, userId },
    select: selectReporte,
  });

  if (!reporte) {
    res.status(404).json({ error: "Reporte no encontrado" });
    return;
  }

  res.json({ reporte });
});

reportesRouter.patch(
  "/:id",
  requireAuth,
  loadUserRol,
  uploadFotoDespuesIfMultipart,
  async (req: RequestConArchivo, res) => {
    const userId = req.userId;
    if (!userId) {
      res.status(401).json({ error: "No autorizado" });
      return;
    }

    const esAdmin = (req as AuthedRequestWithRol).rol === RolUsuario.ADMIN;
    if (!esAdmin) {
      if (req.file) {
        fs.unlink(req.file.path, () => {});
      }
      res.status(403).json({
        error:
          "Solo el personal administrativo puede registrar el seguimiento (turno) o marcar reportes como atendidos.",
      });
      return;
    }

    const { id } = req.params;
    const ct = req.headers["content-type"] ?? "";
    const isMultipart = ct.includes("multipart/form-data");

    let nuevoEstado: EstadoReporte;
    let bodyTurno: {
      areaAlcaldia?: string;
      fechaTurno?: string;
      responsableArea?: string;
    };
    let cuadrillaIn = "";
    let fechaAtencionIn = "";

    if (isMultipart) {
      const raw = req.body as Record<string, string | undefined>;
      const est = raw.estado;
      if (!est || !ESTADOS.includes(est as EstadoReporte)) {
        res.status(400).json({ error: "Estado no válido" });
        return;
      }
      nuevoEstado = est as EstadoReporte;
      if (nuevoEstado !== EstadoReporte.ATENDIDO) {
        res.status(400).json({
          error: "Las peticiones con archivo solo se usan al marcar como atendido. Para en seguimiento usa JSON.",
        });
        return;
      }
      bodyTurno = {};
      cuadrillaIn = raw.cuadrilla?.trim() ?? "";
      fechaAtencionIn = raw.fechaAtencion?.trim() ?? "";
    } else {
      try {
        const body = await esquemaActualizarReporte.validate(req.body, { abortEarly: false, stripUnknown: true });
        nuevoEstado = body.estado as EstadoReporte;
        bodyTurno = {
          areaAlcaldia: body.areaAlcaldia,
          fechaTurno: body.fechaTurno,
          responsableArea: body.responsableArea,
        };
      } catch (e: unknown) {
        const err = e as { errors?: string[] };
        if (Array.isArray(err.errors)) {
          res.status(400).json({ error: err.errors[0] ?? "Datos inválidos" });
          return;
        }
        res.status(400).json({ error: "Datos inválidos" });
        return;
      }
      if (nuevoEstado === EstadoReporte.ATENDIDO) {
        res.status(400).json({
          error: "Para marcar como atendido envía el formulario con fotografía (multipart).",
        });
        return;
      }
    }

    const actual = await prisma.reporte.findFirst({
      where: esAdmin ? { id } : { id, userId },
      select: { estado: true },
    });

    if (!actual) {
      if (req.file) {
        fs.unlink(req.file.path, () => {});
      }
      res.status(404).json({ error: "Reporte no encontrado" });
      return;
    }

    if (!puedeTransicionar(actual.estado, nuevoEstado)) {
      if (req.file) {
        fs.unlink(req.file.path, () => {});
      }
      res.status(400).json({ error: "Transición de estado no permitida" });
      return;
    }

    const pasaASeguimiento =
      actual.estado === EstadoReporte.RECIBIDO && nuevoEstado === EstadoReporte.EN_SEGUIMIENTO;
    const pasaAAtendido =
      actual.estado === EstadoReporte.EN_SEGUIMIENTO && nuevoEstado === EstadoReporte.ATENDIDO;

    let fechaTurnoDt: Date | undefined;
    let areaTrim = "";
    let respTrim = "";
    if (pasaASeguimiento) {
      areaTrim = bodyTurno.areaAlcaldia?.trim() ?? "";
      respTrim = bodyTurno.responsableArea?.trim() ?? "";
      const rawFecha = bodyTurno.fechaTurno?.trim() ?? "";
      if (!areaTrim) {
        res.status(400).json({ error: "Indica el área del Grupo Coyoacán a la que se turna el reporte" });
        return;
      }
      if (!respTrim) {
        res.status(400).json({ error: "Indica el nombre del responsable en el área" });
        return;
      }
      if (!rawFecha) {
        res.status(400).json({ error: "Indica la fecha y hora del turno" });
        return;
      }
      fechaTurnoDt = new Date(rawFecha);
      if (Number.isNaN(fechaTurnoDt.getTime())) {
        res.status(400).json({ error: "La fecha del turno no es válida" });
        return;
      }
    }

    let fechaAtencionDt: Date | undefined;
    let fotoDespuesUrl: string | undefined;

    if (pasaAAtendido) {
      if (!isMultipart) {
        res.status(400).json({
          error: "Para marcar como atendido sube la foto y datos en formato formulario (multipart).",
        });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: "La fotografía de cómo quedó resuelto es obligatoria." });
        return;
      }
      if (!cuadrillaIn) {
        fs.unlink(req.file.path, () => {});
        res.status(400).json({ error: "Selecciona la cuadrilla que atendió el reporte." });
        return;
      }
      if (!cuadrillaAtencionValida(cuadrillaIn)) {
        fs.unlink(req.file.path, () => {});
        res.status(400).json({ error: "La cuadrilla indicada no es válida." });
        return;
      }
      if (!fechaAtencionIn) {
        fs.unlink(req.file.path, () => {});
        res.status(400).json({ error: "Indica la fecha y hora en que se atendió." });
        return;
      }
      fechaAtencionDt = new Date(fechaAtencionIn);
      if (Number.isNaN(fechaAtencionDt.getTime())) {
        fs.unlink(req.file.path, () => {});
        res.status(400).json({ error: "La fecha de atención no es válida." });
        return;
      }
      fotoDespuesUrl = `/uploads/reportes/${req.file.filename}`;
    }

    try {
      const reporte = await prisma.reporte.update({
        where: { id },
        data: {
          estado: nuevoEstado,
          ...(pasaASeguimiento && fechaTurnoDt
            ? {
                areaAlcaldia: areaTrim,
                fechaTurno: fechaTurnoDt,
                responsableArea: respTrim,
              }
            : {}),
          ...(pasaAAtendido && fotoDespuesUrl && fechaAtencionDt
            ? {
                fotoDespuesUrl,
                cuadrillaAtencion: cuadrillaIn,
                atendidoPor: cuadrillaIn,
                fechaAtencion: fechaAtencionDt,
                marcoAtendidoPorUserId: userId,
              }
            : {}),
        },
        select: selectReporte,
      });
      res.json({ reporte });
    } catch {
      if (req.file) {
        fs.unlink(req.file.path, () => {});
      }
      res.status(500).json({ error: "No se pudo actualizar el reporte" });
    }
  },
);
