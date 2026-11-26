import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { Request } from 'express';
import { execSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseService } from '../database/database.service';
import { RealtimeService } from '../realtime/realtime.service';
import type { RoleBody } from './dto';

interface EvaluationTimer {
  studentId: number;
  studentName: string;
  endsAt: number;
  segundos: number;
  timer: ReturnType<typeof setTimeout>;
}

interface ActiveChallenge {
  expositorId: number;
  expositorNombre: string;
  oponenteId: number;
  oponenteNombre: string;
  oponenteCodigo: string | null;
  oponenteEmail: string;
  aceptado: boolean;
  aceptadoAt: string | null;
  createdAt: string;
}

/** Estado en memoria de temporizadores y desafíos de la sesión activa. */
@Injectable()
export class ApiStateService {
  private readonly activeEvaluationTimers = new Map<number, EvaluationTimer>();
  private readonly activeChallenges = new Map<number, ActiveChallenge>();

  constructor(
    private readonly db: DatabaseService,
    private readonly realtime: RealtimeService
  ) {}

  getLocalNetworkIP() {
    const configured = process.env.PUBLIC_HOST?.trim();
    if (configured) return configured;

    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
      for (const iface of interfaces[name] || []) {
        if (iface.family === 'IPv4' && !iface.internal) {
          return iface.address;
        }
      }
    }
    return '127.0.0.1';
  }

  optimizeImageFile(filePath: string) {
    try {
      const ext = path.extname(filePath).toLowerCase();
      if (['.jpg', '.jpeg', '.png'].includes(ext) && process.platform === 'darwin') {
        execSync(`sips -Z 1920 "${filePath}" 2>/dev/null`, { timeout: 3000 });
      }
    } catch {
      // Si la herramienta no está disponible, se conserva el archivo original.
    }
  }

  roleFrom(req: Request, body?: RoleBody) {
    const header = req.headers['x-user-role'];
    return (Array.isArray(header) ? header[0] : header) || body?.solicitanteRol || body?.userRole || '';
  }

  ensureTeacher(req: Request, body: RoleBody, message: string) {
    const role = this.roleFrom(req, body);
    if (role && role !== 'docente') {
      throw new ForbiddenException(message);
    }
  }

  errorMessage(error: unknown) {
    return error instanceof Error ? error.message : String(error);
  }

  async setEvaluationState(studentId: number, estado: string, segundos?: number | string) {
    if (!['pendiente', 'evaluando', 'finalizado'].includes(estado)) {
      throw new BadRequestException("El estado de evaluación debe ser 'pendiente', 'evaluando' o 'finalizado'.");
    }

    const tiempoSegundos = Number.parseInt(String(segundos ?? ''), 10);

    if (estado === 'finalizado' && Number.isFinite(tiempoSegundos) && tiempoSegundos > 0) {
      const previous = this.activeEvaluationTimers.get(studentId);
      if (previous) {
        clearTimeout(previous.timer);
        this.activeEvaluationTimers.delete(studentId);
      }

      const endsAt = Date.now() + tiempoSegundos * 1000;
      const studentInfo = await this.db.findUserById(studentId);
      const studentName = studentInfo?.nombre || '';

      const timer = setTimeout(async () => {
        try {
          this.activeEvaluationTimers.delete(studentId);
          await this.db.updateEvaluationState(studentId, 'finalizado');
          this.realtime.broadcastEvent('STUDENT_STATE_UPDATED', { studentId, estado: 'finalizado' });
          this.realtime.broadcastEvent('GRADE_CONFIRMED', { studentId });
          this.realtime.broadcastEvent('EVALUATION_COUNTDOWN_ENDED', { studentId });
        } catch (error) {
          console.error('Error al finalizar evaluación tras cuenta regresiva:', error);
        }
      }, tiempoSegundos * 1000);

      this.activeEvaluationTimers.set(studentId, {
        studentId,
        studentName,
        segundos: tiempoSegundos,
        endsAt,
        timer
      });

      this.realtime.broadcastEvent('EVALUATION_COUNTDOWN_STARTED', {
        studentId,
        studentName,
        segundos: tiempoSegundos,
        endsAt
      });

      return {
        success: true,
        temporizadorActivo: true,
        segundos: tiempoSegundos,
        endsAt,
        studentId,
        estado_evaluacion: 'finalizando',
        message: `Cuenta regresiva iniciada: ${tiempoSegundos} segundos para que los compañeros completen su calificación.`
      };
    }

    const previous = this.activeEvaluationTimers.get(studentId);
    if (previous) {
      clearTimeout(previous.timer);
      this.activeEvaluationTimers.delete(studentId);
      this.realtime.broadcastEvent('EVALUATION_COUNTDOWN_CANCELLED', { studentId });
    }

    try {
      const result = await this.db.updateEvaluationState(studentId, estado);
      this.realtime.broadcastEvent('STUDENT_STATE_UPDATED', { studentId, estado });
      if (estado === 'finalizado') {
        this.realtime.broadcastEvent('GRADE_CONFIRMED', { studentId });
      }
      return {
        success: true,
        message: `Estado de evaluación actualizado a '${estado}' correctamente.`,
        ...result
      };
    } catch (error) {
      throw new BadRequestException(this.errorMessage(error));
    }
  }

  cancelTimer(studentId: number) {
    const timer = this.activeEvaluationTimers.get(studentId);
    if (!timer) {
      throw new NotFoundException('No hay temporizador activo para este estudiante.');
    }

    clearTimeout(timer.timer);
    this.activeEvaluationTimers.delete(studentId);
    this.realtime.broadcastEvent('EVALUATION_COUNTDOWN_CANCELLED', { studentId });
    return { success: true, message: 'Cuenta regresiva cancelada correctamente.' };
  }

  getTimers() {
    const now = Date.now();
    const temporizadores = Array.from(this.activeEvaluationTimers.values()).map((t) => ({
      studentId: t.studentId,
      studentName: t.studentName,
      segundosRestantes: Math.max(0, Math.round((t.endsAt - now) / 1000)),
      endsAt: t.endsAt
    }));
    return { temporizadores };
  }

  async selectChallenge(expositorId: number) {
    const expositor = await this.db.findUserById(expositorId);
    if (!expositor || expositor.rol !== 'estudiante') {
      throw new NotFoundException('Estudiante expositor no encontrado.');
    }

    const allStudents = await this.db.getAllStudents();
    const candidates = allStudents.filter((s) => s.id !== expositorId);
    if (candidates.length === 0) {
      throw new BadRequestException('No hay otros estudiantes registrados para elegir un oponente.');
    }

    const oponente = candidates[Math.floor(Math.random() * candidates.length)];
    const desafio: ActiveChallenge = {
      expositorId,
      expositorNombre: expositor.nombre,
      oponenteId: oponente.id,
      oponenteNombre: oponente.nombre,
      oponenteCodigo: oponente.codigo ?? null,
      oponenteEmail: oponente.email,
      aceptado: false,
      aceptadoAt: null,
      createdAt: new Date().toISOString()
    };

    this.activeChallenges.set(expositorId, desafio);
    this.realtime.broadcastEvent('OPPONENT_CHALLENGE_SELECTED', desafio);
    return { success: true, desafio };
  }

  acceptChallenge(expositorId: number, oponenteId: number) {
    const challenge = this.activeChallenges.get(expositorId);
    if (!challenge) {
      throw new NotFoundException('No hay ningún desafío pendiente para este expositor.');
    }
    if (!oponenteId || challenge.oponenteId !== oponenteId) {
      throw new ForbiddenException('Únicamente el oponente seleccionado puede aceptar este desafío.');
    }

    challenge.aceptado = true;
    challenge.aceptadoAt = new Date().toISOString();
    this.activeChallenges.set(expositorId, challenge);
    this.realtime.broadcastEvent('OPPONENT_CHALLENGE_ACCEPTED', challenge);
    return { success: true, desafio: challenge };
  }

  getChallenges() {
    return { desafios: Array.from(this.activeChallenges.values()) };
  }

  createImageFilename(filename: string | undefined, mimeType: string) {
    const ext = mimeType.includes('jpeg')
      ? '.jpg'
      : mimeType.includes('webp')
        ? '.webp'
        : mimeType.includes('svg')
          ? '.svg'
          : '.png';
    const cleanOriginal = filename
      ? path.basename(filename, path.extname(filename)).replace(/[^a-zA-Z0-9_-]/g, '_')
      : 'maqueta';
    return `${cleanOriginal}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}${ext}`;
  }
}
