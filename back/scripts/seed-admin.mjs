/**
 * Crea o actualiza un usuario ADMIN en la BD del back (.env).
 * También corrige nombre en cuentas existentes (UPSERT por email).
 *
 * Uso (desde carpeta back):
 *   node scripts/seed-admin.mjs
 *   node scripts/seed-admin.mjs admin@su.com admin123
 *
 * Variables opcionales en .env:
 *   SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, SEED_ADMIN_TELEFONO (solo en INSERT; 10 dígitos únicos)
 *
 * SQL directo (sin tocar contraseña; cambia correo si aplica):
 *   UPDATE "user" SET "nombre"='Admin', "apellidoPaterno"='SU', "apellidoMaterno"='', "updatedAt"=NOW()
 *   WHERE LOWER(email) = LOWER('admin@su.com');
 */
import "dotenv/config";
import pg from "pg";
import { hash } from "bcryptjs";
import { randomUUID } from "crypto";

const email = (
  process.argv[2] ??
  process.env.SEED_ADMIN_EMAIL ??
  "admin@su.com"
)
  .toLowerCase()
  .trim();
const password = process.argv[3] ?? process.env.SEED_ADMIN_PASSWORD ?? "admin123";
const telefonoSeed =
  (process.env.SEED_ADMIN_TELEFONO ?? "5559907001").replace(/\D/g, "") || "5559907001";

if (!process.env.DATABASE_URL) {
  console.error("Falta DATABASE_URL en back/.env");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

/** Visible junto como: Admin SU (nombre + apellidos; omitir materno vacío en el front) */
const nombre = "Admin";
const apellidoPaterno = "SU";
const apellidoMaterno = "";
const direccion = "Oficina central (cuenta técnica)";
const codigoPostal = "04000";
const colonia = "Villa Coyoacán";
const seccion = "345";

const passwordHash = await hash(password, 12);
const id = randomUUID();
const now = new Date();

const sql = `
INSERT INTO "user" (
  "id",
  "nombre",
  "apellidoPaterno",
  "apellidoMaterno",
  "email",
  "direccion",
  "telefono",
  "codigoPostal",
  "colonia",
  "seccion",
  "passwordHash",
  "rol",
  "emailVerifiedAt",
  "createdAt",
  "updatedAt"
) VALUES (
  $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'ADMIN'::"RolUsuario", $12, $12, $12
)
ON CONFLICT ("email") DO UPDATE SET
  "nombre" = EXCLUDED."nombre",
  "apellidoPaterno" = EXCLUDED."apellidoPaterno",
  "apellidoMaterno" = EXCLUDED."apellidoMaterno",
  "passwordHash" = EXCLUDED."passwordHash",
  "rol" = 'ADMIN'::"RolUsuario",
  "emailVerifiedAt" = COALESCE("user"."emailVerifiedAt", EXCLUDED."emailVerifiedAt"),
  "updatedAt" = EXCLUDED."updatedAt";
`;

try {
  await pool.query(sql, [
    id,
    nombre,
    apellidoPaterno,
    apellidoMaterno,
    email,
    direccion,
    telefonoSeed,
    codigoPostal,
    colonia,
    seccion,
    passwordHash,
    now,
  ]);
  console.log("Listo: usuario ADMIN en la base.");
  console.log("  Correo:", email);
  console.log("  Nombre:", `${nombre} ${apellidoPaterno}${apellidoMaterno ? ` ${apellidoMaterno}` : ""}`.trim());
  console.log("  Contraseña:", password);
  console.log("  Teléfono (solo si era nuevo):", telefonoSeed);
} catch (e) {
  if (
    typeof e === "object" &&
    e !== null &&
    "code" in e &&
    e.code === "23505" &&
    String(e.detail ?? "").includes("telefono")
  ) {
    console.error(
      "El teléfono ya existe en otra cuenta. Define otro en .env: SEED_ADMIN_TELEFONO=5551234567",
    );
  } else {
    console.error(e);
  }
  process.exit(1);
} finally {
  await pool.end();
}
