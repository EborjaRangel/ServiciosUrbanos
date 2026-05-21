import "dotenv/config";
import pg from "pg";

const userId = process.argv[2];
if (!userId) {
  console.error("Uso: node scripts/eliminar-usuario-sin-folios.mjs <userId>");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

const prev = await pool.query(
  `SELECT u.id, u.email, COUNT(r.id)::int AS folios
   FROM "user" u
   LEFT JOIN "Reporte" r ON r."userId" = u.id
   WHERE u.id = $1
   GROUP BY u.id`,
  [userId],
);

if (prev.rows.length === 0) {
  console.error("Usuario no encontrado:", userId);
  process.exit(1);
}

const row = prev.rows[0];
if (Number(row.folios) > 0) {
  console.error(`Abortado: el usuario tiene ${row.folios} folios. Solo se elimina si folios = 0.`);
  process.exit(1);
}

await pool.query(`DELETE FROM "user" WHERE id = $1`, [userId]);
console.log("Eliminado:", row.email, "| id:", row.id);
await pool.end();
