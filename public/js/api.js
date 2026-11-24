/**
 * Cliente API REST para comunicación con el Backend Node.js
 */

const API_BASE = '';

function getSessionHeaders() {
  const headers = { 'Content-Type': 'application/json' };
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
  }
};

// Exportación global para máxima compatibilidad
if (typeof window !== 'undefined') {
  window.api = api;
}
