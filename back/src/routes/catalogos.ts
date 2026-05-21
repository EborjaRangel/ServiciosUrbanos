import { Router } from "express";
import { nombreCalleCatalogoSinPrefijo } from "../lib/calleCoyoacanMostrar.js";
import { prisma } from "../lib/prisma.js";
import { requireAuth, type AuthedRequest } from "../middleware/requireAuth.js";
import { AREA_ALCALDIA_COYOACAN_VALORES } from "../lib/areasAlcaldiaCoyoacan.js";

export const catalogosRouter = Router();

catalogosRouter.get("/calles-coyoacan", requireAuth, async (_req: AuthedRequest, res) => {
  const calles = await prisma.calleCoyoacan.findMany({
    where: { activa: true },
    select: { id: true, nombre: true },
    orderBy: { nombre: "asc" },
  });
  const conNombreMostrar = calles.map((c) => ({
    id: c.id,
    nombre: nombreCalleCatalogoSinPrefijo(c.nombre),
  }));
  conNombreMostrar.sort((a, b) => a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" }));
  res.json({ calles: conNombreMostrar });
});

catalogosRouter.get("/areas-alcaldia-coyoacan", requireAuth, (_req: AuthedRequest, res) => {
  res.json({ areas: [...AREA_ALCALDIA_COYOACAN_VALORES] });
});
