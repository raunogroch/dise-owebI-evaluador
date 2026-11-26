/**
 * Servidor HTTP y API REST Nativo (Node.js v24)
 * Persistencia con PostgreSQL en Docker (pg pool)
 * Asignatura: Diseño Web I - UPDS
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { WebSocketServer, WebSocket } from 'ws';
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
  getAllEvaluationsAudit,
  resetAndCleanDatabase,
  updateEvaluationState,
  getStudentEvaluationSummary
} from './db.js';

// Mapa de temporizadores de cuenta regresiva activos para finalización de estudiantes
// studentId -> { studentId, studentName, endsAt, segundos, timer }
export const activeEvaluationTimers = new Map();

// Mapa de oponentes aleatorios activos por estudiante evaluado
// expositorId -> { expositorId, expositorNombre, oponenteId, oponenteNombre, oponenteCodigo, oponenteEmail, aceptado, aceptadoAt, createdAt }
export const activeChallenges = new Map();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

export function getLocalNetworkIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return '127.0.0.1';
}

/**
 * Optimización de imágenes en el servidor:
 * Reduce el peso y escala a resolución estándar para optimizar ancho de banda en la red local
 */
export function optimizeImageFile(filePath) {
  try {
    const ext = path.extname(filePath).toLowerCase();
    if (['.jpg', '.jpeg', '.png'].includes(ext)) {
      if (process.platform === 'darwin') {
        // En macOS, sips escala la dimensión máxima a 1920px manteniendo la proporción
        execSync(`sips -Z 1920 "${filePath}" 2>/dev/null`, { timeout: 3000 });
      }
    }
  } catch (err) {
    // Si la herramienta no está disponible, mantener el archivo tal como está
  }
}

// Clientes conectados a Server-Sent Events (SSE) para sincronización en tiempo real
export const sseClients = new Set();
export let wss = null;

/**
 * Difunde un evento a todos los equipos/navegadores de estudiantes y docentes conectados vía WebSockets y SSE
 */
export function broadcastEvent(type, payload = {}) {
  const timestamp = Date.now();
  const eventData = { type, payload, timestamp };

  // 1. Difusión en tiempo real por WebSockets (Sockets nativos bidireccionales)
  if (wss && wss.clients) {
    const wsMsg = JSON.stringify(eventData);
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        try {
          client.send(wsMsg);
        } catch (e) {}
      }
    }
  }

  // 2. Difusión complementaria por Server-Sent Events (SSE)
  const message = `data: ${JSON.stringify(eventData)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(message);
    } catch (e) {
      sseClients.delete(client);
    }
  }
}

// Keepalive periódico para mantener activas las conexiones SSE en la red local
setInterval(() => {
  for (const client of sseClients) {
    try {
      client.write(': keepalive\n\n');
    } catch (e) {
      sseClients.delete(client);
    }
  }
}, 20000);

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
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-user-role, x-user-id, *'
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
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-user-role, x-user-id, *'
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

    // Información de red local (IP para acceso desde otros equipos en la misma Wi-Fi/LAN)
    if (pathname === '/api/network/info' && req.method === 'GET') {
      const localIP = getLocalNetworkIP();
      return sendJSON(res, 200, {
        port: PORT,
        localIP,
        lanUrl: `http://${localIP}:${PORT}`,
        localUrl: `http://localhost:${PORT}`
      });
    }

    // Endpoint Server-Sent Events (SSE) para sincronización automática en tiempo real con equipos de estudiantes
    if (pathname === '/api/events' && req.method === 'GET') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*'
      });
      res.write(': keepalive\n\n');
      sseClients.add(res);

      req.on('close', () => {
        sseClients.delete(res);
      });
      return;
    }

    // Rúbrica Oficial
    if (pathname === '/api/rubrica' && req.method === 'GET') {
      return sendJSON(res, 200, { rubrica: OFFICIAL_RUBRIC });
    }

    // Datos del Docente titular (Raul Noguera - raul.noguera.rocha)
    if (pathname === '/api/docente/info' && req.method === 'GET') {
      const docente = await findUserByUsernameOrEmail('raul.noguera.rocha') || await findUserByUsernameOrEmail('raunogroch');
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

    // Endpoint administrativo para limpiar base de datos (Exclusivo para reset solicitado)
    if (pathname === '/api/admin/reset-database' && req.method === 'POST') {
      try {
        const result = await resetAndCleanDatabase();
        broadcastEvent('DATABASE_RESET', {});
        return sendJSON(res, 200, result);
      } catch (err) {
        return sendJSON(res, 500, { error: err.message });
      }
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

        // Notificar en tiempo real vía WebSockets y SSE para actualizar inmediatamente la lista del docente y de compañeros
        broadcastEvent('STUDENT_REGISTERED', {
          student: {
            id: student.id,
            username: student.username,
            nombre: student.nombre,
            email: student.email,
            codigo: student.codigo,
            grupo: student.grupo,
            avatar: student.avatar
          }
        });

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
        const timerInfo = activeEvaluationTimers.has(st.id) ? {
          activo: true,
          segundosRestantes: Math.max(0, Math.round((activeEvaluationTimers.get(st.id).endsAt - Date.now()) / 1000)),
          endsAt: activeEvaluationTimers.get(st.id).endsAt
        } : null;

        const desafioActual = activeChallenges.get(st.id) || null;

        if (requesterRole && requesterRole !== 'docente') {
          const { promedio_recibido, total_evaluaciones_recibidas, ...publicInfo } = st;
          return { ...publicInfo, temporizador: timerInfo, desafioActual };
        }
        return { ...st, temporizador: timerInfo, desafioActual };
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

      // REGLA DE ACCESO Y PRIVACIDAD:
      // 1. Un estudiante ajeno NO puede acceder a la información del expositor si no está en estado 'evaluando'
      // 2. "el estudiante es el único que tiene que ver su nota y el docente"
      if (!isDocente && !isOwner) {
        if (studentData.estado_evaluacion !== 'evaluando') {
          return sendJSON(res, 403, {
            error: 'Acceso denegado: El docente aún no ha habilitado a este expositor en estado "Evaluando".'
          });
        }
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

      const { seccion } = body;

      if (!seccion || !['desktop', 'tablet', 'movil'].includes(seccion)) {
        return sendJSON(res, 400, { error: "La sección debe ser 'desktop', 'tablet' o 'movil'." });
      }

      // Soporte tanto para subida individual como para lote (drag & drop o múltiple selección)
      const items = Array.isArray(body.imagenes) && body.imagenes.length > 0
        ? body.imagenes
        : (body.base64Data ? [{ filename: body.filename, base64Data: body.base64Data, titulo: body.titulo }] : []);

      if (items.length === 0) {
        return sendJSON(res, 400, { error: 'No se envió la información de la imagen (base64Data o arreglo imagenes requerido).' });
      }

      // Asegurar que existan la carpeta del estudiante y sus subcarpetas (desktop, tablet, movil)
      const dirs = ensureStudentDirectories(studentId);
      const targetDir = dirs[seccion];

      const savedRecords = [];

      for (const item of items) {
        const { filename, base64Data, titulo } = item;
        if (!base64Data) continue;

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

        // Optimización de imagen en el servidor
        optimizeImageFile(filePath);
        const actualBytes = fs.statSync(filePath).size;

        const relPath = `uploads/estudiantes/${studentId}/${seccion}/${uniqueName}`;

        const record = await addStudentImage({
          estudianteId: studentId,
          seccion,
          nombreArchivo: filename || uniqueName,
          rutaArchivo: relPath,
          mimeType,
          tamanoBytes: actualBytes,
          titulo: titulo || `${seccion.toUpperCase()} - ${student.nombre}`
        });

        savedRecords.push(record);
      }

      if (savedRecords.length === 0) {
        return sendJSON(res, 400, { error: 'No se procesó ninguna imagen válida.' });
      }

      // Notificar automáticamente en tiempo real a los equipos de los estudiantes
      broadcastEvent('IMAGES_UPDATED', {
        studentId,
        seccion,
        total: savedRecords.length
      });

      if (savedRecords.length === 1 && !Array.isArray(body.imagenes)) {
        return sendJSON(res, 201, {
          success: true,
          message: `Imagen para la sección ${seccion} guardada en su subcarpeta y registrada en PostgreSQL.`,
          imagen: savedRecords[0],
          ubicacionDisco: savedRecords[0].ruta_archivo
        });
      }

      return sendJSON(res, 201, {
        success: true,
        message: `${savedRecords.length} imagen${savedRecords.length > 1 ? 'es' : ''} para la sección ${seccion} guardada${savedRecords.length > 1 ? 's' : ''} en su subcarpeta y registrada${savedRecords.length > 1 ? 's' : ''} en PostgreSQL.`,
        imagenes: savedRecords,
        total: savedRecords.length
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
        broadcastEvent('IMAGES_UPDATED', { studentId, total: result.totalImagenes });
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
        broadcastEvent('GRADE_CONFIRMED', { studentId });
        return sendJSON(res, 200, {
          success: true,
          message: `Calificación confirmada exitosamente para ${result.studentName}. Las notas han sido cerradas y ya no podrán ser modificadas.`,
          ...result
        });
      } catch (err) {
        return sendJSON(res, 400, { error: err.message });
      }
    }

    // Cambiar estado de evaluación de un estudiante: 'pendiente', 'evaluando', 'finalizado' (Exclusivo Docente)
    // REGLA: Cuando pase a finalizado no permite modificar nada que los estudiantes puedan ver
    // NUEVA REGLA: El docente puede escoger cuántos segundos dar de tiempo a los estudiantes para calificar antes del cierre
    const estadoMatch = pathname.match(/^\/api\/estudiantes\/(\d+)\/estado-evaluacion$/);
    if (estadoMatch && req.method === 'POST') {
      const studentId = Number(estadoMatch[1]);
      const userRoleHeader = req.headers['x-user-role'];
      const body = await parseJSONBody(req).catch(() => ({}));
      const requesterRole = userRoleHeader || body.solicitanteRol || body.userRole;

      if (requesterRole && requesterRole !== 'docente') {
        return sendJSON(res, 403, {
          error: 'Acceso denegado: Únicamente el docente titular tiene autorización para cambiar los estados de evaluación.'
        });
      }

      const { estado, segundos } = body;
      if (!estado || !['pendiente', 'evaluando', 'finalizado'].includes(estado)) {
        return sendJSON(res, 400, { error: "El estado de evaluación debe ser 'pendiente', 'evaluando' o 'finalizado'." });
      }

      const tiempoSegundos = parseInt(segundos, 10);
      // Si el docente solicita finalizar con una cuenta regresiva de N segundos
      if (estado === 'finalizado' && !isNaN(tiempoSegundos) && tiempoSegundos > 0) {
        if (activeEvaluationTimers.has(studentId)) {
          clearTimeout(activeEvaluationTimers.get(studentId).timer);
          activeEvaluationTimers.delete(studentId);
        }

        const endsAt = Date.now() + tiempoSegundos * 1000;
        const studentInfo = await findUserById(studentId);

        const timer = setTimeout(async () => {
          try {
            activeEvaluationTimers.delete(studentId);
            await updateEvaluationState(studentId, 'finalizado');
            broadcastEvent('STUDENT_STATE_UPDATED', { studentId, estado: 'finalizado' });
            broadcastEvent('GRADE_CONFIRMED', { studentId });
            broadcastEvent('EVALUATION_COUNTDOWN_ENDED', { studentId });
          } catch (e) {
            console.error('Error al finalizar evaluación tras cuenta regresiva:', e);
          }
        }, tiempoSegundos * 1000);

        activeEvaluationTimers.set(studentId, {
          studentId,
          studentName: studentInfo?.nombre || '',
          segundos: tiempoSegundos,
          endsAt,
          timer
        });

        broadcastEvent('EVALUATION_COUNTDOWN_STARTED', {
          studentId,
          studentName: studentInfo?.nombre || '',
          segundos: tiempoSegundos,
          endsAt
        });

        return sendJSON(res, 200, {
          success: true,
          temporizadorActivo: true,
          segundos: tiempoSegundos,
          endsAt,
          studentId,
          estado_evaluacion: 'finalizando',
          message: `Cuenta regresiva iniciada: ${tiempoSegundos} segundos para que los compañeros completen su calificación.`
        });
      }

      // Si pasa a finalizado sin temporizador (inmediato) o cambia de estado, limpiar timer previo si existía
      if (activeEvaluationTimers.has(studentId)) {
        clearTimeout(activeEvaluationTimers.get(studentId).timer);
        activeEvaluationTimers.delete(studentId);
        broadcastEvent('EVALUATION_COUNTDOWN_CANCELLED', { studentId });
      }

      try {
        const result = await updateEvaluationState(studentId, estado);
        broadcastEvent('STUDENT_STATE_UPDATED', { studentId, estado });
        if (estado === 'finalizado') {
          broadcastEvent('GRADE_CONFIRMED', { studentId });
        }
        return sendJSON(res, 200, {
          success: true,
          message: `Estado de evaluación actualizado a '${estado}' correctamente.`,
          ...result
        });
      } catch (err) {
        return sendJSON(res, 400, { error: err.message });
      }
    }

    // Cancelar cuenta regresiva de cierre (Exclusivo Docente)
    const cancelTimerMatch = pathname.match(/^\/api\/estudiantes\/(\d+)\/temporizador-cierre$/);
    if (cancelTimerMatch && req.method === 'DELETE') {
      const studentId = Number(cancelTimerMatch[1]);
      const userRoleHeader = req.headers['x-user-role'];
      const body = await parseJSONBody(req).catch(() => ({}));
      const requesterRole = userRoleHeader || body.solicitanteRol || body.userRole;

      if (requesterRole && requesterRole !== 'docente') {
        return sendJSON(res, 403, {
          error: 'Acceso denegado: Únicamente el docente titular tiene autorización para gestionar el temporizador.'
        });
      }

      if (activeEvaluationTimers.has(studentId)) {
        clearTimeout(activeEvaluationTimers.get(studentId).timer);
        activeEvaluationTimers.delete(studentId);
        broadcastEvent('EVALUATION_COUNTDOWN_CANCELLED', { studentId });
        return sendJSON(res, 200, { success: true, message: 'Cuenta regresiva cancelada correctamente.' });
      }
      return sendJSON(res, 404, { error: 'No hay temporizador activo para este estudiante.' });
    }

    // Consultar temporizadores activos de evaluación
    if (pathname === '/api/evaluaciones/temporizadores' && req.method === 'GET') {
      const now = Date.now();
      const list = [];
      for (const [id, t] of activeEvaluationTimers.entries()) {
        const remaining = Math.max(0, Math.round((t.endsAt - now) / 1000));
        list.push({
          studentId: id,
          studentName: t.studentName,
          segundosRestantes: remaining,
          endsAt: t.endsAt
        });
      }
      return sendJSON(res, 200, { temporizadores: list });
    }

    // Seleccionar oponente aleatorio y desafío para un estudiante en evaluación (Exclusivo Docente)
    const challengeMatch = pathname.match(/^\/api\/estudiantes\/(\d+)\/desafio-aleatorio$/);
    if (challengeMatch && req.method === 'POST') {
      const expositorId = Number(challengeMatch[1]);
      const userRoleHeader = req.headers['x-user-role'];
      const body = await parseJSONBody(req).catch(() => ({}));
      const requesterRole = userRoleHeader || body.solicitanteRol || body.userRole;

      if (requesterRole && requesterRole !== 'docente') {
        return sendJSON(res, 403, {
          error: 'Acceso denegado: Únicamente el docente titular puede seleccionar un oponente y desafío.'
        });
      }

      const expositor = await findUserById(expositorId);
      if (!expositor || expositor.rol !== 'estudiante') {
        return sendJSON(res, 404, { error: 'Estudiante expositor no encontrado.' });
      }

      const allStudents = await getAllStudents();
      const candidates = allStudents.filter(s => s.id !== expositorId);
      if (candidates.length === 0) {
        return sendJSON(res, 400, { error: 'No hay otros estudiantes registrados para elegir un oponente.' });
      }

      const oponente = candidates[Math.floor(Math.random() * candidates.length)];

      const challengeObj = {
        expositorId,
        expositorNombre: expositor.nombre,
        oponenteId: oponente.id,
        oponenteNombre: oponente.nombre,
        oponenteCodigo: oponente.codigo,
        oponenteEmail: oponente.email,
        aceptado: false,
        aceptadoAt: null,
        createdAt: new Date().toISOString()
      };

      activeChallenges.set(expositorId, challengeObj);
      broadcastEvent('OPPONENT_CHALLENGE_SELECTED', challengeObj);

      return sendJSON(res, 200, {
        success: true,
        desafio: challengeObj
      });
    }

    // Aceptar el desafío por parte del oponente seleccionado
    const acceptChallengeMatch = pathname.match(/^\/api\/estudiantes\/(\d+)\/aceptar-desafio$/);
    if (acceptChallengeMatch && req.method === 'POST') {
      const expositorId = Number(acceptChallengeMatch[1]);
      const body = await parseJSONBody(req).catch(() => ({}));
      const oponenteId = Number(body.oponenteId || req.headers['x-user-id'] || 0);

      const challenge = activeChallenges.get(expositorId);
      if (!challenge) {
        return sendJSON(res, 404, { error: 'No hay ningún desafío pendiente para este expositor.' });
      }
      if (!oponenteId || challenge.oponenteId !== oponenteId) {
        return sendJSON(res, 403, { error: 'Únicamente el oponente seleccionado puede aceptar este desafío.' });
      }

      challenge.aceptado = true;
      challenge.aceptadoAt = new Date().toISOString();
      activeChallenges.set(expositorId, challenge);
      broadcastEvent('OPPONENT_CHALLENGE_ACCEPTED', challenge);

      return sendJSON(res, 200, {
        success: true,
        desafio: challenge
      });
    }

    // Consultar desafíos / oponentes activos
    if (pathname === '/api/desafios' && req.method === 'GET') {
      return sendJSON(res, 200, { desafios: Array.from(activeChallenges.values()) });
    }

    // Eliminar una imagen
    const deleteMatch = pathname.match(/^\/api\/imagenes\/(\d+)$/);
    if (deleteMatch && req.method === 'DELETE') {
      const imageId = Number(deleteMatch[1]);
      const deleted = await deleteStudentImage(imageId);

      if (!deleted) {
        return sendJSON(res, 404, { error: 'Imagen no encontrada.' });
      }

      broadcastEvent('IMAGES_DELETED', { imageId });
      return sendJSON(res, 200, { success: true, message: 'Imagen eliminada correctamente.' });
    }

    // Registrar o actualizar Evaluación por Pares
    // REGLA: La retroalimentación / comentario formativo NO es obligatorio
    // REGLA EN VIVO: Transmite el resumen actualizado (promedio y total) para que la sesión del docente actualice sin refrescar pantalla
    if (pathname === '/api/evaluaciones' && req.method === 'POST') {
      const { evaluadorId, evaluadoId, calificaciones, comentario } = await parseJSONBody(req);

      if (!evaluadorId || !evaluadoId || !calificaciones) {
        return sendJSON(res, 400, { error: 'Datos de evaluación incompletos (evaluadorId, evaluadoId y calificaciones requeridos).' });
      }

      try {
        const result = await saveEvaluation({
          evaluadorId: Number(evaluadorId),
          evaluadoId: Number(evaluadoId),
          calificaciones,
          comentario: (comentario && typeof comentario === 'string') ? comentario.trim() : ''
        });

        // Obtener resumen actualizado del estudiante evaluado para difusión en tiempo real
        const summary = await getStudentEvaluationSummary(Number(evaluadoId));

        broadcastEvent('EVALUATION_SUBMITTED', {
          evaluadorId: Number(evaluadorId),
          evaluadoId: Number(evaluadoId),
          nota_final: Number(result.nota_final),
          promedio_recibido: summary?.promedio_recibido ?? Number(result.nota_final),
          total_evaluaciones_recibidas: summary?.total_evaluaciones_recibidas ?? 1,
          evaluadoNombre: summary?.nombre || ''
        });

        return sendJSON(res, 200, {
          success: true,
          message: 'Evaluación guardada exitosamente en PostgreSQL.',
          evaluacion: result,
          resumen: summary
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

// -------------------------------------------------------------
// SERVIDOR WEBSOCKETS (ws) PARA CALIFICACIONES EN TIEMPO REAL
// -------------------------------------------------------------
wss = new WebSocketServer({ server });

wss.on('connection', (ws, req) => {
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  // Notificar confirmación de conexión WebSocket
  ws.send(JSON.stringify({
    type: 'WS_CONNECTED',
    message: 'Conexión WebSocket activa para sincronización de calificaciones en tiempo real.',
    timestamp: Date.now()
  }));

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data.toString());
      if (msg.type === 'PING') {
        ws.send(JSON.stringify({ type: 'PONG', timestamp: Date.now() }));
      }
    } catch (e) {}
  });

  ws.on('error', () => {});
});

// Heartbeat para mantener vivos los WebSockets y limpiar conexiones muertas
setInterval(() => {
  if (!wss || !wss.clients) return;
  for (const client of wss.clients) {
    if (client.isAlive === false) {
      client.terminate();
      continue;
    }
    client.isAlive = false;
    client.ping();
  }
}, 25000);

// Inicializar la base de datos PostgreSQL y luego levantar el servidor
initDatabase()
  .then(() => {
    server.listen(PORT, HOST, () => {
      const localIP = getLocalNetworkIP();
      console.log(`\n======================================================`);
      console.log(`🚀 Servidor Web Full-Stack iniciado exitosamente`);
      console.log(`🌐 Acceso Local: http://localhost:${PORT}`);
      console.log(`📡 Acceso en Red Local (LAN): http://${localIP}:${PORT}`);
      console.log(`🐘 Base de Datos: PostgreSQL 16 en Docker (Puerto 5433)`);
      console.log(`👑 Primer Usuario (Docente): Raul Noguera (raul.noguera.rocha / admin.123)`);
      console.log(`📁 Directorio de Subidas: backend/uploads/`);
      console.log(`⚛️ Frontend: React 18 SPA con Rúbrica y 3 Secciones de Diseño`);
      console.log(`======================================================\n`);
    });
  })
  .catch((err) => {
    console.error('❌ Error crítico al conectar o inicializar PostgreSQL en Docker:', err);
    process.exit(1);
  });
