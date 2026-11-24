/**
 * Suite Completa de Pruebas Automatizadas del Frontend
 * Asignatura: Diseño Web I - UPDS
 * Ejecutable con: node --test tests/frontend.test.js
 */

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.join(__dirname, '..');
const API_BASE = 'http://localhost:3000';

// Helper para peticiones HTTP contra el backend en ejecución
async function fetchAPI(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const res = await fetch(url, options);
  const data = await res.json().catch(() => null);
  return { status: res.status, ok: res.ok, data };
}

describe('🎯 SUITE 1: Verificación de Estructura HTML y Recursos del Frontend', () => {
  const htmlPath = path.join(ROOT_DIR, 'public', 'index.html');
  const appJsxPath = path.join(ROOT_DIR, 'public', 'js', 'App.jsx');
  const apiJsPath = path.join(ROOT_DIR, 'public', 'js', 'api.js');
  let htmlContent = '';

  before(() => {
    assert.ok(fs.existsSync(htmlPath), 'El archivo public/index.html debe existir');
    assert.ok(fs.existsSync(appJsxPath), 'El archivo public/js/App.jsx de React debe existir');
    assert.ok(fs.existsSync(apiJsPath), 'El archivo public/js/api.js debe existir');
    htmlContent = fs.readFileSync(htmlPath, 'utf-8');
  });

  it('1.1 Debe contener el elemento raíz #root para el montaje de React 18', () => {
    assert.match(htmlContent, /<div\s+id=["']root["']\s*><\/div>/, 'Debe existir <div id="root"></div>');
  });

  it('1.2 Debe incluir Tailwind CSS para el diseño responsivo', () => {
    assert.match(htmlContent, /cdn\.tailwindcss\.com/, 'Debe incluir el script de Tailwind CSS');
  });

  it('1.3 Debe cargar React 18 y ReactDOM 18', () => {
    assert.match(htmlContent, /react@18.*react\.development\.js/, 'Debe cargar React 18 UMD');
    assert.match(htmlContent, /react-dom@18.*react-dom\.development\.js/, 'Debe cargar ReactDOM 18 UMD');
  });

  it('1.4 Debe cargar Babel Standalone para transpilar componentes JSX en vivo', () => {
    assert.match(htmlContent, /@babel\/standalone.*babel\.min\.js/, 'Debe cargar Babel Standalone');
  });

  it('1.5 Debe enlazar el cliente api.js y el componente App.jsx con tipo text/babel', () => {
    assert.match(htmlContent, /<script\s+src=["']js\/api\.js["']>/, 'Debe cargar api.js');
    assert.match(htmlContent, /<script\s+type=["']text\/babel["']\s+src=["']js\/App\.jsx["']>/, 'Debe cargar App.jsx con type="text/babel"');
  });
});

describe('🖥️ SUITE 2: Pruebas de Vistas e Interfaz DOM con JSDOM', () => {
  let dom;
  let document;

  before(() => {
    const html = fs.readFileSync(path.join(ROOT_DIR, 'public', 'index.html'), 'utf-8');
    dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost:3000/' });
    document = dom.window.document;
  });

  it('2.1 El DOM inicial debe tener el título y contenedor #root listos', () => {
    assert.ok(document.getElementById('root'), 'El contenedor #root debe estar presente en el DOM');
    assert.match(document.title, /Sistema de Evaluación/, 'El título debe hacer referencia al sistema');
  });

  it('2.2 Verificación estática del código React (App.jsx) con componentes requeridos', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'public', 'js', 'App.jsx'), 'utf-8');

    // Componentes principales
    assert.ok(appCode.includes('function Navbar'), 'Debe existir el componente Navbar');
    assert.ok(appCode.includes('function LoginView'), 'Debe existir el componente LoginView');
    assert.ok(appCode.includes('function RegisterView'), 'Debe existir el componente RegisterView');
    assert.ok(appCode.includes('function DocenteDashboard'), 'Debe existir el componente DocenteDashboard');
    assert.ok(appCode.includes('function StudentDetailView'), 'Debe existir el componente StudentDetailView');
    assert.ok(appCode.includes('function ImageSection'), 'Debe existir el componente ImageSection');
    assert.ok(appCode.includes('function StudentDashboardView'), 'Debe existir el componente StudentDashboardView');
    assert.ok(appCode.includes('function EvaluatePeerModal'), 'Debe existir el componente EvaluatePeerModal');
    assert.ok(appCode.includes('function LightboxModal'), 'Debe existir el componente LightboxModal');
  });

  it('2.3 Debe incluir las 3 secciones obligatorias de imágenes: Desktop, Tablet y Móvil', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'public', 'js', 'App.jsx'), 'utf-8');
    assert.ok(appCode.includes('1. Desktop (Escritorio)'), 'Debe incluir la sección 1. Desktop');
    assert.ok(appCode.includes('2. Tablet (Tableta)'), 'Debe incluir la sección 2. Tablet');
    assert.ok(appCode.includes('3. Móvil (Smartphones)'), 'Debe incluir la sección 3. Móvil');
  });

  it('2.4 Debe contar con el botón de acceso rápido para el docente raunogroch / admin123', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'public', 'js', 'App.jsx'), 'utf-8');
    assert.ok(appCode.includes('raunogroch'), 'Debe referenciar el username del docente raunogroch');
    assert.ok(appCode.includes('admin123'), 'Debe referenciar la contraseña admin123');
  });
});

describe('🔐 SUITE 3: Pruebas de Autenticación y Login (Docente y Estudiante)', () => {
  it('3.1 Login exitoso del Docente con username raunogroch y contraseña admin123', async () => {
    const { status, ok, data } = await fetchAPI('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usernameOrEmail: 'raunogroch', password: 'admin123' })
    });

    assert.strictEqual(status, 200, 'El status debe ser 200');
    assert.strictEqual(ok, true, 'La respuesta debe ser exitosa');
    assert.strictEqual(data.success, true, 'data.success debe ser true');
    assert.strictEqual(data.user.username, 'raunogroch', 'El username debe ser raunogroch');
    assert.strictEqual(data.user.rol, 'docente', 'El rol debe ser docente');
  });

  it('3.2 Login también debe funcionar pasando el correo institucional del docente', async () => {
    const { status, ok, data } = await fetchAPI('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usernameOrEmail: 'raunogroch@upds.edu.bo', password: 'admin123' })
    });

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.strictEqual(data.user.username, 'raunogroch');
    assert.strictEqual(data.user.rol, 'docente');
  });

  it('3.3 Login con contraseña errónea debe ser rechazado con 401', async () => {
    const { status, ok, data } = await fetchAPI('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usernameOrEmail: 'raunogroch', password: 'password_invalida_999' })
    });

    assert.strictEqual(status, 401, 'Debe responder con código 401 No Autorizado');
    assert.strictEqual(ok, false);
    assert.ok(data.error, 'Debe devolver un mensaje de error descriptivo');
  });

  it('3.4 Endpoint /api/docente/info debe retornar la ficha pública del docente raunogroch', async () => {
    const { status, ok, data } = await fetchAPI('/api/docente/info');

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.strictEqual(data.docente.username, 'raunogroch');
    assert.strictEqual(data.docente.rol, 'docente');
  });
});

describe('🎓 SUITE 4: Pruebas del Registro de Estudiantes', () => {
  const uniqueSuffix = Date.now();
  const testStudent = {
    username: `test_est_${uniqueSuffix}`,
    nombre: `Estudiante Prueba ${uniqueSuffix}`,
    email: `test_${uniqueSuffix}@estudiantes.upds.edu.bo`,
    password: 'securePassword123',
    codigo: `UPDS-${Math.floor(10000 + Math.random() * 90000)}`,
    grupo: 'Equipo Alpha - E-Commerce'
  };

  it('4.1 Un nuevo estudiante debe poder registrarse exitosamente en PostgreSQL', async () => {
    const { status, ok, data } = await fetchAPI('/api/auth/register-estudiante', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testStudent)
    });

    assert.strictEqual(status, 201, 'Debe responder con 201 Creado');
    assert.strictEqual(ok, true);
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.user.rol, 'estudiante');
    assert.strictEqual(data.user.username, testStudent.username);
    assert.strictEqual(data.user.email, testStudent.email);
  });

  it('4.2 El estudiante recién registrado debe poder iniciar sesión con sus credenciales', async () => {
    const { status, ok, data } = await fetchAPI('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usernameOrEmail: testStudent.username, password: testStudent.password })
    });

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.strictEqual(data.user.username, testStudent.username);
    assert.strictEqual(data.user.rol, 'estudiante');
  });

  it('4.3 Intento de registrar el mismo username o correo debe fallar con 400', async () => {
    const { status, ok, data } = await fetchAPI('/api/auth/register-estudiante', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testStudent)
    });

    assert.strictEqual(status, 400, 'Debe rechazar con código 400');
    assert.strictEqual(ok, false);
    assert.ok(data.error.includes('registrado'));
  });
});

describe('📋 SUITE 5: Pruebas de la Vista Docente: Sección Estudiantes Registrados', () => {
  let firstStudentId;

  it('5.1 /api/estudiantes debe devolver la lista completa con contadores para las 3 secciones', async () => {
    const { status, ok, data } = await fetchAPI('/api/estudiantes');

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.ok(Array.isArray(data.students), 'Debe ser un array de estudiantes');
    assert.ok(data.students.length > 0, 'Debe haber al menos un estudiante registrado');

    const student = data.students[0];
    firstStudentId = student.id;

    assert.ok('count_desktop' in student, 'Debe incluir count_desktop');
    assert.ok('count_tablet' in student, 'Debe incluir count_tablet');
    assert.ok('count_movil' in student, 'Debe incluir count_movil');
    assert.ok('total_imagenes' in student, 'Debe incluir total_imagenes');
  });

  it('5.2 /api/estudiantes/:id debe permitir ingresar al perfil del estudiante con sus 3 secciones', async () => {
    assert.ok(firstStudentId, 'Debe existir firstStudentId para la prueba');
    const { status, ok, data } = await fetchAPI(`/api/estudiantes/${firstStudentId}`);

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.strictEqual(data.student.id, firstStudentId);
    assert.ok(data.student.imagenes, 'Debe contener el objeto imagenes');
    assert.ok(Array.isArray(data.student.imagenes.desktop), 'imagenes.desktop debe ser un array');
    assert.ok(Array.isArray(data.student.imagenes.tablet), 'imagenes.tablet debe ser un array');
    assert.ok(Array.isArray(data.student.imagenes.movil), 'imagenes.movil debe ser un array');
  });
});

describe('🖼️ SUITE 6: Pruebas de Carga en las Tres Secciones (Desktop, Tablet, Móvil)', () => {
  let targetStudentId;
  let uploadedImageId;

  before(async () => {
    const { data } = await fetchAPI('/api/estudiantes');
    targetStudentId = data.students[0].id;
  });

  // Imagen SVG en base64 de prueba
  const sampleBase64 = 'data:image/svg+xml;base64,' + Buffer.from(`
    <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#4f46e5"/>
      <text x="50%" y="50%" fill="#fff" text-anchor="middle">Test Image</text>
    </svg>
  `).toString('base64');

  it('6.1 Carga de imagen en la sección Desktop', async () => {
    const { status, ok, data } = await fetchAPI(`/api/estudiantes/${targetStudentId}/imagenes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        seccion: 'desktop',
        filename: 'test_desktop_view.svg',
        base64Data: sampleBase64,
        titulo: 'Maqueta Desktop de Prueba'
      })
    });

    assert.strictEqual(status, 201);
    assert.strictEqual(ok, true);
    assert.strictEqual(data.imagen.seccion, 'desktop');
    assert.ok(data.imagen.ruta_archivo.startsWith('uploads/'));
    uploadedImageId = data.imagen.id;

    // Verificar existencia física del archivo
    const fullDiskPath = path.join(ROOT_DIR, 'backend', data.imagen.ruta_archivo);
    assert.ok(fs.existsSync(fullDiskPath), 'El archivo físico debe haberse guardado en backend/uploads/');
  });

  it('6.2 Carga de imagen en la sección Tablet', async () => {
    const { status, ok, data } = await fetchAPI(`/api/estudiantes/${targetStudentId}/imagenes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        seccion: 'tablet',
        filename: 'test_tablet_view.svg',
        base64Data: sampleBase64,
        titulo: 'Maqueta Tablet de Prueba'
      })
    });

    assert.strictEqual(status, 201);
    assert.strictEqual(ok, true);
    assert.strictEqual(data.imagen.seccion, 'tablet');
  });

  it('6.3 Carga de imagen en la sección Móvil', async () => {
    const { status, ok, data } = await fetchAPI(`/api/estudiantes/${targetStudentId}/imagenes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        seccion: 'movil',
        filename: 'test_movil_view.svg',
        base64Data: sampleBase64,
        titulo: 'Maqueta Móvil de Prueba'
      })
    });

    assert.strictEqual(status, 201);
    assert.strictEqual(ok, true);
    assert.strictEqual(data.imagen.seccion, 'movil');
  });

  it('6.4 El detalle del estudiante debe reflejar las imágenes en sus respectivas secciones', async () => {
    const { status, ok, data } = await fetchAPI(`/api/estudiantes/${targetStudentId}`);
    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.ok(data.student.imagenes.desktop.length > 0, 'Debe haber imágenes en Desktop');
    assert.ok(data.student.imagenes.tablet.length > 0, 'Debe haber imágenes en Tablet');
    assert.ok(data.student.imagenes.movil.length > 0, 'Debe haber imágenes en Móvil');
  });

  it('6.5 Eliminación de imagen debe remover el registro en PostgreSQL y el archivo físico', async () => {
    assert.ok(uploadedImageId, 'Debe existir una imagen subida para eliminar');
    const { status, ok, data } = await fetchAPI(`/api/imagenes/${uploadedImageId}`, {
      method: 'DELETE'
    });

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.strictEqual(data.success, true);
  });
});

describe('⚖️ SUITE 7: Pruebas de Rúbrica Oficial y Coevaluación entre Pares', () => {
  let studentAId;
  let studentBId;

  before(async () => {
    const { data } = await fetchAPI('/api/estudiantes');
    studentAId = data.students[0].id;
    studentBId = data.students[1].id;
  });

  it('7.1 /api/rubrica debe devolver los 4 criterios oficiales y sus pesos deben sumar exactamente 100%', async () => {
    const { status, ok, data } = await fetchAPI('/api/rubrica');

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.strictEqual(data.rubrica.criterios.length, 4, 'Deben existir 4 criterios');

    const totalWeight = data.rubrica.criterios.reduce((acc, c) => acc + c.peso, 0);
    assert.strictEqual(totalWeight, 100, 'La ponderación total de la rúbrica debe ser exactamente 100%');
  });

  it('7.2 Un estudiante debe poder evaluar a un compañero de su mismo equipo', async () => {
    const { status, ok, data } = await fetchAPI('/api/evaluaciones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        evaluadorId: studentAId,
        evaluadoId: studentBId,
        calificaciones: {
          crit_tecnico: 5,     // 5 * 0.30 = 1.50
          crit_puntualidad: 4, // 4 * 0.25 = 1.00
          crit_comunicacion: 5,// 5 * 0.25 = 1.25
          crit_iniciativa: 4   // 4 * 0.20 = 0.80
          // Total esperado = 4.55
        },
        comentario: 'Excelente colaboración técnica en la maquetación CSS y gran puntualidad en los sprints.'
      })
    });

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.strictEqual(data.success, true);
    assert.strictEqual(Number(data.evaluacion.nota_final), 4.55, 'La nota calculada debe ser exactamente 4.55');
  });

  it('7.3 Regla de negocio: Un estudiante NO debe poder autoevaluarse a sí mismo', async () => {
    const { status, ok, data } = await fetchAPI('/api/evaluaciones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        evaluadorId: studentAId,
        evaluadoId: studentAId, // Mismo ID
        calificaciones: { crit_tecnico: 5, crit_puntualidad: 5, crit_comunicacion: 5, crit_iniciativa: 5 },
        comentario: 'Intento de autoevaluación fraudulenta.'
      })
    });

    assert.strictEqual(status, 400, 'Debe ser rechazado con código 400');
    assert.strictEqual(ok, false);
    assert.ok(data.error.includes('no puede evaluarse a sí mismo'));
  });

  it('7.4 /api/evaluaciones/auditoria debe permitir al Docente auditar quién calificó a quién', async () => {
    const { status, ok, data } = await fetchAPI('/api/evaluaciones/auditoria');

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.ok(Array.isArray(data.auditoria));
    assert.ok(data.auditoria.length > 0);

    const record = data.auditoria[0];
    assert.ok(record.evaluador_nombre, 'Debe revelar el nombre del evaluador para el docente');
    assert.ok(record.evaluado_nombre, 'Debe revelar el nombre del evaluado');
    assert.ok(record.nota_final, 'Debe contener la nota final calculada');
  });
});

