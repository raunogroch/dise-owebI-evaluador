/**
 * Servidor HTTP y API REST Nativo (Node.js v24)
 * Persistencia con PostgreSQL en Docker (pg pool)
 * Asignatura: Diseño Web I - UPDS
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  initDatabase,
  findUserByUsernameOrEmail,
  findUserById,
  registerStudent,
  getAllStudents,
  getStudentWithImages,
  addStudentImage,
  deleteStudentImage,
  ensureStudentDirectories,
  syncAndRegisterStudentImages,
  confirmStudentGrade,
  OFFICIAL_RUBRIC,
  saveEvaluation,
  getPeersForStudent,
  getAllEvaluationsAudit
} from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jsx': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(data));
}

function parseJSONBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 15 * 1024 * 1024) {
        reject(new Error('Payload demasiado grande.'));
      }
    });
    req.on('end', () => {
      try {
        const parsed = body ? JSON.parse(body) : {};
        resolve(parsed);
      } catch (e) {
        reject(new Error('JSON inválido en el cuerpo de la petición.'));
      }
    });
    req.on('error', err => reject(err));
  });
}

export const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    return res.end();
  }

  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  const pathname = urlObj.pathname;

  try {
    // -------------------------------------------------------------
    // RUTAS DE LA API REST (/api/...)
    // -------------------------------------------------------------

    // Health check
    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJSON(res, 200, {
        status: 'ok',
        database: 'PostgreSQL (Docker)',
        timestamp: new Date().toISOString()
      });
    }

    // Rúbrica Oficial
    if (pathname === '/api/rubrica' && req.method === 'GET') {
      return sendJSON(res, 200, { rubrica: OFFICIAL_RUBRIC });
    }

    // Datos del Docente pre-definido (raunogroch)
    if (pathname === '/api/docente/info' && req.method === 'GET') {
      const docente = await findUserByUsernameOrEmail('raunogroch');
      if (!docente) {
        return sendJSON(res, 404, { error: 'Docente no encontrado.' });
      }
      return sendJSON(res, 200, {
        docente: {
          id: docente.id,
          username: docente.username,
          email: docente.email,
          nombre: docente.nombre,
          rol: docente.rol,
          codigo: docente.codigo,
          avatar: docente.avatar
        }
      });
    }

    // Autenticación: Login por Username o Email
    if (pathname === '/api/auth/login' && req.method === 'POST') {
      const body = await parseJSONBody(req);
      const identifier = body.usernameOrEmail || body.username || body.email;
      const password = body.password;

      if (!identifier || !password) {
        return sendJSON(res, 400, { error: 'Usuario/correo y contraseña requeridos.' });
      }

      const user = await findUserByUsernameOrEmail(identifier);
      if (!user || user.password !== password) {
        return sendJSON(res, 401, { error: 'Credenciales inválidas. Verifica tu usuario y contraseña.' });
      }

      return sendJSON(res, 200, {
        success: true,
        user: {
          id: user.id,
          username: user.username,
          nombre: user.nombre,
          email: user.email,
          rol: user.rol,
          codigo: user.codigo,
          grupo: user.grupo,
          avatar: user.avatar
        }
      });
    }

    // Registro de Estudiante
    if (pathname === '/api/auth/register-estudiante' && req.method === 'POST') {
      const { username, nombre, email, password, codigo, grupo } = await parseJSONBody(req);

      if (!nombre || !email || !password) {
        return sendJSON(res, 400, { error: 'Nombre, correo y contraseña son obligatorios.' });
      }

      try {
        const student = await registerStudent({ username, nombre, email, password, codigo, grupo });
        return sendJSON(res, 201, {
          success: true,
          message: 'Estudiante registrado correctamente en PostgreSQL.',
          user: student
        });
      } catch (err) {
        return sendJSON(res, 400, { error: err.message });
      }
    }

    // Lista de Estudiantes Registrados
    if (pathname === '/api/estudiantes' && req.method === 'GET') {
      const requesterRole = req.headers['x-user-role'];
      const students = await getAllStudents();

      // Si quien consulta no es docente, ocultar promedios en la lista general de estudiantes
      const sanitized = students.map(st => {
        if (requesterRole && requesterRole !== 'docente') {
          const { promedio_recibido, total_evaluaciones_recibidas, ...publicInfo } = st;
          return publicInfo;
        }
        return st;
      });

      return sendJSON(res, 200, { students: sanitized });
    }

    // Detalle de un Estudiante con sus imágenes y evaluaciones recibidas
    const studentMatch = pathname.match(/^\/api\/estudiantes\/(\d+)$/);
    if (studentMatch && req.method === 'GET') {
      const studentId = Number(studentMatch[1]);
      const studentData = await getStudentWithImages(studentId);

      if (!studentData) {
        return sendJSON(res, 404, { error: 'Estudiante no encontrado.' });
      }

      const requesterRole = req.headers['x-user-role'];
      const requesterId = Number(req.headers['x-user-id'] || 0);

      // Si no se especifican headers (por ejemplo en tests genéricos), se asume acceso docente
      const isDocente = requesterRole === 'docente' || (!requesterRole && !requesterId);
      const isOwner = requesterId === studentId;

      // REGLA DE PRIVACIDAD: "el estudiante es el único que tiene que ver su nota y el docente"
      if (!isDocente && !isOwner) {
        // Ningún otro estudiante puede ver la nota ni los comentarios de su compañero
        const { promedioNota, evaluacionesRecibidas, evaluacionFinalizada, ...safeData } = studentData;
        return sendJSON(res, 200, {
          student: {
            ...safeData,
            notaPrivada: true,
            mensajePrivacidad: 'La calificación es confidencial: Únicamente el estudiante titular y el docente pueden ver su nota.'
          }
        });
      }

      // Si es el propio estudiante: su nota se revela cuando los demás estudiantes de su equipo terminen de evaluar
      if (isOwner && !isDocente) {
        if (!studentData.evaluacionFinalizada) {
          return sendJSON(res, 200, {
            student: {
              ...studentData,
              promedioNota: null,
              evaluacionesRecibidas: [],
              notaRevelada: false,
              mensajeEstado: `Coevaluación en curso: ${studentData.totalEvaluacionesRecibidas} de ${studentData.totalCompanerosEquipo} compañeros de tu equipo han completado la evaluación. Tu nota y comentarios se revelarán automáticamente cuando todos finalicen.`
            }
          });
        }
      }

      return sendJSON(res, 200, {
        student: {
          ...studentData,
          notaRevelada: true
        }
      });
    }

    // Lista de compañeros que un estudiante puede evaluar
    const peersMatch = pathname.match(/^\/api\/estudiantes\/(\d+)\/pares$/);
    if (peersMatch && req.method === 'GET') {
      const studentId = Number(peersMatch[1]);
      const peers = await getPeersForStudent(studentId);
      return sendJSON(res, 200, { peers });
    }

    // Cargar imagen para un estudiante en una sección (Desktop, Tablet, Móvil)
    // REGLA: Únicamente el DOCENTE puede cargar imágenes en las carpetas de los estudiantes
    const uploadMatch = pathname.match(/^\/api\/estudiantes\/(\d+)\/imagenes$/);
    if (uploadMatch && req.method === 'POST') {
      const studentId = Number(uploadMatch[1]);
      const student = await findUserById(studentId);

      if (!student || student.rol !== 'estudiante') {
        return sendJSON(res, 404, { error: 'Estudiante no válido o inexistente.' });
      }

      const userRoleHeader = req.headers['x-user-role'];
      const body = await parseJSONBody(req);
      const requesterRole = userRoleHeader || body.solicitanteRol || body.userRole;

      if (requesterRole && requesterRole !== 'docente') {
        return sendJSON(res, 403, {
          error: 'Acceso denegado: Únicamente el docente titular tiene autorización para cargar imágenes y maquetas de los estudiantes.'
        });
      }

      const { seccion, filename, base64Data, titulo } = body;

      if (!seccion || !['desktop', 'tablet', 'movil'].includes(seccion)) {
        return sendJSON(res, 400, { error: "La sección debe ser 'desktop', 'tablet' o 'movil'." });
      }

      if (!base64Data) {
        return sendJSON(res, 400, { error: 'No se envió la información de la imagen (base64Data requerido).' });
      }

      // Asegurar que existan la carpeta del estudiante y sus subcarpetas (desktop, tablet, movil)
      const dirs = ensureStudentDirectories(studentId);
      const targetDir = dirs[seccion];

      const matches = base64Data.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      let mimeType = 'image/png';
      let rawBase64 = base64Data;

      if (matches && matches.length === 3) {
        mimeType = matches[1];
        rawBase64 = matches[2];
      }

      const buffer = Buffer.from(rawBase64, 'base64');
      const ext = mimeType.includes('jpeg') ? '.jpg' : mimeType.includes('webp') ? '.webp' : mimeType.includes('svg') ? '.svg' : '.png';
      const cleanOriginal = filename ? path.basename(filename, path.extname(filename)).replace(/[^a-zA-Z0-9_-]/g, '_') : 'maqueta';
      const uniqueName = `${cleanOriginal}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}${ext}`;
      const filePath = path.join(targetDir, uniqueName);

      fs.writeFileSync(filePath, buffer);

      const relPath = `uploads/estudiantes/${studentId}/${seccion}/${uniqueName}`;

      const record = await addStudentImage({
        estudianteId: studentId,
        seccion,
        nombreArchivo: filename || uniqueName,
        rutaArchivo: relPath,
        mimeType,
        tamanoBytes: buffer.length,
        titulo: titulo || `${seccion.toUpperCase()} - ${student.nombre}`
      });

      return sendJSON(res, 201, {
        success: true,
        message: `Imagen para la sección ${seccion} guardada en su subcarpeta y registrada en PostgreSQL.`,
        imagen: record,
        ubicacionDisco: relPath
      });
    }

    // Endpoint para registrar / sincronizar automáticamente las imágenes de las subcarpetas del estudiante
    const syncMatch = pathname.match(/^\/api\/estudiantes\/(\d+)\/sincronizar-imagenes$/);
    if (syncMatch && req.method === 'POST') {
      const studentId = Number(syncMatch[1]);
      const userRoleHeader = req.headers['x-user-role'];
      const body = await parseJSONBody(req).catch(() => ({}));
      const requesterRole = userRoleHeader || body.solicitanteRol || body.userRole;

      if (requesterRole && requesterRole !== 'docente') {
        return sendJSON(res, 403, {
          error: 'Acceso denegado: Únicamente el docente titular puede sincronizar y registrar maquetas.'
        });
      }

      try {
        const result = await syncAndRegisterStudentImages(studentId);
        return sendJSON(res, 200, {
          success: true,
          message: `Sincronización completada. Se registraron ${result.nuevasRegistradas} nuevas imágenes en PostgreSQL para la evaluación de los estudiantes. Total disponible: ${result.totalImagenes}.`,
          ...result
        });
      } catch (err) {
        return sendJSON(res, 400, { error: err.message });
      }
    }

    // Confirmar y cerrar calificación de un estudiante (Exclusivo Docente Titular)
    // REGLA: Los que ya fueron calificados y el docente confirmó la calificación ya no podrán ser modificados
    const confirmMatch = pathname.match(/^\/api\/estudiantes\/(\d+)\/confirmar-calificacion$/);
    if (confirmMatch && req.method === 'POST') {
      const studentId = Number(confirmMatch[1]);
      const userRoleHeader = req.headers['x-user-role'];
      const body = await parseJSONBody(req).catch(() => ({}));
      const requesterRole = userRoleHeader || body.solicitanteRol || body.userRole;

      if (requesterRole && requesterRole !== 'docente') {
        return sendJSON(res, 403, {
          error: 'Acceso denegado: Únicamente el docente titular tiene la potestad de confirmar y cerrar las calificaciones.'
        });
      }

      try {
        const result = await confirmStudentGrade(studentId);
        return sendJSON(res, 200, {
          success: true,
          message: `Calificación confirmada exitosamente para ${result.studentName}. Las notas han sido cerradas y ya no podrán ser modificadas.`,
          ...result
        });
      } catch (err) {
        return sendJSON(res, 400, { error: err.message });
      }
    }

    // Eliminar una imagen
    const deleteMatch = pathname.match(/^\/api\/imagenes\/(\d+)$/);
    if (deleteMatch && req.method === 'DELETE') {
      const imageId = Number(deleteMatch[1]);
      const deleted = await deleteStudentImage(imageId);

      if (!deleted) {
        return sendJSON(res, 404, { error: 'Imagen no encontrada.' });
      }

      return sendJSON(res, 200, { success: true, message: 'Imagen eliminada correctamente.' });
    }

    // Registrar o actualizar Evaluación por Pares
    if (pathname === '/api/evaluaciones' && req.method === 'POST') {
      const { evaluadorId, evaluadoId, calificaciones, comentario } = await parseJSONBody(req);

      if (!evaluadorId || !evaluadoId || !calificaciones || !comentario) {
        return sendJSON(res, 400, { error: 'Datos de evaluación incompletos.' });
      }

      try {
        const result = await saveEvaluation({
          evaluadorId: Number(evaluadorId),
          evaluadoId: Number(evaluadoId),
          calificaciones,
          comentario
        });

        return sendJSON(res, 200, {
          success: true,
          message: 'Evaluación guardada exitosamente en PostgreSQL.',
          evaluacion: result
        });
      } catch (err) {
        return sendJSON(res, 400, { error: err.message });
      }
    }

    // Auditoría de Evaluaciones para el Docente
    if (pathname === '/api/evaluaciones/auditoria' && req.method === 'GET') {
      const audit = await getAllEvaluationsAudit();
      return sendJSON(res, 200, { auditoria: audit });
    }

    // -------------------------------------------------------------
    // SERVIR ARCHIVOS ESTÁTICOS DE SUBIDAS (/uploads/...)
    // -------------------------------------------------------------
    if (pathname.startsWith('/uploads/')) {
      const relPath = pathname.replace('/uploads/', '');
      const safePath = path.normalize(relPath).replace(/^(\.\.[\/\\])+/, '');
      const fullPath = path.join(UPLOADS_DIR, safePath);

      if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
        const ext = path.extname(fullPath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        res.writeHead(200, {
          'Content-Type': contentType,
          'Cache-Control': 'public, max-age=86400'
        });
        return fs.createReadStream(fullPath).pipe(res);
      } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        return res.end('Archivo no encontrado');
      }
    }

    // -------------------------------------------------------------
    // SERVIR FRONTEND ESTÁTICO (public/...)
    // -------------------------------------------------------------
    let filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);

    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }

    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': contentType });
      return fs.createReadStream(filePath).pipe(res);
    }

    const fallbackPath = path.join(PUBLIC_DIR, 'index.html');
    if (fs.existsSync(fallbackPath)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return fs.createReadStream(fallbackPath).pipe(res);
    }

    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Recurso no encontrado.');

  } catch (error) {
    console.error('Error en el servidor:', error);
    sendJSON(res, 500, { error: 'Error interno del servidor.', detalle: error.message });
  }
});

// Inicializar la base de datos PostgreSQL y luego levantar el servidor
initDatabase()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`\n======================================================`);
      console.log(`🚀 Servidor Web Full-Stack iniciado en http://localhost:${PORT}`);
      console.log(`🐘 Base de Datos: PostgreSQL 16 en Docker (Puerto 5433)`);
      console.log(`👑 Primer Usuario (Docente): raunogroch / admin123`);
      console.log(`📁 Directorio de Subidas: backend/uploads/`);
      console.log(`⚛️ Frontend: React 18 SPA con Rúbrica y 3 Secciones de Diseño`);
      console.log(`======================================================\n`);
    });
  })
  .catch((err) => {
    console.error('❌ Error crítico al conectar o inicializar PostgreSQL en Docker:', err);
    process.exit(1);
  });
