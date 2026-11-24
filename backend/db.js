/**
 * Capa de Persistencia con PostgreSQL en Docker (pg pool)
 * Asignatura: Diseño Web I - UPDS
 * Primer usuario pre-registrado: Docente con username 'raunogroch' y password 'admin123'.
 */

import pg from 'pg';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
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
  escalaMaxima: 5,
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
        nota_final NUMERIC(4, 2) NOT NULL,
        calificaciones_json JSONB NOT NULL,
        comentario TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT unique_evaluador_evaluado UNIQUE (evaluador_id, evaluado_id)
      );
    `);

    // Sembrar primer usuario: DOCENTE (raunogroch / admin123)
    await seedDocenteAndInitialData(client);
    console.log('✅ Esquema de PostgreSQL inicializado correctamente en Docker.');
  } finally {
    client.release();
  }
}

/**
 * Sembrar el Primer Usuario: Docente (raunogroch / admin123)
 */
async function seedDocenteAndInitialData(client) {
  // Verificar si ya existe raunogroch
  const resDocente = await client.query(
    "SELECT * FROM usuarios WHERE username = 'raunogroch' LIMIT 1"
  );

  if (resDocente.rows.length === 0) {
    await client.query(`
      INSERT INTO usuarios (username, nombre, email, password, rol, codigo, grupo, avatar)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `, [
      'raunogroch',
      'Ing. Rauno Groch',
      'raunogroch@upds.edu.bo',
      'admin123',
      'docente',
      'DOC-TITULAR-01',
      'Docencia - Diseño Web I',
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
    ]);
    console.log('👑 PRIMER USUARIO CREADO: Docente (username: raunogroch, password: admin123)');
  }

  // Estudiantes iniciales si no hay ninguno
  const countRes = await client.query("SELECT COUNT(*) AS total FROM usuarios WHERE rol = 'estudiante'");
  if (parseInt(countRes.rows[0].total, 10) === 0) {
    const s1 = await registerStudent({
      username: 'amorales',
      nombre: 'Alejandro Morales',
      email: 'amorales@estudiantes.upds.edu.bo',
      password: 'pass123',
      codigo: 'UPDS-74921',
      grupo: 'Equipo Alpha - E-Commerce'
    });

    const s2 = await registerStudent({
      username: 'brojas',
      nombre: 'Beatriz Rojas',
      email: 'brojas@estudiantes.upds.edu.bo',
      password: 'pass123',
      codigo: 'UPDS-75104',
      grupo: 'Equipo Alpha - E-Commerce'
    });

    const s3 = await registerStudent({
      username: 'cmendoza',
      nombre: 'Carlos Mendoza',
      email: 'cmendoza@estudiantes.upds.edu.bo',
      password: 'pass123',
      codigo: 'UPDS-73892',
      grupo: 'Equipo Alpha - E-Commerce'
    });

    // Muestras de imágenes en las 3 secciones (Desktop, Tablet, Móvil)
    await createSampleImagesForStudent(s1.id, 'Alejandro Morales');
    await createSampleImagesForStudent(s2.id, 'Beatriz Rojas');

    // Muestra de evaluación inicial
    await saveEvaluation({
      evaluadorId: s2.id,
      evaluadoId: s1.id,
      calificaciones: { crit_tecnico: 5, crit_puntualidad: 4, crit_comunicacion: 5, crit_iniciativa: 4 },
      comentario: 'Excelente trabajo con la maquetación CSS Grid y la respuesta en dispositivos móviles.'
    });

    console.log('✅ Estudiantes de prueba creados en PostgreSQL.');
  }
}

async function createSampleImagesForStudent(studentId, studentName) {
  const sections = [
    { seccion: 'desktop', w: 1920, h: 1080, label: 'Desktop Layout (1920x1080)', color: '#4f46e5' },
    { seccion: 'tablet', w: 768, h: 1024, label: 'Tablet Layout (768x1024)', color: '#7c3aed' },
    { seccion: 'movil', w: 375, h: 812, label: 'Mobile First (375x812)', color: '#059669' }
  ];

  for (const s of sections) {
    const filename = `${s.seccion}_${studentId}_pg_sample.svg`;
    const fullPath = path.join(UPLOADS_DIR, filename);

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
      rutaArchivo: `uploads/${filename}`,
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
    SELECT id, username, nombre, email, rol, codigo, grupo, avatar, created_at 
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
    codigo || 'UPDS-EST',
    grupo || 'Equipo Alpha - E-Commerce',
    avatar
  ]);

  return res.rows[0];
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
    GROUP BY u.id
    ORDER BY u.created_at DESC
  `;
  const res = await pool.query(query);
  return res.rows.map(r => ({
    ...r,
    count_desktop: parseInt(r.count_desktop, 10),
    count_tablet: parseInt(r.count_tablet, 10),
    count_movil: parseInt(r.count_movil, 10),
    total_imagenes: parseInt(r.total_imagenes, 10),
    promedio_recibido: r.promedio_recibido ? parseFloat(r.promedio_recibido) : null,
    total_evaluaciones_recibidas: parseInt(r.total_evaluaciones_recibidas, 10)
  }));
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

  return {
    ...student,
    promedioNota: avgScore,
    evaluacionesRecibidas: evals,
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
 * Métodos de Evaluación por Pares
 */
export function calculateWeightedScore(calificaciones) {
  let totalScore = 0;
  OFFICIAL_RUBRIC.criterios.forEach(crit => {
    const val = Number(calificaciones[crit.id]) || 1;
    totalScore += val * (crit.peso / 100);
  });
  return Number(totalScore.toFixed(2));
}

export async function saveEvaluation({ evaluadorId, evaluadoId, calificaciones, comentario }) {
  if (evaluadorId === evaluadoId) {
    throw new Error('Regla de negocio: Un estudiante no puede evaluarse a sí mismo.');
  }

  const notaCalculada = calculateWeightedScore(calificaciones);
  const jsonStr = JSON.stringify(calificaciones);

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

  const res = await pool.query(upsertQuery, [evaluadorId, evaluadoId, notaCalculada, jsonStr, comentario.trim()]);
  return res.rows[0];
}

export async function getPeersForStudent(studentId) {
  const student = await findUserById(studentId);
  if (!student) return [];

  const query = `
    SELECT u.id, u.username, u.nombre, u.email, u.codigo, u.grupo, u.avatar,
           ev.id AS evaluacion_id,
           ev.nota_final,
           ev.calificaciones_json,
           ev.comentario,
           ev.created_at AS fecha_evaluacion
    FROM usuarios u
    LEFT JOIN evaluaciones ev ON (ev.evaluador_id = $1 AND ev.evaluado_id = u.id)
    WHERE u.rol = 'estudiante' AND u.id != $1 AND u.grupo = $2
  `;

  const res = await pool.query(query, [studentId, student.grupo]);
  return res.rows.map(p => ({
    ...p,
    nota_final: p.nota_final ? parseFloat(p.nota_final) : null,
    yaEvaluado: !!p.evaluacion_id,
    calificaciones: p.calificaciones_json ? (typeof p.calificaciones_json === 'string' ? JSON.parse(p.calificaciones_json) : p.calificaciones_json) : null
  }));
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
