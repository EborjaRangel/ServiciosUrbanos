-- Seguimiento: álcaldía, cuándo se turnó y responsable
ALTER TABLE "Reporte" ADD COLUMN "areaAlcaldia" TEXT;
ALTER TABLE "Reporte" ADD COLUMN "fechaTurno" TIMESTAMP(3);
ALTER TABLE "Reporte" ADD COLUMN "responsableArea" TEXT;
