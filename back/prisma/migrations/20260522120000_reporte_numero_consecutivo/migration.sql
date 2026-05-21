-- Folio único consecutivo para búsqueda
ALTER TABLE "Reporte" ADD COLUMN "numeroConsecutivo" INTEGER;

UPDATE "Reporte" r
SET "numeroConsecutivo" = s.rn
FROM (
  SELECT id, ROW_NUMBER() OVER (ORDER BY "createdAt" ASC) AS rn
  FROM "Reporte"
) s
WHERE r.id = s.id;

CREATE SEQUENCE "Reporte_numeroConsecutivo_seq";
-- Use 1 as minimum start value to avoid setval error when table is empty
SELECT setval(
  '"Reporte_numeroConsecutivo_seq"',
  COALESCE((SELECT MAX("numeroConsecutivo") FROM "Reporte"), 1)
);

ALTER TABLE "Reporte"
  ALTER COLUMN "numeroConsecutivo" SET DEFAULT nextval('"Reporte_numeroConsecutivo_seq"');
ALTER TABLE "Reporte" ALTER COLUMN "numeroConsecutivo" SET NOT NULL;
CREATE UNIQUE INDEX "Reporte_numeroConsecutivo_key" ON "Reporte"("numeroConsecutivo");
ALTER SEQUENCE "Reporte_numeroConsecutivo_seq" OWNED BY "Reporte"."numeroConsecutivo";
