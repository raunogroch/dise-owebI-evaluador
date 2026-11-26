/**
 * Cliente API REST para comunicación con el Backend Node.js
 */

function getApiBase() {
  if (typeof window !== 'undefined' && window.location) {
    const origin = window.location.origin;
    if (origin && origin !== 'null' && !origin.startsWith('file:') && !origin.startsWith('about:')) {
      return '';
    }
    const hostname = window.location.hostname || '127.0.0.1';
    return `http://${hostname}:3000`;
  }
  return '';
}

const API_BASE = getApiBase();

function getSessionHeaders() {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem('upds_session_user');
      if (saved) {
        const user = JSON.parse(saved);
        if (user?.rol) headers['x-user-role'] = user.rol;
        if (user?.id) headers['x-user-id'] = String(user.id);
      }
    } catch (e) {}
  }
  return headers;
}

export const api = {
  API_BASE,

  // Autenticación
  async login(usernameOrEmail, password) {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usernameOrEmail, password })
    });
    return res.json();
  },

  async registerStudent(data) {
    const res = await fetch(`${API_BASE}/api/auth/register-estudiante`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async getDocenteInfo() {
    const res = await fetch(`${API_BASE}/api/docente/info`);
    return res.json();
  },

  // Gestión de Estudiantes
  async getStudents() {
    const res = await fetch(`${API_BASE}/api/estudiantes`, {
      headers: getSessionHeaders()
    });
    return res.json();
  },

  async getStudentDetail(id) {
    const res = await fetch(`${API_BASE}/api/estudiantes/${id}`, {
      headers: getSessionHeaders()
    });
    return res.json();
  },

  // Carga y eliminación de imágenes (Exclusivo Docente)
  async uploadImage(studentId, { seccion, filename, base64Data, titulo }) {
    const res = await fetch(`${API_BASE}/api/estudiantes/${studentId}/imagenes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'docente'
      },
      body: JSON.stringify({ seccion, filename, base64Data, titulo, solicitanteRol: 'docente' })
    });
    return res.json();
  },

  async uploadImages(studentId, { seccion, imagenes }) {
    const res = await fetch(`${API_BASE}/api/estudiantes/${studentId}/imagenes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'docente'
      },
      body: JSON.stringify({ seccion, imagenes, solicitanteRol: 'docente' })
    });
    return res.json();
  },

  async deleteImage(imageId) {
    const res = await fetch(`${API_BASE}/api/imagenes/${imageId}`, {
      method: 'DELETE',
      headers: { 'x-user-role': 'docente' }
    });
    return res.json();
  },

  // Sincronizar y registrar automáticamente imágenes de las 3 subcarpetas (desktop, tablet, movil)
  async syncStudentImages(studentId) {
    const res = await fetch(`${API_BASE}/api/estudiantes/${studentId}/sincronizar-imagenes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'docente'
      },
      body: JSON.stringify({ solicitanteRol: 'docente' })
    });
    return res.json();
  },

  // Confirmar y cerrar calificación de estudiante (Exclusivo Docente Titular)
  async confirmGrade(studentId) {
    const res = await fetch(`${API_BASE}/api/estudiantes/${studentId}/confirmar-calificacion`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'docente'
      },
      body: JSON.stringify({ solicitanteRol: 'docente' })
    });
    return res.json();
  },

  // Modificar estado de evaluación (pendiente, evaluando, finalizado) con soporte de temporizador de gracia en segundos
  async updateEvaluationState(studentId, estado, segundos = 0) {
    const res = await fetch(`${API_BASE}/api/estudiantes/${studentId}/estado-evaluacion`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'docente'
      },
      body: JSON.stringify({ estado, segundos, solicitanteRol: 'docente' })
    });
    return res.json();
  },

  // Cancelar cuenta regresiva de cierre de evaluación
  async cancelEvaluationTimer(studentId) {
    const res = await fetch(`${API_BASE}/api/estudiantes/${studentId}/temporizador-cierre`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'docente'
      },
      body: JSON.stringify({ solicitanteRol: 'docente' })
    });
    return res.json();
  },

  // Consultar temporizadores activos
  async getEvaluationTimers() {
    const res = await fetch(`${API_BASE}/api/evaluaciones/temporizadores`);
    return res.json();
  },

  // Seleccionar oponente al azar y desafío para un estudiante en evaluación (Exclusivo Docente)
  async selectRandomOpponentChallenge(studentId) {
    const res = await fetch(`${API_BASE}/api/estudiantes/${studentId}/desafio-aleatorio`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'docente'
      },
      body: JSON.stringify({ solicitanteRol: 'docente' })
    });
    return res.json();
  },

  // Consultar desafíos activos
  async getActiveChallenges() {
    const res = await fetch(`${API_BASE}/api/desafios`);
    return res.json();
  },

  // Aceptar el desafío por parte del oponente seleccionado
  async acceptOpponentChallenge(expositorId, oponenteId) {
    const res = await fetch(`${API_BASE}/api/estudiantes/${expositorId}/aceptar-desafio`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': String(oponenteId)
      },
      body: JSON.stringify({ oponenteId })
    });
    return res.json();
  },

  // Rúbrica y Evaluaciones
  async getRubric() {
    const res = await fetch(`${API_BASE}/api/rubrica`);
    return res.json();
  },

  async getPeers(studentId) {
    const res = await fetch(`${API_BASE}/api/estudiantes/${studentId}/pares`);
    return res.json();
  },

  async submitEvaluation(data) {
    const res = await fetch(`${API_BASE}/api/evaluaciones`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async getAuditoria() {
    const res = await fetch(`${API_BASE}/api/evaluaciones/auditoria`);
    return res.json();
  },

  // Sockets en tiempo real: sincronización instantánea de calificaciones y estados
  createRealtimeSocket(onEvent, onStatus = null) {
    if (typeof window === 'undefined' || typeof window.WebSocket === 'undefined') {
      return null;
    }

    let ws = null;
    let reconnectTimeout = null;
    let destroyed = false;

    function getWsUrl() {
      const isHttps = window.location.protocol === 'https:';
      const host = window.location.host || 'localhost:3000';
      return `${isHttps ? 'wss:' : 'ws:'}//${host}/ws`;
    }

    function connect() {
      if (destroyed) return;
      try {
        ws = new WebSocket(getWsUrl());

        ws.onopen = () => {
          if (onStatus) onStatus('connected');
          ws.send(JSON.stringify({ type: 'HANDSHAKE', client: 'upds-frontend' }));
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (onEvent) onEvent(data);
          } catch (e) {}
        };

        ws.onerror = () => {
          if (onStatus) onStatus('error');
        };

        ws.onclose = () => {
          if (onStatus) onStatus('disconnected');
          if (!destroyed) {
            reconnectTimeout = setTimeout(connect, 3000);
          }
        };
      } catch (err) {
        if (!destroyed) {
          reconnectTimeout = setTimeout(connect, 3000);
        }
      }
    }

    connect();

    return {
      send(msg) {
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send(typeof msg === 'string' ? msg : JSON.stringify(msg));
        }
      },
      close() {
        destroyed = true;
        if (reconnectTimeout) clearTimeout(reconnectTimeout);
        if (ws) ws.close();
      }
    };
  }
};

export type ApiClient = typeof api;

// Exportación global para máxima compatibilidad
if (typeof window !== 'undefined') {
  window.api = api;
}
