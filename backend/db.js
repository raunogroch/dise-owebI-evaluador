/**
 * Capa de Persistencia con PostgreSQL en Docker (pg pool)
 * Asignatura: Diseño Web I - UPDS
 * Primer usuario pre-registrado: Docente Raul Noguera con username 'raul.noguera.rocha' y password 'admin.123'.
 */

import pg from 'pg';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const UPLOADS_DIR = path.join(__dirname, 'uploads');
export const ESTUDIANTES_UPLOADS_DIR = path.join(UPLOADS_DIR, 'estudiantes');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
if (!fs.existsSync(ESTUDIANTES_UPLOADS_DIR)) {
  fs.mkdirSync(ESTUDIANTES_UPLOADS_DIR, { recursive: true });
}

/**
 * Garantiza que cada estudiante registrado tenga su carpeta principal
 * y sus tres subcarpetas obligatorias: desktop, tablet y movil.
 */
export function ensureStudentDirectories(studentId) {
  const studentFolder = path.join(ESTUDIANTES_UPLOADS_DIR, String(studentId));
  const sections = ['desktop', 'tablet', 'movil'];
  const paths = { studentFolder };
  
  if (!fs.existsSync(studentFolder)) {
    fs.mkdirSync(studentFolder, { recursive: true });
  }

  for (const sec of sections) {
    const secPath = path.join(studentFolder, sec);
    if (!fs.existsSync(secPath)) {
      fs.mkdirSync(secPath, { recursive: true });
    }
    paths[sec] = secPath;
  }
  return paths;
}

// Configuración de conexión al contenedor Docker de PostgreSQL
export const pool = new Pool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 5433,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgrespassword',
  database: process.env.DB_NAME || 'evaluacion_upds',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000
});

pool.on('error', (err) => {
  console.error('Error imprevisto en el cliente de PostgreSQL:', err);
});

/**
 * Rúbrica Oficial de Diseño Web I
 */
export const OFFICIAL_RUBRIC = {
  titulo: 'Rúbrica Oficial de Coevaluación - Diseño Web I',
  escalaMaxima: 100,
  vistas: [
    {
      id: 'desktop',
      nombre: 'Vista Desktop (Escritorio)',
      resolucion: '1920x1080 px',
      icono: '💻',
      descripcion: 'Maquetación para pantallas grandes, estructura Grid/Flexbox, jerarquía visual, legibilidad y pixel perfect.'
    },
    {
      id: 'tablet',
      nombre: 'Vista Tablet (Tableta)',
      resolucion: '768x1024 px',
      icono: '📱',
      descripcion: 'Adaptabilidad a resoluciones medianas (768px), reordenamiento armónico de columnas y menús.'
    },
    {
      id: 'movil',
      nombre: 'Vista Móvil (Smartphones)',
      resolucion: '375x812 px',
      icono: '📲',
      descripcion: 'Enfoque Mobile-First (375px), optimización ergonómica, componentes táctiles y fluidez vertical.'
    }
  ],
  criterios: [
    {
      id: 'crit_tecnico',
      nombre: 'Aporte Técnico y Calidad de Código',
      peso: 30, // 30%
      descripcion: 'HTML5 semántico, modularidad CSS, maquetación Pixel Perfect y responsividad.',
      descriptores: {
        1: 'Código desordenado, sin etiquetas semánticas y con fallos en responsividad.',
        2: 'Estructura básica con deficiencias evidentes de alineación y márgenes.',
        3: 'Aceptable, cumple los requerimientos mínimos de diseño.',
        4: 'Buen código, responsivo y ordenado según buenas prácticas.',
        5: 'Excelente, maquetación impecable, accesible y pixel-perfect.'
      }
    },
    {
      id: 'crit_puntualidad',
      nombre: 'Compromiso y Puntualidad',
      peso: 25, // 25%
      descripcion: 'Cumplimiento de las tareas asignadas en los plazos y asistencia al equipo.',
      descriptores: {
        1: 'Incumplimiento reiterado en las entregas.',
        2: 'Entregas tardías con retrasos para el equipo.',
        3: 'Entregó sus partes a tiempo con recordatorios.',
        4: 'Puntual y comprometido con sus compromisos.',
        5: 'Siempre puntual, constante y altamente responsable.'
      }
    },
    {
      id: 'crit_comunicacion',
      nombre: 'Trabajo en Equipo y Comunicación',
      peso: 25, // 25%
      descripcion: 'Comunicación clara, colaboración activa y resolución constructiva de dudas.',
      descriptores: {
        1: 'No responde mensajes ni comunica su avance.',
        2: 'Comunicación limitada o sólo ante insistencia.',
        3: 'Se comunica de forma adecuada y colabora.',
        4: 'Buena comunicación, receptivo y constructivo.',
        5: 'Comunicación ejemplar, impulsa al equipo y resuelve bloqueos.'
      }
    },
    {
      id: 'crit_iniciativa',
      nombre: 'Iniciativa y Proactividad',
      peso: 20, // 20%
      descripcion: 'Propuesta de mejoras creativas y ayuda proactiva a los compañeros.',
      descriptores: {
        1: 'Pasivo, requiere instrucciones constantes.',
        2: 'Poca iniciativa, hace lo mínimo indispensable.',
        3: 'Muestra interés y propone soluciones ocasionalmente.',
        4: 'Proactivo, investiga y optimiza componentes.',
        5: 'Altamente innovador, propone soluciones de alto impacto.'
      }
    }
  ]
};

/**
 * Inicialización de Tablas en PostgreSQL
 */
export async function initDatabase() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id SERIAL PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        nombre VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        rol VARCHAR(50) NOT NULL CHECK (rol IN ('docente', 'estudiante')),
        codigo VARCHAR(100),
        grupo VARCHAR(100),
        avatar TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS estudiante_imagenes (
        id SERIAL PRIMARY KEY,
        estudiante_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
        seccion VARCHAR(50) NOT NULL CHECK (seccion IN ('desktop', 'tablet', 'movil')),
        nombre_archivo VARCHAR(255) NOT NULL,
        ruta_archivo TEXT NOT NULL,
        mime_type VARCHAR(100),
        tamano_bytes BIGINT,
        titulo VARCHAR(255),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS evaluaciones (
        id SERIAL PRIMARY KEY,
        evaluador_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
        evaluado_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
        nota_final NUMERIC(5, 2) NOT NULL,
        calificaciones_json JSONB NOT NULL,
        comentario TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT unique_evaluador_evaluado UNIQUE (evaluador_id, evaluado_id)
      );
    `);

    // Migración / ajuste para soportar escala 0 a 100 (hasta 100.00 pts)
    await client.query(`
      ALTER TABLE evaluaciones ALTER COLUMN nota_final TYPE NUMERIC(5, 2);
    `).catch(() => {});

    // Migración / columnas para confirmación docente, bloqueo y los 3 estados de evaluación (pendiente, evaluando, finalizado)
    await client.query(`
      ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS calificacion_confirmada BOOLEAN DEFAULT FALSE;
      ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS fecha_confirmacion TIMESTAMP WITH TIME ZONE;
      ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS estado_evaluacion VARCHAR(50) DEFAULT 'pendiente';
      ALTER TABLE evaluaciones ADD COLUMN IF NOT EXISTS confirmada BOOLEAN DEFAULT FALSE;
    `).catch(() => {});

    // Sembrar primer usuario: DOCENTE (raunogroch / admin123)
    await seedDocenteAndInitialData(client);

    // Garantizar que todos los estudiantes registrados tengan su carpeta y 3 subcarpetas (desktop, tablet, movil)
    const existingStudentsRes = await client.query("SELECT id FROM usuarios WHERE rol = 'estudiante'");
    for (const row of existingStudentsRes.rows) {
      ensureStudentDirectories(row.id);
    }

    console.log('✅ Esquema de PostgreSQL inicializado correctamente en Docker.');
  } finally {
    client.release();
  }
}

/**
 * Sembrar el Primer Usuario: Docente (Raul Noguera - raul.noguera.rocha / admin.123)
 * REGLA: Solo se registra el docente titular. Los estudiantes se registran dinámicamente.
 */
async function seedDocenteAndInitialData(client) {
  // Verificar si ya existe raul.noguera.rocha
  const resDocente = await client.query(
    "SELECT * FROM usuarios WHERE username = 'raul.noguera.rocha' LIMIT 1"
  );

  if (resDocente.rows.length === 0) {
    // Limpiar usuario docente previo si existía
    await client.query("DELETE FROM usuarios WHERE username = 'raunogroch'").catch(() => {});

    await client.query(`
      INSERT INTO usuarios (username, nombre, email, password, rol, codigo, grupo, avatar)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (username) DO UPDATE
      SET nombre = EXCLUDED.nombre, password = EXCLUDED.password, email = EXCLUDED.email
    `, [
      'raul.noguera.rocha',
      'Raul Noguera',
      'raul.noguera.rocha@upds.edu.bo',
      'admin.123',
      'docente',
      'DOC-TITULAR-01',
      'Docencia - Diseño Web I',
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
    ]);
    console.log('👑 PRIMER USUARIO CREADO: Docente (nombre: Raul Noguera, username: raul.noguera.rocha, password: admin.123)');
  }
}

/**
 * Limpia completamente la base de datos y deja ÚNICAMENTE registrado al docente Raul Noguera
 */
export async function resetAndCleanDatabase() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('TRUNCATE TABLE evaluaciones RESTART IDENTITY CASCADE;');
    await client.query('TRUNCATE TABLE estudiante_imagenes RESTART IDENTITY CASCADE;');
    await client.query('TRUNCATE TABLE usuarios RESTART IDENTITY CASCADE;');

    await client.query(`
      INSERT INTO usuarios (username, nombre, email, password, rol, codigo, grupo, avatar)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `, [
      'raul.noguera.rocha',
      'Raul Noguera',
      'raul.noguera.rocha@upds.edu.bo',
      'admin.123',
      'docente',
      'DOC-TITULAR-01',
      'Docencia - Diseño Web I',
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
    ]);

    await client.query('COMMIT');

    // Limpiar carpeta de uploads de estudiantes en disco
    const estudiantesDir = path.join(UPLOADS_DIR, 'estudiantes');
    if (fs.existsSync(estudiantesDir)) {
      fs.rmSync(estudiantesDir, { recursive: true, force: true });
      fs.mkdirSync(estudiantesDir, { recursive: true });
    }

    console.log('🧹 Base de datos limpiada exitosamente. Único usuario registrado: Raul Noguera (raul.noguera.rocha / admin.123).');
    return { success: true, message: 'Base de datos limpiada correctamente.' };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function createSampleImagesForStudent(studentId, studentName) {
  const dirs = ensureStudentDirectories(studentId);
  const sections = [
    { seccion: 'desktop', w: 1920, h: 1080, label: 'Desktop Layout (1920x1080)', color: '#4f46e5' },
    { seccion: 'tablet', w: 768, h: 1024, label: 'Tablet Layout (768x1024)', color: '#7c3aed' },
    { seccion: 'movil', w: 375, h: 812, label: 'Mobile First (375x812)', color: '#059669' }
  ];

  for (const s of sections) {
    const filename = `${s.seccion}_${studentId}_pg_sample.svg`;
    const fullPath = path.join(dirs[s.seccion], filename);

    const svgContent = `
      <svg width="${s.w}" height="${s.h}" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#0f172a"/>
        <rect x="20" y="20" width="${s.w - 40}" height="80" rx="10" fill="${s.color}"/>
        <text x="50" y="70" font-family="sans-serif" font-size="28" font-weight="bold" fill="#ffffff">${s.label}</text>
        <rect x="20" y="120" width="${s.w - 40}" height="${s.h - 160}" rx="12" fill="#1e293b" stroke="#334155" stroke-width="2"/>
        <text x="${s.w / 2}" y="${s.h / 2}" font-family="sans-serif" font-size="32" font-weight="bold" fill="#e2e8f0" text-anchor="middle">
          Proyecto Web I - ${studentName}
        </text>
        <text x="${s.w / 2}" y="${s.h / 2 + 50}" font-family="sans-serif" font-size="20" fill="#94a3b8" text-anchor="middle">
          Resolución: ${s.w}x${s.h}px • PostgreSQL en Docker
        </text>
      </svg>
    `.trim();

    fs.writeFileSync(fullPath, svgContent, 'utf-8');

    await addStudentImage({
      estudianteId: studentId,
      seccion: s.seccion,
      nombreArchivo: `${s.seccion}_maqueta.svg`,
      rutaArchivo: `uploads/estudiantes/${studentId}/${s.seccion}/${filename}`,
      mimeType: 'image/svg+xml',
      tamanoBytes: Buffer.byteLength(svgContent),
      titulo: `${s.seccion.toUpperCase()} - Maqueta de ${studentName}`
    });
  }
}

/**
 * Métodos de Usuarios
 */
export async function findUserByUsernameOrEmail(identifier) {
  const query = `
    SELECT * FROM usuarios 
    WHERE LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($1) 
    LIMIT 1
  `;
  const res = await pool.query(query, [identifier]);
  return res.rows[0] || null;
}

export async function findUserById(id) {
  const query = `
    SELECT id, username, nombre, email, rol, codigo, grupo, avatar, calificacion_confirmada, fecha_confirmacion, estado_evaluacion, created_at 
    FROM usuarios 
    WHERE id = $1 
    LIMIT 1
  `;
  const res = await pool.query(query, [id]);
  return res.rows[0] || null;
}

export async function registerStudent({ username, nombre, email, password, codigo, grupo }) {
  const cleanUsername = username ? username.trim() : email.split('@')[0];
  const existing = await findUserByUsernameOrEmail(cleanUsername);
  if (existing) {
    throw new Error('El nombre de usuario o correo ya se encuentra registrado.');
  }

  const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(nombre)}&background=4f46e5&color=fff&size=150`;

  const query = `
    INSERT INTO usuarios (username, nombre, email, password, rol, codigo, grupo, avatar)
    VALUES ($1, $2, $3, $4, 'estudiante', $5, $6, $7)
    RETURNING id, username, nombre, email, rol, codigo, grupo, avatar, created_at
  `;

  const res = await pool.query(query, [
    cleanUsername,
    nombre,
    email,
    password,
    codigo && codigo.trim() ? codigo.trim() : `UPDS-${Math.floor(10000 + Math.random() * 90000)}`,
    grupo && grupo.trim() ? grupo.trim() : 'Equipo Alpha - E-Commerce',
    avatar
  ]);

  const student = res.rows[0];
  // Crear automáticamente la carpeta del estudiante con sus 3 subcarpetas: desktop, tablet y movil
  ensureStudentDirectories(student.id);

  return student;
}

export async function getAllStudents() {
  const query = `
    SELECT 
      u.id, 
      u.username,
      u.nombre, 
      u.email, 
      u.codigo, 
      u.grupo, 
      u.avatar, 
      u.created_at,
      u.calificacion_confirmada,
      u.fecha_confirmacion,
      u.estado_evaluacion,
      COUNT(DISTINCT CASE WHEN img.seccion = 'desktop' THEN img.id END) AS count_desktop,
      COUNT(DISTINCT CASE WHEN img.seccion = 'tablet' THEN img.id END) AS count_tablet,
      COUNT(DISTINCT CASE WHEN img.seccion = 'movil' THEN img.id END) AS count_movil,
      COUNT(DISTINCT img.id) AS total_imagenes,
      AVG(ev.nota_final) AS promedio_recibido,
      COUNT(DISTINCT ev.id) AS total_evaluaciones_recibidas
    FROM usuarios u
    LEFT JOIN estudiante_imagenes img ON u.id = img.estudiante_id
    LEFT JOIN evaluaciones ev ON u.id = ev.evaluado_id
    WHERE u.rol = 'estudiante'
    GROUP BY u.id, u.calificacion_confirmada, u.fecha_confirmacion, u.estado_evaluacion
    ORDER BY
      CASE
        WHEN u.estado_evaluacion = 'evaluando' AND u.calificacion_confirmada = FALSE THEN 0
        WHEN u.estado_evaluacion = 'pendiente' OR u.estado_evaluacion IS NULL THEN 1
        ELSE 2
      END ASC,
      u.created_at DESC
  `;
  const res = await pool.query(query);
  return res.rows.map(r => {
    const isFinalizado = !!r.calificacion_confirmada || r.estado_evaluacion === 'finalizado';
    const estado = isFinalizado ? 'finalizado' : (r.estado_evaluacion || 'pendiente');

    return {
      ...r,
      estado_evaluacion: estado,
      calificacion_confirmada: isFinalizado,
      fecha_confirmacion: r.fecha_confirmacion || null,
      count_desktop: parseInt(r.count_desktop, 10),
      count_tablet: parseInt(r.count_tablet, 10),
      count_movil: parseInt(r.count_movil, 10),
      total_imagenes: parseInt(r.total_imagenes, 10),
      promedio_recibido: r.promedio_recibido ? parseFloat(r.promedio_recibido) : null,
      total_evaluaciones_recibidas: parseInt(r.total_evaluaciones_recibidas, 10)
    };
  });
}

export async function getStudentWithImages(id) {
  const student = await findUserById(id);
  if (!student || student.rol !== 'estudiante') return null;

  const imgQuery = `
    SELECT id, estudiante_id, seccion, nombre_archivo, ruta_archivo, mime_type, tamano_bytes, titulo, created_at
    FROM estudiante_imagenes
    WHERE estudiante_id = $1
    ORDER BY created_at DESC
  `;
  const imgRes = await pool.query(imgQuery, [id]);
  const images = imgRes.rows;

  const evalsQuery = `
    SELECT id, nota_final, calificaciones_json, comentario, created_at
    FROM evaluaciones
    WHERE evaluado_id = $1
    ORDER BY created_at DESC
  `;
  const evalsRes = await pool.query(evalsQuery, [id]);
  const evals = evalsRes.rows.map(e => ({
    ...e,
    nota_final: parseFloat(e.nota_final),
    calificaciones: typeof e.calificaciones_json === 'string' ? JSON.parse(e.calificaciones_json) : e.calificaciones_json
  }));

  const avgScore = evals.length > 0 
    ? Number((evals.reduce((acc, c) => acc + c.nota_final, 0) / evals.length).toFixed(2))
    : null;

  // Cantidad de compañeros en su mismo equipo que deben evaluarlo
  const teamRes = await pool.query(
    "SELECT COUNT(*) AS total FROM usuarios WHERE rol = 'estudiante' AND grupo = $1 AND id != $2",
    [student.grupo, id]
  );
  const totalCompanerosEquipo = parseInt(teamRes.rows[0].total, 10);
  const totalEvaluacionesRecibidas = evals.length;

  const isFinalizado = !!student.calificacion_confirmada || student.estado_evaluacion === 'finalizado';
  const estado = isFinalizado ? 'finalizado' : (student.estado_evaluacion || 'pendiente');

  // La evaluación se considera finalizada cuando el docente la cierra o cuando todos los compañeros evaluaron
  const evaluacionFinalizada = isFinalizado || (totalCompanerosEquipo > 0 
    ? totalEvaluacionesRecibidas >= totalCompanerosEquipo 
    : totalEvaluacionesRecibidas > 0);

  return {
    ...student,
    estado_evaluacion: estado,
    calificacion_confirmada: isFinalizado,
    fecha_confirmacion: student.fecha_confirmacion || null,
    promedioNota: avgScore,
    evaluacionesRecibidas: evals,
    totalCompanerosEquipo,
    totalEvaluacionesRecibidas,
    evaluacionFinalizada,
    imagenes: {
      desktop: images.filter(img => img.seccion === 'desktop'),
      tablet: images.filter(img => img.seccion === 'tablet'),
      movil: images.filter(img => img.seccion === 'movil')
    }
  };
}

/**
 * Métodos de Imágenes
 */
export async function addStudentImage({ estudianteId, seccion, nombreArchivo, rutaArchivo, mimeType, tamanoBytes, titulo }) {
  const query = `
    INSERT INTO estudiante_imagenes (estudiante_id, seccion, nombre_archivo, ruta_archivo, mime_type, tamano_bytes, titulo)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *
  `;
  const res = await pool.query(query, [
    estudianteId,
    seccion,
    nombreArchivo,
    rutaArchivo,
    mimeType,
    tamanoBytes,
    titulo || ''
  ]);
  return res.rows[0];
}

export async function deleteStudentImage(imageId) {
  const findQuery = `SELECT * FROM estudiante_imagenes WHERE id = $1`;
  const findRes = await pool.query(findQuery, [imageId]);
  const img = findRes.rows[0];
  if (!img) return null;

  const fullPath = path.join(__dirname, img.ruta_archivo);
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch (e) {
      console.warn('No se pudo borrar archivo físico:', fullPath);
    }
  }

  await pool.query(`DELETE FROM estudiante_imagenes WHERE id = $1`, [imageId]);
  return img;
}

/**
 * Escanea las 3 subcarpetas (desktop, tablet, movil) del estudiante en disco
 * y registra automáticamente en PostgreSQL los datos de cualquier imagen que no esté en la BD
 * para que los compañeros puedan verlas y evaluarlas.
 */
export async function syncAndRegisterStudentImages(studentId) {
  const student = await findUserById(studentId);
  if (!student || student.rol !== 'estudiante') {
    throw new Error('Estudiante no encontrado o ID inválido.');
  }

  const dirs = ensureStudentDirectories(studentId);
  const sections = ['desktop', 'tablet', 'movil'];

  // Obtener imágenes ya registradas en BD para este estudiante
  const existingRes = await pool.query(
    'SELECT ruta_archivo FROM estudiante_imagenes WHERE estudiante_id = $1',
    [studentId]
  );
  const existingPaths = new Set(existingRes.rows.map(r => r.ruta_archivo));

  const validExts = ['.png', '.jpg', '.jpeg', '.svg', '.webp', '.gif'];
  let nuevasRegistradas = 0;
  const desglose = { desktop: 0, tablet: 0, movil: 0 };
  const nuevasImagenes = [];

  for (const seccion of sections) {
    const secDir = dirs[seccion];
    if (!fs.existsSync(secDir)) continue;

    const files = fs.readdirSync(secDir);
    for (const file of files) {
      if (file.startsWith('.')) continue; // Omitir archivos ocultos (.DS_Store, etc.)
      const ext = path.extname(file).toLowerCase();
      if (!validExts.includes(ext)) continue;

      const fullPath = path.join(secDir, file);
      const stat = fs.statSync(fullPath);
      if (!stat.isFile()) continue;

      const relPath = `uploads/estudiantes/${studentId}/${seccion}/${file}`;

      if (!existingPaths.has(relPath)) {
        let mimeType = 'image/png';
        if (ext === '.jpg' || ext === '.jpeg') mimeType = 'image/jpeg';
        else if (ext === '.svg') mimeType = 'image/svg+xml';
        else if (ext === '.webp') mimeType = 'image/webp';
        else if (ext === '.gif') mimeType = 'image/gif';

        const record = await addStudentImage({
          estudianteId: studentId,
          seccion,
          nombreArchivo: file,
          rutaArchivo: relPath,
          mimeType,
          tamanoBytes: stat.size,
          titulo: `${seccion.toUpperCase()} - ${student.nombre}`
        });

        existingPaths.add(relPath);
        nuevasRegistradas++;
        desglose[seccion]++;
        nuevasImagenes.push(record);
      }
    }
  }

  // Total de imágenes que quedan disponibles en BD para este estudiante
  const totalRes = await pool.query(
    'SELECT COUNT(*) as total FROM estudiante_imagenes WHERE estudiante_id = $1',
    [studentId]
  );
  const totalImagenes = parseInt(totalRes.rows[0].total, 10);

  return {
    success: true,
    studentId,
    studentName: student.nombre,
    nuevasRegistradas,
    totalImagenes,
    desglose,
    nuevasImagenes
  };
}

/**
 * Métodos de Evaluación por Pares
 * Escala Oficial de 0 a 100 puntos y evaluación por cada vista (Desktop, Tablet, Móvil)
 */
export function calculateEvaluationScore(calificaciones) {
  if (calificaciones && (calificaciones.desktop !== undefined || calificaciones.tablet !== undefined || calificaciones.movil !== undefined)) {
    const d = Math.max(0, Math.min(100, Number(calificaciones.desktop) || 0));
    const t = Math.max(0, Math.min(100, Number(calificaciones.tablet) || 0));
    const m = Math.max(0, Math.min(100, Number(calificaciones.movil) || 0));
    // Promedio de las tres vistas evaluadas (0 a 100)
    return Number(((d + t + m) / 3).toFixed(2));
  }
  // Compatibilidad con rúbrica ponderada
  let totalScore = 0;
  OFFICIAL_RUBRIC.criterios.forEach(crit => {
    const val = Number(calificaciones[crit.id]) || 0;
    totalScore += val * (crit.peso / 100);
  });
  return Number(totalScore.toFixed(2));
}

export const calculateWeightedScore = calculateEvaluationScore;

export async function confirmStudentGrade(studentId) {
  const student = await findUserById(studentId);
  if (!student || student.rol !== 'estudiante') {
    throw new Error('Estudiante no encontrado o ID inválido.');
  }

  // Marcar calificacion_confirmada = true, estado_evaluacion = 'finalizado' y fecha_confirmacion = CURRENT_TIMESTAMP
  await pool.query(
    "UPDATE usuarios SET calificacion_confirmada = TRUE, estado_evaluacion = 'finalizado', fecha_confirmacion = CURRENT_TIMESTAMP WHERE id = $1",
    [studentId]
  );

  // También marcar las evaluaciones registradas de este estudiante como confirmadas
  await pool.query(
    'UPDATE evaluaciones SET confirmada = TRUE WHERE evaluado_id = $1',
    [studentId]
  );

  return {
    success: true,
    studentId,
    studentName: student.nombre,
    estado_evaluacion: 'finalizado',
    calificacion_confirmada: true,
    fecha_confirmacion: new Date().toISOString()
  };
}

/**
 * Modificar el estado de evaluación por el Docente: 'pendiente', 'evaluando' o 'finalizado'
 * REGLA: Cuando pasa a 'finalizado' no permite modificar nada y el estudiante puede ver su nota.
 */
export async function updateEvaluationState(studentId, nuevoEstado) {
  if (!['pendiente', 'evaluando', 'finalizado'].includes(nuevoEstado)) {
    throw new Error("Estado no válido. Debe ser 'pendiente', 'evaluando' o 'finalizado'.");
  }

  const student = await findUserById(studentId);
  if (!student || student.rol !== 'estudiante') {
    throw new Error('Estudiante no encontrado o ID inválido.');
  }

  if (student.calificacion_confirmada || student.estado_evaluacion === 'finalizado') {
    throw new Error('La calificación ya fue finalizada y cerrada por el docente. No se permite modificar el estado.');
  }

  if (nuevoEstado === 'finalizado') {
    return confirmStudentGrade(studentId);
  }

  await pool.query(
    'UPDATE usuarios SET estado_evaluacion = $1 WHERE id = $2',
    [nuevoEstado, studentId]
  );

  return {
    success: true,
    studentId,
    studentName: student.nombre,
    estado_evaluacion: nuevoEstado,
    calificacion_confirmada: false
  };
}

/**
 * Obtiene el resumen de calificaciones de un estudiante evaluado
 * Utilizado para la difusión en vivo sin recarga de pantalla en la sesión docente
 */
export async function getStudentEvaluationSummary(studentId) {
  const query = `
    SELECT 
      u.id,
      u.nombre,
      u.estado_evaluacion,
      u.calificacion_confirmada,
      AVG(ev.nota_final) as promedio_recibido,
      COUNT(ev.id) as total_evaluaciones_recibidas
    FROM usuarios u
    LEFT JOIN evaluaciones ev ON u.id = ev.evaluado_id
    WHERE u.id = $1
    GROUP BY u.id, u.nombre, u.estado_evaluacion, u.calificacion_confirmada
  `;
  const res = await pool.query(query, [studentId]);
  if (res.rows.length === 0) return null;
  const row = res.rows[0];
  return {
    studentId: row.id,
    nombre: row.nombre,
    estado_evaluacion: row.estado_evaluacion,
    calificacion_confirmada: row.calificacion_confirmada,
    promedio_recibido: row.promedio_recibido ? Number(row.promedio_recibido) : 0,
    total_evaluaciones_recibidas: parseInt(row.total_evaluaciones_recibidas, 10) || 0
  };
}

export async function saveEvaluation({ evaluadorId, evaluadoId, calificaciones, comentario }) {
  if (evaluadorId === evaluadoId) {
    throw new Error('Regla de negocio: Un estudiante no puede evaluarse a sí mismo.');
  }

  // Verificar que el estudiante exista y esté habilitado en estado 'evaluando' por el docente
  const checkRes = await pool.query(
    'SELECT estado_evaluacion, calificacion_confirmada, nombre FROM usuarios WHERE id = $1',
    [evaluadoId]
  );
  if (checkRes.rows.length === 0) {
    throw new Error('Estudiante a evaluar no encontrado.');
  }
  const estadoActual = checkRes.rows[0].estado_evaluacion || 'pendiente';
  if (checkRes.rows[0].calificacion_confirmada || estadoActual === 'finalizado') {
    throw new Error(`La calificación de ${checkRes.rows[0].nombre} ya fue confirmada y cerrada por el docente titular (estado finalizado). No se permiten más modificaciones.`);
  }
  if (estadoActual !== 'evaluando') {
    throw new Error(`No puedes evaluar a ${checkRes.rows[0].nombre} todavía. El docente debe habilitarlo en estado "evaluando" primero.`);
  }

  const notaCalculada = calculateEvaluationScore(calificaciones);
  const jsonStr = JSON.stringify(calificaciones);
  // La retroalimentación es OPCIONAL según requerimiento
  const cleanComentario = (comentario && typeof comentario === 'string') ? comentario.trim() : '';

  const upsertQuery = `
    INSERT INTO evaluaciones (evaluador_id, evaluado_id, nota_final, calificaciones_json, comentario)
    VALUES ($1, $2, $3, $4, $5)
    ON CONFLICT (evaluador_id, evaluado_id) 
    DO UPDATE SET 
      nota_final = EXCLUDED.nota_final,
      calificaciones_json = EXCLUDED.calificaciones_json,
      comentario = EXCLUDED.comentario,
      created_at = CURRENT_TIMESTAMP
    RETURNING *
  `;

  const res = await pool.query(upsertQuery, [evaluadorId, evaluadoId, notaCalculada, jsonStr, cleanComentario]);

  return res.rows[0];
}

export async function getPeersForStudent(studentId) {
  const student = await findUserById(studentId);
  if (!student) return [];

  const query = `
    SELECT u.id, u.username, u.nombre, u.email, u.codigo, u.grupo, u.avatar,
           u.calificacion_confirmada, u.fecha_confirmacion, u.estado_evaluacion,
           ev.id AS evaluacion_id,
           ev.nota_final,
           ev.calificaciones_json,
           ev.comentario,
           ev.created_at AS fecha_evaluacion
    FROM usuarios u
    LEFT JOIN evaluaciones ev ON (ev.evaluador_id = $1 AND ev.evaluado_id = u.id)
    WHERE u.rol = 'estudiante' AND u.id != $1 AND u.grupo = $2
    ORDER BY
      CASE
        WHEN u.estado_evaluacion = 'evaluando' AND u.calificacion_confirmada = FALSE THEN 0
        WHEN u.estado_evaluacion = 'pendiente' OR u.estado_evaluacion IS NULL THEN 1
        ELSE 2
      END ASC,
      u.nombre ASC
  `;

  const res = await pool.query(query, [studentId, student.grupo]);
  const peers = res.rows;

  if (peers.length === 0) return [];

  const peerIds = peers.map(p => p.id);
  const imgQuery = `
    SELECT id, estudiante_id, seccion, nombre_archivo, ruta_archivo, mime_type, tamano_bytes, titulo, created_at
    FROM estudiante_imagenes
    WHERE estudiante_id = ANY($1::int[])
    ORDER BY created_at DESC
  `;
  const imgRes = await pool.query(imgQuery, [peerIds]);
  const allImgs = imgRes.rows;

  return peers.map(p => {
    const peerImgs = allImgs.filter(img => img.estudiante_id === p.id);
    const isFinalizado = !!p.calificacion_confirmada || p.estado_evaluacion === 'finalizado';
    const estado = isFinalizado ? 'finalizado' : (p.estado_evaluacion || 'pendiente');
    const accesoHabilitado = estado === 'evaluando';
    return {
      ...p,
      estado_evaluacion: estado,
      accesoHabilitado,
      calificacion_confirmada: isFinalizado,
      fecha_confirmacion: p.fecha_confirmacion || null,
      nota_final: p.nota_final ? parseFloat(p.nota_final) : null,
      yaEvaluado: !!p.evaluacion_id,
      calificaciones: p.calificaciones_json ? (typeof p.calificaciones_json === 'string' ? JSON.parse(p.calificaciones_json) : p.calificaciones_json) : null,
      imagenes: accesoHabilitado
        ? {
            desktop: peerImgs.filter(img => img.seccion === 'desktop'),
            tablet: peerImgs.filter(img => img.seccion === 'tablet'),
            movil: peerImgs.filter(img => img.seccion === 'movil')
          }
        : {
            desktop: [],
            tablet: [],
            movil: []
          }
    };
  });
}

export async function getAllEvaluationsAudit() {
  const query = `
    SELECT 
      ev.id,
      ev.nota_final,
      ev.calificaciones_json,
      ev.comentario,
      ev.created_at,
      u1.id AS evaluador_id,
      u1.nombre AS evaluador_nombre,
      u1.codigo AS evaluador_codigo,
      u2.id AS evaluado_id,
      u2.nombre AS evaluado_nombre,
      u2.codigo AS evaluado_codigo,
      u2.grupo AS grupo_nombre
    FROM evaluaciones ev
    JOIN usuarios u1 ON ev.evaluador_id = u1.id
    JOIN usuarios u2 ON ev.evaluado_id = u2.id
    ORDER BY ev.created_at DESC
  `;

  const res = await pool.query(query);
  return res.rows.map(e => ({
    ...e,
    nota_final: parseFloat(e.nota_final),
    calificaciones: typeof e.calificaciones_json === 'string' ? JSON.parse(e.calificaciones_json) : e.calificaciones_json
  }));
}
