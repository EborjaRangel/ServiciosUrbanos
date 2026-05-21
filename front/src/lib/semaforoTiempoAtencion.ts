const MS_HORA = 60 * 60 * 1000;

export type NivelSemaforoAtencion = "verde" | "amarillo" | "rojo";

/** Horas transcurridas entre el registro del reporte y la fecha de atención; null si las fechas no son válidas. */
export function horasEntreRegistroYAtencion(createdAtIso: string, fechaAtencionIso: string): number | null {
  const inicio = new Date(createdAtIso).getTime();
  const fin = new Date(fechaAtencionIso).getTime();
  if (!Number.isFinite(inicio) || !Number.isFinite(fin)) {
    return null;
  }
  const ms = Math.max(0, fin - inicio);
  return ms / MS_HORA;
}

/**
 * Verde: menor a 48 h · Amarillo: de 48 h a 96 h inclusive · Rojo: más de 96 h
 */
export function nivelSemaforoPorHoras(horas: number): NivelSemaforoAtencion {
  if (Number.isNaN(horas) || horas < 0) {
    return "verde";
  }
  if (horas < 48) {
    return "verde";
  }
  if (horas <= 96) {
    return "amarillo";
  }
  return "rojo";
}

/** Horas con un decimal si es menor a 10; entero en caso contrario (texto para UI). */
export function formatearHorasParaTexto(horas: number): string {
  return horas < 10 ? horas.toFixed(1) : String(Math.round(horas));
}

export function textoDescriptivoSemaforo(nivel: NivelSemaforoAtencion, horas: number): string {
  const h = formatearHorasParaTexto(horas);
  switch (nivel) {
    case "verde":
      return `Oportuno: menos de 48 horas entre el registro y la atención (${h} h).`;
    case "amarillo":
      return `Demora moderada: entre 48 y 96 horas (${h} h).`;
    case "rojo":
      return `Fuera del tiempo objetivo: más de 96 horas (${h} h).`;
    default:
      return "";
  }
}

/**
 * Texto corto en mayúsculas: horas entre el registro (`createdAt`) y la atención.
 * `null` si no hay fecha de atención o las fechas no son válidas.
 */
export function fraseHorasDesdeRegistroHastaAtencion(
  createdAtIso: string,
  fechaAtencionIso: string | null | undefined,
): string | null {
  if (!fechaAtencionIso) return null;
  const horas = horasEntreRegistroYAtencion(createdAtIso, fechaAtencionIso);
  if (horas === null) return null;
  const h = formatearHorasParaTexto(horas);
  return `ATENDIDO EN ${h} HORAS`;
}
