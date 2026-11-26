import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Req,
  Res,
  UnauthorizedException
} from '@nestjs/common';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseService, OFFICIAL_RUBRIC } from '../database/database.service';
import type { SerializedImage } from '../database/database.service';
import { RealtimeService } from '../realtime/realtime.service';
import { ApiStateService } from './api-state.service';
import type {
  AcceptChallengeBody,
  LoginBody,
  RegisterStudentBody,
  RoleBody,
  SaveEvaluationBody,
  UpdateStateBody,
  UploadImagesBody
} from './dto';

/** API REST del sistema, servida por NestJS. */
@Controller('api')
export class ApiController {
  constructor(
    private readonly db: DatabaseService,
    private readonly state: ApiStateService,
    private readonly realtime: RealtimeService
  ) {}

  @Get('health')
  health() {
    return {
      status: 'ok',
      database: 'PostgreSQL (Docker)',
      timestamp: new Date().toISOString()
    };
  }

  @Get('network/info')
  networkInfo() {
    const port = Number(process.env.PORT) || 3000;
    const localIP = this.state.getLocalNetworkIP();
    return {
      port,
      localIP,
      lanUrl: `http://${localIP}:${port}`,
      localUrl: `http://localhost:${port}`
    };
  }

  @Get('events')
  events(@Req() req: Request, @Res() res: Response) {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'Access-Control-Allow-Origin': '*'
    });
    res.write(': keepalive\n\n');
    this.realtime.addSseClient(res);
    req.on('close', () => this.realtime.removeSseClient(res));
  }

  @Get('rubrica')
  rubrica() {
    return { rubrica: OFFICIAL_RUBRIC };
  }

  @Get('docente/info')
  async docenteInfo() {
    const docente =
      (await this.db.findUserByUsernameOrEmail('raul.noguera.rocha')) ||
      (await this.db.findUserByUsernameOrEmail('raunogroch'));

    if (!docente) {
      throw new NotFoundException('Docente no encontrado.');
    }

    return {
      docente: {
        id: docente.id,
        username: docente.username,
        email: docente.email,
        nombre: docente.nombre,
        rol: docente.rol,
        codigo: docente.codigo,
        avatar: docente.avatar
      }
    };
  }

  @Post('admin/reset-database')
  @HttpCode(HttpStatus.OK)
  async resetDatabase() {
    const result = await this.db.resetAndCleanDatabase();
    this.realtime.broadcastEvent('DATABASE_RESET', {});
    return result;
  }

  @Post('auth/login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: LoginBody) {
    const identifier = body.usernameOrEmail || body.username || body.email;
    const password = body.password;

    if (!identifier || !password) {
      throw new BadRequestException('Usuario/correo y contraseña requeridos.');
    }

    const user = await this.db.findUserByUsernameOrEmail(identifier);
    if (!user || user.password !== password) {
      throw new UnauthorizedException('Credenciales inválidas. Verifica tu usuario y contraseña.');
    }

    return {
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
    };
  }

  @Post('auth/register-estudiante')
  @HttpCode(HttpStatus.CREATED)
  async registerStudent(@Body() body: RegisterStudentBody) {
    const { username, nombre, email, password, codigo, grupo } = body;

    if (!nombre || !email || !password) {
      throw new BadRequestException('Nombre, correo y contraseña son obligatorios.');
    }

    try {
      const student = await this.db.registerStudent({ username, nombre, email, password, codigo, grupo });
      this.realtime.broadcastEvent('STUDENT_REGISTERED', {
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

      return {
        success: true,
        message: 'Estudiante registrado correctamente en PostgreSQL.',
        user: student
      };
    } catch (error) {
      throw new BadRequestException(this.state.errorMessage(error));
    }
  }

  @Get('estudiantes')
  async students(@Req() req: Request) {
    const requesterRole = this.state.roleFrom(req);
    const students = await this.db.getAllStudents();
    const timers = this.state.getTimers().temporizadores;
    const desafios = this.state.getChallenges().desafios;

    const sanitized = students.map((st) => {
      const timer = timers.find((t) => t.studentId === st.id);
      const timerInfo = timer
        ? {
            activo: true,
            segundosRestantes: timer.segundosRestantes,
            endsAt: timer.endsAt
          }
        : null;

      const desafioActual = desafios.find((d) => d.expositorId === st.id) || null;

      if (requesterRole && requesterRole !== 'docente') {
        const { promedio_recibido, total_evaluaciones_recibidas, ...publicInfo } = st;
        return { ...publicInfo, temporizador: timerInfo, desafioActual };
      }
      return { ...st, temporizador: timerInfo, desafioActual };
    });

    return { students: sanitized };
  }

  @Get('estudiantes/:id/pares')
  async peers(@Param('id', ParseIntPipe) studentId: number) {
    return { peers: await this.db.getPeersForStudent(studentId) };
  }

  @Get('estudiantes/:id')
  async studentDetail(@Param('id', ParseIntPipe) studentId: number, @Req() req: Request) {
    const studentData = await this.db.getStudentWithImages(studentId);
    if (!studentData) {
      throw new NotFoundException('Estudiante no encontrado.');
    }

    const requesterRole = String(req.headers['x-user-role'] || '');
    const requesterId = Number(req.headers['x-user-id'] || 0);
    const isDocente = requesterRole === 'docente' || (!requesterRole && !requesterId);
    const isOwner = requesterId === studentId;

    if (!isDocente && !isOwner) {
      if (studentData.estado_evaluacion !== 'evaluando') {
        throw new ForbiddenException(
          'Acceso denegado: El docente aún no ha habilitado a este expositor en estado "Evaluando".'
        );
      }
      const { promedioNota, evaluacionesRecibidas, evaluacionFinalizada, ...safeData } = studentData;
      return {
        student: {
          ...safeData,
          notaPrivada: true,
          mensajePrivacidad:
            'La calificación es confidencial: Únicamente el estudiante titular y el docente pueden ver su nota.'
        }
      };
    }

    if (isOwner && !isDocente) {
      if (!studentData.evaluacionFinalizada) {
        return {
          student: {
            ...studentData,
            promedioNota: null,
            evaluacionesRecibidas: [],
            notaRevelada: false,
            mensajeEstado: `Coevaluación en curso: ${studentData.totalEvaluacionesRecibidas} de ${studentData.totalCompanerosEquipo} compañeros de tu equipo han completado la evaluación. Tu nota y comentarios se revelarán automáticamente cuando todos finalicen.`
          }
        };
      }
    }

    return { student: { ...studentData, notaRevelada: true } };
  }

  @Post('estudiantes/:id/imagenes')
  @HttpCode(HttpStatus.CREATED)
  async uploadImages(
    @Param('id', ParseIntPipe) studentId: number,
    @Req() req: Request,
    @Body() body: UploadImagesBody
  ) {
    const student = await this.db.findUserById(studentId);
    if (!student || student.rol !== 'estudiante') {
      throw new NotFoundException('Estudiante no válido o inexistente.');
    }

    this.state.ensureTeacher(
      req,
      body,
      'Acceso denegado: Únicamente el docente titular tiene autorización para cargar imágenes y maquetas de los estudiantes.'
    );

    const { seccion } = body;
    if (seccion !== 'desktop' && seccion !== 'tablet' && seccion !== 'movil') {
      throw new BadRequestException("La sección debe ser 'desktop', 'tablet' o 'movil'.");
    }

    const items =
      Array.isArray(body.imagenes) && body.imagenes.length > 0
        ? body.imagenes
        : body.base64Data
          ? [{ filename: body.filename, base64Data: body.base64Data, titulo: body.titulo }]
          : [];

    if (items.length === 0) {
      throw new BadRequestException(
        'No se envió la información de la imagen (base64Data o arreglo imagenes requerido).'
      );
    }

    const dirs = this.db.ensureStudentDirs(studentId);
    const targetDir = dirs[seccion];
    const savedRecords: SerializedImage[] = [];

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
      const uniqueName = this.state.createImageFilename(filename, mimeType);
      const filePath = path.join(targetDir, uniqueName);

      fs.writeFileSync(filePath, buffer);
      this.state.optimizeImageFile(filePath);
      const actualBytes = fs.statSync(filePath).size;

      const relPath = `uploads/estudiantes/${studentId}/${seccion}/${uniqueName}`;
      const record = await this.db.addStudentImage({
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
      throw new BadRequestException('No se procesó ninguna imagen válida.');
    }

    this.realtime.broadcastEvent('IMAGES_UPDATED', {
      studentId,
      seccion,
      total: savedRecords.length
    });

    if (savedRecords.length === 1 && !Array.isArray(body.imagenes)) {
      return {
        success: true,
        message: `Imagen para la sección ${seccion} guardada en su subcarpeta y registrada en PostgreSQL.`,
        imagen: savedRecords[0],
        ubicacionDisco: savedRecords[0].ruta_archivo
      };
    }

    return {
      success: true,
      message: `${savedRecords.length} imagen${savedRecords.length > 1 ? 'es' : ''} para la sección ${seccion} guardada${savedRecords.length > 1 ? 's' : ''} en su subcarpeta y registrada${savedRecords.length > 1 ? 's' : ''} en PostgreSQL.`,
      imagenes: savedRecords,
      total: savedRecords.length
    };
  }

  @Post('estudiantes/:id/sincronizar-imagenes')
  @HttpCode(HttpStatus.OK)
  async syncImages(@Param('id', ParseIntPipe) studentId: number, @Req() req: Request, @Body() body: RoleBody) {
    this.state.ensureTeacher(
      req,
      body,
      'Acceso denegado: Únicamente el docente titular puede sincronizar y registrar maquetas.'
    );

    try {
      const result = await this.db.syncAndRegisterStudentImages(studentId);
      this.realtime.broadcastEvent('IMAGES_UPDATED', { studentId, total: result.totalImagenes });
      return {
        success: true,
        message: `Sincronización completada. Se registraron ${result.nuevasRegistradas} nuevas imágenes en PostgreSQL para la evaluación de los estudiantes. Total disponible: ${result.totalImagenes}.`,
        ...result
      };
    } catch (error) {
      throw new BadRequestException(this.state.errorMessage(error));
    }
  }

  @Post('estudiantes/:id/confirmar-calificacion')
  @HttpCode(HttpStatus.OK)
  async confirmGrade(@Param('id', ParseIntPipe) studentId: number, @Req() req: Request, @Body() body: RoleBody) {
    this.state.ensureTeacher(
      req,
      body,
      'Acceso denegado: Únicamente el docente titular tiene la potestad de confirmar y cerrar las calificaciones.'
    );

    try {
      const result = await this.db.confirmStudentGrade(studentId);
      this.realtime.broadcastEvent('GRADE_CONFIRMED', { studentId });
      return {
        success: true,
        message: `Calificación confirmada exitosamente para ${result.studentName}. Las notas han sido cerradas y ya no podrán ser modificadas.`,
        ...result
      };
    } catch (error) {
      throw new BadRequestException(this.state.errorMessage(error));
    }
  }

  @Post('estudiantes/:id/estado-evaluacion')
  @HttpCode(HttpStatus.OK)
  async updateState(@Param('id', ParseIntPipe) studentId: number, @Req() req: Request, @Body() body: UpdateStateBody) {
    this.state.ensureTeacher(
      req,
      body,
      'Acceso denegado: Únicamente el docente titular tiene autorización para cambiar los estados de evaluación.'
    );
    const { estado, segundos } = body;
    if (!estado) {
      throw new BadRequestException('El estado de evaluación es requerido.');
    }
    return this.state.setEvaluationState(studentId, estado, segundos);
  }

  @Delete('estudiantes/:id/temporizador-cierre')
  async cancelTimer(@Param('id', ParseIntPipe) studentId: number, @Req() req: Request, @Body() body: RoleBody) {
    this.state.ensureTeacher(
      req,
      body,
      'Acceso denegado: Únicamente el docente titular tiene autorización para gestionar el temporizador.'
    );
    return this.state.cancelTimer(studentId);
  }

  @Post('estudiantes/:id/desafio-aleatorio')
  @HttpCode(HttpStatus.OK)
  async randomChallenge(@Param('id', ParseIntPipe) studentId: number, @Req() req: Request, @Body() body: RoleBody) {
    this.state.ensureTeacher(
      req,
      body,
      'Acceso denegado: Únicamente el docente titular puede seleccionar un oponente y desafío.'
    );
    return this.state.selectChallenge(studentId);
  }

  @Post('estudiantes/:id/aceptar-desafio')
  @HttpCode(HttpStatus.OK)
  acceptChallenge(@Param('id', ParseIntPipe) studentId: number, @Req() req: Request, @Body() body: AcceptChallengeBody) {
    const header = req.headers['x-user-id'];
    const oponenteId = Number(body.oponenteId || (Array.isArray(header) ? header[0] : header) || 0);
    return this.state.acceptChallenge(studentId, oponenteId);
  }

  @Get('evaluaciones/temporizadores')
  timers() {
    return this.state.getTimers();
  }

  @Get('evaluaciones/auditoria')
  async audit() {
    return { auditoria: await this.db.getAllEvaluationsAudit() };
  }

  @Post('evaluaciones')
  @HttpCode(HttpStatus.OK)
  async saveEvaluation(@Body() body: SaveEvaluationBody) {
    const { evaluadorId, evaluadoId, calificaciones, comentario } = body;

    if (!evaluadorId || !evaluadoId || !calificaciones) {
      throw new BadRequestException(
        'Datos de evaluación incompletos (evaluadorId, evaluadoId y calificaciones requeridos).'
      );
    }

    try {
      const result = await this.db.saveEvaluation({
        evaluadorId: Number(evaluadorId),
        evaluadoId: Number(evaluadoId),
        calificaciones,
        comentario: typeof comentario === 'string' ? comentario.trim() : ''
      });

      const evaluado = Number(evaluadoId);
      const summary = await this.db.getStudentEvaluationSummary(evaluado);

      this.realtime.broadcastEvent('EVALUATION_SUBMITTED', {
        evaluadorId: Number(evaluadorId),
        evaluadoId: evaluado,
        nota_final: Number(result.nota_final),
        promedio_recibido: summary?.promedio_recibido ?? Number(result.nota_final),
        total_evaluaciones_recibidas: summary?.total_evaluaciones_recibidas ?? 1,
        evaluadoNombre: summary?.nombre || ''
      });

      return {
        success: true,
        message: 'Evaluación guardada exitosamente en PostgreSQL.',
        evaluacion: result,
        resumen: summary
      };
    } catch (error) {
      throw new BadRequestException(this.state.errorMessage(error));
    }
  }

  @Get('desafios')
  challenges() {
    return this.state.getChallenges();
  }

  @Delete('imagenes/:id')
  async deleteImage(@Param('id', ParseIntPipe) imageId: number) {
    const deleted = await this.db.deleteStudentImage(imageId);
    if (!deleted) {
      throw new NotFoundException('Imagen no encontrada.');
    }

    this.realtime.broadcastEvent('IMAGES_DELETED', { imageId });
    return { success: true, message: 'Imagen eliminada correctamente.' };
  }
}
