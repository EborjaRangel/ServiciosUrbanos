-- AlterTable
ALTER TABLE "Reporte" ADD COLUMN     "cuadrillaAtencion" TEXT,
ADD COLUMN     "marcoAtendidoPorUserId" TEXT;

-- CreateIndex
CREATE INDEX "Reporte_marcoAtendidoPorUserId_idx" ON "Reporte"("marcoAtendidoPorUserId");

-- AddForeignKey
ALTER TABLE "Reporte" ADD CONSTRAINT "Reporte_marcoAtendidoPorUserId_fkey" FOREIGN KEY ("marcoAtendidoPorUserId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
