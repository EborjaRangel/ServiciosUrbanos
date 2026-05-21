-- CreateEnum
CREATE TYPE "RolUsuario" AS ENUM ('CIUDADANO', 'ADMIN');

-- AlterTable
ALTER TABLE "user" ADD COLUMN "rol" "RolUsuario" NOT NULL DEFAULT 'CIUDADANO';
