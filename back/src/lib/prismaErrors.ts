/** Mensaje HTTP si el fallo viene de conexión / credenciales PostgreSQL (códigos Prisma P10xx). */
export function mensajeErrorConexionDb(err: unknown): string | null {
  if (typeof err !== "object" || err === null) {
    return null;
  }
  const o = err as { code?: string };
  const code = o.code;
  if (code === "P1000") {
    return "PostgreSQL rechazó el usuario o la contraseña. Edita DATABASE_URL en back/.env (usuario y contraseña reales del servidor) y vuelve a intentar.";
  }
  if (code === "P1001") {
    return "No se alcanza PostgreSQL en el host/puerto de DATABASE_URL. Comprueba que el servicio PostgreSQL esté iniciado en Windows.";
  }
  if (code === "P1017") {
    return "La conexión a PostgreSQL se cerró. Revisa que el servidor esté estable y DATABASE_URL sea correcta.";
  }
  if (typeof code === "string" && code.startsWith("P10")) {
    return "Error al conectar con la base de datos. Verifica DATABASE_URL, que exista la base servicios_urbanos y que ejecutaste: npx prisma migrate deploy";
  }
  return null;
}
