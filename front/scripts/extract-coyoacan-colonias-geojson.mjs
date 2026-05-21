/**
 * Genera:
 * - public/geo/coyoacan-colonias.geojson — colonias (polígonos)
 * - public/geo/coyoacan-alcaldia.geojson — contorno unificado de Grupo Coyoacán (unión de colonias)
 */
import * as turf from "@turf/turf";
import fs from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
const src = path.join(root, "scripts", "colonias_cdmx.geojson");
const outDir = path.join(root, "public", "geo");
const outColonias = path.join(outDir, "coyoacan-colonias.geojson");
const outAlcaldia = path.join(outDir, "coyoacan-alcaldia.geojson");

const j = JSON.parse(fs.readFileSync(src, "utf8"));
const features = (j.features ?? []).filter((x) => x?.properties?.alc === "Coyoacán");
fs.mkdirSync(outDir, { recursive: true });

const fc = { type: "FeatureCollection", features };
fs.writeFileSync(outColonias, JSON.stringify(fc));
console.log("Colonias Coyoacán:", features.length, "→", outColonias);

const merged = turf.union(fc);
if (!merged) {
  console.error("No se pudo unificar el contorno de Grupo Coyoacán.");
  process.exit(1);
}
merged.properties = { ...merged.properties, nombre: "Grupo Coyoacán" };
const fcAlcaldia = { type: "FeatureCollection", features: [merged] };
fs.writeFileSync(outAlcaldia, JSON.stringify(fcAlcaldia));
console.log("Contorno Grupo Coyoacán →", outAlcaldia);
