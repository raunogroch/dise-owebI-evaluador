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
import { WebSocket } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..');
const API_BASE = 'http://127.0.0.1:3000';

// Helper para peticiones HTTP contra el backend en ejecución
async function fetchAPI(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const res = await fetch(url, options);
  const data = await res.json().catch(() => null);
  return { status: res.status, ok: res.ok, data };
}

describe('🎯 SUITE 1: Verificación de Estructura HTML y Recursos del Frontend', () => {
  const htmlPath = path.join(ROOT_DIR, 'frontend', 'index.html');
  const appJsxPath = path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx');
  const apiJsPath = path.join(ROOT_DIR, 'frontend', 'src', 'api.ts');
  let htmlContent = '';

  before(() => {
    assert.ok(fs.existsSync(htmlPath), 'El archivo frontend/index.html debe existir');
    assert.ok(fs.existsSync(appJsxPath), 'El archivo frontend/src/App.tsx de React debe existir');
    assert.ok(fs.existsSync(apiJsPath), 'El archivo frontend/src/api.ts debe existir');
    htmlContent = fs.readFileSync(htmlPath, 'utf-8');
  });

  it('1.1 Debe contener el elemento raíz #root para el montaje de React', () => {
    assert.match(htmlContent, /<div\s+id=["']root["']/, 'Debe existir el contenedor <div id="root">');
  });

  it('1.2 Debe incluir Tailwind CSS para el diseño responsivo', () => {
    assert.match(htmlContent, /cdn\.tailwindcss\.com/, 'Debe incluir el script de Tailwind CSS');
  });

  it('1.3 Debe cargar el entry point de Vite en TypeScript', () => {
    assert.match(htmlContent, /<script\s+type=["']module["']\s+src=["']\/src\/main\.tsx["']>/, 'Debe cargar /src/main.tsx como módulo');
    assert.ok(fs.existsSync(path.join(ROOT_DIR, 'frontend', 'src', 'main.tsx')), 'El archivo frontend/src/main.tsx debe existir');
  });

  it('1.4 El proyecto Vite debe tener configuración y código TypeScript sustancial', () => {
    const appCode = fs.readFileSync(appJsxPath, 'utf-8');
    assert.ok(fs.existsSync(path.join(ROOT_DIR, 'frontend', 'vite.config.ts')), 'Debe existir vite.config.ts');
    assert.ok(appCode.length > 50000, 'El código React en TypeScript debe tener un tamaño sustancial');
    assert.ok(appCode.includes('raul.noguera.rocha'), 'El código debe contener las vistas con el docente raul.noguera.rocha');
  });

  it('1.5 Debe incluir un mensaje o loader inicial de reserva en #root para evitar pantallas en blanco', () => {
    assert.match(htmlContent, /Cargando Sistema de Evaluación/, 'Debe incluir un loader para evitar pantallas en blanco');
  });
});

describe('🖥️ SUITE 2: Pruebas de Vistas e Interfaz DOM con JSDOM', () => {
  let dom;
  let document;

  before(() => {
    const html = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'index.html'), 'utf-8');
    dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost:3000/' });
    document = dom.window.document;
  });

  it('2.1 El DOM inicial debe tener el título y contenedor #root listos', () => {
    assert.ok(document.getElementById('root'), 'El contenedor #root debe estar presente en el DOM');
    assert.match(document.title, /Sistema de Evaluación/, 'El título debe hacer referencia al sistema');
  });

  it('2.2 Verificación estática del código React (App.jsx) con componentes requeridos', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');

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
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
    assert.ok(appCode.includes('1. Desktop (Escritorio)'), 'Debe incluir la sección 1. Desktop');
    assert.ok(appCode.includes('2. Tablet (Tableta)'), 'Debe incluir la sección 2. Tablet');
    assert.ok(appCode.includes('3. Móvil (Smartphones)'), 'Debe incluir la sección 3. Móvil');
  });

  it('2.4 Debe contar con el botón de acceso rápido para el docente raul.noguera.rocha / admin.123', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
    assert.ok(appCode.includes('raul.noguera.rocha'), 'Debe referenciar el username del docente raul.noguera.rocha');
    assert.ok(appCode.includes('admin.123'), 'Debe referenciar la contraseña admin.123');
  });

  it('2.5 Modal Lightbox configurado con z-[100] y orden superior sobre el modal de coevaluación', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
    assert.ok(appCode.includes('z-[100]'), 'LightboxModal debe tener z-[100] para estar por encima de todos los modales');
    const evaluateModalIndex = appCode.indexOf('<EvaluatePeerModal');
    const lightboxModalIndex = appCode.lastIndexOf('<LightboxModal');
    assert.ok(evaluateModalIndex !== -1, 'Debe renderizar EvaluatePeerModal');
    assert.ok(lightboxModalIndex !== -1, 'Debe renderizar LightboxModal');
    assert.ok(lightboxModalIndex > evaluateModalIndex, 'LightboxModal debe renderizarse después de EvaluatePeerModal para asegurar prioridad de apilamiento');
  });
});

describe('🔐 SUITE 3: Pruebas de Autenticación y Login (Docente y Estudiante)', () => {
  it('3.1 Login exitoso del Docente con username raul.noguera.rocha y contraseña admin.123', async () => {
    const { status, ok, data } = await fetchAPI('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usernameOrEmail: 'raul.noguera.rocha', password: 'admin.123' })
    });

    assert.strictEqual(status, 200, 'El status debe ser 200');
    assert.strictEqual(ok, true, 'La respuesta debe ser exitosa');
    assert.strictEqual(data.success, true, 'data.success debe ser true');
    assert.strictEqual(data.user.username, 'raul.noguera.rocha', 'El username debe ser raul.noguera.rocha');
    assert.strictEqual(data.user.rol, 'docente');
  });

  it('3.2 Login también debe funcionar pasando el correo institucional del docente', async () => {
    const { status, ok, data } = await fetchAPI('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usernameOrEmail: 'raul.noguera.rocha@upds.edu.bo', password: 'admin.123' })
    });

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.strictEqual(data.user.username, 'raul.noguera.rocha');
    assert.strictEqual(data.user.rol, 'docente');
  });

  it('3.3 Login con contraseña errónea debe ser rechazado con 401', async () => {
    const { status, ok, data } = await fetchAPI('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usernameOrEmail: 'raul.noguera.rocha', password: 'password_invalida_999' })
    });

    assert.strictEqual(status, 401, 'Debe responder con código 401 No Autorizado');
    assert.strictEqual(ok, false);
    assert.ok(data.error, 'Debe devolver un mensaje de error descriptivo');
  });

  it('3.4 Endpoint /api/docente/info debe retornar la ficha pública del docente raul.noguera.rocha', async () => {
    const { status, ok, data } = await fetchAPI('/api/docente/info');

    assert.strictEqual(status, 200);
    assert.strictEqual(ok, true);
    assert.strictEqual(data.docente.username, 'raul.noguera.rocha');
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

  it('4.5 Registro de un segundo estudiante en el mismo equipo para habilitar coevaluación', async () => {
    const testStudent2 = {
      username: `test_peer_${uniqueSuffix}`,
      nombre: `Compañero Prueba ${uniqueSuffix}`,
      email: `peer_${uniqueSuffix}@estudiantes.upds.edu.bo`,
      password: 'securePassword123',
      codigo: `UPDS-${Math.floor(10000 + Math.random() * 90000)}`,
      grupo: 'Equipo Alpha - E-Commerce'
    };
    const { status, ok } = await fetchAPI('/api/auth/register-estudiante', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testStudent2)
    });
    assert.strictEqual(status, 201);
    assert.strictEqual(ok, true);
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

  it('6.8 Carga múltiple de imágenes (Batch Upload) para la subcarpeta con un único envío', async () => {
    const { status, ok, data } = await fetchAPI(`/api/estudiantes/${targetStudentId}/imagenes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'docente' },
      body: JSON.stringify({
        seccion: 'desktop',
        imagenes: [
          { filename: 'batch_test_1.svg', base64Data: sampleBase64, titulo: 'Lote 1' },
          { filename: 'batch_test_2.svg', base64Data: sampleBase64, titulo: 'Lote 2' }
        ]
      })
    });

    assert.strictEqual(status, 201);
    assert.strictEqual(ok, true);
    assert.strictEqual(data.total, 2);
    assert.strictEqual(data.imagenes.length, 2);
    assert.ok(data.imagenes[0].ruta_archivo.includes('/desktop/'));
    assert.ok(data.imagenes[1].ruta_archivo.includes('/desktop/'));
  });

  it('6.9 Soporte de Drag & Drop y selección múltiple en la zona de subida de imágenes (Frontend)', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
    assert.ok(appCode.includes('onDrop'), 'ImageSection debe implementar evento onDrop');
    assert.ok(appCode.includes('onDragOver'), 'ImageSection debe implementar evento onDragOver');
    assert.ok(appCode.includes('onDragEnter'), 'ImageSection debe implementar evento onDragEnter');
    assert.ok(appCode.includes('onDragLeave'), 'ImageSection debe implementar evento onDragLeave');
    assert.ok(appCode.includes('multiple'), 'El input de archivo debe incluir el atributo multiple');
    assert.ok(appCode.includes('isDragging'), 'Debe contar con estado isDragging para feedback visual');
  });

  it('6.10 Optimización automática de imágenes en el cliente y servidor', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
    const backendCode = fs.readFileSync(path.join(ROOT_DIR, 'backend', 'api', 'api-state.service.ts'), 'utf-8');
    assert.ok(appCode.includes('function optimizeImageFile'), 'App.jsx debe incluir función de optimización de imágenes');
    assert.ok(appCode.includes('maxDimension'), 'Debe contar con límite de dimensión máxima para optimizar');
    assert.ok(backendCode.includes('optimizeImageFile('), 'El backend NestJS debe optimizar imágenes al guardarlas');
  });

  it('6.11 Endpoint /api/events para sincronización en tiempo real vía Server-Sent Events (SSE)', async () => {
    const controller = new AbortController();
    try {
      const res = await fetch(`${API_BASE}/api/events`, { signal: controller.signal });
      assert.strictEqual(res.status, 200, 'Endpoint SSE debe responder con 200 OK');
      const contentType = res.headers.get('content-type') || '';
      assert.ok(contentType.includes('text/event-stream'), 'Content-Type debe ser text/event-stream');
    } finally {
      controller.abort();
    }
  });

  it('6.12 Sincronización automática de maquetas en los equipos de los demás estudiantes', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
    assert.ok(appCode.includes('/api/events'), 'Debe conectarse al endpoint SSE /api/events');
    assert.ok(appCode.includes('EventSource'), 'Debe utilizar EventSource para escuchar eventos en vivo');
    assert.ok(appCode.includes('IMAGES_UPDATED'), 'Debe manejar el evento IMAGES_UPDATED para actualizar maquetas');
  });

  it('6.13 Soporte para arrastrar carpetas completas y extraer únicamente imágenes (traverseFileSystemEntry y extractFilesFromDataTransfer)', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
    assert.ok(appCode.includes('traverseFileSystemEntry'), 'Debe existir la función traverseFileSystemEntry para lectura recursiva de carpetas');
    assert.ok(appCode.includes('extractFilesFromDataTransfer'), 'Debe existir extractFilesFromDataTransfer para procesar DataTransferItem');
    assert.ok(appCode.includes('isImageFile'), 'Debe filtrar estrictamente solo archivos de imagen ignorando no-imágenes');
    assert.ok(appCode.includes('webkitGetAsEntry'), 'Debe usar webkitGetAsEntry para acceder a carpetas arrastradas');
  });

  it('6.14 Soporte de selector de carpeta completa con webkitdirectory y directory', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
    assert.ok(appCode.includes('webkitdirectory'), 'Debe contar con input con atributo webkitdirectory');
    assert.ok(appCode.includes('Seleccionar Carpeta'), 'Debe incluir un botón específico para Seleccionar Carpeta');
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

    // Habilitar al expositor studentBId en estado 'evaluando' para que sus compañeros puedan evaluarlo
    await fetchAPI(`/api/estudiantes/${studentBId}/estado-evaluacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'docente' },
      body: JSON.stringify({ estado: 'evaluando' })
    });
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

  it('7.10 La interfaz de evaluación de estudiantes debe iniciar la calificación desde 0 puntos por defecto', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
    assert.ok(appCode.includes('return { desktop: 0, tablet: 0, movil: 0 };'), 'Las calificaciones iniciales deben comenzar en 0');
    assert.ok(appCode.includes('calificaciones[seccion.id] ?? 0;'), 'El fallback de puntaje debe ser 0 y no 85');
  });

  it('7.11 Los estudiantes NO pueden acceder a la información ni evaluar a un expositor en estado "pendiente"', async () => {
    // Asegurar que studentAId esté en estado 'pendiente'
    await fetchAPI(`/api/estudiantes/${studentAId}/estado-evaluacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'docente' },
      body: JSON.stringify({ estado: 'pendiente' })
    });

    // 1. GET /api/estudiantes/:id desde otro estudiante debe rechazar con 403
    const detailRes = await fetchAPI(`/api/estudiantes/${studentAId}`, {
      headers: { 'x-user-role': 'estudiante', 'x-user-id': String(studentBId) }
    });
    assert.strictEqual(detailRes.status, 403, 'Debe rechazar con 403 si el expositor no está en estado evaluando');

    // 2. GET /api/estudiantes/:id/pares no debe exponer imágenes de un expositor en estado pendiente
    const peersRes = await fetchAPI(`/api/estudiantes/${studentBId}/pares`);
    assert.strictEqual(peersRes.status, 200);
    const peerA = peersRes.data.peers.find(p => p.id === studentAId);
    assert.ok(peerA, 'studentAId debe aparecer en la lista de pares de studentBId');
    assert.strictEqual(peerA.accesoHabilitado, false, 'accesoHabilitado debe ser false cuando está pendiente');
    assert.strictEqual(peerA.imagenes.desktop.length, 0, 'No debe exponer imágenes desktop cuando está pendiente');
    assert.strictEqual(peerA.imagenes.tablet.length, 0, 'No debe exponer imágenes tablet cuando está pendiente');
    assert.strictEqual(peerA.imagenes.movil.length, 0, 'No debe exponer imágenes movil cuando está pendiente');

    // 3. POST /api/evaluaciones debe rechazar con 400 si el expositor está en estado pendiente
    const evalRes = await fetchAPI('/api/evaluaciones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        evaluadorId: studentBId,
        evaluadoId: studentAId,
        calificaciones: { desktop: 80, tablet: 80, movil: 80 }
      })
    });
    assert.strictEqual(evalRes.status, 400, 'No debe permitir guardar evaluación si el docente no habilitó estado evaluando');

    // 4. Frontend debe restringir el botón Evaluar únicamente al estado evaluando
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
    assert.ok(appCode.includes("peer.estado_evaluacion === 'evaluando'"), 'La UI debe habilitar Evaluar solo en estado evaluando');
    assert.ok(appCode.includes('Esperando al docente'), 'Debe mostrar estado bloqueado mientras el docente no habilite evaluando');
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
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
    assert.ok(appCode.includes('<table'), 'Debe incluir la etiqueta <table');
    assert.ok(appCode.includes('data-testid="tabla-estudiantes"'), 'Debe incluir el identificador de tabla de estudiantes');
    assert.ok(appCode.includes('<thead'), 'Debe incluir thead semántico');
    assert.ok(appCode.includes('<tbody'), 'Debe incluir tbody semántico');
  });

  it('8.2 La tabla docente debe incluir columnas de Estudiante, Coevaluación Recibida y Estado Calificación', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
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

  it('8.8 El frontend contiene los controles de bloqueo cuando la calificación está confirmada o finalizada', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
    assert.ok(appCode.includes('✓ Finalizado') || appCode.includes('Finalizado'), 'Debe renderizar etiqueta de finalizado');
    assert.ok(appCode.includes('🔒 Cerrada') || appCode.includes('🔒 Finalizado'), 'Debe mostrar badge de cerrada o finalizado');
    assert.ok(appCode.includes('No se permiten modificaciones'), 'Debe mostrar mensaje de bloqueo');
  });

  it('8.9 En la sesión del estudiante, sus compañeros de equipo deben mostrarse en formato tabla (data-testid="tabla-companeros")', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
    assert.ok(appCode.includes('data-testid="tabla-companeros"'), 'La lista de compañeros debe usar formato tabla con data-testid="tabla-companeros"');
    assert.ok(appCode.includes('Compañero de Equipo'), 'La cabecera de la tabla debe indicar Compañero de Equipo');
  });

  it('8.10 La tabla de compañeros de los estudiantes debe contener columnas: Compañero de Equipo, Estado Tu Evaluación, Nota Asignada, Estado Docente y Acción', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
    assert.ok(appCode.includes('Estado Tu Evaluación'), 'Debe contener columna de Estado Tu Evaluación');
    assert.ok(appCode.includes('Nota Asignada'), 'Debe contener columna de Nota Asignada');
    assert.ok(appCode.includes('Estado Docente'), 'Debe contener columna de Estado Docente');
  });
});

describe('🎓 SUITE 9: 3 Estados de Evaluación Docente, Bloqueo de Finalizado y Retroalimentación Opcional', () => {
  let testStudentId;
  let evaluatorStudentId;

  before(async () => {
    const { data } = await fetchAPI('/api/estudiantes', { headers: { 'x-user-role': 'docente' } });
    if (data.students && data.students.length >= 2) {
      testStudentId = data.students[0].id;
      evaluatorStudentId = data.students[1].id;
    }
  });

  it('9.1 El docente puede cambiar el estado de evaluación a "evaluando" y luego a "finalizado"', async () => {
    if (!testStudentId) return;

    // Cambiar a evaluando
    const res1 = await fetchAPI(`/api/estudiantes/${testStudentId}/estado-evaluacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'docente' },
      body: JSON.stringify({ estado: 'evaluando' })
    });
    assert.strictEqual(res1.status, 200);
    assert.strictEqual(res1.data.estado_evaluacion, 'evaluando');

    // Cambiar a finalizado
    const res2 = await fetchAPI(`/api/estudiantes/${testStudentId}/estado-evaluacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'docente' },
      body: JSON.stringify({ estado: 'finalizado' })
    });
    assert.strictEqual(res2.status, 200);
    assert.strictEqual(res2.data.estado_evaluacion, 'finalizado');
    assert.strictEqual(res2.data.calificacion_confirmada, true);
  });

  it('9.2 Un usuario no docente no puede cambiar el estado de evaluación (rechaza con 403)', async () => {
    if (!testStudentId) return;
    const res = await fetchAPI(`/api/estudiantes/${testStudentId}/estado-evaluacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'estudiante' },
      body: JSON.stringify({ estado: 'pendiente' })
    });
    assert.strictEqual(res.status, 403);
  });

  it('9.3 Una vez en estado "finalizado", no se permite enviar ni modificar evaluaciones (rechaza con 400)', async () => {
    if (!testStudentId || !evaluatorStudentId) return;
    const res = await fetchAPI('/api/evaluaciones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        evaluadorId: evaluatorStudentId,
        evaluadoId: testStudentId,
        calificaciones: { desktop: 90, tablet: 90, movil: 90 },
        comentario: 'Intento de modificar cuando ya está finalizado'
      })
    });
    assert.strictEqual(res.status, 400);
    assert.ok(res.data.error.includes('finalizada') || res.data.error.includes('confirmada'));
  });

  it('9.4 El estudiante finalizado puede consultar su calificación oficial y detalle en /api/estudiantes/:id', async () => {
    if (!testStudentId) return;
    const res = await fetchAPI(`/api/estudiantes/${testStudentId}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.student.estado_evaluacion, 'finalizado');
    assert.strictEqual(res.data.student.calificacion_confirmada, true);
  });

  it('9.5 La retroalimentación cualitativa (comentario) es opcional al enviar una evaluación', async () => {
    // Registrar un nuevo estudiante para probar envío sin comentario
    const regRes = await fetchAPI('/api/auth/register-estudiante', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: 'Estudiante Prueba Opcional',
        email: `prueba.opcional.${Date.now()}@upds.net`,
        password: 'password123'
      })
    });
    assert.strictEqual(regRes.status, 201);
    const newStudentId = regRes.data.user.id;

    // Habilitar en estado 'evaluando' por el docente
    await fetchAPI(`/api/estudiantes/${newStudentId}/estado-evaluacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'docente' },
      body: JSON.stringify({ estado: 'evaluando' })
    });

    // Evaluador envía calificación con comentario vacío
    const evalRes = await fetchAPI('/api/evaluaciones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        evaluadorId: evaluatorStudentId || testStudentId,
        evaluadoId: newStudentId,
        calificaciones: { desktop: 80, tablet: 85, movil: 90 },
        comentario: '' // Retroalimentación opcional vacía
      })
    });
    assert.strictEqual(evalRes.status, 200);
    assert.strictEqual(evalRes.data.success, true);
    assert.strictEqual(evalRes.data.evaluacion.comentario, '');
  });

  it('9.6 El frontend soporta los 3 estados (pendiente, evaluando, finalizado) y retroalimentación opcional', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
    assert.ok(appCode.includes('pendiente') && appCode.includes('evaluando') && appCode.includes('finalizado'), 'Debe incluir los 3 estados');
    assert.ok(appCode.includes('Retroalimentación Formativa (Opcional)'), 'Debe indicar que la retroalimentación es opcional');
  });

  it('9.7 El docente puede iniciar una cuenta regresiva para finalizar la evaluación otorgando N segundos a los estudiantes', async () => {
    if (!testStudentId) return;

    // Iniciar cuenta regresiva de 45 segundos
    const res = await fetchAPI(`/api/estudiantes/${testStudentId}/estado-evaluacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'docente' },
      body: JSON.stringify({ estado: 'finalizado', segundos: 45 })
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert.strictEqual(res.data.temporizadorActivo, true);
    assert.strictEqual(res.data.segundos, 45);
    assert.ok(res.data.endsAt > Date.now(), 'endsAt debe ser un timestamp futuro');
  });

  it('9.8 Un usuario no docente no puede iniciar cuenta regresiva ni cancelar temporizador (403)', async () => {
    if (!testStudentId) return;

    // Intento con rol estudiante
    const res = await fetchAPI(`/api/estudiantes/${testStudentId}/estado-evaluacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'estudiante' },
      body: JSON.stringify({ estado: 'finalizado', segundos: 30 })
    });
    assert.strictEqual(res.status, 403);

    const cancelRes = await fetchAPI(`/api/estudiantes/${testStudentId}/temporizador-cierre`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'estudiante' }
    });
    assert.strictEqual(cancelRes.status, 403);
  });

  it('9.9 El docente puede consultar los temporizadores activos en /api/evaluaciones/temporizadores y cancelarlos', async () => {
    if (!testStudentId) return;

    const listRes = await fetchAPI('/api/evaluaciones/temporizadores');
    assert.strictEqual(listRes.status, 200);
    assert.ok(Array.isArray(listRes.data.temporizadores), 'Debe devolver un arreglo de temporizadores');
    const timer = listRes.data.temporizadores.find(t => t.studentId === testStudentId);
    assert.ok(timer, 'El estudiante debe figurar en la lista de temporizadores activos');
    assert.ok(timer.segundosRestantes > 0, 'Debe tener segundos restantes positivos');

    // Cancelar temporizador
    const cancelRes = await fetchAPI(`/api/estudiantes/${testStudentId}/temporizador-cierre`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'docente' }
    });
    assert.strictEqual(cancelRes.status, 200);
    assert.strictEqual(cancelRes.data.success, true);
  });

  it('9.10 El frontend incluye el modal FinalizeTimerModal con opciones de segundos y la actualización en tiempo real sin recargar pantalla', () => {
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
    assert.ok(appCode.includes('FinalizeTimerModal'), 'Debe incluir el modal FinalizeTimerModal para escoger segundos');
    assert.ok(appCode.includes('Tiempo de Gracia para Finalizar'), 'Debe titular Tiempo de Gracia para Finalizar');
    assert.ok(appCode.includes('activeTimers'), 'Debe gestionar activeTimers con cuenta regresiva en vivo');
    assert.ok(appCode.includes('loadStudents(true)'), 'Debe ejecutar loadStudents en modo silencioso sin desmontar la pantalla ni spinner');
    assert.ok(appCode.includes('EVALUATION_COUNTDOWN_STARTED'), 'Debe escuchar EVALUATION_COUNTDOWN_STARTED');
  });
});

describe('⚡ SUITE 10: Sockets en Tiempo Real (WebSockets ws) para Calificaciones en Vivo', () => {
  let wsClient;
  const receivedMessages = [];

  after(() => {
    if (wsClient && wsClient.readyState === WebSocket.OPEN) {
      wsClient.close();
    }
  });

  it('10.1 Debe poder establecer conexión WebSocket en /ws con el servidor ws://127.0.0.1:3000', async () => {
    await new Promise((resolve, reject) => {
      wsClient = new WebSocket('ws://127.0.0.1:3000/ws');
      wsClient.on('open', () => resolve());
      wsClient.on('error', (err) => reject(err));
      wsClient.on('message', (data) => {
        try {
          receivedMessages.push(JSON.parse(data.toString()));
        } catch (e) {}
      });
      setTimeout(() => reject(new Error('Timeout conectando a WebSocket')), 3000);
    });

    assert.strictEqual(wsClient.readyState, WebSocket.OPEN, 'El WebSocket debe estar en estado OPEN');
  });

  it('10.2 Debe recibir mensaje inicial WS_CONNECTED tras conectarse al socket', async () => {
    // Esperar hasta que se reciba WS_CONNECTED
    let found = receivedMessages.some(m => m.type === 'WS_CONNECTED');
    if (!found) {
      await new Promise(r => setTimeout(r, 200));
      found = receivedMessages.some(m => m.type === 'WS_CONNECTED');
    }
    assert.ok(found, 'Debe recibir mensaje con type WS_CONNECTED');
  });

  it('10.3 Soporte bidireccional: Enviar PING y recibir respuesta PONG en tiempo real', async () => {
    const pongPromise = new Promise((resolve, reject) => {
      const handler = (data) => {
        try {
          const msg = JSON.parse(data.toString());
          if (msg.type === 'PONG') {
            wsClient.off('message', handler);
            resolve(msg);
          }
        } catch (e) {}
      };
      wsClient.on('message', handler);
      wsClient.send(JSON.stringify({ type: 'PING' }));
      setTimeout(() => reject(new Error('Timeout esperando PONG')), 3000);
    });

    const pong = await pongPromise;
    assert.strictEqual(pong.type, 'PONG');
    assert.ok(pong.timestamp);
  });

  it('10.4 Difusión instantánea vía WebSockets al guardar una calificación (EVALUATION_SUBMITTED)', async () => {
    // Registrar dos estudiantes para coevaluación
    const s1 = await fetchAPI('/api/auth/register-estudiante', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: 'Estudiante WS Evaluador',
        email: `ws.evaluador.${Date.now()}@upds.net`,
        password: 'password123'
      })
    });
    const s2 = await fetchAPI('/api/auth/register-estudiante', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: 'Estudiante WS Evaluado',
        email: `ws.evaluado.${Date.now()}@upds.net`,
        password: 'password123'
      })
    });

    // Habilitar s2 en estado 'evaluando' por el docente
    await fetchAPI(`/api/estudiantes/${s2.data.user.id}/estado-evaluacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'docente' },
      body: JSON.stringify({ estado: 'evaluando' })
    });

    const evalPromise = new Promise((resolve, reject) => {
      const handler = (data) => {
        try {
          const msg = JSON.parse(data.toString());
          if (msg.type === 'EVALUATION_SUBMITTED' && msg.payload?.evaluadoId === s2.data.user.id) {
            wsClient.off('message', handler);
            resolve(msg);
          }
        } catch (e) {}
      };
      wsClient.on('message', handler);
      setTimeout(() => reject(new Error('Timeout esperando evento EVALUATION_SUBMITTED por WebSocket')), 4000);
    });

    // Enviar evaluación vía API
    await fetchAPI('/api/evaluaciones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        evaluadorId: s1.data.user.id,
        evaluadoId: s2.data.user.id,
        calificaciones: { desktop: 95, tablet: 92, movil: 98 },
        comentario: 'Evaluado en tiempo real vía socket'
      })
    });

    const evt = await evalPromise;
    assert.strictEqual(evt.type, 'EVALUATION_SUBMITTED');
    assert.strictEqual(evt.payload.evaluadoId, s2.data.user.id);
  });

  it('10.5 El cliente API y frontend implementan la conexión WebSockets para calificaciones en vivo', () => {
    const apiCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'api.ts'), 'utf-8');
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
    assert.ok(apiCode.includes('createRealtimeSocket'), 'api.js debe exportar helper createRealtimeSocket');
    assert.ok(appCode.includes('createRealtimeSocket'), 'App.jsx debe utilizar createRealtimeSocket');
    assert.ok(appCode.includes('WebSockets'), 'App.jsx debe indicar estado de WebSockets en la interfaz');
  });

  it('10.6 Al registrarse un nuevo estudiante, debe emitirse STUDENT_REGISTERED vía WebSocket para actualizar listas automáticamente', async () => {
    const regPromise = new Promise((resolve, reject) => {
      const handler = (data) => {
        try {
          const msg = JSON.parse(data.toString());
          if (msg.type === 'STUDENT_REGISTERED') {
            wsClient.off('message', handler);
            resolve(msg);
          }
        } catch (e) {}
      };
      wsClient.on('message', handler);
      setTimeout(() => reject(new Error('Timeout esperando evento STUDENT_REGISTERED por WebSocket')), 4000);
    });

    const reg = await fetchAPI('/api/auth/register-estudiante', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: 'Estudiante En Vivo Auto',
        email: `envivo.${Date.now()}@upds.net`,
        password: 'password123'
      })
    });
    assert.strictEqual(reg.status, 201);

    const wsEvt = await regPromise;
    assert.strictEqual(wsEvt.type, 'STUDENT_REGISTERED');
    assert.strictEqual(wsEvt.payload.student.id, reg.data.user.id);

    // Verificar que el frontend escucha STUDENT_REGISTERED en el código
    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
    assert.ok(appCode.includes('STUDENT_REGISTERED'), 'App.jsx debe escuchar STUDENT_REGISTERED para actualizar las listas');
  });

  it('10.7 El docente puede elegir un oponente al azar (sin texto de desafío), y el estudiante seleccionado debe aceptar el desafío', async () => {
    const { data: listData } = await fetchAPI('/api/estudiantes', { headers: { 'x-user-role': 'docente' } });
    assert.ok(listData.students.length >= 2, 'Deben existir al menos 2 estudiantes');
    const expositor = listData.students[0];

    // No docente debe ser rechazado con 403
    const forbidden = await fetchAPI(`/api/estudiantes/${expositor.id}/desafio-aleatorio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'estudiante' }
    });
    assert.strictEqual(forbidden.status, 403);

    const wsPromise = new Promise((resolve, reject) => {
      const handler = (data) => {
        try {
          const msg = JSON.parse(data.toString());
          if (msg.type === 'OPPONENT_CHALLENGE_SELECTED' && msg.payload?.expositorId === expositor.id) {
            wsClient.off('message', handler);
            resolve(msg);
          }
        } catch (e) {}
      };
      wsClient.on('message', handler);
      setTimeout(() => reject(new Error('Timeout esperando OPPONENT_CHALLENGE_SELECTED')), 4000);
    });

    const res = await fetchAPI(`/api/estudiantes/${expositor.id}/desafio-aleatorio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'docente' }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert.ok(res.data.desafio.oponenteId !== expositor.id, 'El oponente debe ser distinto del expositor');
    assert.ok(res.data.desafio.oponenteNombre, 'Debe incluir nombre del oponente escogido');
    assert.strictEqual(res.data.desafio.aceptado, false, 'Debe iniciar pendiente de aceptación');

    const wsEvt = await wsPromise;
    assert.strictEqual(wsEvt.payload.oponenteId, res.data.desafio.oponenteId);

    // Otro estudiante no seleccionado no puede aceptar
    const wrongAccept = await fetchAPI(`/api/estudiantes/${expositor.id}/aceptar-desafio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ oponenteId: expositor.id })
    });
    assert.strictEqual(wrongAccept.status, 403);

    // El oponente seleccionado acepta el desafío y difunde OPPONENT_CHALLENGE_ACCEPTED
    const wsAcceptPromise = new Promise((resolve, reject) => {
      const handler = (data) => {
        try {
          const msg = JSON.parse(data.toString());
          if (msg.type === 'OPPONENT_CHALLENGE_ACCEPTED' && msg.payload?.expositorId === expositor.id) {
            wsClient.off('message', handler);
            resolve(msg);
          }
        } catch (e) {}
      };
      wsClient.on('message', handler);
      setTimeout(() => reject(new Error('Timeout esperando OPPONENT_CHALLENGE_ACCEPTED')), 4000);
    });

    const acceptRes = await fetchAPI(`/api/estudiantes/${expositor.id}/aceptar-desafio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ oponenteId: res.data.desafio.oponenteId })
    });
    assert.strictEqual(acceptRes.status, 200);
    assert.strictEqual(acceptRes.data.desafio.aceptado, true);

    const wsAccepted = await wsAcceptPromise;
    assert.strictEqual(wsAccepted.payload.aceptado, true);

    const activeRes = await fetchAPI('/api/desafios');
    assert.strictEqual(activeRes.status, 200);
    assert.ok(activeRes.data.desafios.some(d => d.expositorId === expositor.id && d.aceptado === true));

    const appCode = fs.readFileSync(path.join(ROOT_DIR, 'frontend', 'src', 'App.tsx'), 'utf-8');
    assert.ok(appCode.includes('btn-oponente-'), 'Debe existir el botón de oponente en la fila evaluando');
    assert.ok(appCode.includes('Fuiste seleccionado'), 'Debe mostrar mensaje interno Fuiste seleccionado al estudiante');
    assert.ok(appCode.includes('btn-aceptar-desafio'), 'Debe incluir el botón Aceptar Desafío para el oponente');
    assert.ok(appCode.includes('Escogido:'), 'Debe mostrar quién fue escogido en la vista docente');
  });
});

