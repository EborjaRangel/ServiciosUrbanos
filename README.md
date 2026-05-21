# Servicios Urbanos

Portal para registro y seguimiento de solicitudes de servicios urbanos (Grupo Coyoacán).

## Estructura

| Carpeta | Descripción |
|---------|-------------|
| `back/` | API Express + Prisma (PostgreSQL) |
| `front/` | Aplicación Next.js (panel ciudadano y administración) |
| `web/` | Variante web (si aplica) |

## Requisitos

- Node.js 20+
- PostgreSQL
- Variables en `back/.env` y `front/.env` (ver `*.env.example` en cada carpeta)

## Desarrollo local

```bash
# Backend (puerto 4000)
cd back
npm install
npx prisma migrate deploy
npm run dev

# Frontend (puerto 3000)
cd front
npm install
npm run dev
```

## Datos INE / secciones

Los shapefiles y el ZIP `SECCION_INE_2024.zip` no están en el repositorio por tamaño. Mantén esos archivos solo en tu máquina si los usas para mapas o catálogos.

## Correo de verificación

Configura SMTP en `back/.env` (Gmail con **contraseña de aplicación**). Ver comentarios en `back/.env.example`.
