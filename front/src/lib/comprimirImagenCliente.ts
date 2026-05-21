/** Lado máximo (px) del lienzo tras el redimensionamiento, manteniendo la proporción. */
const MAX_LADO = 1920;

/** Calidad JPEG (0–1) balance entre tamaño y detalle visible en campo. */
const CALIDAD_JPEG = 0.82;

/**
 * Reduce la resolución y codifica como JPEG para bajar peso antes de subir.
 * Si falla el proceso o el resultado no es más liviano, devuelve el archivo original.
 */
export async function comprimirImagenParaReporte(archivo: File): Promise<File> {
  if (!(archivo instanceof File) || !archivo.type.startsWith("image/")) {
    return archivo;
  }

  try {
    const bitmap = await createImageBitmap(archivo);
    try {
      let { width, height } = bitmap;
      const ladoMayor = Math.max(width, height);
      if (ladoMayor > MAX_LADO) {
        const factor = MAX_LADO / ladoMayor;
        width = Math.round(width * factor);
        height = Math.round(height * factor);
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        return archivo;
      }
      ctx.drawImage(bitmap, 0, 0, width, height);

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, "image/jpeg", CALIDAD_JPEG);
      });
      if (!blob || blob.size === 0) {
        return archivo;
      }

      if (blob.size >= archivo.size) {
        return archivo;
      }

      const nombreBase = archivo.name.replace(/\.[^.]+$/i, "").trim() || "reporte";
      return new File([blob], `${nombreBase}.jpg`, {
        type: "image/jpeg",
        lastModified: Date.now(),
      });
    } finally {
      bitmap.close();
    }
  } catch {
    return archivo;
  }
}
