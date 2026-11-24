import { pool, addStudentImage, saveEvaluation } from '../backend/db.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '..', 'backend', 'uploads');

async function createStudentDemo() {
  const check = await pool.query("SELECT * FROM usuarios WHERE username = 'estudiante'");
  let studentId;

  if (check.rows.length === 0) {
    const res = await pool.query(`
      INSERT INTO usuarios (username, nombre, email, password, rol, codigo, grupo, avatar)
      VALUES ($1, $2, $3, $4, 'estudiante', $5, $6, $7)
      RETURNING id
    `, [
      'estudiante',
      'Mateo Sandoval',
      'estudiante@upds.edu.bo',
      'estudiante123',
      'UPDS-88241',
      'Equipo Alpha - E-Commerce',
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'
    ]);
    studentId = res.rows[0].id;
    console.log('✅ Usuario estudiante creado con ID:', studentId);
  } else {
    studentId = check.rows[0].id;
    console.log('ℹ️ Usuario estudiante ya existe con ID:', studentId);
  }

  // Generar imágenes SVG en las 3 secciones (Desktop, Tablet, Móvil) para Mateo Sandoval
  const sections = [
    { seccion: 'desktop', w: 1920, h: 1080, label: 'Desktop Layout (1920x1080)', color: '#4f46e5' },
    { seccion: 'tablet', w: 768, h: 1024, label: 'Tablet Layout (768x1024)', color: '#7c3aed' },
    { seccion: 'movil', w: 375, h: 812, label: 'Mobile First (375x812)', color: '#059669' }
  ];

  for (const s of sections) {
    const filename = `${s.seccion}_mateo_demo.svg`;
    const fullPath = path.join(uploadsDir, filename);

    const svgContent = `
      <svg width="${s.w}" height="${s.h}" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#0f172a"/>
        <rect x="20" y="20" width="${s.w - 40}" height="80" rx="10" fill="${s.color}"/>
        <text x="50" y="70" font-family="sans-serif" font-size="28" font-weight="bold" fill="#ffffff">${s.label}</text>
        <rect x="20" y="120" width="${s.w - 40}" height="${s.h - 160}" rx="12" fill="#1e293b" stroke="#334155" stroke-width="2"/>
        <text x="${s.w / 2}" y="${s.h / 2}" font-family="sans-serif" font-size="32" font-weight="bold" fill="#e2e8f0" text-anchor="middle">
          Tienda E-Commerce - Mateo Sandoval
        </text>
        <text x="${s.w / 2}" y="${s.h / 2 + 50}" font-family="sans-serif" font-size="20" fill="#94a3b8" text-anchor="middle">
          Resolución: ${s.w}x${s.h}px • Diseño Responsivo Pixel Perfect
        </text>
      </svg>
    `.trim();

    fs.writeFileSync(fullPath, svgContent, 'utf-8');

    const checkImg = await pool.query('SELECT id FROM estudiante_imagenes WHERE estudiante_id = $1 AND seccion = $2', [studentId, s.seccion]);
    if (checkImg.rows.length === 0) {
      await addStudentImage({
        estudianteId: studentId,
        seccion: s.seccion,
        nombreArchivo: `${s.seccion}_e-commerce_mateo.svg`,
        rutaArchivo: `uploads/${filename}`,
        mimeType: 'image/svg+xml',
        tamanoBytes: Buffer.byteLength(svgContent),
        titulo: `${s.seccion.toUpperCase()} - E-Commerce Mateo Sandoval`
      });
      console.log(`🖼️ Imagen creada para sección ${s.seccion}`);
    }
  }

  // Agregar una evaluación de ejemplo recibida de Beatriz Rojas (id=3) hacia Mateo Sandoval
  const checkEval = await pool.query('SELECT id FROM evaluaciones WHERE evaluado_id = $1', [studentId]);
  if (checkEval.rows.length === 0) {
    await saveEvaluation({
      evaluadorId: 3, // Beatriz Rojas
      evaluadoId: studentId,
      calificaciones: { crit_tecnico: 5, crit_puntualidad: 5, crit_comunicacion: 4, crit_iniciativa: 5 },
      comentario: 'Excelente estructura semántica HTML5 y gran manejo de animaciones CSS en la tienda. Muy buen compañero de equipo.'
    });
    console.log('⭐ Evaluación de ejemplo registrada hacia Mateo Sandoval.');
  }

  console.log('🎉 Estudiante Mateo Sandoval (estudiante / estudiante123) listo.');
  await pool.end();
}

createStudentDemo().catch(err => {
  console.error('Error al inicializar estudiante demo:', err);
  process.exit(1);
});

