-- Ejecutar en pgAdmin conectado a la base servicios_urbanos
-- =============================================================================
-- PASO 1 — Diagnóstico: ¿qué tablas hay y cuántas columnas tienen?
-- =============================================================================
SELECT c.relname AS tabla, COUNT(a.attnum) FILTER (WHERE a.attnum IS NOT NULL) AS columnas
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
LEFT JOIN pg_attribute a ON a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped
WHERE n.nspname = 'public' AND c.relkind = 'r'
GROUP BY c.relname
ORDER BY c.relname;

-- Si aparece "User" con muchas columnas (10+) y "user" con pocas (1–2):
--   → PASO 2a abajo.
-- Si SOLO aparece "user" con pocas columnas:
--   → PASO 2b y luego en PowerShell (carpeta back): npx prisma migrate reset
--     (o los DROP del PASO 2b y después: npx prisma db push)

-- =============================================================================
-- PASO 2a — Tabla buena sigue llamada "User"; "user" es basura
-- =============================================================================
-- Descomenta y ejecuta solo si el PASO 1 mostró eso:
-- DROP TABLE "user" CASCADE;
-- ALTER TABLE "User" RENAME TO "user";

-- =============================================================================
-- PASO 2b — Solo existe "user" rota: tirar tablas del modelo y regenerar desde Prisma
-- (Pierdes filas de user y reportes en esa base.)
-- =============================================================================
-- Descomenta y ejecuta, luego en back:
--   npx prisma migrate reset
-- (_confirmación sí_)  — recrea todo según migraciones.
--
-- Alternativa manual sin reset (si prefieres):
-- DROP TABLE IF EXISTS "Reporte" CASCADE;
-- DROP TABLE IF EXISTS "user" CASCADE;
-- DROP TABLE IF EXISTS "User" CASCADE;
-- DELETE FROM "_prisma_migrations";
-- y después: npx prisma migrate deploy
