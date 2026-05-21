-- Catálogo de calles de Coyoacán (CDMX). Ampliar con datos oficiales según la alcaldía.
CREATE TABLE "calle_coyoacan" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "calle_coyoacan_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "calle_coyoacan_nombre_key" ON "calle_coyoacan"("nombre");

-- Texto libre previo: crear filas de catálogo y conservar enlace
INSERT INTO "calle_coyoacan" ("id", "nombre", "activa", "createdAt")
SELECT gen_random_uuid()::text, v.nom, true, CURRENT_TIMESTAMP
FROM (
  SELECT DISTINCT TRIM("entreCalle1") AS nom FROM "Reporte"
  WHERE "entreCalle1" IS NOT NULL AND TRIM("entreCalle1") <> ''
  UNION
  SELECT DISTINCT TRIM("entreCalle2") AS nom FROM "Reporte"
  WHERE "entreCalle2" IS NOT NULL AND TRIM("entreCalle2") <> ''
) AS v
ON CONFLICT ("nombre") DO NOTHING;

ALTER TABLE "Reporte" ADD COLUMN "entreCalle1Id" TEXT;
ALTER TABLE "Reporte" ADD COLUMN "entreCalle2Id" TEXT;

UPDATE "Reporte" r
SET "entreCalle1Id" = c."id"
FROM "calle_coyoacan" c
WHERE r."entreCalle1" IS NOT NULL AND TRIM(r."entreCalle1") = c."nombre";

UPDATE "Reporte" r
SET "entreCalle2Id" = c."id"
FROM "calle_coyoacan" c
WHERE r."entreCalle2" IS NOT NULL AND TRIM(r."entreCalle2") = c."nombre";

ALTER TABLE "Reporte" DROP COLUMN "entreCalle1";
ALTER TABLE "Reporte" DROP COLUMN "entreCalle2";

ALTER TABLE "Reporte" ADD CONSTRAINT "Reporte_entreCalle1Id_fkey" FOREIGN KEY ("entreCalle1Id") REFERENCES "calle_coyoacan"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Reporte" ADD CONSTRAINT "Reporte_entreCalle2Id_fkey" FOREIGN KEY ("entreCalle2Id") REFERENCES "calle_coyoacan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Inicial: vialidades de referencia en la demarcación (sustituir/ampliar con catálogo municipal completo).
INSERT INTO "calle_coyoacan" ("id", "nombre", "activa", "createdAt")
SELECT gen_random_uuid()::text, n.nom, true, CURRENT_TIMESTAMP
FROM (
  VALUES
    ('Avenida Canal de Miramontes'),
    ('Avenida Centenario'),
    ('Avenida Coyoacán'),
    ('Avenida División del Norte'),
    ('Avenida Ejército Nacional'),
    ('Avenida México'),
    ('Avenida Miguel Ángel de Quevedo'),
    ('Avenida Rafael Ángel de la Peña'),
    ('Avenida Río Churubusco'),
    ('Avenida Rancho Vista Hermosa'),
    ('Avenida Universidad'),
    ('Calzada de Tlalpan'),
    ('Calzada Taxqueña'),
    ('Calzada La Virgen'),
    ('Calle 5 de Mayo'),
    ('Calle Cabildo'),
    ('Calle Francisco Sosa'),
    ('Callejón del Aguacate'),
    ('Calle Felipe Carrillo Puerto'),
    ('Calle Guillermo Prieto'),
    ('Calle Higuera'),
    ('Calle Ignacio Allende'),
    ('Calle La Conchita'),
    ('Calle Moctezuma'),
    ('Calle Niños Héroes'),
    ('Calle Parque de Coyoacán'),
    ('Calle Parras'),
    ('Calle Salvador Novo'),
    ('Calle Santo Tomás'),
    ('Calle Tres Cruces'),
    ('Calle Viena'),
    ('Calle Xicoténcatl'),
    ('Eje 3 Sur Avenida Baja California'),
    ('Eje 5 Sur Avenida 5 de Mayo'),
    ('Eje 6 Sur Maestro José Vasconcelos'),
    ('Coruña'),
    ('Diagonal de San Antonio'),
    ('Prolongación División del Norte'),
    ('Calle Miguel Leandro Valle'),
    ('Calle Olivar'),
    ('Calle Coyoacán'),
    ('Viaducto Río de la Piedad')
) AS n(nom)
ON CONFLICT ("nombre") DO NOTHING;
