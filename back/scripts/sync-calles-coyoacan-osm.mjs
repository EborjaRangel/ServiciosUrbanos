/**
 * Sincroniza el catálogo `calle_coyoacan` con vialidades nombradas dentro del límite OSM
 * de Grupo Coyoacán (relation 5605709, INEGI 09003).
 *
 * Requiere: DATABASE_URL en entorno (.env) apuntando a servicios_urbanos.
 *
 * Uso:
 *   cd back
 *   node scripts/sync-calles-coyoacan-osm.mjs           # importa a PostgreSQL
 *   node scripts/sync-calles-coyoacan-osm.mjs --dry-run # solo muestra estadísticas
 *
 * Fuente: OpenStreetMap (Overpass API). Respeta la licencia ODbL.
 */

import "dotenv/config";
import pg from "pg";

const RELATION_COYOACAN = 5605709;

const OVERPASS_QUERY = `[out:json][timeout:900];
area(360${RELATION_COYOACAN})->.coyo;
(
  way["highway"]["name"](area.coyo);
);
out tags;`;

const OVERPASS_URLS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];

function nombresDesdeElementos(elements) {
  const set = new Set();
  for (const el of elements ?? []) {
    const raw = el?.tags?.name;
    if (typeof raw !== "string") {
      continue;
    }
    for (const part of raw.split(";")) {
      const n = part.replace(/\s+/g, " ").trim();
      if (n.length >= 2 && n.length <= 200) {
        set.add(n);
      }
    }
  }
  return [...set].sort((a, b) => a.localeCompare(b, "es"));
}

async function consultarOverpass() {
  const errSig = [];
  for (const url of OVERPASS_URLS) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          Accept: "application/json",
          "User-Agent": "ServiciosUrbanos-calle-sync/1.0 (Grupo Coyoacán, CDMX)",
        },
        body: OVERPASS_QUERY,
      });
      if (!res.ok) {
        errSig.push(`${url}: HTTP ${res.status}`);
        continue;
      }
      const data = await res.json();
      if (data.remark) {
        console.warn("Overpass:", data.remark);
      }
      const elements = data.elements;
      if (!Array.isArray(elements)) {
        errSig.push(`${url}: respuesta sin elements`);
        continue;
      }
      return { elements, fuente: url };
    } catch (e) {
      errSig.push(`${url}: ${e?.message ?? e}`);
    }
  }
  throw new Error(`No se pudo consultar Overpass. Intentos:\n${errSig.join("\n")}`);
}

async function insertarEnPostgres(nombres) {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Falta DATABASE_URL");
  }
  const pool = new pg.Pool({ connectionString });
  const client = await pool.connect();
  const chunk = 400;
  let insertadas = 0;
  try {
    await client.query("BEGIN");
    for (let i = 0; i < nombres.length; i += chunk) {
      const batch = nombres.slice(i, i + chunk);
      const r = await client.query(
        `INSERT INTO "calle_coyoacan" ("id", "nombre", "activa", "createdAt")
         SELECT gen_random_uuid()::text, unn.n, true, NOW()
         FROM unnest($1::text[]) AS unn(n)
         ON CONFLICT ("nombre") DO NOTHING`,
        [batch],
      );
      insertadas += r.rowCount ?? 0;
    }
    await client.query("COMMIT");
    return insertadas;
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
    await pool.end();
  }
}

const dryRun = process.argv.includes("--dry-run");

const main = async () => {
  console.log("Consultando OpenStreetMap (Grupo Coyoacán)…");
  const { elements, fuente } = await consultarOverpass();
  console.log("Fuente:", fuente);
  console.log("Vías con nombre (elementos):", elements.length);

  const nombres = nombresDesdeElementos(elements);
  console.log("Nombres de calle únicos:", nombres.length);

  if (dryRun) {
    console.log("\nPrimeras 15 (orden alfabético):");
    console.log(nombres.slice(0, 15).join("\n"));
    return;
  }

  console.log("Insertando en PostgreSQL (omitir duplicados por nombre)…");
  const insertadas = await insertarEnPostgres(nombres);
  console.log("Filas nuevas insertadas:", insertadas);
  console.log("Listo. Calles ya existentes no se modificaron (ON CONFLICT DO NOTHING).");
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
