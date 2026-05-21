/**
 * Carga demostración: 5 ciudadanos + 25 reportes (5 por persona), servicios variados,
 * colonias/calles válidas desde catálogo y fotos JPG distintas (archivos en uploads/reportes).
 *
 * Ejecutar desde carpeta `back/` (requiere DATABASE_URL en .env y calles en calle_coyoacan):
 *   node scripts/seed-demo-ciudadanos-reportes.mjs
 *
 * Credenciales creadas (contraseña común): Demo1234seed
 */

import "dotenv/config";
import { randomUUID } from "crypto";
import { mkdirSync, writeFileSync, existsSync, statSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import pg from "pg";
import { hash } from "bcryptjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SESSION = "4fdeed";
const PASSWORD_PLAIN = "Demo1234seed";

const TIPOS_SERVICIO = [
  "PODA_ARBOLES",
  "DESAZOLVE_COLADERAS",
  "BACHEO",
  "REPARACION_LUMINARIA",
  "BALIZAMIENTO",
  "FUGA_AGUA",
  "PIPA_AGUA",
];

const TITULO_POR_TIPO = {
  PODA_ARBOLES: "Poda de árboles",
  DESAZOLVE_COLADERAS: "Desazolve de coladeras",
  BACHEO: "Bacheo",
  REPARACION_LUMINARIA: "Reparación de luminaria",
  BALIZAMIENTO: "Balizamiento",
  FUGA_AGUA: "Fuga de agua",
  PIPA_AGUA: "Pipa de agua",
};

/** Pares válidos CP + colonia (nombres alineados al catálogo interno codigosPostalesCoyoacan) */
const CP_COLONIAS = [
  { cp: "04000", colonia: "Villa Coyoacán" },
  { cp: "04010", colonia: "Barrio Santa Catarina" },
  { cp: "04030", colonia: "Barrio San Lucas" },
  { cp: "04100", colonia: "Del Carmen" },
  { cp: "04120", colonia: "San Diego Churubusco" },
  { cp: "04259", colonia: "20 de Agosto" },
  { cp: "04280", colonia: "Taxqueña" },
  { cp: "04300", colonia: "Ajusco" },
  { cp: "04310", colonia: "Monte de Piedad" },
  { cp: "04340", colonia: "Copilco El Bajo" },
  { cp: "04400", colonia: "Educación" },
  { cp: "04460", colonia: "Avante" },
  { cp: "04500", colonia: "Jardines del Pedregal de San Ángel" },
  { cp: "04510", colonia: "Universidad Nacional Autónoma de México" },
  { cp: "04600", colonia: "Pedregal de Santa Ursula" },
  { cp: "04620", colonia: "Pueblo de San Pablo Tepetlapa" },
  { cp: "04640", colonia: "El Reloj" },
  { cp: "04730", colonia: "Bosques de Tetlameya" },
  { cp: "04739", colonia: "El Caracol" },
];

const SECCIONES_ROTAR = ["345", "348", "352", "360", "365"];

/** JPEG minimal distinto por índice (tamaños de payload levemente diferentes) — mismo formato válido */
function jpegPlaceholderBytes(seed) {
  const base = Buffer.from(
    "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFAEBAAAAAAAAAAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AKAAB//Z",
    "base64",
  );
  const out = Buffer.from(base);
  if (seed > 0) {
    for (let i = 0; i < Math.min(seed, out.length - 4); i++) {
      out[out.length - 4 - i] ^= (seed + i) & 0xff;
    }
  }
  return out;
}

// #region agent log
async function agentLog(hypothesisId, message, data = {}) {
  try {
    await fetch("http://127.0.0.1:7435/ingest/9d549b99-c308-450d-b8b8-1d505551673e", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Debug-Session-Id": SESSION,
      },
      body: JSON.stringify({
        sessionId: SESSION,
        hypothesisId,
        location: "seed-demo-ciudadanos-reportes.mjs",
        message,
        data,
        timestamp: Date.now(),
        runId: process.env.DEBUG_RUN_ID ?? "seed-demo",
      }),
    });
  } catch {
    /* vacío — no bloquear semilla si el ingest local no está arriba */
  }
}
// #endregion

if (!process.env.DATABASE_URL) {
  await agentLog("H-env", "Falta DATABASE_URL", { ok: false });
  console.error("Falta DATABASE_URL en back/.env");
  process.exit(1);
}

await agentLog("H-env", "DATABASE_URL definida; conectando", { ok: true });

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const uploadsDir = path.join(__dirname, "..", "uploads", "reportes");

try {
  const { rows: calleRows } = await pool.query(
    `SELECT id, nombre FROM calle_coyoacan WHERE activa = true ORDER BY random() LIMIT 48`,
  );
  await agentLog("H-catalog", "Consulta calle_coyoacan", {
    activeCount: calleRows.length,
  });

  if (calleRows.length < 2) {
    await agentLog("H-catalog", "INSUFICIENTE: hacen falta al menos 2 calles activas", {
      activeCount: calleRows.length,
    });
    console.error(
      "Hay menos de 2 calles activas en calle_coyoacan. Ejecuta antes: npm run calles:sync",
    );
    process.exit(1);
  }

  mkdirSync(uploadsDir, { recursive: true });

  const emailPat = `%ciudadano-demo-${SESSION}-%@urbanos.seed`;
  await pool.query(
    `DELETE FROM "Reporte" WHERE descripcion LIKE $1 AND "userId" IN (SELECT id FROM "user" WHERE email LIKE $2)`,
    [`SEED_DEMO_${SESSION}%`, `%ciudadano-demo-${SESSION}-%@urbanos.seed`],
  );
  await pool.query(`DELETE FROM "user" WHERE email LIKE $1`, [`%ciudadano-demo-${SESSION}-%@urbanos.seed`]);
  await agentLog("H-user", "Limpieza previa registros mismo patrón email", { pattern: emailPat });

  const passwordHash = await hash(PASSWORD_PLAIN, 10);
  const userIds = [];
  const demoAccounts = [];

  for (let u = 1; u <= 5; u++) {
    const uid = randomUUID();
    const email = `ciudadano-demo-${SESSION}-${u}@urbanos.seed`;
    const telefono = `55601${String(1000 + u).padStart(5, "0")}`;
    const seccion = SECCIONES_ROTAR[(u - 1) % SECCIONES_ROTAR.length];
    const cpCombo = CP_COLONIAS[(u - 1) % CP_COLONIAS.length];
    try {
      await pool.query(
        `
        INSERT INTO "user" (
          id, nombre, "apellidoPaterno", "apellidoMaterno", email, direccion, telefono,
          "codigoPostal", colonia, seccion, "passwordHash", rol, "createdAt", "updatedAt"
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'CIUDADANO'::"RolUsuario",$12,$12)
      `,
        [
          uid,
          `Demo`,
          `Ciudadano${u}`,
          `Seed`,
          email,
          `Calle demostración ${u}, mz demo`,
          telefono,
          cpCombo.cp,
          cpCombo.colonia,
          seccion,
          passwordHash,
          new Date(),
        ],
      );
      userIds.push(uid);
      demoAccounts.push({ email, telefono, usuario: u });
      await agentLog("H-user", "Usuario demo insertado", { u, email, telefono, ok: true });
    } catch (e) {
      await agentLog("H-user", "Fallo INSERT usuario", {
        u,
        email,
        code: e?.code,
        message: String(e?.message ?? e),
        ok: false,
      });
      throw e;
    }
  }

  let reportOk = 0;
  let k = 0;
  const baseLat = 19.3269;
  const baseLng = -99.1511;

  for (let ui = 0; ui < 5; ui++) {
    const userId = userIds[ui];
    for (let r = 0; r < 5; r++) {
      const tipo = TIPOS_SERVICIO[(ui * 5 + r) % TIPOS_SERVICIO.length];
      const titulo = TITULO_POR_TIPO[tipo];
      const idxA = k % calleRows.length;
      let idxB = (k + 3 + ui) % calleRows.length;
      if (calleRows[idxB].id === calleRows[idxA].id) {
        idxB = (idxB + 1) % calleRows.length;
      }
      const c1 = calleRows[idxA];
      const c2 = calleRows[idxB];
      const cpPick = CP_COLONIAS[(k + ui + r) % CP_COLONIAS.length];
      const lat = Math.round((baseLat + ui * 0.004 + r * 0.0018) * 1e6) / 1e6;
      const lng = Math.round((baseLng - ui * 0.004 - r * 0.0018) * 1e6) / 1e6;
      const fname = `${randomUUID()}.jpg`;
      const fotoPathFs = path.join(uploadsDir, fname);
      const fotoAntesUrl = `/uploads/reportes/${fname}`;
      writeFileSync(fotoPathFs, jpegPlaceholderBytes(k));
      let byteLen = 0;
      try {
        byteLen = statSync(fotoPathFs).size;
      } catch {
        byteLen = 0;
      }
      await agentLog("H-fs", "Archivo foto demo escrito", {
        archivo: fname,
        bytes: byteLen,
        exists: existsSync(fotoPathFs),
      });

      const repId = randomUUID();
      const desc = `SEED_DEMO_${SESSION} user=${ui + 1} rep=${r + 1} tipo=${tipo} entre ${c1.nombre} y ${c2.nombre}`;
      try {
        await pool.query(
          `
          INSERT INTO "Reporte" (
            id, "userId", "tipoServicio", titulo, descripcion,
            "codigoPostal", colonia, calle, "numeroExterior",
            "entreCalle1Id", "entreCalle2Id",
            "fotoAntesUrl", latitud, longitud, estado, "createdAt", "updatedAt"
          ) VALUES (
            $1,$2,$3::"TipoServicioUrbano",$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'RECIBIDO'::"EstadoReporte",$15,$15
          )
        `,
          [
            repId,
            userId,
            tipo,
            titulo,
            desc,
            cpPick.cp,
            cpPick.colonia,
            `${c1.nombre} esq. zona demo`,
            String(10 + ui + r),
            c1.id,
            c2.id,
            fotoAntesUrl,
            lat,
            lng,
            new Date(),
          ],
        );
        reportOk += 1;
        await agentLog("H-reporte", "Reporte insertado", {
          reportOk,
          usuario: ui + 1,
          tipo,
          cp: cpPick.cp,
          c1: c1.nombre,
          c2: c2.nombre,
          foto: fotoAntesUrl,
          ok: true,
        });
      } catch (e) {
        await agentLog("H-reporte", "Fallo INSERT reporte", {
          code: e?.code,
          message: String(e?.message ?? e),
          tipo,
          usuario: ui + 1,
          ok: false,
        });
        throw e;
      }
      k += 1;
    }
  }

  const {
    rows: [{ n }],
  } = await pool.query(
    `SELECT COUNT(*)::int AS n FROM "Reporte" WHERE "userId" = ANY($1::text[])`,
    [userIds],
  );

  await agentLog("H-summary", "Demostración finalizada", {
    usuariosCreados: userIds.length,
    reportesInsertados: reportOk,
    cuentaReportesEnBd: n,
    match: n === reportOk,
    passwordDemo: PASSWORD_PLAIN,
  });

  console.log("\n=== Demostración creada (sesión " + SESSION + ") ===");
  console.log("Contraseña común:", PASSWORD_PLAIN);
  demoAccounts.forEach((a) => console.log(`  Usuario ${a.usuario}: ${a.email}`));
  console.log("Reportes insertados:", reportOk);
  console.log("Verificado COUNT en BD para esos usuarios:", n);
  console.log("Revise listas «Todos» / mapa — cada foto está en uploads/reportes\n");
} catch (err) {
  await agentLog("H-summary", "Error global script", {
    message: String(err?.message ?? err),
    stack: String(err?.stack ?? ""),
  });
  console.error(err);
  process.exit(1);
} finally {
  await pool.end();
}
