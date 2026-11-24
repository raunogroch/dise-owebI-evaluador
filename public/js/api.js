/**
 * Cliente API REST para comunicación con el Backend Node.js
 */

const API_BASE = '';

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
    const res = await fetch(`${API_BASE}/api/estudiantes`);
    return res.json();
  },

  async getStudentDetail(id) {
    const res = await fetch(`${API_BASE}/api/estudiantes/${id}`);
    return res.json();
  },

  // Carga y eliminación de imágenes
  async uploadImage(studentId, { seccion, filename, base64Data, titulo }) {
    const res = await fetch(`${API_BASE}/api/estudiantes/${studentId}/imagenes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seccion, filename, base64Data, titulo })
    });
    return res.json();
  },

  async deleteImage(imageId) {
    const res = await fetch(`${API_BASE}/api/imagenes/${imageId}`, {
      method: 'DELETE'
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
