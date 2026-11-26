import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import * as fs from 'node:fs';
import * as path from 'node:path';

/** Carpeta backend/ (tanto en local como dentro del contenedor). */
export const ROOT_DIR = path.resolve(__dirname, '..', '..');
export const UPLOADS_DIR = path.join(ROOT_DIR, 'uploads');
export const ESTUDIANTES_UPLOADS_DIR = path.join(UPLOADS_DIR, 'estudiantes');

export function ensureStudentDirectories(studentId: number) {
  const studentFolder = path.join(ESTUDIANTES_UPLOADS_DIR, String(studentId));
  const sections = ['desktop', 'tablet', 'movil'] as const;
  const paths: Record<string, string> = { studentFolder };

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

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    if (!fs.existsSync(ESTUDIANTES_UPLOADS_DIR)) {
      fs.mkdirSync(ESTUDIANTES_UPLOADS_DIR, { recursive: true });
    }

    await this.$connect();
    await this.seedDocenteAndDirectories();
    console.log('✅ Prisma conectado a PostgreSQL en Docker.');
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  async seedDocenteAndDirectories() {
    const docente = await this.usuario.findUnique({
      where: { username: 'raul.noguera.rocha' }
    });

    if (!docente) {
      await this.usuario.deleteMany({ where: { username: 'raunogroch' } }).catch(() => {});
      await this.usuario.upsert({
        where: { username: 'raul.noguera.rocha' },
        update: {
          nombre: 'Raul Noguera',
          password: 'admin.123',
          email: 'raul.noguera.rocha@upds.edu.bo'
        },
        create: {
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
      console.log('👑 PRIMER USUARIO CREADO: Docente (nombre: Raul Noguera, username: raul.noguera.rocha, password: admin.123)');
    }

    const students = await this.usuario.findMany({
      where: { rol: 'estudiante' },
      select: { id: true }
    });
    for (const s of students) {
      ensureStudentDirectories(s.id);
    }
  }
}

