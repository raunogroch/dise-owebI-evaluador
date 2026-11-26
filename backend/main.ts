import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { ApiStateService } from './api/api-state.service';
import { AppModule } from './app.module';
import { LegacyExceptionFilter } from './common/http-exception.filter';
import { RealtimeService } from './realtime/realtime.service';

const BACKEND_DIR = path.resolve(__dirname, '..');
const PROJECT_ROOT = path.resolve(__dirname, '..', '..');

/** Dentro de Compose el host es `postgres`; en local se usa el puerto publicado 5433. */
function normalizeDatabaseUrl(value: string) {
  if (fs.existsSync('/.dockerenv')) return value;
  return value
    .replace(/@postgres(?::\d+)?\//, '@127.0.0.1:5433/')
    .replace(/host\.docker\.internal/g, '127.0.0.1');
}

/** Carga .env sin dependencias extra (Prisma Client no lo carga en runtime). */
function loadEnvFile() {
  const envPath = path.join(PROJECT_ROOT, '.env');
  if (!fs.existsSync(envPath)) return;

  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const equals = trimmed.indexOf('=');
    if (equals < 0) continue;

    const key = trimmed.slice(0, equals).trim();
    let value = trimmed.slice(equals + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (key === 'DATABASE_URL') {
      value = normalizeDatabaseUrl(value);
    }

    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }

  // Prisma Client puede cargar .env antes que esta función, así que se
  // normaliza también el valor que ya estuviera en process.env.
  if (process.env.DATABASE_URL) {
    process.env.DATABASE_URL = normalizeDatabaseUrl(process.env.DATABASE_URL);
  }
}

async function bootstrap() {
  loadEnvFile();

  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: false });

  app.enableCors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-user-role', 'x-user-id', '*']
  });
  app.useGlobalFilters(new LegacyExceptionFilter());
  app.enableShutdownHooks();

  // Las imágenes pueden llegar en base64 dentro de JSON (hasta ~15 MB).
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  app.useStaticAssets(path.join(BACKEND_DIR, 'uploads'), {
    prefix: '/uploads/',
    setHeaders: (res) => res.setHeader('Cache-Control', 'public, max-age=86400')
  });
  app.useStaticAssets(path.join(PROJECT_ROOT, 'frontend'), { index: false });

  await app.init();

  const realtime = app.get(RealtimeService);
  const state = app.get(ApiStateService);
  realtime.attachToServer(app.getHttpServer());

  const port = Number(process.env.PORT) || 3000;
  const host = process.env.HOST || '0.0.0.0';
  await app.listen(port, host);

  console.log('\n======================================================');
  console.log('🚀 Servidor NestJS iniciado exitosamente');
  console.log(`🌐 Acceso Local: http://localhost:${port}`);
  console.log(`📡 Acceso en Red Local (LAN): http://${state.getLocalNetworkIP()}:${port}`);
  let dbLocation = 'Prisma';
  try {
    const dbUrl = new URL(process.env.DATABASE_URL || '');
    dbLocation = `${dbUrl.hostname}${dbUrl.port ? `:${dbUrl.port}` : ''}`;
  } catch {
    // Sin DATABASE_URL válida se muestra solo el nombre del adaptador.
  }
  console.log(`🐘 Base de Datos: PostgreSQL (Prisma) en ${dbLocation}`);
  console.log('👑 Docente: Raul Noguera (raul.noguera.rocha / admin.123)');
  console.log('📁 Directorio de Subidas: uploads/');
  console.log('======================================================\n');
}

bootstrap().catch((error) => {
  console.error('❌ Error crítico al iniciar el servidor NestJS:', error);
  process.exit(1);
});
