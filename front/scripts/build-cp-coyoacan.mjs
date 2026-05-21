import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const htmlPath = join(__dirname, "coyoacan-heraldo.md");
const html = readFileSync(htmlPath, "utf8");

/** CP -> colonias (desde enlaces colonia del sitio Heraldo) */
const porCp = new Map();

const reColonia =
  /<a href="\/distrito-federal\/coyoacan\/(\d{5})\/([^"/]+)\/">\s*<img[^>]*>([^<]+)<\/a>/g;
let m;
while ((m = reColonia.exec(html)) !== null) {
  const cp = m[1];
  const nombre = m[3].trim().replace(/\s+/g, " ");
  if (!nombre || /^[A-Z#]$/.test(nombre)) continue;
  if (!porCp.has(cp)) porCp.set(cp, new Set());
  porCp.get(cp).add(nombre);
}

/** CP listados sin página de colonia (solo bloque de códigos) */
const reSoloCp = /coyoacan\/(\d{5})\/">(\d{5})</g;
while ((m = reSoloCp.exec(html)) !== null) {
  const cp = m[1];
  if (!porCp.has(cp)) porCp.set(cp, new Set());
}

const catalogo = [...porCp.entries()]
  .map(([cp, set]) => ({
    cp,
    colonias: [...set].sort((a, b) => a.localeCompare(b, "es")),
  }))
  .sort((a, b) => a.cp.localeCompare(b.cp, "es"));

const invalid = catalogo.filter((e) => e.colonias.length === 0);
if (invalid.length) {
  console.error("CP sin colonia enlazada:", invalid.map((i) => i.cp).join(", "));
}

console.error("Total CP en catálogo:", catalogo.length);

const lines = [
  "/**",
  " * Códigos postales y colonias — Grupo Coyoacán, CDMX.",
  " * Derivado de enlaces en heraldo.com.mx/distrito-federal/coyoacan/ (referencia territorial, no sustituto de SEPOMEX).",
  " * Regenerar: `node front/scripts/build-cp-coyoacan.mjs` (requiere `coyoacan-heraldo.md`).",
  " */",
  "",
  "export type EntradaCpCoyoacan = { cp: string; colonias: string[] };",
  "",
  "export const CP_COYOACAN_CATALOGO: EntradaCpCoyoacan[] = [",
];

for (const { cp, colonias } of catalogo) {
  const arr = colonias.map((c) => JSON.stringify(c)).join(", ");
  lines.push(`  { cp: "${cp}", colonias: [${arr}] },`);
}
lines.push("];");
lines.push("");
lines.push("const mapaCp = new Map<string, string[]>(");
lines.push("  CP_COYOACAN_CATALOGO.map((e) => [e.cp, e.colonias]),");
lines.push(");");
lines.push("");
lines.push('export const CP_COYOACAN_VALORES: string[] = CP_COYOACAN_CATALOGO.map((e) => e.cp);');
lines.push("");
lines.push("/** Texto para mostrar bajo el selector (una o varias colonias). */");
lines.push("export function textoColoniasPorCp(cp: string): string {");
lines.push("  const col = mapaCp.get(cp);");
lines.push('  if (!col || col.length === 0) return "";');
lines.push('  return col.join(" · ");');
lines.push("}");
lines.push("");

const frontOut = join(__dirname, "..", "src", "lib", "codigosPostalesCoyoacan.ts");
writeFileSync(frontOut, lines.join("\n"), "utf8");
console.error("Wrote", frontOut);

const repoRoot = join(__dirname, "..", "..");
const backOut = join(repoRoot, "back", "src", "lib", "codigosPostalesCoyoacan.ts");
const backLines = [
  "/** Igual que front/src/lib/codigosPostalesCoyoacan.ts (generado). */",
  "",
  'export type EntradaCpCoyoacan = { cp: string; colonias: string[] };',
  "",
  "export const CP_COYOACAN_CATALOGO: EntradaCpCoyoacan[] = [",
];
for (const { cp, colonias } of catalogo) {
  const arr = colonias.map((c) => JSON.stringify(c)).join(", ");
  backLines.push(`  { cp: "${cp}", colonias: [${arr}] },`);
}
backLines.push("];");
backLines.push("");
backLines.push('export const CP_COYOACAN_VALORES: string[] = CP_COYOACAN_CATALOGO.map((e) => e.cp);');
backLines.push("");
backLines.push("const mapaCp = new Map<string, string[]>(");
backLines.push("  CP_COYOACAN_CATALOGO.map((e) => [e.cp, e.colonias]),");
backLines.push(");");
backLines.push("");
backLines.push("export function textoColoniasPorCp(cp: string): string {");
backLines.push("  const col = mapaCp.get(cp);");
backLines.push('  if (!col || col.length === 0) return "";');
backLines.push('  return col.join(" · ");');
backLines.push("}");

writeFileSync(backOut, backLines.join("\n"), "utf8");
console.error("Wrote", backOut);
