/**
 * Módulo de Interfaz y Lógica del Estudiante
 * Permite evaluar a compañeros de equipo con rúbrica interactiva y ver el feedback recibido.
 */

import { storage } from './storage.js';

export function renderStudentView(container, onUpdate) {
  const currentStudent = storage.getActiveUser();
  const group = storage.getGroupById(currentStudent.grupoId);
  const peers = storage.getPeersForStudent(currentStudent.id);
  const rubric = storage.getRubric();
  const feedback = storage.getFeedbackReceived(currentStudent.id);

  const completedCount = peers.filter(p => p.yaEvaluado).length;
  const totalPeers = peers.length;
  const progressPercent = totalPeers > 0 ? Math.round((completedCount / totalPeers) * 100) : 0;

  container.innerHTML = `
    <!-- Perfil del Estudiante y Grupo -->
    <section class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8 transition-all">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div class="flex items-center gap-4">
          <div class="relative">
            <img 
              src="${currentStudent.avatar}" 
              alt="${currentStudent.nombre}" 
              class="w-16 h-16 rounded-full object-cover ring-4 ring-indigo-50 border-2 border-indigo-600"
            />
            <span class="absolute bottom-0 right-0 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full"></span>
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h2 class="text-xl font-bold text-slate-800">${currentStudent.nombre}</h2>
              <span class="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                Estudiante
              </span>
            </div>
            <p class="text-sm text-slate-500">${currentStudent.email} • <span class="font-mono text-xs">${currentStudent.codigo}</span></p>
            <p class="text-sm font-medium text-slate-700 mt-1">
              <span class="text-indigo-600 font-semibold">${currentStudent.rolEquipo}</span> en 
              <span class="font-bold text-slate-900">${group ? group.nombre : 'Sin grupo'}</span>
            </p>
          </div>
        </div>

        <!-- Tarjeta del Proyecto Asignado -->
        <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 md:max-w-md">
          <div class="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            <svg class="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
            </svg>
            Proyecto del Equipo
          </div>
          <h3 class="text-sm font-bold text-slate-800">${group ? group.proyecto : 'No asignado'}</h3>
          <p class="text-xs text-slate-500 mt-1 line-clamp-2">${group ? group.descripcion : ''}</p>
        </div>
      </div>

      <!-- Barra de Progreso de Evaluaciones -->
      <div class="mt-6 pt-6 border-t border-slate-100">
        <div class="flex items-center justify-between text-sm mb-2">
          <span class="font-medium text-slate-700">Progreso de tus evaluaciones:</span>
          <span class="font-bold ${progressPercent === 100 ? 'text-emerald-600' : 'text-indigo-600'}">
            ${completedCount} de ${totalPeers} completadas (${progressPercent}%)
          </span>
        </div>
        <div class="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
          <div 
            class="h-3 rounded-full transition-all duration-500 ${progressPercent === 100 ? 'bg-emerald-500' : 'bg-indigo-600'}"
            style="width: ${progressPercent}%"
          ></div>
        </div>
      </div>
    </section>

    <!-- Subnavegación del Estudiante -->
    <div class="flex border-b border-slate-200 mb-6 gap-6">
      <button 
        id="tab-btn-evaluate" 
        class="pb-3 text-sm font-bold border-b-2 border-indigo-600 text-indigo-600 flex items-center gap-2 transition-colors"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        Evaluar Compañeros
        <span class="px-2 py-0.5 text-xs rounded-full ${completedCount === totalPeers ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
          ${totalPeers - completedCount} pendientes
        </span>
      </button>

      <button 
        id="tab-btn-feedback" 
        class="pb-3 text-sm font-medium border-b-2 border-transparent text-slate-500 hover:text-slate-800 flex items-center gap-2 transition-colors"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path>
        </svg>
        Mi Retroalimentación Recibida
        <span class="px-2 py-0.5 text-xs rounded-full bg-slate-100 text-slate-700">
          ${feedback.totalEvaluaciones} recibidas
        </span>
      </button>
    </div>

    <!-- Contenido Pestaña 1: Evaluar Compañeros -->
    <div id="student-tab-evaluate" class="block">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${peers.length === 0 ? `
          <div class="col-span-full p-8 text-center bg-white rounded-xl border border-slate-200">
            <p class="text-slate-500">No tienes compañeros asignados en este grupo actualmente.</p>
          </div>
        ` : peers.map(peer => `
          <article class="bg-white rounded-2xl shadow-sm border ${peer.yaEvaluado ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200 hover:border-indigo-300'} p-5 flex flex-col justify-between transition-all">
            <div>
              <div class="flex items-start justify-between gap-3 mb-4">
                <img 
                  src="${peer.avatar}" 
                  alt="${peer.nombre}" 
                  class="w-14 h-14 rounded-full object-cover border-2 ${peer.yaEvaluado ? 'border-emerald-500' : 'border-slate-200'}"
                />
                ${peer.yaEvaluado ? `
                  <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                    <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                    </svg>
                    Evaluado
                  </span>
                ` : `
                  <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 animate-pulse">
                    <span class="w-1.5 h-1.5 rounded-full bg-amber-600"></span>
                    Pendiente
                  </span>
                `}
              </div>

              <h4 class="text-base font-bold text-slate-800">${peer.nombre}</h4>
              <p class="text-xs font-medium text-indigo-600 mb-1">${peer.rolEquipo}</p>
              <p class="text-xs text-slate-400 font-mono">${peer.codigo}</p>

              ${peer.yaEvaluado ? `
                <div class="mt-4 p-3 bg-white rounded-xl border border-emerald-100">
                  <div class="flex justify-between items-center text-xs">
                    <span class="text-slate-500 font-medium">Nota que asignaste:</span>
                    <span class="text-base font-black text-emerald-700">${peer.evaluacion.notaCalculada.toFixed(2)} / 5.0</span>
                  </div>
                  <p class="text-xs text-slate-500 italic mt-2 line-clamp-2">"${peer.evaluacion.comentario}"</p>
                </div>
              ` : `
                <div class="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-500">
                  Completa los 4 criterios de la rúbrica y añade una retroalimentación constructiva.
                </div>
              `}
            </div>

            <div class="mt-5 pt-4 border-t border-slate-100">
              <button 
                data-peer-id="${peer.id}" 
                class="btn-open-eval w-full py-2.5 px-4 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${peer.yaEvaluado 
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' 
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-200'}"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                </svg>
                ${peer.yaEvaluado ? 'Editar / Ver Evaluación' : 'Evaluar Compañero'}
              </button>
            </div>
          </article>
        `).join('')}
      </div>
    </div>

    <!-- Contenido Pestaña 2: Mi Retroalimentación Recibida -->
    <div id="student-tab-feedback" class="hidden">
      ${feedback.totalEvaluaciones === 0 ? `
        <div class="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-lg mx-auto">
          <div class="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
          <h3 class="text-lg font-bold text-slate-800">Aún no has recibido evaluaciones</h3>
          <p class="text-sm text-slate-500 mt-2">
            Tus compañeros de equipo aún están completando sus rúbricas. En cuanto envíen sus calificaciones, podrás ver tus promedios y comentarios aquí de forma anónima.
          </p>
        </div>
      ` : `
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Tarjeta de Promedio General -->
          <div class="lg:col-span-1">
            <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sticky top-24">
              <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tu Calificación Promedio</span>
              <div class="flex items-baseline gap-3 my-4">
                <span class="text-5xl font-black text-indigo-600">${feedback.promedioGeneral.toFixed(2)}</span>
                <span class="text-slate-400 text-lg font-bold">/ 5.0</span>
              </div>
              <div class="flex items-center gap-1 text-amber-500 mb-4">
                ${[1, 2, 3, 4, 5].map(star => `
                  <svg class="w-5 h-5 ${star <= Math.round(feedback.promedioGeneral) ? 'fill-current' : 'text-slate-200 fill-current'}" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                  </svg>
                `).join('')}
              </div>
              <p class="text-xs text-slate-500">
                Basado en <strong class="text-slate-700">${feedback.totalEvaluaciones} evaluaciones</strong> realizadas por tus compañeros de <strong class="text-slate-700">${group.nombre}</strong>.
              </p>

              <!-- Desglose por Criterio -->
              <div class="mt-6 pt-6 border-t border-slate-100 space-y-4">
                <h4 class="text-xs font-bold text-slate-700 uppercase tracking-wider">Desglose por Rúbrica</h4>
                ${rubric.criterios.map(crit => {
                  const score = feedback.promedioCriterios[crit.id] || 0;
                  const percent = Math.round((score / 5) * 100);
                  return `
                    <div>
                      <div class="flex justify-between text-xs mb-1">
                        <span class="text-slate-600 font-medium">${crit.nombre} (${crit.peso}%)</span>
                        <span class="font-bold text-slate-800">${score}</span>
                      </div>
                      <div class="w-full bg-slate-100 rounded-full h-2">
                        <div class="bg-indigo-600 h-2 rounded-full" style="width: ${percent}%"></div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>

          <!-- Comentarios Anónimos Recibidos -->
          <div class="lg:col-span-2 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-lg font-bold text-slate-800 flex items-center gap-2">
                <svg class="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"></path>
                </svg>
                Retroalimentación Cualitativa de tu Equipo
              </h3>
              <span class="text-xs text-slate-400 bg-slate-100 px-3 py-1 rounded-full font-medium">
                100% Anónimo
              </span>
            </div>

            ${feedback.comentarios.length === 0 ? `
              <div class="bg-white rounded-xl border border-slate-200 p-6 text-center text-slate-400 text-sm">
                No hay comentarios cualitativos aún.
              </div>
            ` : feedback.comentarios.map((item, idx) => `
              <article class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 relative overflow-hidden">
                <div class="absolute top-0 left-0 w-1.5 h-full bg-indigo-500"></div>
                <div class="flex items-center gap-3 mb-3">
                  <div class="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
                    #${idx + 1}
                  </div>
                  <div>
                    <h5 class="text-xs font-bold text-slate-700">Compañero de Equipo</h5>
                    <time class="text-[11px] text-slate-400">${new Date(item.fecha).toLocaleDateString('es-BO', { day: 'numeric', month: 'long', year: 'numeric' })}</time>
                  </div>
                </div>
                <p class="text-sm text-slate-600 leading-relaxed italic pl-2">
                  "${item.texto}"
                </p>
              </article>
            `).join('')}
          </div>
        </div>
      `}
    </div>

    <!-- Modal de Evaluación con Rúbrica -->
    <div id="eval-modal-backdrop" class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4 overflow-y-auto">
      <div id="eval-modal-content" class="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 md:p-8 relative">
        <!-- Contenido dinámico inyectado por openEvaluationModal -->
      </div>
    </div>
  `;

  // Controladores de Pestañas
  const tabBtnEval = container.querySelector('#tab-btn-evaluate');
  const tabBtnFeedback = container.querySelector('#tab-btn-feedback');
  const tabEval = container.querySelector('#student-tab-evaluate');
  const tabFeedback = container.querySelector('#student-tab-feedback');

  tabBtnEval.addEventListener('click', () => {
    tabBtnEval.className = 'pb-3 text-sm font-bold border-b-2 border-indigo-600 text-indigo-600 flex items-center gap-2 transition-colors';
    tabBtnFeedback.className = 'pb-3 text-sm font-medium border-b-2 border-transparent text-slate-500 hover:text-slate-800 flex items-center gap-2 transition-colors';
    tabEval.classList.remove('hidden');
    tabFeedback.classList.add('hidden');
  });

  tabBtnFeedback.addEventListener('click', () => {
    tabBtnFeedback.className = 'pb-3 text-sm font-bold border-b-2 border-indigo-600 text-indigo-600 flex items-center gap-2 transition-colors';
    tabBtnEval.className = 'pb-3 text-sm font-medium border-b-2 border-transparent text-slate-500 hover:text-slate-800 flex items-center gap-2 transition-colors';
    tabFeedback.classList.remove('hidden');
    tabEval.classList.add('hidden');
  });

  // Modal de Evaluación
  const modalBackdrop = container.querySelector('#eval-modal-backdrop');
  const modalContent = container.querySelector('#eval-modal-content');

  container.querySelectorAll('.btn-open-eval').forEach(btn => {
    btn.addEventListener('click', () => {
      const peerId = btn.getAttribute('data-peer-id');
      const peer = peers.find(p => p.id === peerId);
      if (peer) {
        openEvaluationModal(peer, currentStudent, group, rubric, modalBackdrop, modalContent, () => {
          renderStudentView(container, onUpdate);
          if (onUpdate) onUpdate();
        });
      }
    });
  });
}

/**
 * Abre y gestiona el formulario interactivo de la rúbrica
 */
function openEvaluationModal(peer, currentStudent, group, rubric, backdrop, modalContent, onSaveCallback) {
  const existingEval = peer.evaluacion;

  // Estado inicial del formulario
  const state = {
    calificaciones: existingEval ? { ...existingEval.calificaciones } : {},
    comentario: existingEval ? existingEval.comentario : ''
  };

  // Inicializar en 4 o 5 por defecto si no existe evaluación
  rubric.criterios.forEach(crit => {
    if (!state.calificaciones[crit.id]) {
      state.calificaciones[crit.id] = 4;
    }
  });

  function renderModalBody() {
    const calculatedScore = storage.calculateWeightedScore(state.calificaciones);

    modalContent.innerHTML = `
      <!-- Cabecera del Modal -->
      <div class="flex items-start justify-between pb-4 border-b border-slate-100">
        <div class="flex items-center gap-4">
          <img 
            src="${peer.avatar}" 
            alt="${peer.nombre}" 
            class="w-14 h-14 rounded-full object-cover ring-2 ring-indigo-500"
          />
          <div>
            <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Evaluando a</span>
            <h3 class="text-xl font-bold text-slate-900">${peer.nombre}</h3>
            <p class="text-xs text-indigo-600 font-medium">${peer.rolEquipo} • ${group.nombre}</p>
          </div>
        </div>
        <button id="btn-close-modal" class="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>

      <!-- Formulario de Rúbrica -->
      <form id="evaluation-form" class="mt-6 space-y-8">
        <!-- Criterios -->
        <div class="space-y-6">
          ${rubric.criterios.map(crit => {
            const currentVal = state.calificaciones[crit.id];
            const descriptorText = crit.descriptores[currentVal] || '';

            return `
              <div class="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 transition-all">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div class="flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
                    <h4 class="text-sm font-bold text-slate-800">${crit.nombre}</h4>
                  </div>
                  <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                    Ponderación: ${crit.peso}%
                  </span>
                </div>
                <p class="text-xs text-slate-500 mb-4">${crit.descripcion}</p>

                <!-- Escala 1 a 5 con botones interactivos -->
                <div class="grid grid-cols-5 gap-2">
                  ${[1, 2, 3, 4, 5].map(val => `
                    <button 
                      type="button" 
                      data-crit="${crit.id}" 
                      data-val="${val}" 
                      class="crit-btn py-2.5 px-1 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 ${currentVal === val 
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-300 scale-[1.02]' 
                        : 'bg-white hover:bg-indigo-50 text-slate-700 border border-slate-200'}"
                    >
                      <span class="text-base">${val}</span>
                      <span class="text-[10px] font-medium opacity-90 hidden sm:inline">
                        ${val === 1 ? 'Mínimo' : val === 2 ? 'Básico' : val === 3 ? 'Aceptable' : val === 4 ? 'Bueno' : 'Excelente'}
                      </span>
                    </button>
                  `).join('')}
                </div>

                <!-- Descriptor Cualitativo Seleccionado -->
                <div class="mt-3 text-xs text-indigo-900 bg-indigo-50/60 p-2.5 rounded-lg border border-indigo-100 flex items-start gap-2">
                  <svg class="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  <span><strong>Nivel ${currentVal}:</strong> ${descriptorText}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Previsualizador de Nota Ponderada en Vivo -->
        <div class="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span class="text-xs font-medium text-indigo-200 uppercase tracking-wider">Cálculo de Nota Ponderada en Vivo</span>
            <p class="text-xs text-slate-300 mt-0.5">Suma ponderada de los 4 criterios (100%)</p>
          </div>
          <div class="text-right">
            <span class="text-3xl font-black text-emerald-400">${calculatedScore.toFixed(2)}</span>
            <span class="text-sm text-slate-400 font-bold"> / 5.0</span>
          </div>
        </div>

        <!-- Retroalimentación Cualitativa Obligatoria -->
        <div>
          <label for="eval-comment" class="block text-sm font-bold text-slate-800 mb-1">
            Comentario Cualitativo y Retroalimentación Constructiva <span class="text-rose-500">*</span>
          </label>
          <p class="text-xs text-slate-500 mb-2">
            Menciona las fortalezas de tu compañero y sugerencias de mejora concretas para el proyecto web. Tu compañero lo leerá de forma anónima.
          </p>
          <textarea 
            id="eval-comment" 
            rows="4" 
            required 
            placeholder="Ejemplo: Gran aporte en la maquetación CSS con Grid. Para las próximas entregas sería ideal que comunique sus dudas antes de la fecha límite..." 
            class="w-full text-sm p-3.5 rounded-xl border border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-none transition-all resize-none text-slate-800"
          >${state.comentario}</textarea>
        </div>

        <!-- Botones de Acción -->
        <div class="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button 
            type="button" 
            id="btn-cancel-eval" 
            class="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
          >
            Cancelar
          </button>
          <button 
            type="submit" 
            class="px-6 py-2.5 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 transition-all flex items-center gap-2"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
            </svg>
            ${existingEval ? 'Guardar Cambios' : 'Enviar Calificación'}
          </button>
        </div>
      </form>
    `;

    // Eventos de botones de criterio
    modalContent.querySelectorAll('.crit-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const critId = btn.getAttribute('data-crit');
        const val = Number(btn.getAttribute('data-val'));
        state.calificaciones[critId] = val;
        // Guardar comentario antes de re-renderizar para no perder lo escrito
        const txt = modalContent.querySelector('#eval-comment');
        if (txt) state.comentario = txt.value;
        renderModalBody();
      });
    });

    // Eventos de cerrar
    modalContent.querySelector('#btn-close-modal').addEventListener('click', closeModal);
    modalContent.querySelector('#btn-cancel-eval').addEventListener('click', closeModal);

    // Envío del Formulario
    const form = modalContent.querySelector('#evaluation-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const txt = modalContent.querySelector('#eval-comment').value.trim();

      if (txt.length < 15) {
        alert('Por favor, redacta un comentario cualitativo más completo (mínimo 15 caracteres) para brindar una retroalimentación constructiva a tu compañero.');
        return;
      }

      storage.saveEvaluation({
        evaluadorId: currentStudent.id,
        evaluadoId: peer.id,
        grupoId: group.id,
        calificaciones: state.calificaciones,
        comentario: txt
      });

      closeModal();
      onSaveCallback();
    });
  }

  function closeModal() {
    backdrop.classList.add('hidden');
  }

  backdrop.classList.remove('hidden');
  renderModalBody();
}

