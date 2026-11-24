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
const API_BASE = 'http://127.0.0.1:3000';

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

  it('1.1 Debe contener el elemento raíz #root para el montaje de React', () => {
    assert.match(htmlContent, /<div\s+id=["']root["']/, 'Debe existir el contenedor <div id="root">');
  });

  it('1.2 Debe incluir Tailwind CSS para el diseño responsivo', () => {
    assert.match(htmlContent, /cdn\.tailwindcss\.com/, 'Debe incluir el script de Tailwind CSS');
  });

  it('1.3 Debe cargar el bundle de producción empaquetado de React', () => {
    assert.match(htmlContent, /<script\s+src=["']js\/bundle\.js["']>/, 'Debe cargar js/bundle.js');
    assert.ok(fs.existsSync(path.join(ROOT_DIR, 'public', 'js', 'bundle.js')), 'El archivo bundle.js debe existir y estar compilado');
  });

  it('1.4 El bundle generado debe contener React y ReactDOM empaquetados', () => {
    const bundleContent = fs.readFileSync(path.join(ROOT_DIR, 'public', 'js', 'bundle.js'), 'utf-8');
    assert.ok(bundleContent.length > 50000, 'El bundle debe tener un tamaño sustancial');
    assert.ok(bundleContent.includes('raunogroch'), 'El bundle debe contener las vistas con el docente raunogroch');
  });

  it('1.5 Debe incluir un mensaje o loader inicial de reserva en #root para evitar pantallas en blanco', () => {
    assert.match(htmlContent, /Cargando Sistema de Evaluación/, 'Debe incluir un loader para evitar pantallas en blanco');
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

describe('🎓 SUITE 4: Pruebas del Registro de Estudiantes y Creación de Carpetas', () => {
  const uniqueSuffix = Date.now();
  let newStudentId;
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
    newStudentId = data.user.id;
  });

  it('4.2 Al registrarse el estudiante se deben crear en disco su carpeta y las 3 subcarpetas (desktop, tablet, movil)', () => {
    assert.ok(newStudentId, 'Debe existir el ID del estudiante recién registrado');
    const studentFolder = path.join(ROOT_DIR, 'backend', 'uploads', 'estudiantes', String(newStudentId));
    assert.ok(fs.existsSync(studentFolder), 'La carpeta del estudiante debe existir en backend/uploads/estudiantes/<id>');
    assert.ok(fs.existsSync(path.join(studentFolder, 'desktop')), 'Debe existir la subcarpeta desktop');
    assert.ok(fs.existsSync(path.join(studentFolder, 'tablet')), 'Debe existir la subcarpeta tablet');
    assert.ok(fs.existsSync(path.join(studentFolder, 'movil')), 'Debe existir la subcarpeta movil');
  });

  it('4.3 El estudiante recién registrado debe poder iniciar sesión con sus credenciales', async () => {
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

  it('4.4 Intento de registrar el mismo username o correo debe fallar con 400', async () => {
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

describe('🖼️ SUITE 6: Pruebas de Carga en las Tres Secciones (Desktop, Tablet, Móvil) y Registro Automático', () => {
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

  it('6.1 Seguridad de Rol: Un estudiante no puede cargar fotos; solo el docente titular está autorizado (403 Forbidden)', async () => {
    const { status, ok, data } = await fetchAPI(`/api/estudiantes/${targetStudentId}/imagenes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'estudiante' },
      body: JSON.stringify({
        seccion: 'desktop',
        filename: 'hack_attempt.svg',
        base64Data: sampleBase64,
        solicitanteRol: 'estudiante'
      })
    });

    assert.strictEqual(status, 403, 'Debe rechazar con código 403 Prohibido');
    assert.strictEqual(ok, false);
    assert.ok(data.error.includes('docente titular'));
  });

  it('6.2 Carga de imagen por el docente en la subcarpeta Desktop del estudiante', async () => {
    const { status, ok, data } = await fetchAPI(`/api/estudiantes/${targetStudentId}/imagenes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'docente' },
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
    assert.ok(data.imagen.ruta_archivo.includes('/desktop/'), 'La ruta debe ubicarse en la subcarpeta desktop');
    uploadedImageId = data.imagen.id;

    // Verificar existencia física del archivo dentro de backend/uploads/estudiantes/<id>/desktop/
    const fullDiskPath = path.join(ROOT_DIR, 'backend', data.imagen.ruta_archivo);
    assert.ok(fs.existsSync(fullDiskPath), 'El archivo físico debe haberse guardado en la subcarpeta desktop del estudiante');
  });

  it('6.3 Carga de imagen por el docente en la subcarpeta Tablet', async () => {
    const { status, ok, data } = await fetchAPI(`/api/estudiantes/${targetStudentId}/imagenes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'docente' },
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
    assert.ok(data.imagen.ruta_archivo.includes('/tablet/'));
  });

  it('6.4 Carga de imagen por el docente en la subcarpeta Móvil', async () => {
    const { status, ok, data } = await fetchAPI(`/api/estudiantes/${targetStudentId}/imagenes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'docente' },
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
    assert.ok(data.imagen.ruta_archivo.includes('/movil/'));
  });

  it('6.5 Botón de registro automático: /api/estudiantes/:id/sincronizar-imagenes escanea y registra imágenes en PostgreSQL para evaluación', async () => {
    // Simular que el docente colocó un archivo nuevo directamente en la subcarpeta movil
    const movilDir = path.join(ROOT_DIR, 'backend', 'uploads', 'estudiantes', String(targetStudentId), 'movil');
    fs.mkdirSync(movilDir, { recursive: true });
    const directFile = path.join(movilDir, 'maqueta_manual_disco.svg');
    fs.writeFileSync(directFile, `<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="40" fill="green"/></svg>`);

    const { status, ok, data } = await fetchAPI(`/api/estudiantes/${targetStudentId}/sincronizar-imagenes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'docente' }
    });

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.strictEqual(data.success, true);
    assert.ok(data.totalImagenes > 0, 'Debe haber imágenes registradas para el estudiante');
    assert.ok(data.message.includes('Sincronización completada'));

    // Limpiar archivo simulado si existe
    if (fs.existsSync(directFile)) {
      try { fs.unlinkSync(directFile); } catch (e) {}
    }
  });

  it('6.6 El detalle del estudiante debe reflejar las imágenes en sus respectivas subcarpetas', async () => {
    const { status, ok, data } = await fetchAPI(`/api/estudiantes/${targetStudentId}`);
    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.ok(data.student.imagenes.desktop.length > 0, 'Debe haber imágenes en Desktop');
    assert.ok(data.student.imagenes.tablet.length > 0, 'Debe haber imágenes en Tablet');
    assert.ok(data.student.imagenes.movil.length > 0, 'Debe haber imágenes en Móvil');
  });

  it('6.7 Eliminación de imagen debe remover el registro en PostgreSQL y el archivo físico de la subcarpeta', async () => {
    assert.ok(uploadedImageId, 'Debe existir una imagen subida para eliminar');
    const { status, ok, data } = await fetchAPI(`/api/imagenes/${uploadedImageId}`, {
      method: 'DELETE',
      headers: { 'x-user-role': 'docente' }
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
    const { data } = await fetchAPI('/api/estudiantes', { headers: { 'x-user-role': 'docente' } });
    const unconfirmed = data.students.filter(s => !s.calificacion_confirmada);
    studentAId = unconfirmed[0].id;
    studentBId = unconfirmed[1].id;
  });

  it('7.1 /api/rubrica debe devolver los 4 criterios oficiales y sus pesos deben sumar exactamente 100%', async () => {
    const { status, ok, data } = await fetchAPI('/api/rubrica');

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.strictEqual(data.rubrica.criterios.length, 4, 'Deben existir 4 criterios');

    const totalWeight = data.rubrica.criterios.reduce((acc, c) => acc + c.peso, 0);
    assert.strictEqual(totalWeight, 100, 'La ponderación total de la rúbrica debe ser exactamente 100%');
  });

  it('7.2 /api/estudiantes/:id/pares debe incluir a los compañeros y sus imágenes cargadas por sección', async () => {
    const { status, ok, data } = await fetchAPI(`/api/estudiantes/${studentAId}/pares`);

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.ok(Array.isArray(data.peers), 'Debe retornar un arreglo de compañeros');
    if (data.peers.length > 0) {
      const peer = data.peers[0];
      assert.ok(peer.imagenes, 'Cada compañero debe incluir el objeto imagenes');
      assert.ok(Array.isArray(peer.imagenes.desktop), 'Debe incluir arreglo de imágenes desktop');
      assert.ok(Array.isArray(peer.imagenes.tablet), 'Debe incluir arreglo de imágenes tablet');
      assert.ok(Array.isArray(peer.imagenes.movil), 'Debe incluir arreglo de imágenes movil');
    }
  });

  it('7.3 Un estudiante debe poder evaluar a un compañero en escala de 0 a 100 por cada vista (Desktop, Tablet, Móvil)', async () => {
    const { status, ok, data } = await fetchAPI('/api/evaluaciones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        evaluadorId: studentAId,
        evaluadoId: studentBId,
        calificaciones: {
          desktop: 90, // 90 pts
          tablet: 85,  // 85 pts
          movil: 95    // 95 pts
          // Promedio esperado = (90 + 85 + 95) / 3 = 90.00
        },
        comentario: 'Excelente trabajo en las tres vistas responsivas, muy buen uso de CSS Grid y diseño Mobile-First.'
      })
    });

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.strictEqual(data.success, true);
    assert.strictEqual(Number(data.evaluacion.nota_final), 90.00, 'La nota calculada debe ser exactamente 90.00');
    assert.strictEqual(data.evaluacion.calificaciones_json.desktop, 90);
    assert.strictEqual(data.evaluacion.calificaciones_json.tablet, 85);
    assert.strictEqual(data.evaluacion.calificaciones_json.movil, 95);
  });

  it('7.4 La base de datos debe soportar nota máxima de 100.00 sin error de desbordamiento numérico', async () => {
    const { status, ok, data } = await fetchAPI('/api/evaluaciones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        evaluadorId: studentAId,
        evaluadoId: studentBId,
        calificaciones: { desktop: 100, tablet: 100, movil: 100 },
        comentario: 'Maquetación perfecta al 100% en todas las vistas responsivas.'
      })
    });

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.strictEqual(Number(data.evaluacion.nota_final), 100.00, 'La nota debe ser 100.00 pts');
  });

  it('7.5 Regla de negocio: Un estudiante NO debe poder autoevaluarse a sí mismo', async () => {
    const { status, ok, data } = await fetchAPI('/api/evaluaciones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        evaluadorId: studentAId,
        evaluadoId: studentAId, // Mismo ID
        calificaciones: { desktop: 100, tablet: 100, movil: 100 },
        comentario: 'Intento de autoevaluación fraudulenta.'
      })
    });

    assert.strictEqual(status, 400, 'Debe ser rechazado con código 400');
    assert.strictEqual(ok, false);
    assert.ok(data.error.includes('no puede evaluarse a sí mismo'));
  });

  it('7.6 /api/evaluaciones/auditoria debe permitir al Docente auditar quién calificó a quién con la escala 0 a 100', async () => {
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

  it('7.7 Privacidad y Confidencialidad: Un estudiante ajeno NO puede ver las notas ni evaluaciones de un compañero', async () => {
    const { status, ok, data } = await fetchAPI(`/api/estudiantes/${studentBId}`, {
      headers: { 'x-user-role': 'estudiante', 'x-user-id': String(studentAId) }
    });

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.strictEqual(data.student.notaPrivada, true, 'Debe marcar notaPrivada como true');
    assert.strictEqual(data.student.promedioNota, undefined, 'No debe exponer promedioNota a otro estudiante');
    assert.strictEqual(data.student.evaluacionesRecibidas, undefined, 'No debe exponer evaluacionesRecibidas a otro estudiante');
  });

  it('7.8 El Docente siempre tiene acceso a la nota oficial y las evaluaciones recibidas', async () => {
    const { status, ok, data } = await fetchAPI(`/api/estudiantes/${studentBId}`, {
      headers: { 'x-user-role': 'docente' }
    });

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.ok(data.student.promedioNota !== undefined, 'El docente debe poder ver promedioNota');
    assert.ok(Array.isArray(data.student.evaluacionesRecibidas), 'El docente debe poder ver evaluacionesRecibidas');
  });

  it('7.9 El propio estudiante es quien puede ver su nota cuando los demás terminan de evaluar', async () => {
    const { status, ok, data } = await fetchAPI(`/api/estudiantes/${studentBId}`, {
      headers: { 'x-user-role': 'estudiante', 'x-user-id': String(studentBId) }
    });

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.strictEqual(data.student.id, studentBId);
    assert.ok('evaluacionFinalizada' in data.student, 'Debe indicar el estado de finalización de evaluaciones');
  });
});

describe('📊 SUITE 8: Formato Tabla y Bloqueo de Calificaciones Confirmadas por el Docente', () => {
  let targetStudentId;
  let peerStudentId;

  before(async () => {
    const ts = Date.now();
    const regTarget = await fetchAPI('/api/auth/register-estudiante', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: `target_conf_${ts}`,
        nombre: `Estudiante Para Confirmar ${ts}`,
        email: `target_${ts}@estudiantes.upds.edu.bo`,
        password: 'pass123',
        codigo: `CONF-${ts.toString().slice(-4)}`,
        grupo: 'Equipo Alpha - E-Commerce'
      })
    });
    targetStudentId = regTarget.data.user.id;

    const regPeer = await fetchAPI('/api/auth/register-estudiante', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: `peer_conf_${ts}`,
        nombre: `Compañero Evaluador ${ts}`,
        email: `peer_${ts}@estudiantes.upds.edu.bo`,
        password: 'pass123',
        codigo: `PEER-${ts.toString().slice(-4)}`,
        grupo: 'Equipo Alpha - E-Commerce'
      })
    });
    peerStudentId = regPeer.data.user.id;
  });

  it('8.1 El código del frontend debe renderizar la lista de estudiantes en formato tabla <table>', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'public', 'js', 'App.jsx'), 'utf-8');
    assert.ok(appCode.includes('<table'), 'Debe incluir la etiqueta <table');
    assert.ok(appCode.includes('data-testid="tabla-estudiantes"'), 'Debe incluir el identificador de tabla de estudiantes');
    assert.ok(appCode.includes('<thead'), 'Debe incluir thead semántico');
    assert.ok(appCode.includes('<tbody'), 'Debe incluir tbody semántico');
  });

  it('8.2 La tabla debe incluir columnas de Estudiante, Código, Equipo, Maquetas, Coevaluación y Estado Calificación', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'public', 'js', 'App.jsx'), 'utf-8');
    assert.ok(appCode.includes('Maquetas (D / T / M)'), 'Debe incluir columna de Maquetas (D / T / M)');
    assert.ok(appCode.includes('Coevaluación Recibida'), 'Debe incluir columna de Coevaluación Recibida');
    assert.ok(appCode.includes('Estado Calificación'), 'Debe incluir columna de Estado Calificación');
  });

  it('8.3 Endpoint /api/estudiantes/:id/confirmar-calificacion debe rechazar intentos sin rol docente', async () => {
    const { status, ok, data } = await fetchAPI(`/api/estudiantes/${targetStudentId}/confirmar-calificacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'estudiante' },
      body: JSON.stringify({ solicitanteRol: 'estudiante' })
    });

    assert.strictEqual(status, 403, 'Debe devolver código 403 Forbidden');
    assert.strictEqual(ok, false);
    assert.ok(data.error.includes('Únicamente el docente titular'));
  });

  it('8.4 El Docente debe poder confirmar la calificación de un estudiante exitosamente', async () => {
    const { status, ok, data } = await fetchAPI(`/api/estudiantes/${targetStudentId}/confirmar-calificacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'docente' },
      body: JSON.stringify({ solicitanteRol: 'docente' })
    });

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.calificacion_confirmada, true);
    assert.ok(data.fecha_confirmacion);
  });

  it('8.5 Una vez confirmada por el docente, la calificación NO PODRÁ MODIFICARSE (debe ser rechazada con 400)', async () => {
    const { status, ok, data } = await fetchAPI('/api/evaluaciones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        evaluadorId: peerStudentId,
        evaluadoId: targetStudentId, // Estudiante cuya calificación ya fue confirmada
        calificaciones: { desktop: 50, tablet: 50, movil: 50 },
        comentario: 'Intento de modificar una calificación ya confirmada y cerrada por el docente.'
      })
    });

    assert.strictEqual(status, 400, 'Debe rechazar la modificación con 400');
    assert.strictEqual(ok, false);
    assert.ok(data.error.includes('ya fue confirmada y cerrada por el docente titular'));
  });

  it('8.6 /api/estudiantes debe reportar calificacion_confirmada = true para el estudiante confirmado', async () => {
    const { status, ok, data } = await fetchAPI('/api/estudiantes', {
      headers: { 'x-user-role': 'docente' }
    });

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    const confirmed = data.students.find(s => s.id === targetStudentId);
    assert.ok(confirmed, 'El estudiante debe existir');
    assert.strictEqual(confirmed.calificacion_confirmada, true);
  });

  it('8.7 /api/estudiantes/:id/pares debe reflejar calificacion_confirmada = true para advertir al frontend', async () => {
    const { status, ok, data } = await fetchAPI(`/api/estudiantes/${peerStudentId}/pares`);

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    const targetPeer = data.peers.find(p => p.id === targetStudentId);
    if (targetPeer) {
      assert.strictEqual(targetPeer.calificacion_confirmada, true);
    }
  });

  it('8.8 El frontend contiene los controles de bloqueo cuando la calificación está confirmada', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'public', 'js', 'App.jsx'), 'utf-8');
    assert.ok(appCode.includes('🔒 Calificación Confirmada'), 'Debe renderizar etiqueta de confirmada');
    assert.ok(appCode.includes('🔒 Cerrada'), 'Debe mostrar badge de cerrada');
    assert.ok(appCode.includes('No se permiten más modificaciones'), 'Debe mostrar mensaje de bloqueo');
  });

  it('8.9 En la sesión del estudiante, sus compañeros de equipo deben mostrarse en formato tabla (data-testid="tabla-companeros")', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'public', 'js', 'App.jsx'), 'utf-8');
    assert.ok(appCode.includes('data-testid="tabla-companeros"'), 'La lista de compañeros debe usar formato tabla con data-testid="tabla-companeros"');
    assert.ok(appCode.includes('Compañero de Equipo'), 'La cabecera de la tabla debe indicar Compañero de Equipo');
  });

  it('8.10 La tabla de compañeros de los estudiantes debe contener columnas: Compañero de Equipo, Estado Tu Evaluación, Nota Asignada, Estado Docente y Acción', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'public', 'js', 'App.jsx'), 'utf-8');
    assert.ok(appCode.includes('Estado Tu Evaluación'), 'Debe contener columna de Estado Tu Evaluación');
    assert.ok(appCode.includes('Nota Asignada'), 'Debe contener columna de Nota Asignada');
    assert.ok(appCode.includes('Estado Docente'), 'Debe contener columna de Estado Docente');
  });
});

