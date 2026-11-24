/**
 * Interfaz y Controlador de la Aplicación Web
 * Soporta autenticación de Docente (pre-definido), Registro de Estudiantes
 * y gestión de imágenes en las tres secciones: Desktop, Tablet y Móvil.
 */

import { api } from './api.js';

class WebApp {
  constructor() {
    this.currentUser = null;
    this.currentStudentDetailId = null;
    this.container = document.getElementById('main-app-container');
    this.authNav = document.getElementById('auth-nav-area');
    this.lightbox = document.getElementById('image-lightbox');
    this.lightboxImg = document.getElementById('lightbox-img');
    this.lightboxTitle = document.getElementById('lightbox-title');
    this.lightboxClose = document.getElementById('lightbox-close');

    this.init();
  }

  async init() {
    // Restaurar sesión de localStorage si existe
    const savedUser = localStorage.getItem('upds_session_user');
    if (savedUser) {
      try {
        this.currentUser = JSON.parse(savedUser);
      } catch (e) {
        this.currentUser = null;
      }
    }

    this.bindGlobalEvents();
    this.updateNavigation();
    this.render();
  }

  bindGlobalEvents() {
    if (this.lightboxClose) {
      this.lightboxClose.addEventListener('click', () => {
        this.lightbox.classList.add('hidden');
      });
      this.lightbox.addEventListener('click', (e) => {
        if (e.target === this.lightbox) {
          this.lightbox.classList.add('hidden');
        }
      });
    }
  }

  setCurrentUser(user) {
    this.currentUser = user;
    if (user) {
      localStorage.setItem('upds_session_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('upds_session_user');
      this.currentStudentDetailId = null;
    }
    this.updateNavigation();
    this.render();
  }

  updateNavigation() {
    if (!this.authNav) return;

    if (this.currentUser) {
      const isDocente = this.currentUser.rol === 'docente';
      this.authNav.innerHTML = `
        <div class="flex items-center gap-3">
          <img src="${this.currentUser.avatar}" alt="${this.currentUser.nombre}" class="w-9 h-9 rounded-full object-cover ring-2 ${isDocente ? 'ring-indigo-600' : 'ring-emerald-500'}" />
          <div class="hidden sm:block text-left">
            <div class="flex items-center gap-1.5">
              <span class="text-xs font-bold text-slate-800">${this.currentUser.nombre}</span>
              <span class="px-2 py-0.2 text-[10px] font-bold rounded-full ${isDocente ? 'bg-indigo-100 text-indigo-800' : 'bg-emerald-100 text-emerald-800'}">
                ${isDocente ? 'Docente' : 'Estudiante'}
              </span>
            </div>
            <p class="text-[11px] text-slate-400 font-mono">${this.currentUser.email}</p>
          </div>
          <button id="btn-logout" class="ml-2 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-rose-200">
            Cerrar Sesión
          </button>
        </div>
      `;

      document.getElementById('btn-logout').addEventListener('click', () => {
        this.setCurrentUser(null);
      });
    } else {
      this.authNav.innerHTML = `
        <div class="flex items-center gap-2">
          <button id="nav-btn-login" class="text-xs font-bold text-slate-700 hover:text-indigo-600 px-3 py-1.5 rounded-lg transition-colors">
            Iniciar Sesión
          </button>
          <button id="nav-btn-register" class="text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-lg shadow-sm transition-all">
            Registrar Estudiante
          </button>
        </div>
      `;

      document.getElementById('nav-btn-login').addEventListener('click', () => {
        this.currentView = 'login';
        this.render();
      });

      document.getElementById('nav-btn-register').addEventListener('click', () => {
        this.currentView = 'register';
        this.render();
      });
    }
  }

  render() {
    if (!this.currentUser) {
      if (this.currentView === 'register') {
        this.renderRegisterView();
      } else {
        this.renderLoginView();
      }
      return;
    }

    if (this.currentUser.rol === 'docente') {
      if (this.currentStudentDetailId) {
        this.renderStudentDetailView(this.currentStudentDetailId);
      } else {
        this.renderDocenteStudentsView();
      }
    } else {
      this.renderStudentDashboardView();
    }
  }

  /**
   * 1. Vista de Inicio de Sesión
   */
  renderLoginView() {
    this.container.innerHTML = `
      <div class="max-w-md mx-auto bg-white rounded-3xl shadow-xl border border-slate-200 p-8 my-8">
        <div class="text-center mb-6">
          <div class="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-xl mx-auto mb-3 shadow-lg shadow-indigo-200">
            U
          </div>
          <h2 class="text-2xl font-black text-slate-900">Iniciar Sesión</h2>
          <p class="text-xs text-slate-500 mt-1">Sistema de Evaluación y Portafolio de Diseño Web I</p>
        </div>

        <!-- Acceso Rápido Docente Pre-Definido -->
        <div class="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-4 mb-6">
          <span class="text-[11px] font-bold text-indigo-800 uppercase tracking-wider block mb-1">
            🛡️ Rol Docente Pre-Definido
          </span>
          <p class="text-xs text-indigo-700 mb-3">
            El docente titular ya viene configurado en el sistema con credenciales oficiales.
          </p>
          <button 
            id="btn-quick-docente" 
            class="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-indigo-200 flex items-center justify-center gap-2"
          >
            <span>Ingresar como Docente (Ing. Carlos Arana)</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
            </svg>
          </button>
        </div>

        <!-- Formulario Tradicional -->
        <form id="login-form" class="space-y-4">
          <div>
            <label for="login-email" class="block text-xs font-bold text-slate-700 mb-1">Correo Electrónico</label>
            <input 
              type="email" 
              id="login-email" 
              required 
              placeholder="docente@upds.edu.bo o tu correo de estudiante" 
              class="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
            />
          </div>

          <div>
            <label for="login-password" class="block text-xs font-bold text-slate-700 mb-1">Contraseña</label>
            <input 
              type="password" 
              id="login-password" 
              required 
              placeholder="••••••••" 
              class="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
            />
          </div>

          <div id="login-error" class="hidden text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200"></div>

          <button 
            type="submit" 
            class="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold rounded-xl transition-all shadow-lg"
          >
            Entrar al Sistema
          </button>
        </form>

        <div class="mt-6 pt-5 border-t border-slate-100 text-center">
          <p class="text-xs text-slate-500">
            ¿Eres estudiante y aún no tienes cuenta?
          </p>
          <button id="btn-go-register" class="mt-2 text-xs font-bold text-indigo-600 hover:text-indigo-800 underline">
            Registrarme como Estudiante para calificar
          </button>
        </div>
      </div>
    `;

    document.getElementById('btn-quick-docente').addEventListener('click', async () => {
      const res = await api.login('docente@upds.edu.bo', 'docente123');
      if (res.success) {
        this.setCurrentUser(res.user);
      }
    });

    document.getElementById('btn-go-register').addEventListener('click', () => {
      this.currentView = 'register';
      this.render();
    });

    const form = document.getElementById('login-form');
    const errBox = document.getElementById('login-error');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errBox.classList.add('hidden');
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;

      try {
        const res = await api.login(email, password);
        if (res.success) {
          this.setCurrentUser(res.user);
        } else {
          errBox.textContent = res.error || 'Credenciales incorrectas.';
          errBox.classList.remove('hidden');
        }
      } catch (err) {
        errBox.textContent = 'Error al conectar con el servidor backend.';
        errBox.classList.remove('hidden');
      }
    });
  }

  /**
   * 2. Vista de Registro del Estudiante
   */
  renderRegisterView() {
    this.container.innerHTML = `
      <div class="max-w-lg mx-auto bg-white rounded-3xl shadow-xl border border-slate-200 p-8 my-8">
        <div class="text-center mb-6">
          <span class="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            Nuevo Estudiante
          </span>
          <h2 class="text-2xl font-black text-slate-900 mt-2">Registro de Estudiante</h2>
          <p class="text-xs text-slate-500 mt-1">Crea tu cuenta institucional para participar y calificar a tus compañeros</p>
        </div>

        <form id="register-form" class="space-y-4">
          <div>
            <label for="reg-name" class="block text-xs font-bold text-slate-700 mb-1">Nombre Completo <span class="text-rose-500">*</span></label>
            <input 
              type="text" 
              id="reg-name" 
              required 
              placeholder="Ej. Rodrigo Fernández" 
              class="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="reg-code" class="block text-xs font-bold text-slate-700 mb-1">Código Universitario <span class="text-rose-500">*</span></label>
              <input 
                type="text" 
                id="reg-code" 
                required 
                placeholder="UPDS-84920" 
                class="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition-all font-mono"
              />
            </div>
            <div>
              <label for="reg-group" class="block text-xs font-bold text-slate-700 mb-1">Equipo / Grupo <span class="text-rose-500">*</span></label>
              <select 
                id="reg-group" 
                class="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition-all font-medium"
              >
                <option value="Equipo Alpha - E-Commerce">Equipo Alpha - E-Commerce</option>
                <option value="Equipo Beta - Dashboard">Equipo Beta - Dashboard</option>
                <option value="Equipo Gamma - Turismo">Equipo Gamma - Turismo</option>
                <option value="Equipo Delta - Portafolio">Equipo Delta - Portafolio</option>
              </select>
            </div>
          </div>

          <div>
            <label for="reg-email" class="block text-xs font-bold text-slate-700 mb-1">Correo Electrónico <span class="text-rose-500">*</span></label>
            <input 
              type="email" 
              id="reg-email" 
              required 
              placeholder="estudiante@upds.edu.bo" 
              class="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
            />
          </div>

          <div>
            <label for="reg-pass" class="block text-xs font-bold text-slate-700 mb-1">Contraseña <span class="text-rose-500">*</span></label>
            <input 
              type="password" 
              id="reg-pass" 
              required 
              placeholder="Mínimo 6 caracteres" 
              class="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
            />
          </div>

          <div id="register-error" class="hidden text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200"></div>

          <button 
            type="submit" 
            class="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-emerald-200 flex items-center justify-center gap-2"
          >
            <span>Completar Registro e Ingresar</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
            </svg>
          </button>
        </form>

        <div class="mt-6 pt-5 border-t border-slate-100 text-center">
          <button id="btn-back-login" class="text-xs font-bold text-slate-500 hover:text-slate-800">
            ← ¿Ya tienes cuenta? Iniciar Sesión
          </button>
        </div>
      </div>
    `;

    document.getElementById('btn-back-login').addEventListener('click', () => {
      this.currentView = 'login';
      this.render();
    });

    const form = document.getElementById('register-form');
    const errBox = document.getElementById('register-error');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errBox.classList.add('hidden');

      const nombre = document.getElementById('reg-name').value.trim();
      const codigo = document.getElementById('reg-code').value.trim();
      const grupo = document.getElementById('reg-group').value;
      const email = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-pass').value;

      try {
        const res = await api.registerStudent({ nombre, email, password, codigo, grupo });
        if (res.success) {
          // Iniciar sesión automáticamente
          this.setCurrentUser(res.user);
        } else {
          errBox.textContent = res.error || 'No se pudo completar el registro.';
          errBox.classList.remove('hidden');
        }
      } catch (err) {
        errBox.textContent = 'Error al conectar con el servidor.';
        errBox.classList.remove('hidden');
      }
    });
  }

  /**
   * 3. Vista de Docente: Sección de Estudiantes Registrados
   */
  async renderDocenteStudentsView() {
    this.container.innerHTML = `
      <div class="flex items-center justify-center py-16">
        <div class="animate-spin rounded-full h-10 w-10 border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    `;

    try {
      const data = await api.getStudents();
      const students = data.students || [];

      const totalDesktop = students.reduce((acc, s) => acc + s.count_desktop, 0);
      const totalTablet = students.reduce((acc, s) => acc + s.count_tablet, 0);
      const totalMovil = students.reduce((acc, s) => acc + s.count_movil, 0);

      this.container.innerHTML = `
        <!-- Panel del Docente -->
        <section class="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 mb-8 shadow-xl">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div class="flex items-center gap-4">
              <img src="${this.currentUser.avatar}" alt="${this.currentUser.nombre}" class="w-16 h-16 rounded-2xl object-cover ring-4 ring-indigo-500/30 border border-indigo-400" />
              <div>
                <span class="text-xs font-bold text-indigo-400 uppercase tracking-wider">Módulo Docente Oficial</span>
                <h2 class="text-2xl font-black">${this.currentUser.nombre}</h2>
                <p class="text-xs text-slate-300">${this.currentUser.codigo} • Asignatura: Diseño Web I</p>
              </div>
            </div>

            <div class="flex items-center gap-3">
              <span class="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Base de Datos SQLite Activa
              </span>
            </div>
          </div>

          <!-- Métricas Rápidas -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-800">
            <div class="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
              <span class="text-[11px] font-medium text-slate-400 uppercase">Estudiantes Registrados</span>
              <p class="text-2xl font-black text-white mt-1">${students.length}</p>
            </div>
            <div class="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
              <span class="text-[11px] font-medium text-indigo-300 uppercase">💻 Diseños Desktop</span>
              <p class="text-2xl font-black text-indigo-400 mt-1">${totalDesktop}</p>
            </div>
            <div class="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
              <span class="text-[11px] font-medium text-purple-300 uppercase">📱 Diseños Tablet</span>
              <p class="text-2xl font-black text-purple-400 mt-1">${totalTablet}</p>
            </div>
            <div class="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
              <span class="text-[11px] font-medium text-emerald-300 uppercase">📲 Diseños Móvil</span>
              <p class="text-2xl font-black text-emerald-400 mt-1">${totalMovil}</p>
            </div>
          </div>
        </section>

        <!-- SECCIÓN: Estudiantes Registrados -->
        <section class="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
            <div>
              <h3 class="text-lg font-black text-slate-900">Sección: Estudiantes Registrados</h3>
              <p class="text-xs text-slate-500 mt-0.5">
                Haz clic en cualquier estudiante para ingresar a su perfil y cargar las imágenes en las 3 secciones: <strong>Desktop</strong>, <strong>Tablet</strong> y <strong>Móvil</strong>.
              </p>
            </div>
            <span class="text-xs font-bold px-3 py-1.5 bg-slate-100 text-slate-700 rounded-xl self-start sm:self-auto">
              ${students.length} registrados
            </span>
          </div>

          ${students.length === 0 ? `
            <div class="p-12 text-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 max-w-lg mx-auto">
              <div class="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-3 font-bold text-2xl">
                👥
              </div>
              <h4 class="text-base font-bold text-slate-800">No hay estudiantes registrados todavía</h4>
              <p class="text-xs text-slate-500 mt-2 mb-4 leading-relaxed">
                Para que un estudiante aparezca aquí, debe registrarse desde el formulario de registro con su código universitario.
              </p>
              <button id="btn-seed-test-student" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-md">
                + Registrar Estudiante de Prueba Ahora
              </button>
            </div>
          ` : `
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              ${students.map(st => `
                <article class="bg-white rounded-2xl border border-slate-200 hover:border-indigo-400 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
                  <div>
                    <div class="flex items-start justify-between gap-3 mb-4">
                      <img src="${st.avatar}" alt="${st.nombre}" class="w-14 h-14 rounded-2xl object-cover border border-slate-200 group-hover:ring-2 group-hover:ring-indigo-500 transition-all" />
                      <span class="px-2.5 py-1 text-[11px] font-mono font-bold rounded-lg bg-slate-100 text-slate-700">
                        ${st.codigo}
                      </span>
                    </div>

                    <h4 class="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">${st.nombre}</h4>
                    <p class="text-xs text-slate-400 mb-1">${st.email}</p>
                    <span class="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 mb-4">
                      ${st.grupo}
                    </span>

                    <!-- Conteo de Imágenes en las 3 Secciones -->
                    <div class="grid grid-cols-3 gap-1.5 py-3 border-t border-slate-100 text-center">
                      <div class="bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <span class="text-[10px] font-bold text-slate-500 block uppercase">Desktop</span>
                        <span class="text-xs font-black text-indigo-600">${st.count_desktop} img</span>
                      </div>
                      <div class="bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <span class="text-[10px] font-bold text-slate-500 block uppercase">Tablet</span>
                        <span class="text-xs font-black text-purple-600">${st.count_tablet} img</span>
                      </div>
                      <div class="bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <span class="text-[10px] font-bold text-slate-500 block uppercase">Móvil</span>
                        <span class="text-xs font-black text-emerald-600">${st.count_movil} img</span>
                      </div>
                    </div>
                  </div>

                  <!-- Botón para Ingresar al Estudiante -->
                  <div class="mt-4 pt-3 border-t border-slate-100">
                    <button 
                      data-student-id="${st.id}" 
                      class="btn-enter-student w-full py-2.5 px-4 bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                      <span>Ingresar al Estudiante</span>
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                      </svg>
                    </button>
                  </div>
                </article>
              `).join('')}
            </div>
          `}
        </section>
      `;

      // Evento para registrar estudiante de prueba si no hay ninguno
      const seedBtn = document.getElementById('btn-seed-test-student');
      if (seedBtn) {
        seedBtn.addEventListener('click', async () => {
          await api.registerStudent({
            nombre: 'Alejandro Morales',
            email: 'amorales@estudiantes.upds.edu.bo',
            password: 'pass123',
            codigo: 'UPDS-74921',
            grupo: 'Equipo Alpha - E-Commerce'
          });
          this.render();
        });
      }

      // Eventos para ingresar al estudiante
      this.container.querySelectorAll('.btn-enter-student').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = Number(btn.getAttribute('data-student-id'));
          this.currentStudentDetailId = id;
          this.render();
        });
      });

    } catch (err) {
      this.container.innerHTML = `
        <div class="p-8 text-center text-rose-600 bg-rose-50 rounded-2xl border border-rose-200">
          <p class="font-bold">Error al cargar la lista de estudiantes registrados.</p>
          <p class="text-xs mt-1">${err.message}</p>
        </div>
      `;
    }
  }

  /**
   * 4. Vista Detallada del Estudiante: Carga de Imágenes en Desktop, Tablet y Móvil
   */
  async renderStudentDetailView(studentId) {
    this.container.innerHTML = `
      <div class="flex items-center justify-center py-16">
        <div class="animate-spin rounded-full h-10 w-10 border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    `;

    try {
      const data = await api.getStudentDetail(studentId);
      const student = data.student;

      this.container.innerHTML = `
        <!-- Botón Volver y Ficha del Estudiante -->
        <div class="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <button id="btn-back-to-list" class="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-indigo-600 bg-white px-4 py-2 rounded-xl border border-slate-200 hover:border-indigo-300 transition-all self-start">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
            </svg>
            Volver a la lista de estudiantes registrados
          </button>

          <span class="text-xs font-mono text-slate-400">ID Estudiante: #${student.id}</span>
        </div>

        <section class="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8 mb-8">
          <div class="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            <img src="${student.avatar}" alt="${student.nombre}" class="w-20 h-20 rounded-2xl object-cover ring-4 ring-slate-100 border border-slate-200" />
            <div class="text-center sm:text-left flex-1">
              <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h2 class="text-2xl font-black text-slate-900">${student.nombre}</h2>
                <span class="px-3 py-0.5 text-xs font-mono font-bold rounded-full bg-slate-100 text-slate-700">
                  ${student.codigo}
                </span>
                <span class="px-3 py-0.5 text-xs font-bold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                  ${student.grupo}
                </span>
              </div>
              <p class="text-xs text-slate-500 mt-1">${student.email} • Registrado el ${new Date(student.created_at).toLocaleDateString('es-BO')}</p>
              <p class="text-xs text-slate-600 mt-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                📌 Carga las capturas o maquetas responsive del proyecto del estudiante en las 3 secciones siguientes: <strong>Desktop</strong>, <strong>Tablet</strong> y <strong>Móvil</strong>.
              </p>
            </div>
          </div>
        </section>

        <!-- LAS TRES SECCIONES DE IMÁGENES -->
        <div class="space-y-8">
          
          <!-- SECCIÓN 1: DESKTOP -->
          <section class="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
            <div class="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg">
                  💻
                </div>
                <div>
                  <h3 class="text-lg font-black text-slate-900">1. Desktop (Escritorio)</h3>
                  <p class="text-xs text-slate-500">Resoluciones >= 1024px (Maquetación completa, menús expandidos y Grid)</p>
                </div>
              </div>
              <span class="px-3 py-1 bg-indigo-50 text-indigo-700 font-bold text-xs rounded-xl border border-indigo-200">
                ${student.imagenes.desktop.length} imágenes
              </span>
            </div>

            <!-- Uploader Desktop -->
            ${this.renderUploadZone('desktop', student.id)}

            <!-- Galería Desktop -->
            <div class="mt-6">
              ${this.renderImageGallery(student.imagenes.desktop, 'desktop')}
            </div>
          </section>

          <!-- SECCIÓN 2: TABLET -->
          <section class="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
            <div class="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-lg">
                  📱
                </div>
                <div>
                  <h3 class="text-lg font-black text-slate-900">2. Tablet (Tableta)</h3>
                  <p class="text-xs text-slate-500">Resoluciones entre 768px y 1023px (Adaptación fluida de columnas y media queries)</p>
                </div>
              </div>
              <span class="px-3 py-1 bg-purple-50 text-purple-700 font-bold text-xs rounded-xl border border-purple-200">
                ${student.imagenes.tablet.length} imágenes
              </span>
            </div>

            <!-- Uploader Tablet -->
            ${this.renderUploadZone('tablet', student.id)}

            <!-- Galería Tablet -->
            <div class="mt-6">
              ${this.renderImageGallery(student.imagenes.tablet, 'tablet')}
            </div>
          </section>

          <!-- SECCIÓN 3: MÓVIL -->
          <section class="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
            <div class="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg">
                  📲
                </div>
                <div>
                  <h3 class="text-lg font-black text-slate-900">3. Móvil (Smartphones)</h3>
                  <p class="text-xs text-slate-500">Resoluciones < 768px (Mobile First, menús hamburguesa y flujo vertical)</p>
                </div>
              </div>
              <span class="px-3 py-1 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-xl border border-emerald-200">
                ${student.imagenes.movil.length} imágenes
              </span>
            </div>

            <!-- Uploader Móvil -->
            ${this.renderUploadZone('movil', student.id)}

            <!-- Galería Móvil -->
            <div class="mt-6">
              ${this.renderImageGallery(student.imagenes.movil, 'movil')}
            </div>
          </section>

        </div>
      `;

      // Evento Volver
      document.getElementById('btn-back-to-list').addEventListener('click', () => {
        this.currentStudentDetailId = null;
        this.render();
      });

      // Bind a los inputs de subida de imágenes
      this.bindUploadEvents(student.id);

      // Bind a las acciones de las imágenes (Ver y Eliminar)
      this.bindImageActions();

    } catch (err) {
      this.container.innerHTML = `
        <div class="p-8 text-center text-rose-600 bg-rose-50 rounded-2xl border border-rose-200">
          <p class="font-bold">Error al cargar el detalle del estudiante.</p>
          <p class="text-xs mt-1">${err.message}</p>
        </div>
      `;
    }
  }

  /**
   * Componente UI: Zona de subida de archivos (Desktop, Tablet, Móvil)
   */
  renderUploadZone(seccion, studentId) {
    const labels = {
      desktop: { color: 'indigo', title: 'Cargar Imagen Desktop', hint: 'Captura en resolución de escritorio (ej. 1920x1080 o 1440x900)' },
      tablet: { color: 'purple', title: 'Cargar Imagen Tablet', hint: 'Captura en resolución de tableta (ej. iPad 768x1024)' },
      movil: { color: 'emerald', title: 'Cargar Imagen Móvil', hint: 'Captura en resolución móvil (ej. iPhone 375x812 o 414x896)' }
    };
    const conf = labels[seccion];

    return `
      <div class="border-2 border-dashed border-slate-200 hover:border-${conf.color}-500 rounded-2xl p-6 text-center bg-slate-50/60 hover:bg-${conf.color}-50/30 transition-all">
        <input 
          type="file" 
          id="file-input-${seccion}" 
          accept="image/png, image/jpeg, image/webp, image/svg+xml" 
          class="hidden" 
        />
        <label for="file-input-${seccion}" class="cursor-pointer block">
          <div class="w-12 h-12 bg-white rounded-2xl shadow-sm text-slate-700 flex items-center justify-center mx-auto mb-2 border border-slate-200">
            <svg class="w-6 h-6 text-${conf.color}-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
            </svg>
          </div>
          <span class="text-xs font-bold text-slate-800 block">${conf.title}</span>
          <span class="text-[11px] text-slate-400 mt-1 block">${conf.hint}</span>
          <span class="inline-block mt-3 px-3 py-1 bg-white text-xs font-bold text-slate-700 rounded-lg border border-slate-200 shadow-xs hover:border-slate-400">
            Seleccionar archivo PNG, JPG o WEBP
          </span>
        </label>
        <div id="upload-status-${seccion}" class="hidden mt-3 text-xs font-bold"></div>
      </div>
    `;
  }

  /**
   * Componente UI: Galería de imágenes cargadas para una sección
   */
  renderImageGallery(images, seccion) {
    if (!images || images.length === 0) {
      return `
        <p class="text-xs text-slate-400 italic text-center py-4 bg-slate-50/40 rounded-xl">
          No hay imágenes cargadas en la sección ${seccion.toUpperCase()} aún.
        </p>
      `;
    }

    return `
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        ${images.map(img => `
          <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all group flex flex-col justify-between">
            <div class="relative bg-slate-100 aspect-video overflow-hidden cursor-pointer btn-view-image" data-img-url="/${img.ruta_archivo}" data-img-title="${img.nombre_archivo}">
              <img 
                src="/${img.ruta_archivo}" 
                alt="${img.nombre_archivo}" 
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
              />
              <div class="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7"></path>
                </svg>
                Ver Pantalla Completa
              </div>
            </div>

            <div class="p-3">
              <div class="flex items-center justify-between text-xs mb-1">
                <span class="font-bold text-slate-800 truncate" title="${img.nombre_archivo}">${img.nombre_archivo}</span>
              </div>
              <div class="flex items-center justify-between text-[10px] text-slate-400">
                <span>${(img.tamano_bytes / 1024).toFixed(1)} KB</span>
                <span>${new Date(img.created_at).toLocaleDateString('es-BO')}</span>
              </div>
              <div class="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <button 
                  class="btn-view-image text-[11px] font-bold text-indigo-600 hover:text-indigo-800" 
                  data-img-url="/${img.ruta_archivo}" 
                  data-img-title="${img.nombre_archivo}"
                >
                  Ver
                </button>
                <button 
                  class="btn-delete-image text-[11px] font-bold text-rose-600 hover:text-rose-800" 
                  data-img-id="${img.id}"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  /**
   * Enlazar eventos de subida de imágenes para Desktop, Tablet y Móvil
   */
  bindUploadEvents(studentId) {
    ['desktop', 'tablet', 'movil'].forEach(seccion => {
      const input = document.getElementById(`file-input-${seccion}`);
      const statusBox = document.getElementById(`upload-status-${seccion}`);

      if (!input) return;

      input.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        statusBox.className = 'mt-3 text-xs font-bold text-indigo-600 block animate-pulse';
        statusBox.textContent = `Subiendo imagen para ${seccion.toUpperCase()}...`;

        try {
          const base64Data = await this.fileToBase64(file);
          const res = await api.uploadImage(studentId, {
            seccion,
            filename: file.name,
            base64Data,
            titulo: `${seccion.toUpperCase()} - ${file.name}`
          });

          if (res.success) {
            statusBox.className = 'mt-3 text-xs font-bold text-emerald-600 block';
            statusBox.textContent = '¡Imagen guardada con éxito en el servidor!';
            setTimeout(() => {
              this.renderStudentDetailView(studentId);
            }, 500);
          } else {
            statusBox.className = 'mt-3 text-xs font-bold text-rose-600 block';
            statusBox.textContent = res.error || 'Error al guardar la imagen.';
          }
        } catch (err) {
          statusBox.className = 'mt-3 text-xs font-bold text-rose-600 block';
          statusBox.textContent = 'Error al procesar la imagen.';
        }
      });
    });
  }

  /**
   * Enlazar botones de visualización y eliminación de imágenes
   */
  bindImageActions() {
    this.container.querySelectorAll('.btn-view-image').forEach(btn => {
      btn.addEventListener('click', () => {
        const url = btn.getAttribute('data-img-url');
        const title = btn.getAttribute('data-img-title');
        this.openLightbox(url, title);
      });
    });

    this.container.querySelectorAll('.btn-delete-image').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-img-id');
        if (confirm('¿Estás seguro de que deseas eliminar esta imagen de la sección?')) {
          await api.deleteImage(id);
          this.renderStudentDetailView(this.currentStudentDetailId);
        }
      });
    });
  }

  openLightbox(url, title) {
    if (!this.lightbox) return;
    this.lightboxImg.src = url;
    this.lightboxTitle.textContent = title || 'Vista de Imagen';
    this.lightbox.classList.remove('hidden');
  }

  fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
      reader.readAsDataURL(file);
    });
  }

  /**
   * 5. Vista del Estudiante (Dashboard una vez registrado)
   */
  async renderStudentDashboardView() {
    this.container.innerHTML = `
      <div class="flex items-center justify-center py-16">
        <div class="animate-spin rounded-full h-10 w-10 border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    `;

    const data = await api.getStudentDetail(this.currentUser.id);
    const student = data.student || this.currentUser;
    const imgs = student.imagenes || { desktop: [], tablet: [], movil: [] };

    this.container.innerHTML = `
      <section class="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8 mb-8">
        <div class="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <img src="${this.currentUser.avatar}" alt="${this.currentUser.nombre}" class="w-20 h-20 rounded-2xl object-cover ring-4 ring-emerald-50 border border-emerald-400" />
          <div class="text-center sm:text-left flex-1">
            <span class="px-2.5 py-0.5 text-xs font-bold rounded-full bg-emerald-100 text-emerald-800">
              Estudiante Registrado
            </span>
            <h2 class="text-2xl font-black text-slate-900 mt-1">${this.currentUser.nombre}</h2>
            <p class="text-xs text-slate-500 font-mono">${this.currentUser.codigo} • ${this.currentUser.email}</p>
            <p class="text-xs font-semibold text-indigo-600 mt-1">${this.currentUser.grupo}</p>

            <div class="mt-4 p-4 bg-indigo-50/60 rounded-2xl border border-indigo-100 text-xs text-indigo-900">
              🎉 <strong>¡Registro completado!</strong> Ya eres parte oficial del sistema. El docente puede revisar tus maquetas en las 3 secciones (Desktop, Tablet y Móvil). En la siguiente etapa podrás evaluar a tus compañeros de equipo con la rúbrica interactiva.
            </div>
          </div>
        </div>
      </section>

      <!-- Resumen de las 3 secciones de diseño del estudiante -->
      <section class="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
        <h3 class="text-lg font-black text-slate-900 mb-2">Tus Entregas de Diseño Web</h3>
        <p class="text-xs text-slate-500 mb-6">Estado de las 3 secciones evaluables de tu proyecto.</p>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="p-5 bg-slate-50 rounded-2xl border border-slate-200">
            <div class="flex items-center justify-between mb-3">
              <span class="text-xs font-bold text-slate-700">💻 Desktop</span>
              <span class="text-xs font-bold px-2 py-0.5 rounded-lg ${imgs.desktop.length > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                ${imgs.desktop.length} subidas
              </span>
            </div>
            ${this.renderImageGallery(imgs.desktop, 'desktop')}
          </div>

          <div class="p-5 bg-slate-50 rounded-2xl border border-slate-200">
            <div class="flex items-center justify-between mb-3">
              <span class="text-xs font-bold text-slate-700">📱 Tablet</span>
              <span class="text-xs font-bold px-2 py-0.5 rounded-lg ${imgs.tablet.length > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                ${imgs.tablet.length} subidas
              </span>
            </div>
            ${this.renderImageGallery(imgs.tablet, 'tablet')}
          </div>

          <div class="p-5 bg-slate-50 rounded-2xl border border-slate-200">
            <div class="flex items-center justify-between mb-3">
              <span class="text-xs font-bold text-slate-700">📲 Móvil</span>
              <span class="text-xs font-bold px-2 py-0.5 rounded-lg ${imgs.movil.length > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                ${imgs.movil.length} subidas
              </span>
            </div>
            ${this.renderImageGallery(imgs.movil, 'movil')}
          </div>
        </div>
      </section>
    `;

    this.bindImageActions();
  }
}

// Inicializar al cargar
document.addEventListener('DOMContentLoaded', () => {
  new WebApp();
});

