const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const backendDir = path.resolve(__dirname, '..');
const envPath = path.resolve(backendDir, '..', '.env');

// Prisma CLI no lee el .env de la raíz cuando se ejecuta desde backend/.
if (fs.existsSync(envPath)) {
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

    if (!(key in process.env)) process.env[key] = value;
  }
}

// En local, `postgres:5432` apunta al puerto publicado por docker-compose.
if (process.env.DATABASE_URL && !fs.existsSync('/.dockerenv')) {
  process.env.DATABASE_URL = process.env.DATABASE_URL
    .replace(/@postgres(?::\d+)?\//, '@127.0.0.1:5433/')
    .replace(/host\.docker\.internal/g, '127.0.0.1');
}

const prismaBin = path.join(
  backendDir,
  'node_modules',
  '.bin',
  process.platform === 'win32' ? 'prisma.cmd' : 'prisma'
);

const result = spawnSync(prismaBin, process.argv.slice(2), {
  cwd: backendDir,
  env: process.env,
  stdio: 'inherit'
});

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
