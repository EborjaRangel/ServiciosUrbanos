-- Dirección partida del incidente (alineado con schema Prisma Reporte).
ALTER TABLE "Reporte" ADD COLUMN "colonia" TEXT;
ALTER TABLE "Reporte" ADD COLUMN "calle" TEXT;
ALTER TABLE "Reporte" ADD COLUMN "numeroExterior" TEXT;
ALTER TABLE "Reporte" ADD COLUMN "numeroInterior" TEXT;
