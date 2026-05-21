/**
 * Diagnóstico: misma BD que el back (.env en carpeta back).
 * Uso: node scripts/debug-login.mjs [correo] [contraseña]
 */
import "dotenv/config";
import pg from "pg";
import { compare } from "bcryptjs";

const email = (process.argv[2] ?? "admin@su.com").toLowerCase().trim();
const password = process.argv[3] ?? "admin123";

const conn = process.env.DATABASE_URL;
if (!conn) {
  console.error("Falta DATABASE_URL en back/.env");
  process.exit(1);
}

/** Host y nombre de base (sin contraseña) para comprobar que pgAdmin apunta al mismo sitio. */
function resumenConexion(urlString) {
  try {
    const u = new URL(urlString);
    const db = u.pathname.replace(/^\//, "").split("?")[0] || "(sin nombre)";
    return `${u.hostname}:${u.port || "5432"} / base "${db}" / usuario "${u.username || "?"}"`;
  } catch {
    return "(URL no parseable)";
  }
}

const pool = new pg.Pool({ connectionString: conn });

try {
  console.log("Conectando a:", resumenConexion(conn));
  console.log("");

  const { rows } = await pool.query(
    `SELECT "email", "passwordHash", LENGTH("passwordHash") AS len
     FROM "user"
     WHERE LOWER("email") = $1`,
    [email],
  );

  if (rows.length === 0) {
    console.log(`NO hay usuario con email (lower): ${email}`);
    const { rows: lista } = await pool.query(
      `SELECT "email" FROM "user" ORDER BY "email" ASC LIMIT 15`,
    );
    const total = await pool.query(`SELECT COUNT(*)::int AS n FROM "user"`);
    console.log(`Hay ${total.rows[0]?.n ?? "?"} usuario(s) en esta base.`);
    if (lista.length) {
      console.log("Algunos correos que SÍ existen aquí:");
      for (const r of lista) console.log("  -", r.email);
    } else {
      console.log("La tabla está vacía: crea la cuenta desde /registro en el front.");
    }
    console.log("");
    console.log("Si en pgAdmin ves admin@su.com pero aquí no, NO es la misma base:");
    console.log("  Compara host, puerto y nombre de BD con «Conectando a» arriba.");
    process.exit(2);
  }

  const row = rows[0];
  console.log("Usuario encontrado:");
  console.log("  email en BD:", row.email);
  console.log("  longitud passwordHash:", row.len, "(bcrypt válido suele ser 60)");
  console.log("  inicio hash:", String(row.passwordHash).slice(0, 7));

  const ok = await compare(password, row.passwordHash);
  console.log(`\ncompare("${password}", hash en BD):`, ok ? "OK — debería hacer login en el API" : "FALSA — contraseña no coincide con el hash guardado");

  if (!ok) {
    console.log("\nSi acabas de hacer UPDATE, verifica:");
    console.log("  - Que pegaste el hash completo (60 caracteres) entre comillas simples.");
    console.log("  - Que el cliente SQL ejecutó contra la misma base que esta DATABASE_URL.");
  }
} finally {
  await pool.end();
}
