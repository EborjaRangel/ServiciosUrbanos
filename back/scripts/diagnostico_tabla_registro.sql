-- Diagnóstico: dónde están los registros de alta (POST /auth/register).
-- Base: servicios_urbanos  |  Esquema: public
--
-- La API usa Prisma modelo "User" → tabla física @@map("user") → en SQL: public."user"
-- (palabra reservada: en psql/pgAdmin conviene escribir comillas: SELECT * FROM "user";)
--
-- Si ves DOS tablas parecidas:
--   - "User" (U mayúscula): creada por migraciones antiguas de Prisma antes del RENAME
--   - "user" con pocas columnas: suele ser una tabla creada a mano; la del proyecto tiene ~12 columnas.
--
-- Conéctate a servicios_urbanos y ejecuta:

-- 1) Tablas cuyo nombre recuerda a usuario
SELECT tablename
FROM pg_tables
WHERE schemaname = 'public'
  AND (
    tablename ILIKE '%user%'
    OR tablename IN ('User', 'users')
  )
ORDER BY tablename;

-- 2) Columnas de cada candidata (sustituye si hace falta)
SELECT table_name, ordinal_position, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN (
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
      AND (tablename ILIKE '%user%' OR tablename IN ('User', 'users'))
  )
ORDER BY table_name, ordinal_position;

-- 3) Migraciones aplicadas por Prisma (deben estar todas en “finished”)
SELECT migration_name, finished_at, rolled_back_at
FROM "_prisma_migrations"
ORDER BY finished_at;
