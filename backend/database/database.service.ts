import { Injectable } from '@nestjs/common';
import type { EstudianteImagen } from '@prisma/client';
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { EvaluationScores, ImageSection, RegisterStudentBody, SaveEvaluationInput } from '../api/dto';
import {
  PrismaService,
  ROOT_DIR,
  UPLOADS_DIR,
  ESTUDIANTES_UPLOADS_DIR,
  ensureStudentDirectories
} from '../prisma/prisma.service';

export const OFFICIAL_RUBRIC = {
  titulo: 'Rúbrica Oficial de Coevaluación - Diseño Web I',
  escalaMaxima: 100,
  vistas: [
    {
      id: 'desktop',
      nombre: 'Vista Desktop (Escritorio)',
      resolucion: '1920x1080 px',
      icono: '💻',
      descripcion:
        'Maquetación para pantallas grandes, estructura Grid/Flexbox, jerarquía visual, legibilidad y pixel perfect.'
    },
    {
      id: 'tablet',
      nombre: 'Vista Tablet (Tableta)',
      resolucion: '768x1024 px',
      icono: '📱',
      descripcion:
        'Adaptabilidad a resoluciones medianas (768px), reordenamiento armónico de columnas y menús.'
    },
    {
      id: 'movil',
      nombre: 'Vista Móvil (Smartphones)',
      resolucion: '375x812 px',
      icono: '📲',
      descripcion:
        'Enfoque Mobile-First (375px), optimización ergonómica, componentes táctiles y fluidez vertical.'
    }
  ],
  criterios: [
    {
      id: 'crit_tecnico',
      nombre: 'Aporte Técnico y Calidad de Código',
      peso: 30,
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
      peso: 25,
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
      peso: 25,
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
      peso: 20,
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

function serializeImage(img: EstudianteImagen) {
  return {
    ...img,
    tamano_bytes: img.tamano_bytes !== null && img.tamano_bytes !== undefined ? Number(img.tamano_bytes) : null
  };
}

export type SerializedImage = ReturnType<typeof serializeImage>;

interface AddStudentImageInput {
  estudianteId: number;
  seccion: ImageSection;
  nombreArchivo: string;
  rutaArchivo: string;
  mimeType: string;
  tamanoBytes?: number | null;
  titulo?: string | null;
}

function statePriority(estado: string | null | undefined, confirmada: boolean | null | undefined) {
  if (estado === 'evaluando' && !confirmada) return 0;
  if (confirmada || estado === 'finalizado') return 2;
  return 1;
}

@Injectable()
export class DatabaseService {
  constructor(private readonly prisma: PrismaService) {}

  getUploadsDir() {
    return UPLOADS_DIR;
  }

  getEstudiantesUploadsDir() {
    return ESTUDIANTES_UPLOADS_DIR;
  }

  ensureStudentDirs(studentId: number) {
    return ensureStudentDirectories(studentId);
  }

  async resetAndCleanDatabase() {
    await this.prisma.$transaction(async (tx) => {
      await tx.$executeRawUnsafe('TRUNCATE TABLE evaluaciones RESTART IDENTITY CASCADE;');
      await tx.$executeRawUnsafe('TRUNCATE TABLE estudiante_imagenes RESTART IDENTITY CASCADE;');
      await tx.$executeRawUnsafe('TRUNCATE TABLE usuarios RESTART IDENTITY CASCADE;');

      await tx.usuario.create({
        data: {
          username: 'raul.noguera.rocha',
          nombre: 'Raul Noguera',
          email: 'raul.noguera.rocha@upds.edu.bo',
          password: 'admin.123',
          rol: 'docente',
          codigo: 'DOC-TITULAR-01',
          grupo: 'Docencia - Diseño Web I',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
        }
      });
    });

    if (fs.existsSync(ESTUDIANTES_UPLOADS_DIR)) {
      fs.rmSync(ESTUDIANTES_UPLOADS_DIR, { recursive: true, force: true });
      fs.mkdirSync(ESTUDIANTES_UPLOADS_DIR, { recursive: true });
    }

    console.log('🧹 Base de datos limpiada exitosamente. Único usuario registrado: Raul Noguera (raul.noguera.rocha / admin.123).');
    return { success: true, message: 'Base de datos limpiada correctamente.' };
  }

  async findUserByUsernameOrEmail(identifier: string) {
    const clean = (identifier || '').trim();
    return this.prisma.usuario.findFirst({
      where: {
        OR: [
          { username: { equals: clean, mode: 'insensitive' } },
          { email: { equals: clean, mode: 'insensitive' } }
        ]
      }
    });
  }

  async findUserById(id: number) {
    return this.prisma.usuario.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        nombre: true,
        email: true,
        rol: true,
        codigo: true,
        grupo: true,
        avatar: true,
        calificacion_confirmada: true,
        fecha_confirmacion: true,
        estado_evaluacion: true,
        created_at: true
      }
    });
  }

  async registerStudent({ username, nombre, email, password, codigo, grupo }: RegisterStudentBody) {
    const cleanUsername = username ? String(username).trim() : String(email).split('@')[0];
    const existing = await this.findUserByUsernameOrEmail(cleanUsername);
    if (existing) {
      throw new Error('El nombre de usuario o correo ya se encuentra registrado.');
    }
    const existingByEmail = await this.findUserByUsernameOrEmail(email);
    if (existingByEmail) {
      throw new Error('El correo electrónico ya está registrado.');
    }

    const avatars = [
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80'
    ];
    const randomAvatar = avatars[Math.floor(Math.random() * avatars.length)];
    const finalCodigo = codigo || `EST-${Math.floor(1000 + Math.random() * 9000)}`;
    const finalGrupo = grupo || 'Equipo Alpha - E-Commerce';

    const newUser = await this.prisma.usuario.create({
      data: {
        username: cleanUsername,
        nombre: String(nombre).trim(),
        email: String(email).trim(),
        password,
        rol: 'estudiante',
        codigo: finalCodigo,
        grupo: finalGrupo,
        avatar: randomAvatar
      },
      select: {
        id: true,
        username: true,
        nombre: true,
        email: true,
        rol: true,
        codigo: true,
        grupo: true,
        avatar: true,
        created_at: true
      }
    });

    ensureStudentDirectories(newUser.id);
    return newUser;
  }

  async getAllStudents() {
    const students = await this.prisma.usuario.findMany({
      where: { rol: 'estudiante' },
      include: {
        imagenes: { select: { id: true, seccion: true } },
        evaluacionesRecibidas: { select: { id: true, nota_final: true } }
      },
      orderBy: { created_at: 'desc' }
    });

    const mapped = students.map((r) => {
      const isFinalizado = !!r.calificacion_confirmada || r.estado_evaluacion === 'finalizado';
      const estado = isFinalizado ? 'finalizado' : (r.estado_evaluacion || 'pendiente');

      const count_desktop = r.imagenes.filter((i) => i.seccion === 'desktop').length;
      const count_tablet = r.imagenes.filter((i) => i.seccion === 'tablet').length;
      const count_movil = r.imagenes.filter((i) => i.seccion === 'movil').length;
      const total_imagenes = r.imagenes.length;

      const total_evaluaciones_recibidas = r.evaluacionesRecibidas.length;
      const promedio_recibido =
        total_evaluaciones_recibidas > 0
          ? Number(
              r.evaluacionesRecibidas.reduce((acc, ev) => acc + Number(ev.nota_final), 0) /
                total_evaluaciones_recibidas
            )
          : null;

      return {
        id: r.id,
        username: r.username,
        nombre: r.nombre,
        email: r.email,
        codigo: r.codigo,
        grupo: r.grupo,
        avatar: r.avatar,
        created_at: r.created_at,
        estado_evaluacion: estado,
        calificacion_confirmada: isFinalizado,
        fecha_confirmacion: r.fecha_confirmacion || null,
        count_desktop,
        count_tablet,
        count_movil,
        total_imagenes,
        promedio_recibido,
        total_evaluaciones_recibidas
      };
    });

    mapped.sort((a, b) => statePriority(a.estado_evaluacion, a.calificacion_confirmada) - statePriority(b.estado_evaluacion, b.calificacion_confirmada));
    return mapped;
  }

  async getStudentWithImages(id: number) {
    const student = await this.findUserById(id);
    if (!student || student.rol !== 'estudiante') return null;

    const imagesRaw = await this.prisma.estudianteImagen.findMany({
      where: { estudiante_id: id },
      orderBy: { created_at: 'desc' }
    });
    const images = imagesRaw.map(serializeImage);

    const evalsRaw = await this.prisma.evaluacion.findMany({
      where: { evaluado_id: id },
      orderBy: { created_at: 'desc' }
    });
    const evals = evalsRaw.map((e) => ({
      id: e.id,
      nota_final: Number(e.nota_final),
      calificaciones_json: e.calificaciones_json,
      calificaciones:
        typeof e.calificaciones_json === 'string'
          ? JSON.parse(e.calificaciones_json)
          : e.calificaciones_json,
      comentario: e.comentario,
      created_at: e.created_at
    }));

    const avgScore =
      evals.length > 0
        ? Number((evals.reduce((acc, c) => acc + c.nota_final, 0) / evals.length).toFixed(2))
        : null;

    const totalCompanerosEquipo = await this.prisma.usuario.count({
      where: {
        rol: 'estudiante',
        grupo: student.grupo || undefined,
        id: { not: id }
      }
    });
    const totalEvaluacionesRecibidas = evals.length;

    const isFinalizado = !!student.calificacion_confirmada || student.estado_evaluacion === 'finalizado';
    const estado = isFinalizado ? 'finalizado' : (student.estado_evaluacion || 'pendiente');

    const evaluacionFinalizada =
      isFinalizado ||
      (totalCompanerosEquipo > 0 ? totalEvaluacionesRecibidas >= totalCompanerosEquipo : totalEvaluacionesRecibidas > 0);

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
        desktop: images.filter((img) => img.seccion === 'desktop'),
        tablet: images.filter((img) => img.seccion === 'tablet'),
        movil: images.filter((img) => img.seccion === 'movil')
      }
    };
  }

  async addStudentImage({
    estudianteId,
    seccion,
    nombreArchivo,
    rutaArchivo,
    mimeType,
    tamanoBytes,
    titulo
  }: AddStudentImageInput) {
    const created = await this.prisma.estudianteImagen.create({
      data: {
        estudiante_id: estudianteId,
        seccion,
        nombre_archivo: nombreArchivo,
        ruta_archivo: rutaArchivo,
        mime_type: mimeType,
        tamano_bytes: tamanoBytes !== undefined && tamanoBytes !== null ? BigInt(tamanoBytes) : null,
        titulo: titulo || ''
      }
    });
    return serializeImage(created);
  }

  async deleteStudentImage(imageId: number) {
    const img = await this.prisma.estudianteImagen.findUnique({ where: { id: imageId } });
    if (!img) return null;

    const fullPath = path.join(ROOT_DIR, img.ruta_archivo);
    if (fs.existsSync(fullPath)) {
      try {
        fs.unlinkSync(fullPath);
      } catch {
        console.warn('No se pudo borrar archivo físico:', fullPath);
      }
    }

    await this.prisma.estudianteImagen.delete({ where: { id: imageId } });
    return serializeImage(img);
  }

  async syncAndRegisterStudentImages(studentId: number) {
    const student = await this.findUserById(studentId);
    if (!student || student.rol !== 'estudiante') {
      throw new Error('Estudiante no encontrado o ID inválido.');
    }

    const dirs = ensureStudentDirectories(studentId);
    const sections = ['desktop', 'tablet', 'movil'] as const;

    const existingRows = await this.prisma.estudianteImagen.findMany({
      where: { estudiante_id: studentId },
      select: { ruta_archivo: true }
    });
    const existingPaths = new Set(existingRows.map((r) => r.ruta_archivo));

    const validExts = ['.png', '.jpg', '.jpeg', '.svg', '.webp', '.gif'];
    let nuevasRegistradas = 0;
    const desglose = { desktop: 0, tablet: 0, movil: 0 };
    const nuevasImagenes: SerializedImage[] = [];

    for (const seccion of sections) {
      const secDir = dirs[seccion];
      if (!fs.existsSync(secDir)) continue;

      const files = fs.readdirSync(secDir);
      for (const file of files) {
        if (file.startsWith('.')) continue;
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

          const record = await this.addStudentImage({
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

    const totalImagenes = await this.prisma.estudianteImagen.count({
      where: { estudiante_id: studentId }
    });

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

  calculateEvaluationScore(calificaciones: EvaluationScores) {
    if (
      calificaciones &&
      (calificaciones.desktop !== undefined || calificaciones.tablet !== undefined || calificaciones.movil !== undefined)
    ) {
      const d = Math.max(0, Math.min(100, Number(calificaciones.desktop) || 0));
      const t = Math.max(0, Math.min(100, Number(calificaciones.tablet) || 0));
      const m = Math.max(0, Math.min(100, Number(calificaciones.movil) || 0));
      return Number(((d + t + m) / 3).toFixed(2));
    }

    let totalScore = 0;
    OFFICIAL_RUBRIC.criterios.forEach((crit) => {
      const val = Number(calificaciones[crit.id]) || 0;
      totalScore += val * (crit.peso / 100);
    });
    return Number(totalScore.toFixed(2));
  }

  async confirmStudentGrade(studentId: number) {
    const student = await this.findUserById(studentId);
    if (!student || student.rol !== 'estudiante') {
      throw new Error('Estudiante no encontrado o ID inválido.');
    }

    const now = new Date();
    await this.prisma.usuario.update({
      where: { id: studentId },
      data: {
        calificacion_confirmada: true,
        estado_evaluacion: 'finalizado',
        fecha_confirmacion: now
      }
    });

    await this.prisma.evaluacion.updateMany({
      where: { evaluado_id: studentId },
      data: { confirmada: true }
    });

    return {
      success: true,
      studentId,
      studentName: student.nombre,
      estado_evaluacion: 'finalizado',
      calificacion_confirmada: true,
      fecha_confirmacion: now.toISOString()
    };
  }

  async updateEvaluationState(studentId: number, nuevoEstado: string) {
    if (!['pendiente', 'evaluando', 'finalizado'].includes(nuevoEstado)) {
      throw new Error("Estado no válido. Debe ser 'pendiente', 'evaluando' o 'finalizado'.");
    }

    const student = await this.findUserById(studentId);
    if (!student || student.rol !== 'estudiante') {
      throw new Error('Estudiante no encontrado o ID inválido.');
    }

    if (student.calificacion_confirmada || student.estado_evaluacion === 'finalizado') {
      throw new Error('La calificación ya fue finalizada y cerrada por el docente. No se permite modificar el estado.');
    }

    if (nuevoEstado === 'finalizado') {
      return this.confirmStudentGrade(studentId);
    }

    await this.prisma.usuario.update({
      where: { id: studentId },
      data: { estado_evaluacion: nuevoEstado }
    });

    return {
      success: true,
      studentId,
      studentName: student.nombre,
      estado_evaluacion: nuevoEstado,
      calificacion_confirmada: false
    };
  }

  async getStudentEvaluationSummary(studentId: number) {
    const u = await this.prisma.usuario.findUnique({
      where: { id: studentId },
      include: {
        evaluacionesRecibidas: { select: { id: true, nota_final: true } }
      }
    });
    if (!u) return null;

    const total = u.evaluacionesRecibidas.length;
    const promedio =
      total > 0
        ? Number(u.evaluacionesRecibidas.reduce((acc, ev) => acc + Number(ev.nota_final), 0) / total)
        : 0;

    return {
      studentId: u.id,
      nombre: u.nombre,
      estado_evaluacion: u.estado_evaluacion,
      calificacion_confirmada: !!u.calificacion_confirmada,
      promedio_recibido: promedio,
      total_evaluaciones_recibidas: total
    };
  }

  async saveEvaluation({ evaluadorId, evaluadoId, calificaciones, comentario }: SaveEvaluationInput) {
    if (evaluadorId === evaluadoId) {
      throw new Error('Regla de negocio: Un estudiante no puede evaluarse a sí mismo.');
    }

    const target = await this.prisma.usuario.findUnique({
      where: { id: evaluadoId },
      select: { estado_evaluacion: true, calificacion_confirmada: true, nombre: true }
    });
    if (!target) {
      throw new Error('Estudiante a evaluar no encontrado.');
    }
    const estadoActual = target.estado_evaluacion || 'pendiente';
    if (target.calificacion_confirmada || estadoActual === 'finalizado') {
      throw new Error(
        `La calificación de ${target.nombre} ya fue confirmada y cerrada por el docente titular (estado finalizado). No se permiten más modificaciones.`
      );
    }
    if (estadoActual !== 'evaluando') {
      throw new Error(
        `No puedes evaluar a ${target.nombre} todavía. El docente debe habilitarlo en estado "evaluando" primero.`
      );
    }

    const notaCalculada = this.calculateEvaluationScore(calificaciones);
    const cleanComentario = comentario && typeof comentario === 'string' ? comentario.trim() : '';

    const saved = await this.prisma.evaluacion.upsert({
      where: {
        evaluador_id_evaluado_id: {
          evaluador_id: evaluadorId,
          evaluado_id: evaluadoId
        }
      },
      update: {
        nota_final: notaCalculada,
        calificaciones_json: calificaciones,
        comentario: cleanComentario,
        created_at: new Date()
      },
      create: {
        evaluador_id: evaluadorId,
        evaluado_id: evaluadoId,
        nota_final: notaCalculada,
        calificaciones_json: calificaciones,
        comentario: cleanComentario
      }
    });

    return {
      ...saved,
      nota_final: Number(saved.nota_final)
    };
  }

  async getPeersForStudent(studentId: number) {
    const student = await this.findUserById(studentId);
    if (!student) return [];

    const peers = await this.prisma.usuario.findMany({
      where: {
        rol: 'estudiante',
        id: { not: studentId },
        grupo: student.grupo || undefined
      },
      include: {
        imagenes: { orderBy: { created_at: 'desc' } },
        evaluacionesRecibidas: {
          where: { evaluador_id: studentId },
          take: 1
        }
      },
      orderBy: { nombre: 'asc' }
    });

    const mapped = peers.map((p) => {
      const ev = p.evaluacionesRecibidas[0] || null;
      const isFinalizado = !!p.calificacion_confirmada || p.estado_evaluacion === 'finalizado';
      const estado = isFinalizado ? 'finalizado' : (p.estado_evaluacion || 'pendiente');
      const accesoHabilitado = estado === 'evaluando';
      const peerImgs = p.imagenes.map(serializeImage);

      return {
        id: p.id,
        username: p.username,
        nombre: p.nombre,
        email: p.email,
        codigo: p.codigo,
        grupo: p.grupo,
        avatar: p.avatar,
        calificacion_confirmada: isFinalizado,
        fecha_confirmacion: p.fecha_confirmacion || null,
        estado_evaluacion: estado,
        accesoHabilitado,
        evaluacion_id: ev ? ev.id : null,
        nota_final: ev ? Number(ev.nota_final) : null,
        calificaciones_json: ev ? ev.calificaciones_json : null,
        comentario: ev ? ev.comentario : null,
        fecha_evaluacion: ev ? ev.created_at : null,
        yaEvaluado: !!ev,
        calificaciones: ev
          ? typeof ev.calificaciones_json === 'string'
            ? JSON.parse(ev.calificaciones_json)
            : ev.calificaciones_json
          : null,
        imagenes: accesoHabilitado
          ? {
              desktop: peerImgs.filter((img) => img.seccion === 'desktop'),
              tablet: peerImgs.filter((img) => img.seccion === 'tablet'),
              movil: peerImgs.filter((img) => img.seccion === 'movil')
            }
          : {
              desktop: [],
              tablet: [],
              movil: []
            }
      };
    });

    mapped.sort((a, b) => statePriority(a.estado_evaluacion, a.calificacion_confirmada) - statePriority(b.estado_evaluacion, b.calificacion_confirmada));
    return mapped;
  }

  async getAllEvaluationsAudit() {
    const evals = await this.prisma.evaluacion.findMany({
      include: {
        evaluador: { select: { id: true, nombre: true, codigo: true } },
        evaluado: { select: { id: true, nombre: true, codigo: true, grupo: true } }
      },
      orderBy: { created_at: 'desc' }
    });

    return evals.map((ev) => ({
      id: ev.id,
      nota_final: Number(ev.nota_final),
      calificaciones_json: ev.calificaciones_json,
      calificaciones:
        typeof ev.calificaciones_json === 'string'
          ? JSON.parse(ev.calificaciones_json)
          : ev.calificaciones_json,
      comentario: ev.comentario,
      created_at: ev.created_at,
      evaluador_id: ev.evaluador?.id,
      evaluador_nombre: ev.evaluador?.nombre,
      evaluador_codigo: ev.evaluador?.codigo,
      evaluado_id: ev.evaluado?.id,
      evaluado_nombre: ev.evaluado?.nombre,
      evaluado_codigo: ev.evaluado?.codigo,
      grupo_nombre: ev.evaluado?.grupo
    }));
  }
}

