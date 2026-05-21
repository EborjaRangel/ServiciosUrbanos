import { DBFFile } from "dbffile";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(__dirname, "..", "..");
const dbfPath = join(repoRoot, "SECCION_shp", "SECCION", "SECCION.dbf");

const dbf = await DBFFile.open(dbfPath, { encoding: "latin1" });
const names = dbf.fields.map((f) => f.name);
console.error("Fields:", names.join(", "));

/** Normaliza número de campo INE (a veces string con espacios) */
function num(v) {
  if (v == null || v === "") return null;
  const n = Number(String(v).trim());
  return Number.isFinite(n) ? n : null;
}

const entKey = names.find((n) => /ENTIDAD|^CVE_ENT|^CVEENT/i.test(n)) ?? "ENTIDAD";
const munKey =
  names.find((n) => /^MUN|^CVE_MUN|^CVEMUN|NOM_MUN/i.test(n) && !/NOM_MUN/i.test(n)) ?? "MUNICIPIO";
const secKey = names.find((n) => /SECC/i.test(n) && !/SECCIONAM/i.test(n)) ?? "SECCION";

console.error("Using keys:", entKey, munKey, secKey);

const secciones = new Set();
for await (const record of dbf) {
  const ent = num(record[entKey]);
  const mun = num(record[munKey]);
  if (ent === 9 && mun === 3) {
    const s = num(record[secKey]);
    if (s != null) secciones.add(s);
  }
}

const sorted = [...secciones].sort((a, b) => a - b);
console.error("Count:", sorted.length);
if (sorted.length !== 403) {
  console.error("WARNING: expected 403 sections, got", sorted.length);
}

const valuesBlock = sorted.map((n) => `  "${n}",`).join("\n");

const frontPath = join(__dirname, "..", "src", "lib", "seccionesCoyoacan.ts");
const frontLines = [
  "/**",
  " * Secciones electorales de Coyoacán (CDMX), CVE_ENT=9, CVE_MUN=3.",
  " * Fuente: capa oficial INE (vigente a partir del 27/11/2024), archivo SECCION.zip — numeración no consecutiva.",
  " * Regenerar desde la raíz del repo (con SECCION_shp/...): `node front/scripts/build-secciones-coyoacan.mjs`",
  " */",
  "",
  "export const SECCIONES_COYOACAN_VALORES: string[] = [",
  valuesBlock,
  "];",
  "",
  "export const SECCIONES_COYOACAN = SECCIONES_COYOACAN_VALORES.map((value) => ({",
  "  value,",
  '  label: String(value).padStart(4, "0"),',
  "}));",
  "",
].join("\n");

writeFileSync(frontPath, frontLines, "utf8");
console.error("Wrote", frontPath);

const backPath = join(repoRoot, "back", "src", "lib", "seccionesCoyoacan.ts");
const backLines = [
  "/**",
  " * Mismo catálogo que front/src/lib/seccionesCoyoacan.ts (generado con el script del front).",
  " * Fuente INE: SECCION.zip (cob_2024), filtro ENTIDAD=9, MUNICIPIO=3 (Coyoacán).",
  " */",
  "",
  "export const SECCIONES_COYOACAN_VALORES: string[] = [",
  valuesBlock,
  "];",
  "",
].join("\n");

writeFileSync(backPath, backLines, "utf8");
console.error("Wrote", backPath);
