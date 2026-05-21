import "dotenv/config";
import cors from "cors";
import express from "express";
import path from "node:path";
import { authRouter } from "./routes/auth.js";
import { catalogosRouter } from "./routes/catalogos.js";
import { reportesRouter } from "./routes/reportes.js";
import { usersRouter } from "./routes/users.js";

const app = express();
const PORT = Number(process.env.PORT ?? 4000);

app.use(
  cors({
    origin: process.env.FRONT_ORIGIN ?? "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json());

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/auth", authRouter);
app.use("/users", usersRouter);
app.use("/catalogos", catalogosRouter);
app.use("/reportes", reportesRouter);

app.listen(PORT, () => {
  console.log(`API back en http://localhost:${PORT}`);
});
