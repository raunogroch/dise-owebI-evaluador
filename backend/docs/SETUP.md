# Guía para levantar el proyecto

Sistema de Evaluación y Portafolio Web (**Diseño Web I - UPDS**).

## Estructura

```text
docker-compose.yml  envuelve postgres, backend y frontend (en la raíz)
.env                configuración para levantar los servicios (en la raíz)
backend/            API NestJS, Prisma, WebSockets/SSE, uploads, Dockerfile, docs y pruebas
frontend/           SPA React + TypeScript con Vite, Dockerfile y nginx.conf
```

Las imágenes de los estudiantes siguen en `backend/uploads/` y se montan dentro del contenedor `backend`.

## 1. Requisitos

- **Docker** y **Docker Compose**: levantan PostgreSQL 16, backend y frontend.
- PostgreSQL publica el puerto `5433` en el host para acceso local (base `evaluacion_upds`).
- **Node.js 24** y **npm** solo si quieres ejecutar la app fuera de Docker.

## 2. Configuración

El archivo `.env` de la raíz es usado por `docker-compose.yml` (`env_file: .env`):

```text
DATABASE_URL=postgresql://postgres:postgrespassword@postgres:5432/evaluacion_upds?schema=public
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgrespassword
POSTGRES_DB=evaluacion_upds
PORT=3000
HOST=0.0.0.0
PUBLIC_HOST=localhost
```

Dentro de Compose, `backend` conecta con el servicio `postgres`. Al ejecutar el backend en la máquina local, esa URL se convierte automáticamente en `127.0.0.1:5433`, el puerto publicado por `docker-compose.yml`.

Los datos de PostgreSQL se guardan en el volumen con nombre `disenowebi_postgres_evaluacion_data`, que Compose reutiliza si ya existe.

## 3. Levantar el proyecto con Docker

Desde la raíz del proyecto:

```bash
docker compose up -d --build
```

Compose levanta tres servicios:

| Servicio | Contenedor | Función | Acceso |
| --- | --- | --- | --- |
| `postgres` | `upds_evaluacion_postgres` | PostgreSQL 16 con volumen persistente | red interna, host `127.0.0.1:5433` |
| `backend` | `upds_evaluacion_backend` | NestJS: API, WebSockets, SSE y `/uploads/` | red interna, puerto 3000 |
| `frontend` | `upds_evaluacion_frontend` | Nginx: SPA React + TypeScript/Vite y proxy de `/api`, `/uploads` y `/ws` | `http://localhost:3000` |

`backend` espera a que `postgres` esté healthy y aplica el esquema de Prisma al iniciar. Nginx se encarga del fallback a `index.html` y de redirigir las peticiones en tiempo real al backend.

Verificación rápida:

```bash
curl http://localhost:3000/api/health
docker compose ps
```

## 4. Credenciales iniciales (docente)

- **Usuario:** `raul.noguera.rocha`
- **Contraseña:** `admin.123`

## 5. Ejecución local (sin Docker para la app)

Con `docker compose up -d` levantando PostgreSQL en `127.0.0.1:5433`, en dos terminales:

```bash
# Terminal 1: API en http://127.0.0.1:3000
cd backend
npm install
npm start
```

```bash
# Terminal 2: Vite en http://127.0.0.1:5173 (proxy de /api, /uploads y /ws)
cd frontend
npm install
npm run dev
```

Comandos útiles del backend:

```bash
cd backend
npm run build            # compila TypeScript a dist/
npm run prisma:push      # sincroniza el esquema con PostgreSQL
npm run prisma:generate  # regenera el cliente de Prisma
```

Comandos útiles del frontend:

```bash
cd frontend
npm run typecheck        # valida TypeScript
npm run build            # genera dist/ con Vite
npm run preview          # sirve dist/ localmente
```

## 6. Pruebas

Con la API accesible en `http://127.0.0.1:3000`:

```bash
cd backend
npm test
```

> La suite crea y confirma estudiantes de prueba en PostgreSQL.

## 7. Detener y reiniciar

```bash
docker compose down        # detiene postgres, backend y frontend; conserva los datos
docker compose restart
docker compose up -d --build   # tras cambios en el código

# Solo si quieres borrar también la base de datos:
docker compose down -v
```
