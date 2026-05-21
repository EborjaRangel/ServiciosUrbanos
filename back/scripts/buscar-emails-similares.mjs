import "dotenv/config";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

const dupes = await pool.query(`
  SELECT LOWER(TRIM(email)) AS email_norm, COUNT(*)::int AS cuentas
  FROM "user"
  GROUP BY LOWER(TRIM(email))
  HAVING COUNT(*) > 1
  ORDER BY cuentas DESC
`);

console.log("--- Correos duplicados (normalizado) ---");
console.log(JSON.stringify(dupes.rows, null, 2));

const edgar = await pool.query(`
  SELECT u.id, u.email, u.telefono, u."createdAt",
         COUNT(r.id)::int AS folios
  FROM "user" u
  LEFT JOIN "Reporte" r ON r."userId" = u.id
  WHERE u.email ILIKE '%edgar%borjar%' OR u.email ILIKE '%hotmail%edgar%'
  GROUP BY u.id
  ORDER BY folios DESC
`);

console.log("--- Usuarios relacionados con edgar/borjar ---");
console.log(JSON.stringify(edgar.rows, null, 2));

await pool.end();
