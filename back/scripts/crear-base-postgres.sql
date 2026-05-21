-- Ejecutar en pgAdmin o psql estando conectado a la base "postgres" (u otra admin).
-- Crea la base vacía; las tablas las genera Prisma con: npx prisma migrate deploy
--
-- Registros de usuarios (login/registro): tabla public."user" (nombre entre comillas en SQL).
-- Si en pgAdmin ves una tabla "user" casi vacía y otra "User" con datos, ejecuta scripts/diagnostico_tabla_registro.sql

CREATE DATABASE servicios_urbanos
  WITH ENCODING 'UTF8'
  TEMPLATE = template0;
