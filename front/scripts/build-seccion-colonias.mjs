/**
 * Cruza polígonos INE (SECCION, ENT9 MUN3) con colonias CDMX (cve_alc=003).
 * Ejecutar: cd front && node scripts/build-seccion-colonias.mjs
 */

import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import * as shapefile from "shapefile";
import * as turf from "@turf/turf";
import proj4 from "proj4";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(__dirname, "..", "..");

const INE_LAMBERT =
  "+proj=lcc +lat_1=17.5 +lat_2=29.5 +lat_0=12 +lon_0=-102 +x_0=0 +y_0=0 +datum=WGS84 +units=m +no_defs";

function reproyectarAnillos(coords, tipo) {
  if (tipo === "Polygon") {
    return coords.map((anillo) => anillo.map(([x, y]) => proj4(INE_LAMBERT, "WGS84", [x, y])));
  }
  if (tipo === "MultiPolygon") {
    return coords.map((poli) => poli.map((anillo) => anillo.map(([x, y]) => proj4(INE_LAMBERT, "WGS84", [x, y]))));
  }
  return coords;
}

function reproyectarGeometria(geom) {
  if (!geom || !geom.type || !geom.coordinates) return null;
  try {
    return { type: geom.type, coordinates: reproyectarAnillos(geom.coordinates, geom.type) };
  } catch {
    return null;
  }
}

const coloniasPath = path.join(__dirname, "colonias_cdmx.geojson");
if (!fs.existsSync(coloniasPath)) {
  console.error("Falta", coloniasPath);
  process.exit(1);
}

const coloniasFC = JSON.parse(fs.readFileSync(coloniasPath, "utf8"));
const coloniasCoyoacan = coloniasFC.features.filter((f) => f.properties?.cve_alc === "003");

const shpPath = path.join(repoRoot, "SECCION_shp_full", "SECCION", "SECCION.shp");
const dbfPath = path.join(repoRoot, "SECCION_shp_full", "SECCION", "SECCION.dbf");

if (!fs.existsSync(shpPath)) {
  console.error("Falta capa INE:", shpPath);
  process.exit(1);
}

const source = await shapefile.open(shpPath, dbfPath);
const mapa = new Map();

let leidos = 0;
let r = await source.read();
while (!r.done) {
  leidos++;
  const feature = r.value;
  const p = feature.properties;
  const ent = Number(p.ENTIDAD);
  const mun = Number(p.MUNICIPIO);
  if (ent === 9 && mun === 3) {
    const sec = String(Number(p.SECCION));
    const geomWgs = reproyectarGeometria(feature.geometry);
    if (geomWgs) {
      let secFeat;
      try {
        secFeat = turf.feature(geomWgs);
      } catch {
        secFeat = null;
      }
      if (secFeat) {
        if (!mapa.has(sec)) mapa.set(sec, new Set());
        const set = mapa.get(sec);
        for (const col of coloniasCoyoacan) {
          try {
            if (turf.booleanIntersects(secFeat, col)) {
              const nombre = col.properties?.colonia;
              if (nombre) set.add(nombre);
            }
          } catch {
            /* noop */
          }
        }
      }
    }
  }
  r = await source.read();
}

console.error("Registros leídos (capa nacional):", leidos);
console.error("Secciones Coyoacán resultado:", mapa.size);

const ordenadas = [...mapa.entries()].sort((a, b) => Number(a[0]) - Number(b[0]));

const lines = [
  "/**",
  " * Colonias (datos.cdmx) que intersectan cada sección INE en Coyoacán.",
  " * Generado: `node front/scripts/build-seccion-colonias.mjs`",
  " */",
  "",
  "export const COLONIAS_POR_SECCION: Record<string, string[]> = {",
];

for (const [sec, set] of ordenadas) {
  const arr = [...set].sort((a, b) => a.localeCompare(b, "es"));
  const inner = arr.map((s) => JSON.stringify(s)).join(", ");
  lines.push(`  "${sec}": [${inner}],`);
}
lines.push("};");
lines.push("");
lines.push("export function textoColoniasPorSeccion(seccion: string): string {");
lines.push("  const lista = COLONIAS_POR_SECCION[seccion];");
lines.push("  if (!lista || lista.length === 0) return \"\";");
lines.push("  return lista.join(\" · \");");
lines.push("}");
lines.push("");

const outFront = path.join(__dirname, "..", "src", "lib", "seccionColoniasCoyoacan.ts");
fs.writeFileSync(outFront, lines.join("\n"), "utf8");
console.error("Wrote", outFront);

const outBack = path.join(repoRoot, "back", "src", "lib", "seccionColoniasCoyoacan.ts");
fs.writeFileSync(outBack, lines.join("\n"), "utf8");
console.error("Wrote", outBack);

const vacias = ordenadas.filter(([, s]) => s.size === 0).length;
if (vacias > 0) console.error("Secciones sin colonia:", vacias);
