/**
 * Módulo de Interfaz y Gestión del Administrador (Docente / Coordinador)
 * Monitoreo de calificaciones, auditoría de evaluadores, métricas de avance y exportación.
 */

import { storage } from './storage.js';

export function renderAdminView(container, onUpdate) {
  const adminUser = storage.getActiveUser();
  const metrics = storage.getAdminMetrics();
  const groups = storage.getGroups();
  const rubric = storage.getRubric();

  let selectedGroupId = 'all';
  let searchTerm = '';

  function getFilteredStudents() {
    return metrics.studentSummaries.filter(st => {
      const matchGroup = selectedGroupId === 'all' || st.grupoId === selectedGroupId;
      const matchSearch = searchTerm === '' || 
        st.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        st.codigo.toLowerCase().includes(searchTerm.toLowerCase());
      return matchGroup && matchSearch;
    });
  }

  function render() {
    const filteredStudents = getFilteredStudents();

    container.innerHTML = `
      <!-- Cabecera del Panel de Control -->
      <section class="bg-slate-900 text-white rounded-2xl p-6 md:p-8 mb-8 shadow-lg">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div class="flex items-center gap-4">
            <img 
              src="${adminUser.avatar}" 
              alt="${adminUser.nombre}" 
              class="w-16 h-16 rounded-full object-cover ring-4 ring-indigo-500/30 border-2 border-indigo-400"
            />
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-2xl font-black">${adminUser.nombre}</h2>
                <span class="px-2.5 py-0.5 text-xs font-bold rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                  Administrador
                </span>
              </div>
              <p class="text-sm text-slate-300">${adminUser.cargo}</p>
              <p class="text-xs text-indigo-400 font-mono mt-0.5">${adminUser.email}</p>
            </div>
          </div>

          <!-- Acciones Rápidas -->
          <div class="flex flex-wrap items-center gap-3">
            <button 
              id="btn-export-csv" 
              class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
              Exportar Calificaciones (CSV)
            </button>

            <button 
              id="btn-reset-data" 
              class="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold rounded-xl border border-slate-700 transition-all flex items-center gap-2"
              title="Restablece las evaluaciones y datos a la configuración inicial"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
              </svg>
              Reiniciar Datos
            </button>
          </div>
        </div>

        <!-- Tarjetas de Métricas Globales (KPIs) -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-800">
          <div class="bg-slate-800/60 rounded-xl p-4 border border-slate-700/50">
            <span class="text-xs font-medium text-slate-400 uppercase tracking-wider">Estudiantes</span>
            <p class="text-2xl font-black text-white mt-1">${metrics.totalStudents}</p>
            <span class="text-[11px] text-slate-400">${metrics.totalGroups} equipos de proyecto</span>
          </div>

          <div class="bg-slate-800/60 rounded-xl p-4 border border-slate-700/50">
            <span class="text-xs font-medium text-slate-400 uppercase tracking-wider">Avance Global</span>
            <div class="flex items-baseline gap-2 mt-1">
              <span class="text-2xl font-black text-indigo-400">${metrics.progressPercent}%</span>
              <span class="text-xs text-slate-400">(${metrics.completedEvaluations}/${metrics.totalExpectedEvaluations})</span>
            </div>
            <div class="w-full bg-slate-700 rounded-full h-1.5 mt-2 overflow-hidden">
              <div class="bg-indigo-500 h-1.5 rounded-full" style="width: ${metrics.progressPercent}%"></div>
            </div>
          </div>

          <div class="bg-slate-800/60 rounded-xl p-4 border border-slate-700/50">
            <span class="text-xs font-medium text-slate-400 uppercase tracking-wider">Promedio del Curso</span>
            <p class="text-2xl font-black text-emerald-400 mt-1">${metrics.averageScore} <span class="text-sm font-normal text-slate-400">/ 5.0</span></p>
            <span class="text-[11px] text-slate-400">Escala de 1.0 a 5.0</span>
          </div>

          <div class="bg-slate-800/60 rounded-xl p-4 border border-slate-700/50">
            <span class="text-xs font-medium text-slate-400 uppercase tracking-wider">Rúbrica Activa</span>
            <p class="text-sm font-bold text-white mt-1 truncate" title="${rubric.titulo}">${rubric.titulo}</p>
            <span class="text-[11px] text-indigo-300 font-medium">${rubric.criterios.length} criterios ponderados</span>
          </div>
        </div>
      </section>

      <!-- Barra de Filtros y Búsqueda -->
      <section class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div class="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <label for="filter-group" class="text-xs font-bold text-slate-700 uppercase tracking-wider">Filtrar por Equipo:</label>
          <select 
            id="filter-group" 
            class="text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 font-medium focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 outline-none"
          >
            <option value="all" ${selectedGroupId === 'all' ? 'selected' : ''}>Todos los Equipos (${metrics.totalStudents} estudiantes)</option>
            ${groups.map(g => `
              <option value="${g.id}" ${selectedGroupId === g.id ? 'selected' : ''}>${g.nombre}</option>
            `).join('')}
          </select>
        </div>

        <div class="relative w-full md:w-72">
          <input 
            type="text" 
            id="search-input" 
            placeholder="Buscar por estudiante o código..." 
            value="${searchTerm}"
            class="w-full text-sm pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 outline-none"
          />
          <svg class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
        </div>
      </section>

      <!-- Tabla de Gestión de Calificaciones -->
      <section class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
        <div class="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 class="text-base font-bold text-slate-800">Matriz de Calificaciones y Participación</h3>
            <p class="text-xs text-slate-500">Supervisión en tiempo real de calificaciones emitidas y recibidas por estudiante.</p>
          </div>
          <span class="text-xs font-semibold px-2.5 py-1 bg-slate-100 rounded-lg text-slate-600">
            Mostrando ${filteredStudents.length} estudiantes
          </span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <th class="py-3.5 px-4">Estudiante</th>
                <th class="py-3.5 px-4">Equipo / Proyecto</th>
                <th class="py-3.5 px-4 text-center">Evaluó a sus Pares</th>
                <th class="py-3.5 px-4 text-center">Evaluaciones Recibidas</th>
                <th class="py-3.5 px-4 text-center">Promedio Recibido</th>
                <th class="py-3.5 px-4 text-center">Estado</th>
                <th class="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-sm">
              ${filteredStudents.length === 0 ? `
                <tr>
                  <td colspan="7" class="py-8 text-center text-slate-400">
                    No se encontraron estudiantes con los filtros aplicados.
                  </td>
                </tr>
              ` : filteredStudents.map(st => {
                const isFullyEvaluated = st.evalsReceivedCount >= st.peersCount;
                const hasPendingToSend = st.evalsSubmittedCount < st.peersCount;

                return `
                  <tr class="hover:bg-slate-50/50 transition-colors">
                    <!-- Datos del Estudiante -->
                    <td class="py-4 px-4">
                      <div class="flex items-center gap-3">
                        <img src="${st.avatar}" alt="${st.nombre}" class="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0" />
                        <div>
                          <div class="font-bold text-slate-800">${st.nombre}</div>
                          <div class="text-xs text-slate-400 font-mono">${st.codigo}</div>
                        </div>
                      </div>
                    </td>

                    <!-- Equipo -->
                    <td class="py-4 px-4">
                      <span class="inline-block px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700">
                        ${st.grupoNombre}
                      </span>
                    </td>

                    <!-- Evaluaciones Emitidas -->
                    <td class="py-4 px-4 text-center">
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${st.hasCompletedAll 
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                        : 'bg-amber-50 text-amber-700 border border-amber-200'}">
                        ${st.evalsSubmittedCount} / ${st.peersCount}
                      </span>
                    </td>

                    <!-- Evaluaciones Recibidas -->
                    <td class="py-4 px-4 text-center">
                      <span class="text-xs font-semibold text-slate-700">
                        ${st.evalsReceivedCount} de ${st.peersCount}
                      </span>
                    </td>

                    <!-- Promedio Recibido -->
                    <td class="py-4 px-4 text-center">
                      ${st.averageReceived !== null ? `
                        <span class="inline-block px-3 py-1 rounded-full text-xs font-black ${
                          st.averageReceived >= 4.0 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : st.averageReceived >= 3.0 
                              ? 'bg-amber-100 text-amber-800' 
                              : 'bg-rose-100 text-rose-800'
                        }">
                          ${st.averageReceived.toFixed(2)} / 5.0
                        </span>
                      ` : `
                        <span class="text-xs text-slate-400 italic">Sin evaluar</span>
                      `}
                    </td>

                    <!-- Estado -->
                    <td class="py-4 px-4 text-center">
                      ${hasPendingToSend ? `
                        <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                          Debe evaluar
                        </span>
                      ` : `
                        <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          Al día
                        </span>
                      `}
                    </td>

                    <!-- Acciones -->
                    <td class="py-4 px-4 text-right">
                      <button 
                        data-audit-id="${st.id}" 
                        class="btn-audit text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1.5"
                      >
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                        </svg>
                        Ver Auditoría
                      </button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <!-- Modal de Auditoría Docente / Administrador -->
      <div id="admin-modal-backdrop" class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4 overflow-y-auto">
        <div id="admin-modal-content" class="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 md:p-8 relative">
          <!-- Contenido inyectado por openAuditModal -->
        </div>
      </div>
    `;

    // Bind de Filtros y Búsqueda
    const groupSelect = container.querySelector('#filter-group');
    groupSelect.addEventListener('change', (e) => {
      selectedGroupId = e.target.value;
      render();
    });

    const searchInput = container.querySelector('#search-input');
    searchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value;
      render();
    });

    // Exportar CSV
    container.querySelector('#btn-export-csv').addEventListener('click', () => {
      exportToCSV(metrics.studentSummaries, rubric);
    });

    // Reiniciar Datos
    container.querySelector('#btn-reset-data').addEventListener('click', () => {
      if (confirm('¿Deseas reiniciar los datos a la configuración inicial de prueba?')) {
        storage.resetData();
        if (onUpdate) onUpdate();
      }
    });

    // Modal de Auditoría
    const modalBackdrop = container.querySelector('#admin-modal-backdrop');
    const modalContent = container.querySelector('#admin-modal-content');

    container.querySelectorAll('.btn-audit').forEach(btn => {
      btn.addEventListener('click', () => {
        const studentId = btn.getAttribute('data-audit-id');
        const studentSummary = metrics.studentSummaries.find(s => s.id === studentId);
        if (studentSummary) {
          openAuditModal(studentSummary, rubric, modalBackdrop, modalContent);
        }
      });
    });
  }

  render();
}

/**
 * Modal de Auditoría detallada para el Administrador
 * Revela la identidad de cada evaluador, notas por criterio y comentarios completos.
 */
function openAuditModal(studentSummary, rubric, backdrop, modalContent) {
  const allEvaluations = storage.getEvaluations();
  const evalsReceived = allEvaluations.filter(e => e.evaluadoId === studentSummary.id);

  modalContent.innerHTML = `
    <!-- Header del Modal -->
    <div class="flex items-start justify-between pb-4 border-b border-slate-100">
      <div class="flex items-center gap-4">
        <img 
          src="${studentSummary.avatar}" 
          alt="${studentSummary.nombre}" 
          class="w-14 h-14 rounded-full object-cover ring-2 ring-indigo-500"
        />
        <div>
          <span class="text-xs font-bold text-indigo-600 uppercase tracking-wider">Auditoría de Calificaciones</span>
          <h3 class="text-xl font-bold text-slate-900">${studentSummary.nombre}</h3>
          <p class="text-xs text-slate-500">${studentSummary.codigo} • ${studentSummary.grupoNombre}</p>
        </div>
      </div>
      <button id="btn-close-audit" class="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
        </svg>
      </button>
    </div>

    <!-- Resumen de Nota Final -->
    <div class="my-6 p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
      <div>
        <span class="text-xs font-semibold text-slate-500 uppercase">Calificación Ponderada Final</span>
        <p class="text-xs text-slate-400 mt-0.5">Media aritmética de las evaluaciones recibidas</p>
      </div>
      <div class="text-right">
        <span class="text-3xl font-black ${studentSummary.averageReceived >= 4.0 ? 'text-emerald-600' : 'text-indigo-600'}">
          ${studentSummary.averageReceived !== null ? studentSummary.averageReceived.toFixed(2) : 'N/A'}
        </span>
        <span class="text-sm font-bold text-slate-400"> / 5.0</span>
      </div>
    </div>

    <!-- Lista de Evaluaciones Recibidas (Desglose de Evaluadores) -->
    <div class="space-y-4">
      <h4 class="text-sm font-bold text-slate-800 flex items-center gap-2">
        <svg class="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
        </svg>
        Desglose de Evaluaciones Recibidas (${evalsReceived.length})
      </h4>

      ${evalsReceived.length === 0 ? `
        <div class="p-8 text-center text-slate-400 bg-slate-50 rounded-xl border border-slate-200 text-sm">
          Este estudiante aún no ha recibido evaluaciones de sus compañeros.
        </div>
      ` : evalsReceived.map(ev => {
        const evaluador = storage.getUserById(ev.evaluadorId);

        return `
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div class="flex items-center justify-between pb-3 border-b border-slate-100">
              <div class="flex items-center gap-3">
                <img src="${evaluador ? evaluador.avatar : ''}" alt="${evaluador ? evaluador.nombre : 'Usuario'}" class="w-9 h-9 rounded-full object-cover border" />
                <div>
                  <h5 class="text-sm font-bold text-slate-800">Evaluado por: <span class="text-indigo-600">${evaluador ? evaluador.nombre : 'Compañero'}</span></h5>
                  <span class="text-xs text-slate-400">${new Date(ev.fecha).toLocaleString('es-BO')}</span>
                </div>
              </div>
              <span class="px-3 py-1 rounded-full text-xs font-black bg-indigo-50 text-indigo-700 border border-indigo-200">
                Puntaje: ${ev.notaCalculada.toFixed(2)} / 5.0
              </span>
            </div>

            <!-- Tabla de Calificaciones por Criterio -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
              ${rubric.criterios.map(crit => `
                <div class="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
                  <div class="text-[10px] font-bold text-slate-500 uppercase truncate" title="${crit.nombre}">${crit.nombre}</div>
                  <div class="text-base font-black text-slate-800 mt-1">${ev.calificaciones[crit.id] || 0} <span class="text-xs font-normal text-slate-400">/ 5</span></div>
                  <div class="text-[10px] text-indigo-500 font-semibold">${crit.peso}% peso</div>
                </div>
              `).join('')}
            </div>

            <!-- Comentario Emitido -->
            <div class="text-xs text-slate-600 bg-slate-50/80 p-3 rounded-xl border border-slate-100 italic">
              <strong class="text-slate-700 not-italic">Feedback cualitativo:</strong> "${ev.comentario}"
            </div>
          </div>
        `;
      }).join('')}
    </div>

    <!-- Botón de Cierre -->
    <div class="mt-6 pt-4 border-t border-slate-100 flex justify-end">
      <button 
        id="btn-close-audit-footer" 
        class="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition-all"
      >
        Cerrar Auditoría
      </button>
    </div>
  `;

  const closeModal = () => backdrop.classList.add('hidden');
  modalContent.querySelector('#btn-close-audit').addEventListener('click', closeModal);
  modalContent.querySelector('#btn-close-audit-footer').addEventListener('click', closeModal);
  backdrop.classList.remove('hidden');
}

/**
 * Exporta las notas a un archivo CSV compatible con Excel y hojas de cálculo
 */
function exportToCSV(students, rubric) {
  const headers = ['Codigo', 'Estudiante', 'Email', 'Equipo', 'Evaluaciones_Emitidas', 'Evaluaciones_Recibidas', 'Nota_Final_Pares'];
  
  const rows = students.map(st => [
    `"${st.codigo}"`,
    `"${st.nombre}"`,
    `"${st.email}"`,
    `"${st.grupoNombre}"`,
    `"${st.evalsSubmittedCount} de ${st.peersCount}"`,
    `"${st.evalsReceivedCount} de ${st.peersCount}"`,
    st.averageReceived !== null ? st.averageReceived.toFixed(2) : 'Sin_Evaluar'
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `calificaciones_evaluacion_pares_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

