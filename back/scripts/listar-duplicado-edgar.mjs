import "dotenv/config";
import pg from "pg";

const emailBuscar = (process.argv[2] ?? "edgarborjarangel@hotmail.com").toLowerCase().trim();

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

const { rows } = await pool.query(
  `
  SELECT
    u.id,
    u.email,
    u.telefono,
    u."createdAt",
    u."emailVerifiedAt",
    COUNT(r.id)::int AS folios
  FROM "user" u
  LEFT JOIN "Reporte" r ON r."userId" = u.id
  WHERE LOWER(TRIM(u.email)) = $1
  GROUP BY u.id
  ORDER BY folios DESC, u."createdAt" ASC
  `,
  [emailBuscar],
);

console.log(JSON.stringify(rows, null, 2));
await pool.end();
