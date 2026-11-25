# Guía para levantar los servicios del proyecto

Sistema de Evaluación y Portafolio Web (**Diseño Web I - UPDS**).

## 1. Requisitos previos

- **Node.js** (v20+ / v24 recomendado) y **npm**
- **Docker** y **Docker Compose** (para PostgreSQL)

## 2. Instalar dependencias

Desde la raíz del proyecto:

```bash
npm install
```

## 3. Levantar la base de datos (PostgreSQL en Docker)

Inicia el contenedor de PostgreSQL en segundo plano:

```bash
docker compose up -d
```

Esto levanta el servicio `upds_evaluacion_postgres` (`postgres:16-alpine`) con la siguiente configuración por defecto:

- **Host:** `127.0.0.1`
- **Puerto:** `5433` (mapeado a `5432` del contenedor)
- **Base de datos:** `evaluacion_upds`
- **Usuario:** `postgres`
- **Contraseña:** `postgrespassword`

> Puedes verificar que la base de datos esté lista con:
> ```bash
> docker compose ps
> ```

## 4. Compilar el frontend

Genera el bundle de React (`public/js/bundle.js`) con `esbuild`:

```bash
npm run build
```

## 5. Levantar el backend y servidor web (Backend + Frontend + WebSockets)

En este proyecto, el **backend** (`backend/server.js`) y el **frontend** (`public/`) corren dentro del **mismo servidor Node.js** (API REST, WebSockets y archivos estáticos).

Con PostgreSQL ya encendido (`docker compose up -d`), inicia el backend desde la raíz del proyecto:

```bash
npm start
```

*(O ejecutando directamente `node backend/server.js`.)*

Una vez iniciado, el backend escucha por defecto en `0.0.0.0:3000` y la aplicación estará disponible en:

- **Local:** `http://localhost:3000`
- **Red local:** `http://<tu-ip-local>:3000`

### Variables de entorno opcionales (Backend)

Si necesitas cambiar el puerto o la conexión a PostgreSQL, puedes definir estas variables antes de ejecutar `npm start`:

- `PORT` (por defecto: `3000`)
- `HOST` (por defecto: `0.0.0.0`)
- `DB_HOST` (por defecto: `127.0.0.1`)
- `DB_PORT` (por defecto: `5433`)
- `DB_USER` (por defecto: `postgres`)
- `DB_PASSWORD` (por defecto: `postgrespassword`)
- `DB_NAME` (por defecto: `evaluacion_upds`)

### Credenciales iniciales (Docente)

- **Usuario:** `raul.noguera.rocha`
- **Contraseña:** `admin.123`

## 6. Ejecutar pruebas (opcional)

```bash
npm test
```

## 7. Detener los servicios

- **Servidor Node.js:** Presiona `Ctrl + C` en la terminal donde está corriendo.
- **Base de datos PostgreSQL:**
  ```bash
  docker compose down
  ```

