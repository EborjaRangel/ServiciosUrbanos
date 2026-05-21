-- Cierre: evidencia resuelto, quién atendió y cuándo
ALTER TABLE "Reporte" ADD COLUMN "fotoDespuesUrl" TEXT;
ALTER TABLE "Reporte" ADD COLUMN "atendidoPor" TEXT;
ALTER TABLE "Reporte" ADD COLUMN "fechaAtencion" TIMESTAMP(3);
