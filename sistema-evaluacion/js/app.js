/**
 * Orquestador Principal de la Aplicación (App Controller)
 * Administra el selector de roles, sincronización de vistas y estado global.
 */

import { storage } from './storage.js';
import { renderStudentView } from './student.js';
import { renderAdminView } from './admin.js';

class AppController {
  constructor() {
    this.mainContainer = document.getElementById('app-main-content');
    this.userSelect = document.getElementById('user-selector');
    this.activeUserBadge = document.getElementById('active-user-badge');
    this.activeUserAvatar = document.getElementById('active-user-avatar');
    this.activeUserName = document.getElementById('active-user-name');
    this.activeUserRoleText = document.getElementById('active-user-role');
    this.rubricModalBtn = document.getElementById('btn-show-rubric');
    this.rubricModal = document.getElementById('global-rubric-modal');
    this.closeRubricBtn = document.getElementById('btn-close-global-rubric');

    this.init();
  }

  init() {
    this.populateUserSelector();
    this.bindEvents();
    this.renderCurrentView();
  }

  populateUserSelector() {
    const users = storage.getUsers();
    const activeUser = storage.getActiveUser();

    this.userSelect.innerHTML = `
      <optgroup label="Administrador / Docente">
        ${users.filter(u => u.rol === 'admin').map(u => `
          <option value="${u.id}" ${u.id === activeUser.id ? 'selected' : ''}>
            🛡️ ${u.nombre} (Docente Titular)
          </option>
        `).join('')}
      </optgroup>
      <optgroup label="Estudiantes (Equipo Alpha - E-commerce)">
        ${users.filter(u => u.grupoId === 'g1').map(u => `
          <option value="${u.id}" ${u.id === activeUser.id ? 'selected' : ''}>
            🎓 ${u.nombre} (${u.rolEquipo})
          </option>
        `).join('')}
      </optgroup>
      <optgroup label="Estudiantes (Equipo Beta - Dashboard)">
        ${users.filter(u => u.grupoId === 'g2').map(u => `
          <option value="${u.id}" ${u.id === activeUser.id ? 'selected' : ''}>
            🎓 ${u.nombre} (${u.rolEquipo})
          </option>
        `).join('')}
      </optgroup>
      <optgroup label="Estudiantes (Equipo Gamma - Turismo)">
        ${users.filter(u => u.grupoId === 'g3').map(u => `
          <option value="${u.id}" ${u.id === activeUser.id ? 'selected' : ''}>
            🎓 ${u.nombre} (${u.rolEquipo})
          </option>
        `).join('')}
      </optgroup>
    `;
  }

  updateHeaderProfile(user) {
    this.activeUserAvatar.src = user.avatar;
    this.activeUserName.textContent = user.nombre;
    
    if (user.rol === 'admin') {
      this.activeUserBadge.className = 'px-2.5 py-0.5 text-xs font-bold rounded-full bg-slate-900 text-white';
      this.activeUserBadge.textContent = 'Docente / Admin';
      this.activeUserRoleText.textContent = user.cargo;
    } else {
      const group = storage.getGroupById(user.grupoId);
      this.activeUserBadge.className = 'px-2.5 py-0.5 text-xs font-semibold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200';
      this.activeUserBadge.textContent = 'Estudiante';
      this.activeUserRoleText.textContent = `${user.rolEquipo} (${group ? group.nombre : ''})`;
    }
  }

  bindEvents() {
    this.userSelect.addEventListener('change', (e) => {
      const newUserId = e.target.value;
      storage.setActiveUser(newUserId);
      this.renderCurrentView();
    });

    // Modal de Rúbrica Global
    if (this.rubricModalBtn && this.rubricModal && this.closeRubricBtn) {
      this.rubricModalBtn.addEventListener('click', () => {
        this.renderGlobalRubricContent();
        this.rubricModal.classList.remove('hidden');
      });

      this.closeRubricBtn.addEventListener('click', () => {
        this.rubricModal.classList.add('hidden');
      });

      this.rubricModal.addEventListener('click', (e) => {
        if (e.target === this.rubricModal) {
          this.rubricModal.classList.add('hidden');
        }
      });
    }
  }

  renderGlobalRubricContent() {
    const rubric = storage.getRubric();
    const container = document.getElementById('global-rubric-body');
    if (!container) return;

    container.innerHTML = `
      <div class="mb-6">
        <h3 class="text-xl font-bold text-slate-900">${rubric.titulo}</h3>
        <p class="text-xs text-slate-500 mt-1">${rubric.descripcion}</p>
        <span class="inline-block mt-2 px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-lg border border-indigo-200">
          Escala de evaluación: 1.0 a 5.0 (Ponderada al 100%)
        </span>
      </div>

      <div class="space-y-5">
        ${rubric.criterios.map(crit => `
          <div class="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div class="flex items-center justify-between mb-2">
              <h4 class="text-sm font-bold text-slate-800">${crit.nombre}</h4>
              <span class="text-xs font-bold text-indigo-600 bg-white px-2.5 py-0.5 rounded-md border border-slate-200">
                Ponderación: ${crit.peso}%
              </span>
            </div>
            <p class="text-xs text-slate-600 mb-3">${crit.descripcion}</p>
            
            <div class="grid grid-cols-1 sm:grid-cols-5 gap-2 text-[11px]">
              ${[1, 2, 3, 4, 5].map(v => `
                <div class="bg-white p-2 rounded-lg border border-slate-200 flex flex-col justify-between">
                  <div class="font-bold text-indigo-600 mb-1">Nivel ${v}</div>
                  <div class="text-slate-500 leading-tight">${crit.descriptores[v]}</div>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  renderCurrentView() {
    const activeUser = storage.getActiveUser();
    this.updateHeaderProfile(activeUser);

    this.mainContainer.innerHTML = '';

    if (activeUser.rol === 'admin') {
      renderAdminView(this.mainContainer, () => this.renderCurrentView());
    } else {
      renderStudentView(this.mainContainer, () => this.renderCurrentView());
    }
  }
}

// Inicializar la app al cargar el DOM
document.addEventListener('DOMContentLoaded', () => {
  new AppController();
});

