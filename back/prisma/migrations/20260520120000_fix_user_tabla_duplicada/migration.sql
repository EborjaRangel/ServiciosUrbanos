-- Si existía una tabla "user" basura (pocas columnas) antes de migrar, el RENAME anterior
-- no renombró "User" → "user". Prisma usa "user" y solo ves 1 columna.
-- Aquí: quitar el stub y dejar el nombre final "user" en la tabla completa.
DO $$
DECLARE
  cols_user int := 0;
  cols_user_maj int := 0;
  has_user boolean;
  has_user_maj boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relname = 'user'
  ) INTO has_user;

  SELECT EXISTS (
    SELECT 1 FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relname = 'User'
  ) INTO has_user_maj;

  IF has_user THEN
    SELECT COUNT(*)::int INTO cols_user
    FROM pg_attribute a
    JOIN pg_class c ON a.attrelid = c.oid
    JOIN pg_namespace n ON c.relnamespace = n.oid
    WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relname = 'user'
      AND a.attnum > 0 AND NOT a.attisdropped;
  END IF;

  IF has_user_maj THEN
    SELECT COUNT(*)::int INTO cols_user_maj
    FROM pg_attribute a
    JOIN pg_class c ON a.attrelid = c.oid
    JOIN pg_namespace n ON c.relnamespace = n.oid
    WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relname = 'User'
      AND a.attnum > 0 AND NOT a.attisdropped;
  END IF;

  IF has_user_maj AND cols_user_maj >= 10 AND has_user AND cols_user < cols_user_maj THEN
    EXECUTE 'DROP TABLE "user" CASCADE';
    EXECUTE 'ALTER TABLE "User" RENAME TO "user"';
  END IF;
END $$;
