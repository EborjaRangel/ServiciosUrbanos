-- Coordinadas obligatorias: toda fila debe tener georreferencia para el mapa y trazabilidad.
-- Registros antiguos sin coordenadas (si existían): punto de referencia en Coyoacán centro.

UPDATE "Reporte"
SET
  "latitud" = COALESCE("latitud", 19.3469),
  "longitud" = COALESCE("longitud", -99.1611)
WHERE "latitud" IS NULL OR "longitud" IS NULL;

ALTER TABLE "Reporte" ALTER COLUMN "latitud" SET NOT NULL;
ALTER TABLE "Reporte" ALTER COLUMN "longitud" SET NOT NULL;
