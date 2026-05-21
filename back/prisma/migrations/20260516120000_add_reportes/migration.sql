-- CreateEnum
CREATE TYPE "EstadoReporte" AS ENUM ('RECIBIDO', 'EN_SEGUIMIENTO', 'ATENDIDO');

-- CreateTable
CREATE TABLE "Reporte" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "ubicacion" TEXT,
    "estado" "EstadoReporte" NOT NULL DEFAULT 'RECIBIDO',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Reporte_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Reporte_userId_idx" ON "Reporte"("userId");

-- CreateIndex
CREATE INDEX "Reporte_userId_estado_idx" ON "Reporte"("userId", "estado");

-- AddForeignKey
ALTER TABLE "Reporte" ADD CONSTRAINT "Reporte_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
