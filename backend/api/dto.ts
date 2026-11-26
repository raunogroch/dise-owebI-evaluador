/** Formas de los cuerpos JSON que acepta la API REST. */

export interface RoleBody {
  solicitanteRol?: string;
  userRole?: string;
}

export interface LoginBody {
  usernameOrEmail?: string;
  username?: string;
  email?: string;
  password?: string;
}

export interface RegisterStudentBody {
  username?: string;
  nombre: string;
  email: string;
  password: string;
  codigo?: string;
  grupo?: string;
}

export interface ImageUploadItem {
  filename?: string;
  base64Data?: string;
  titulo?: string;
}

export interface UploadImagesBody extends RoleBody {
  seccion?: string;
  imagenes?: ImageUploadItem[];
  base64Data?: string;
  filename?: string;
  titulo?: string;
}

export interface UpdateStateBody extends RoleBody {
  estado?: string;
  segundos?: number | string;
}

export interface AcceptChallengeBody {
  oponenteId?: number | string;
}

/** Calificaciones por vista/criterio, serializadas como JSON en PostgreSQL. */
export type EvaluationScores = Record<string, number | string>;

export interface SaveEvaluationBody {
  evaluadorId?: number | string;
  evaluadoId?: number | string;
  calificaciones?: EvaluationScores;
  comentario?: string;
}

export interface SaveEvaluationInput {
  evaluadorId: number;
  evaluadoId: number;
  calificaciones: EvaluationScores;
  comentario?: string;
}

export type ImageSection = 'desktop' | 'tablet' | 'movil';
