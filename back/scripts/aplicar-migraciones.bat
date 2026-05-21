@echo off
cd /d "%~dp0\.."
echo Aplicando migraciones Prisma en la base indicada por DATABASE_URL...
call npx prisma migrate deploy
if errorlevel 1 (
  echo.
  echo Revise: PostgreSQL encendido, base servicios_urbanos creada, DATABASE_URL en .env correcta ^(localhost:5432^).
  pause
  exit /b 1
)
echo Listo: tablas User, Reporte y _prisma_migrations actualizadas.
pause
