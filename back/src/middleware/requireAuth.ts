import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../lib/jwt.js";

export type AuthedRequest = Request & { userId?: string };

export async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ error: "No autorizado" });
    return;
  }

  const token = header.slice(7);
  try {
    const payload = await verifyAccessToken(token);
    const sub = typeof payload.sub === "string" ? payload.sub : undefined;
    if (!sub) {
      res.status(401).json({ error: "Token inválido" });
      return;
    }
    req.userId = sub;
    next();
  } catch {
    res.status(401).json({ error: "Token inválido" });
  }
}
