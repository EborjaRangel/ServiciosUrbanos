-- Verificación de correo al registrarse
ALTER TABLE "user" ADD COLUMN "emailVerifiedAt" TIMESTAMP(3);
ALTER TABLE "user" ADD COLUMN "emailVerificationToken" TEXT;
ALTER TABLE "user" ADD COLUMN "emailVerificationExpiresAt" TIMESTAMP(3);

CREATE UNIQUE INDEX "user_emailVerificationToken_key" ON "user"("emailVerificationToken");

-- Cuentas ya existentes: consideradas verificadas para no bloquear acceso
UPDATE "user" SET "emailVerifiedAt" = COALESCE("emailVerifiedAt", NOW()) WHERE "emailVerifiedAt" IS NULL;
