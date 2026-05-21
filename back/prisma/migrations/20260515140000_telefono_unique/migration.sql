-- Normalizar teléfonos existentes (solo dígitos) antes del índice único
UPDATE "User" SET "telefono" = regexp_replace("telefono", '\D', '', 'g') WHERE "telefono" IS NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "User_telefono_key" ON "User"("telefono");
