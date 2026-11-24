/**
 * Capa de Persistencia y Gestión del Estado (Storage & State Layer)
 * Almacena en localStorage para mantener los cambios entre sesiones.
 */

import { INITIAL_DATA } from './data.js';

const STORAGE_KEY = 'upds_peer_eval_system_v1';
const CURRENT_USER_KEY = 'upds_peer_eval_active_user';

export class EvaluationStorage {
  constructor() {
    this.data = this.loadData();
    this.activeUserId = this.loadActiveUser();
  }

  loadData() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Error reading from localStorage, using INITIAL_DATA', e);
    }
    // Si no existe o falla, cargamos los datos semilla
    const initialClone = JSON.parse(JSON.stringify(INITIAL_DATA));
    this.persist(initialClone);
    return initialClone;
  }

  persist(dataToSave = this.data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (e) {
      console.error('Error persisting to localStorage', e);
    }
  }

  loadActiveUser() {
    const saved = localStorage.getItem(CURRENT_USER_KEY);
    // Por defecto inicia como Alejandro Morales (usr_1, estudiante)
    return saved || 'usr_1';
  }

  setActiveUser(userId) {
    this.activeUserId = userId;
    localStorage.setItem(CURRENT_USER_KEY, userId);
  }

  getActiveUser() {
    return this.getUserById(this.activeUserId) || this.data.usuarios[1];
  }

  getUsers() {
    return this.data.usuarios;
  }

  getUserById(id) {
    return this.data.usuarios.find(u => u.id === id);
  }

  getGroups() {
    return this.data.grupos;
  }

  getGroupById(id) {
    return this.data.grupos.find(g => g.id === id);
  }

  getRubric() {
    return this.data.rubric;
  }

  getEvaluations() {
    return this.data.evaluaciones;
  }

  /**
   * Obtiene la lista de compañeros de equipo que el estudiante debe evaluar.
   * Excluye al propio estudiante (regla de negocio anti-autoevaluación).
   */
  getPeersForStudent(studentId) {
    const student = this.getUserById(studentId);
    if (!student || !student.grupoId) return [];

    const groupMembers = this.data.usuarios.filter(
      u => u.grupoId === student.grupoId && u.id !== studentId
    );

    return groupMembers.map(peer => {
      const existingEval = this.data.evaluaciones.find(
        ev => ev.evaluadorId === studentId && ev.evaluadoId === peer.id
      );

      return {
        ...peer,
        yaEvaluado: !!existingEval,
        evaluacion: existingEval || null
      };
    });
  }

  /**
   * Calcula la nota ponderada basada en los criterios de la rúbrica
   */
  calculateWeightedScore(calificaciones) {
    const rubric = this.getRubric();
    let totalScore = 0;
    let totalWeight = 0;

    rubric.criterios.forEach(crit => {
      const score = Number(calificaciones[crit.id]) || 1;
      const weight = crit.peso / 100;
      totalScore += score * weight;
      totalWeight += crit.peso;
    });

    return Number(totalScore.toFixed(2));
  }

  /**
   * Registra o actualiza una evaluación entre pares
   */
  saveEvaluation({ evaluadorId, evaluadoId, grupoId, calificaciones, comentario }) {
    const notaCalculada = this.calculateWeightedScore(calificaciones);
    
    // Verificar si ya existe para actualizar o crear nueva
    const existingIndex = this.data.evaluaciones.findIndex(
      ev => ev.evaluadorId === evaluadorId && ev.evaluadoId === evaluadoId
    );

    const evalRecord = {
      id: existingIndex >= 0 ? this.data.evaluaciones[existingIndex].id : 'eval_' + Date.now(),
      evaluadorId,
      evaluadoId,
      grupoId,
      fecha: new Date().toISOString(),
      calificaciones,
      notaCalculada,
      comentario: comentario.trim()
    };

    if (existingIndex >= 0) {
      this.data.evaluaciones[existingIndex] = evalRecord;
    } else {
      this.data.evaluaciones.push(evalRecord);
    }

    this.persist();
    return evalRecord;
  }

  /**
   * Obtiene el feedback consolidado recibido por un estudiante
   */
  getFeedbackReceived(studentId) {
    const evalsReceived = this.data.evaluaciones.filter(ev => ev.evaluadoId === studentId);
    const rubric = this.getRubric();

    if (evalsReceived.length === 0) {
      return {
        totalEvaluaciones: 0,
        promedioGeneral: 0,
        promedioCriterios: {},
        comentarios: []
      };
    }

    const totalEvals = evalsReceived.length;
    const promedioGeneral = (
      evalsReceived.reduce((acc, curr) => acc + curr.notaCalculada, 0) / totalEvals
    ).toFixed(2);

    const promedioCriterios = {};
    rubric.criterios.forEach(crit => {
      const sum = evalsReceived.reduce((acc, curr) => acc + (curr.calificaciones[crit.id] || 0), 0);
      promedioCriterios[crit.id] = (sum / totalEvals).toFixed(2);
    });

    const comentarios = evalsReceived
      .filter(ev => ev.comentario && ev.comentario.trim().length > 0)
      .map(ev => ({
        fecha: ev.fecha,
        texto: ev.comentario
        // Nota: no se expone el evaluador al estudiante para mantener el anonimato formativo
      }));

    return {
      totalEvaluaciones: totalEvals,
      promedioGeneral: Number(promedioGeneral),
      promedioCriterios,
      comentarios
    };
  }

  /**
   * Métricas y estadísticas completas para el rol Administrador
   */
  getAdminMetrics() {
    const students = this.data.usuarios.filter(u => u.rol === 'estudiante');
    const totalStudents = students.length;
    const totalGroups = this.data.grupos.length;

    // Calcular cuántas evaluaciones teóricas deberían existir en total:
    // Para cada grupo con N estudiantes, cada uno evalúa a (N - 1) compañeros => sum(N * (N - 1))
    let totalExpectedEvaluations = 0;
    this.data.grupos.forEach(g => {
      const count = students.filter(s => s.grupoId === g.id).length;
      totalExpectedEvaluations += count * (count - 1);
    });

    const completedEvaluations = this.data.evaluaciones.length;
    const progressPercent = totalExpectedEvaluations > 0 
      ? Math.round((completedEvaluations / totalExpectedEvaluations) * 100)
      : 0;

    const allScores = this.data.evaluaciones.map(e => e.notaCalculada);
    const averageScore = allScores.length > 0 
      ? (allScores.reduce((a, b) => a + b, 0) / allScores.length).toFixed(2)
      : '0.00';

    // Desglose de estado por estudiante
    const studentSummaries = students.map(st => {
      const group = this.getGroupById(st.grupoId);
      const peersCount = students.filter(s => s.grupoId === st.grupoId && s.id !== st.id).length;
      
      // Evaluaciones hechas por este estudiante
      const evalsSubmitted = this.data.evaluaciones.filter(e => e.evaluadorId === st.id);
      
      // Evaluaciones recibidas por este estudiante
      const evalsReceived = this.data.evaluaciones.filter(e => e.evaluadoId === st.id);
      
      const averageReceived = evalsReceived.length > 0
        ? (evalsReceived.reduce((a, b) => a + b.notaCalculada, 0) / evalsReceived.length).toFixed(2)
        : null;

      return {
        id: st.id,
        nombre: st.nombre,
        email: st.email,
        codigo: st.codigo,
        avatar: st.avatar,
        grupoId: st.grupoId,
        grupoNombre: group ? group.nombre : 'Sin Grupo',
        evalsSubmittedCount: evalsSubmitted.length,
        peersCount,
        hasCompletedAll: evalsSubmitted.length >= peersCount,
        evalsReceivedCount: evalsReceived.length,
        averageReceived: averageReceived ? Number(averageReceived) : null,
        evaluacionesDetalladas: evalsReceived // para auditoría del admin
      };
    });

    return {
      totalStudents,
      totalGroups,
      totalExpectedEvaluations,
      completedEvaluations,
      progressPercent,
      averageScore: Number(averageScore),
      studentSummaries
    };
  }

  /**
   * Reinicia la persistencia a los datos iniciales
   */
  resetData() {
    const initialClone = JSON.parse(JSON.stringify(INITIAL_DATA));
    this.data = initialClone;
    this.persist(initialClone);
    return initialClone;
  }
}

export const storage = new EvaluationStorage();

