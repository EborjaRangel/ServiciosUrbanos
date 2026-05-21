-- Reset masivo: todos los reportes vuelven a RECIBIDO para rehacer el flujo (seguimiento uno a uno desde el front).
-- Limpia turno y cierre; conserva folio, descripción, coords y foto inicial.

UPDATE "Reporte"
SET
  "estado" = 'RECIBIDO',
  "areaAlcaldia" = NULL,
  "fechaTurno" = NULL,
  "responsableArea" = NULL,
  "fotoDespuesUrl" = NULL,
  "atendidoPor" = NULL,
  "fechaAtencion" = NULL,
  "updatedAt" = CURRENT_TIMESTAMP;
