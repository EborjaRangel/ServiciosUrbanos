import type { NextFunction, Response } from "express";
import { RolUsuario } from "../generated/prisma/enums.js";
import { prisma } from "../lib/prisma.js";
import type { AuthedRequest } from "./requireAuth.js";

export type AuthedRequestWithRol = AuthedRequest & { rol: RolUsuario };

export async function loadUserRol(req: AuthedRequest, res: Response, next: NextFunction) {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ error: "No autorizado" });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { rol: true },
  });

  if (!user) {
    res.status(401).json({ error: "No autorizado" });
    return;
  }

  (req as AuthedRequestWithRol).rol = user.rol;
  next();
}
