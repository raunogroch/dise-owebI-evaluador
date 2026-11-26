/**
 * Aplicación Web Principal en React 18
 * Asignatura: Diseño Web I - UPDS
 * Arquitectura: React Hooks, Componentes Funcionales, State Management y REST API
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { api } from './api';

interface OptimizedImage {
  filename: string;
  base64Data: string;
  optimized: boolean;
  width?: number;
  height?: number;
}

/**
 * -------------------------------------------------------------
 * COMPONENTE: BARRA DE NAVEGACIÓN (Navbar)
 * -------------------------------------------------------------
 */
function Navbar({ currentUser, onLogout, onNavigate, onOpenRubric, currentView }) {
  const isDocente = currentUser?.rol === 'docente';

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Marca y Título */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate(isDocente ? 'docente-students' : 'student-dashboard')}>
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black text-lg shadow-md shadow-indigo-200">
            U
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 block leading-none mb-1">
              UPDS • Facultad de Ingeniería
            </span>
            <h1 className="text-sm sm:text-base font-black text-slate-900 leading-tight">
              Sistema de Evaluación y Portafolio Web
            </h1>
          </div>
        </div>

        {/* Acciones de Navegación y Usuario */}
        <div className="flex items-center gap-3">
          {currentUser ? (
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-1.5 pr-3">
              <img
                src={currentUser.avatar}
                alt={currentUser.nombre}
                className={`w-9 h-9 rounded-xl object-cover border-2 ${isDocente ? 'border-indigo-600' : 'border-emerald-500'}`}
              />
              <div className="hidden sm:block text-left">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-800 truncate max-w-[140px]">{currentUser.nombre}</span>
                  <span className={`px-2 py-0.2 text-[10px] font-bold rounded-full ${isDocente ? 'bg-indigo-100 text-indigo-800' : 'bg-emerald-100 text-emerald-800'}`}>
                    {isDocente ? 'Docente' : 'Estudiante'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-mono truncate max-w-[160px]">{currentUser.email}</p>
              </div>
              <button
                onClick={onLogout}
                className="ml-1 px-2.5 py-1 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-rose-200"
                title="Cerrar sesión"
              >
                Salir
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigate('login')}
                className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all ${currentView === 'login' ? 'bg-slate-200 text-slate-900' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Iniciar Sesión
              </button>
              <button
                onClick={() => onNavigate('register')}
                className="text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-xl shadow-md shadow-indigo-200 transition-all"
              >
                Registrar Estudiante
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

/**
 * Indicador dinámico de URL en Red Local (LAN)
 */
function LanIndicator() {
  const [lanUrl, setLanUrl] = useState(() => {
    if (typeof window !== 'undefined' && window.location) {
      const host = window.location.host;
      if (host && !host.includes('localhost') && !host.includes('127.0.0.1')) {
        return `${window.location.protocol}//${host}`;
      }
    }
    return 'http://192.168.3.185:3000';
  });

  useEffect(() => {
    fetch('/api/network/info')
      .then(r => r.json())
      .then(d => {
        if (d?.lanUrl) setLanUrl(d.lanUrl);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 mb-6 text-center">
      <span className="text-[11px] font-bold text-slate-700 block">
        📡 Conexión desde otros equipos/celulares en la misma Wi-Fi:
      </span>
      <code className="text-xs font-mono font-bold text-indigo-700 bg-white px-2.5 py-1 rounded-lg border border-indigo-200 inline-block mt-1">
        {lanUrl}
      </code>
    </div>
  );
}

/**
 * -------------------------------------------------------------
 * COMPONENTE: INICIO DE SESIÓN (LoginView)
 * -------------------------------------------------------------
 */
function LoginView({ onLoginSuccess, onGoRegister }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.login(identifier.trim(), password);
      if (res.success) {
        onLoginSuccess(res.user);
      } else {
        setError(res.error || 'Credenciales inválidas.');
      }
    } catch (err) {
      setError('Error al comunicar con el servidor backend.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-3xl shadow-xl border border-slate-200 p-8 my-8">
      <div className="text-center mb-6">
        <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-xl mx-auto mb-3 shadow-lg shadow-indigo-200">
          U
        </div>
        <h2 className="text-2xl font-black text-slate-900">Iniciar Sesión</h2>
        <p className="text-xs text-slate-500 mt-1">Sistema de Evaluación y Portafolio Web (PostgreSQL Docker)</p>
      </div>

      <LanIndicator />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Usuario o Correo Electrónico</label>
          <input
            type="text"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="correo de estudiante"
            className="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Contraseña</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Introduce tu contraseña"
            className="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
          />
        </div>

        {error && (
          <div className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold rounded-xl transition-all shadow-lg cursor-pointer"
        >
          {loading ? 'Accediendo...' : 'Entrar al Sistema'}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-slate-100 text-center">
        <p className="text-xs text-slate-500">¿Eres estudiante y aún no tienes cuenta?</p>
        <button
          type="button"
          onClick={onGoRegister}
          className="mt-2 text-xs font-bold text-indigo-600 hover:text-indigo-800 underline cursor-pointer"
        >
          Registrarme como Estudiante para calificar
        </button>
      </div>
    </div>
  );
}

/**
 * -------------------------------------------------------------
 * COMPONENTE: REGISTRO DE ESTUDIANTE (RegisterView)
 * -------------------------------------------------------------
 */
function RegisterView({ onRegisterSuccess, onGoLogin }) {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.registerStudent(formData);
      if (res.success) {
        onRegisterSuccess(res.user);
      } else {
        setError(res.error || 'Error al completar el registro.');
      }
    } catch (err) {
      setError('Error al comunicar con el servidor backend.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white rounded-3xl shadow-xl border border-slate-200 p-8 my-8">
      <div className="text-center mb-6">
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
          Nuevo Estudiante
        </span>
        <h2 className="text-2xl font-black text-slate-900 mt-2">Registro de Estudiante</h2>
        <p className="text-xs text-slate-500 mt-1">Crea tu cuenta para participar y evaluar a tus compañeros</p>
      </div>

      <LanIndicator />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Nombre Completo <span className="text-rose-500">*</span></label>
          <input
            type="text"
            required
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            placeholder="Ej. Fernanda Ortiz"
            className="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Correo Electrónico <span className="text-rose-500">*</span></label>
          <input
            type="email"
            required
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="fortiz@estudiantes.upds.edu.bo"
            className="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Contraseña <span className="text-rose-500">*</span></label>
          <input
            type="password"
            required
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Mínimo 6 caracteres"
            className="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
          />
        </div>

        {error && (
          <div className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{loading ? 'Registrando...' : 'Completar Registro e Ingresar'}</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-slate-100 text-center">
        <button
          type="button"
          onClick={onGoLogin}
          className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          ← ¿Ya tienes cuenta? Iniciar Sesión
        </button>
      </div>
    </div>
  );
}

/**
 * -------------------------------------------------------------
 * COMPONENTE: MODAL PARA ESCOGER TIEMPO DE GRACIA ANTES DE FINALIZAR
 * Exclusivo Docente Titular: permite escoger segundos para que los
 * estudiantes terminen de calificar antes del cierre definitivo
 * -------------------------------------------------------------
 */
function FinalizeTimerModal({ student, onClose, onConfirm }) {
  const [selectedPreset, setSelectedPreset] = useState(60);
  const [customSeconds, setCustomSeconds] = useState('');
  const [mode, setMode] = useState('preset'); // 'preset', 'custom', 'immediate'

  if (!student) return null;

  const presets = [
    { label: '30 seg', value: 30, desc: 'Cierre rápido' },
    { label: '60 seg (1 min)', value: 60, desc: 'Recomendado' },
    { label: '120 seg (2 min)', value: 120, desc: 'Tiempo estándar' },
    { label: '300 seg (5 min)', value: 300, desc: 'Tiempo amplio' },
  ];

  const handleStart = () => {
    let secs = 60;
    if (mode === 'immediate') {
      secs = 0;
    } else if (mode === 'custom') {
      const val = parseInt(customSeconds, 10);
      secs = isNaN(val) || val < 0 ? 60 : val;
    } else {
      secs = selectedPreset;
    }
    onConfirm(secs);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-[95] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-start justify-between pb-4 border-b border-slate-100">
          <div>
            <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200 uppercase tracking-wider">
              Control Docente Titular
            </span>
            <h3 className="text-xl font-black text-slate-900 mt-1">Tiempo de Gracia para Finalizar</h3>
            <p className="text-xs text-slate-500 mt-0.5">Estudiante: <strong>{student.nombre}</strong> ({student.codigo})</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer text-lg font-bold">
            ✕
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Escoge cuántos segundos de tiempo darás a los estudiantes del equipo para que completen y guarden sus calificaciones antes del cierre definitivo e irreversible:
          </p>

          {/* Opciones Preestablecidas */}
          <div className="grid grid-cols-2 gap-2.5">
            {presets.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => {
                  setSelectedPreset(p.value);
                  setMode('preset');
                }}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  mode === 'preset' && selectedPreset === p.value
                    ? 'border-indigo-600 bg-indigo-50/80 ring-2 ring-indigo-200 text-indigo-950 font-bold'
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black">{p.label}</span>
                  {mode === 'preset' && selectedPreset === p.value && (
                    <span className="text-indigo-600 font-bold text-xs">✓</span>
                  )}
                </div>
                <span className="text-[11px] text-slate-500 block mt-0.5">{p.desc}</span>
              </button>
            ))}
          </div>

          {/* Opción de Segundos Personalizados */}
          <div
            onClick={() => setMode('custom')}
            className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
              mode === 'custom'
                ? 'border-indigo-600 bg-indigo-50/80 ring-2 ring-indigo-200'
                : 'border-slate-200 hover:border-slate-300 bg-slate-50'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-black text-slate-800">⏱️ Segundos Personalizados:</span>
              {mode === 'custom' && <span className="text-indigo-600 font-bold text-xs">Activo</span>}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="5"
                max="3600"
                placeholder="Ej: 45"
                value={customSeconds}
                onFocus={() => setMode('custom')}
                onChange={(e) => {
                  setCustomSeconds(e.target.value);
                  setMode('custom');
                }}
                className="w-full text-xs font-mono font-bold p-2 bg-white rounded-xl border border-slate-300 outline-none focus:border-indigo-600"
              />
              <span className="text-xs font-bold text-slate-500 shrink-0">segundos</span>
            </div>
          </div>

          {/* Opción Inmediata */}
          <div
            onClick={() => setMode('immediate')}
            className={`p-3 rounded-2xl border transition-all cursor-pointer ${
              mode === 'immediate'
                ? 'border-emerald-600 bg-emerald-50/80 ring-2 ring-emerald-200 text-emerald-950 font-bold'
                : 'border-slate-200 hover:border-slate-300 bg-slate-50 text-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">⚡ Finalizar Inmediatamente (0 segundos)</span>
              {mode === 'immediate' && <span className="text-emerald-600 font-bold text-xs">✓</span>}
            </div>
            <span className="text-[10px] text-slate-500 block">Cierra y bloquea la calificación en este instante sin tiempo de espera.</span>
          </div>

          <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl text-[11px] text-amber-800 font-medium">
            📢 Los estudiantes verán en vivo el temporizador con la cuenta regresiva en sus pantallas. Al llegar a 0, la evaluación se cerrará automáticamente.
          </div>
        </div>

        {/* Botones de Acción */}
        <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleStart}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
          >
            <span>⏱️ Iniciar Cierre ({mode === 'immediate' ? 'Inmediato' : mode === 'custom' ? `${customSeconds || 60}s` : `${selectedPreset}s`})</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * -------------------------------------------------------------
 * COMPONENTE: PANEL DOCENTE - SECCIÓN ESTUDIANTES REGISTRADOS
 * -------------------------------------------------------------
 */
function DocenteDashboard({ currentUser, onSelectStudent, onOpenAuditoria }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterGroup, setFilterGroup] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmingId, setConfirmingId] = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);
  const [liveSocketToast, setLiveSocketToast] = useState(null);
  const [socketStatus, setSocketStatus] = useState('connecting');
  const [timerModalStudent, setTimerModalStudent] = useState(null);
  const [activeTimers, setActiveTimers] = useState<Record<number, { endsAt: number; secondsLeft: number; studentId?: number; studentName?: string }>>({});

  // Ticker de cuenta regresiva para los temporizadores activos en el docente
  useEffect(() => {
    const timerInterval = setInterval(() => {
      setActiveTimers((prev) => {
        let hasChanges = false;
        const next = { ...prev };
        const now = Date.now();
        for (const [id, t] of Object.entries(next)) {
          const remaining = Math.max(0, Math.round((t.endsAt - now) / 1000));
          if (remaining !== t.secondsLeft) {
            hasChanges = true;
            if (remaining <= 0) {
              delete next[id];
            } else {
              next[id] = { ...t, secondsLeft: remaining };
            }
          }
        }
        return hasChanges ? next : prev;
      });
    }, 1000);
    return () => clearInterval(timerInterval);
  }, []);

  // Carga de estudiantes: con silent = true no muestra spinner ni recarga la pantalla
  const loadStudents = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await api.getStudents();
      const list = data.students || [];
      setStudents((prev) => {
        return list.map((newSt) => {
          const old = prev.find((p) => p.id === newSt.id);
          return old?._recentlyUpdated ? { ...newSt, _recentlyUpdated: true } : newSt;
        });
      });

      // Sincronizar temporizadores activos recibidos
      const timers = {};
      const now = Date.now();
      for (const st of list) {
        if (st.temporizador && st.temporizador.activo && st.temporizador.endsAt > now) {
          timers[st.id] = {
            studentId: st.id,
            studentName: st.nombre,
            secondsLeft: Math.max(0, Math.round((st.temporizador.endsAt - now) / 1000)),
            endsAt: st.temporizador.endsAt
          };
        }
      }
      setActiveTimers((prev) => ({ ...prev, ...timers }));
    } catch (err) {
      console.error(err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();

    // 1. Sincronización en tiempo real vía WebSockets
    // REGLA CLAVE: Al calificar un estudiante, se actualiza en tiempo real en la lista SIN refrescar la pantalla
    const socket = api.createRealtimeSocket((evt) => {
      if (evt.type === 'EVALUATION_SUBMITTED') {
        const evaluadoId = evt.payload?.evaluadoId;
        const nuevoPromedio = evt.payload?.promedio_recibido;
        const nuevoTotal = evt.payload?.total_evaluaciones_recibidas;

        // Actualización directa del estado en React SIN recargar ni parpadear la pantalla
        setStudents((prev) =>
          prev.map((st) => {
            if (st.id === evaluadoId) {
              return {
                ...st,
                promedio_recibido: nuevoPromedio !== undefined ? nuevoPromedio : st.promedio_recibido,
                total_evaluaciones_recibidas: nuevoTotal !== undefined ? nuevoTotal : (Number(st.total_evaluaciones_recibidas || 0) + 1),
                estado_evaluacion: st.estado_evaluacion === 'finalizado' ? 'finalizado' : 'evaluando',
                _recentlyUpdated: true
              };
            }
            return st;
          })
        );

        // Remover el efecto de destello suave tras 2.5s
        setTimeout(() => {
          setStudents((prev) =>
            prev.map((st) => (st.id === evaluadoId ? { ...st, _recentlyUpdated: false } : st))
          );
        }, 2500);

        const evalMsg = nuevoPromedio !== undefined
          ? `⚡ Calificación en vivo recibida: Promedio ${Number(nuevoPromedio).toFixed(1)} / 100 pts`
          : '⚡ Se registró una nueva calificación de estudiante en tiempo real vía Sockets.';
        setLiveSocketToast(evalMsg);
        setTimeout(() => setLiveSocketToast(null), 4000);

        // Recargar silenciosamente en segundo plano sin spinner ni desmontar la tabla
        loadStudents(true);
      } else if (evt.type === 'EVALUATION_COUNTDOWN_STARTED') {
        const { studentId, segundos, endsAt, studentName } = evt.payload || {};
        setActiveTimers((prev) => ({
          ...prev,
          [studentId]: {
            studentId,
            studentName,
            secondsLeft: segundos,
            endsAt
          }
        }));
        setLiveSocketToast(`⏳ Cuenta regresiva iniciada: ${segundos}s para ${studentName || 'el estudiante'}.`);
        setTimeout(() => setLiveSocketToast(null), 4000);
        loadStudents(true);
      } else if (evt.type === 'EVALUATION_COUNTDOWN_ENDED') {
        const { studentId } = evt.payload || {};
        setActiveTimers((prev) => {
          const next = { ...prev };
          delete next[studentId];
          return next;
        });
        setStudents((prev) =>
          prev.map((st) =>
            st.id === studentId
              ? { ...st, estado_evaluacion: 'finalizado', calificacion_confirmada: true }
              : st
          )
        );
        setLiveSocketToast('✓ Tiempo de gracia finalizado. El usuario ha sido bloqueado con su calificación final.');
        setTimeout(() => setLiveSocketToast(null), 4000);
        loadStudents(true);
      } else if (evt.type === 'EVALUATION_COUNTDOWN_CANCELLED') {
        const { studentId } = evt.payload || {};
        setActiveTimers((prev) => {
          const next = { ...prev };
          delete next[studentId];
          return next;
        });
        setLiveSocketToast('Cuenta regresiva cancelada.');
        setTimeout(() => setLiveSocketToast(null), 3000);
        loadStudents(true);
      } else if (['STUDENT_REGISTERED', 'STUDENT_STATE_UPDATED', 'GRADE_CONFIRMED', 'DATABASE_RESET'].includes(evt.type)) {
        loadStudents(true);
        if (evt.type === 'STUDENT_REGISTERED') {
          const stName = evt.payload?.student?.nombre || 'Nuevo estudiante';
          setLiveSocketToast(`⚡ ¡Nuevo estudiante registrado: ${stName}! Añadido automáticamente a la lista.`);
          setTimeout(() => setLiveSocketToast(null), 5000);
        } else if (evt.type === 'STUDENT_STATE_UPDATED') {
          setLiveSocketToast(`⚡ Estado de evaluación actualizado a "${evt.payload?.estado}" en tiempo real.`);
          setTimeout(() => setLiveSocketToast(null), 4000);
        }
      } else if (evt.type === 'OPPONENT_CHALLENGE_SELECTED') {
        const challenge = evt.payload;
        if (challenge?.expositorId) {
          setStudents((prev) =>
            prev.map((st) => (st.id === challenge.expositorId ? { ...st, desafioActual: challenge } : st))
          );
          setLiveSocketToast(`🎯 Oponente escogido: ${challenge.oponenteNombre} (esperando aceptación)`);
          setTimeout(() => setLiveSocketToast(null), 6000);
        }
      } else if (evt.type === 'OPPONENT_CHALLENGE_ACCEPTED') {
        const challenge = evt.payload;
        if (challenge?.expositorId) {
          setStudents((prev) =>
            prev.map((st) => (st.id === challenge.expositorId ? { ...st, desafioActual: challenge } : st))
          );
          setLiveSocketToast(`✅ ${challenge.oponenteNombre} aceptó el desafío contra ${challenge.expositorNombre}!`);
          setTimeout(() => setLiveSocketToast(null), 6000);
        }
      }
    }, (status) => setSocketStatus(status));

    // 2. Sincronización complementaria vía Server-Sent Events (SSE)
    let es = null;
    try {
      if (typeof window !== 'undefined' && typeof window.EventSource !== 'undefined') {
        es = new EventSource(`${api.API_BASE || ''}/api/events`);
        es.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (['STUDENT_REGISTERED', 'EVALUATION_SUBMITTED', 'STUDENT_STATE_UPDATED', 'GRADE_CONFIRMED', 'DATABASE_RESET'].includes(data.type)) {
              loadStudents(true);
            }
          } catch (e) {}
        };
      }
    } catch (e) {}

    return () => {
      if (socket) socket.close();
      if (es) es.close();
    };
  }, []);

  const handleChangeEvaluationState = async (student, nuevoEstado, segundos = undefined) => {
    if (student.estado_evaluacion === 'finalizado' && nuevoEstado !== 'finalizado') {
      alert('Esta evaluación ya ha sido finalizada y no puede modificarse.');
      return;
    }

    // Si el docente quiere pasar a finalizado y aún no ha seleccionado los segundos:
    // Abrir el modal para escoger los segundos de gracia
    if (nuevoEstado === 'finalizado' && segundos === undefined) {
      setTimerModalStudent(student);
      return;
    }

    const secs = segundos !== undefined ? segundos : 0;
    setConfirmingId(student.id);
    setActionFeedback(null);
    try {
      const res = await api.updateEvaluationState(student.id, nuevoEstado, secs);
      if (res.success) {
        if (res.temporizadorActivo) {
          setActionFeedback({
            type: 'success',
            message: `⏳ Cuenta regresiva iniciada: ${secs} segundos concedidos para evaluar a ${student.nombre}.`
          });
          setActiveTimers((prev) => ({
            ...prev,
            [student.id]: {
              studentId: student.id,
              secondsLeft: secs,
              endsAt: res.endsAt
            }
          }));
        } else {
          setActionFeedback({
            type: 'success',
            message: `✓ Estado de ${student.nombre} actualizado a "${nuevoEstado.toUpperCase()}".`
          });
        }
        await loadStudents(true);
      } else {
        setActionFeedback({
          type: 'error',
          message: res.error || 'No se pudo actualizar el estado de evaluación.'
        });
      }
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message: 'Error al conectar con el servidor.'
      });
    } finally {
      setConfirmingId(null);
    }
  };

  const handleCancelTimer = async (studentId) => {
    try {
      const res = await api.cancelEvaluationTimer(studentId);
      if (res.success) {
        setActiveTimers((prev) => {
          const next = { ...prev };
          delete next[studentId];
          return next;
        });
        setActionFeedback({
          type: 'success',
          message: 'Cuenta regresiva cancelada correctamente.'
        });
        loadStudents(true);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleConfirmGrade = async (student) => {
    setTimerModalStudent(student);
  };

  const handleSelectRandomOpponent = async (student) => {
    setConfirmingId(student.id);
    setActionFeedback(null);
    try {
      const res = await api.selectRandomOpponentChallenge(student.id);
      if (res.success && res.desafio) {
        const ch = res.desafio;
        setStudents((prev) =>
          prev.map((st) => (st.id === student.id ? { ...st, desafioActual: ch } : st))
        );
        setActionFeedback({
          type: 'success',
          message: `🎯 Oponente escogido para ${student.nombre}: ${ch.oponenteNombre} (esperando que acepte el desafío).`
        });
      } else {
        setActionFeedback({
          type: 'error',
          message: res.error || 'No se pudo seleccionar un oponente aleatorio.'
        });
      }
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message: 'Error al seleccionar oponente aleatorio.'
      });
    } finally {
      setConfirmingId(null);
    }
  };

  const totalDesktop = students.reduce((acc, s) => acc + s.count_desktop, 0);
  const totalTablet = students.reduce((acc, s) => acc + s.count_tablet, 0);
  const totalMovil = students.reduce((acc, s) => acc + s.count_movil, 0);

  const filteredStudents = useMemo(() => {
    const statePriority = (st) => {
      if (st.estado_evaluacion === 'evaluando' && !st.calificacion_confirmada) return 0;
      if (st.estado_evaluacion === 'finalizado' || st.calificacion_confirmada) return 2;
      return 1;
    };
    return students
      .filter(st => {
        const matchGroup = filterGroup === 'all' || st.grupo === filterGroup;
        const matchSearch = searchTerm === '' ||
          st.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
          st.codigo.toLowerCase().includes(searchTerm.toLowerCase());
        return matchGroup && matchSearch;
      })
      .sort((a, b) => statePriority(a) - statePriority(b));
  }, [students, filterGroup, searchTerm]);

  return (
    <div>
      {/* Banner Principal del Docente */}
      <section className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 mb-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={currentUser.avatar}
              alt={currentUser.nombre}
              className="w-16 h-16 rounded-2xl object-cover ring-4 ring-indigo-500/30 border border-indigo-400"
            />
            <div>
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Módulo Docente Titular</span>
              <h2 className="text-2xl font-black">{currentUser.nombre}</h2>
              <p className="text-xs text-slate-300">{currentUser.codigo} • Asignatura: Diseño Web I</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenAuditoria}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span>🔍 Ver Auditoría de Calificaciones</span>
            </button>
          </div>
        </div>

        {/* KPIs del Curso */}
        <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-slate-800">
          <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
            <span className="text-[11px] font-medium text-slate-400 uppercase">Estudiantes Registrados</span>
            <p className="text-2xl font-black text-white mt-1">{students.length}</p>
          </div>
          <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
            <span className="text-[11px] font-medium text-emerald-300 uppercase">✓ Evaluados</span>
            <p className="text-2xl font-black text-emerald-400 mt-1">
              {students.filter(s => s.estado_evaluacion === 'finalizado' || s.calificacion_confirmada).length}
            </p>
          </div>
          <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
            <span className="text-[11px] font-medium text-amber-300 uppercase">⏳ Pendientes por Evaluar</span>
            <p className="text-2xl font-black text-amber-400 mt-1">
              {students.filter(s => s.estado_evaluacion !== 'finalizado' && !s.calificacion_confirmada).length}
            </p>
          </div>
        </div>
      </section>

      {/* SECCIÓN PRINCIPAL: ESTUDIANTES REGISTRADOS EN FORMATO TABLA */}
      <section className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-black text-slate-900">Sección: Estudiantes Registrados (Tabla Oficial)</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Lista general en formato tabla. Revisa maquetas, notas de coevaluación y confirma las calificaciones para bloquear modificaciones definitivas.
            </p>
          </div>

          {/* Filtros */}
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              placeholder="Buscar por nombre o código..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-600 focus:bg-white"
            />
          </div>
        </div>

        {liveSocketToast && (
          <div className="mb-4 p-4 rounded-2xl text-xs font-bold bg-indigo-900 text-indigo-100 border border-indigo-700 flex items-center justify-between shadow-md animate-pulse">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
              <span>{liveSocketToast}</span>
            </div>
            <button
              onClick={() => setLiveSocketToast(null)}
              className="text-indigo-300 hover:text-white font-bold ml-4 text-sm cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {actionFeedback && (
          <div className={`mb-6 p-4 rounded-2xl text-xs font-bold flex items-center justify-between shadow-xs ${actionFeedback.type === 'success'
            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
            : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}>
            <span>{actionFeedback.message}</span>
            <button
              onClick={() => setActionFeedback(null)}
              className="text-slate-400 hover:text-slate-700 font-bold ml-4 text-sm cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-indigo-600 border-t-transparent"></div>
            <p className="text-xs text-slate-400 mt-2">Cargando estudiantes desde PostgreSQL...</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <p className="text-sm font-bold text-slate-700">No se encontraron estudiantes registrados con los filtros aplicados.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-xs">
            <table className="w-full text-left border-collapse text-xs" data-testid="tabla-estudiantes">
              <thead>
                <tr className="bg-slate-50 text-slate-600 uppercase text-[11px] font-bold tracking-wider border-b border-slate-200">
                  <th className="py-3.5 px-4">Estudiante</th>
                  <th className="py-3.5 px-4 text-center">Plantillas</th>
                  <th className="py-3.5 px-4 text-center">Coevaluación Recibida</th>
                  <th className="py-3.5 px-4 text-center">Estado Calificación / Evaluación</th>
                  <th className="py-3.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredStudents.map((st) => (
                  <tr
                    key={st.id}
                    className={`transition-all duration-500 ${st._recentlyUpdated
                      ? 'bg-emerald-50/90 ring-2 ring-emerald-400 font-bold'
                      : 'hover:bg-slate-50/80'
                      } ${activeTimers[st.id] ? 'bg-amber-50/50' : ''}`}
                  >
                    {/* Estudiante Info */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={st.avatar}
                          alt={st.nombre}
                          className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <div
                            className="font-bold text-slate-900 text-sm hover:text-indigo-600 cursor-pointer"
                            onClick={() => onSelectStudent(st.id)}
                            title="Haz clic para ver maquetas"
                          >
                            {st.nombre}
                          </div>
                          <div className="text-[11px] text-slate-400">{st.email}</div>
                        </div>
                      </div>
                    </td>

                    {/* Plantillas cargadas */}
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      {st.total_imagenes > 0 ? (
                        <div className="inline-flex flex-col items-center gap-0.5">
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300"
                            title={`Desktop: ${st.count_desktop} img · Tablet: ${st.count_tablet} img · Móvil: ${st.count_movil} img`}
                          >
                            ✓ Cargadas
                          </span>
                          <span className="text-[10px] text-slate-400">
                            💻{st.count_desktop} 📱{st.count_tablet} 📲{st.count_movil}
                          </span>
                        </div>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-50 text-red-600 border border-red-200"
                          title="Sin plantillas — se restarán 10 puntos a la nota final"
                        >
                          ✗ Sin plantillas
                        </span>
                      )}
                    </td>

                    {/* Coevaluación Recibida (Actualización en tiempo real sin recargar página) */}
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      {st.promedio_recibido !== null ? (
                        <div>
                          <span
                            className={`inline-block px-2.5 py-1 text-xs font-black rounded-lg border transition-all ${st._recentlyUpdated
                              ? 'bg-emerald-500 text-white border-emerald-600 scale-105 shadow-sm'
                              : 'text-emerald-800 bg-emerald-100 border-emerald-200'
                              }`}
                          >
                            {Number(st.promedio_recibido).toFixed(1)} / 100 pts
                          </span>
                          <span className="block text-[10px] text-slate-400 mt-0.5">
                            ({st.total_evaluaciones_recibidas} {st.total_evaluaciones_recibidas === 1 ? 'evaluación' : 'evaluaciones'})
                          </span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">
                          Sin evaluaciones
                        </span>
                      )}
                    </td>

                    {/* Estado de Evaluación (Botón Evaluar -> Botón Finalizar con modal de segundos -> Bloqueo automático en 0) */}
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      {activeTimers[st.id] && activeTimers[st.id].secondsLeft > 0 ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-black bg-amber-100 text-amber-900 border border-amber-300 shadow-xs animate-pulse">
                          <span>⏳ Cierre en:</span>
                          <span className="font-mono text-sm font-black text-amber-950">{activeTimers[st.id].secondsLeft}s</span>
                          <button
                            type="button"
                            onClick={() => handleChangeEvaluationState(st, 'finalizado', 0)}
                            className="ml-1 text-[10px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2 py-0.5 rounded-lg cursor-pointer"
                            title="Finalizar inmediatamente ahora"
                          >
                            ⚡ Ya
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancelTimer(st.id)}
                            className="text-[10px] bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-1.5 py-0.5 rounded-lg cursor-pointer"
                            title="Cancelar cuenta regresiva"
                          >
                            ✕
                          </button>
                        </div>
                      ) : st.estado_evaluacion === 'finalizado' || st.calificacion_confirmada ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                          <span>🔒 Finalizado</span>
                          <span className="text-[10px] font-semibold text-emerald-700">(Bloqueado)</span>
                        </span>
                      ) : st.estado_evaluacion === 'evaluando' ? (
                        <div className="inline-flex flex-col items-center gap-1.5">
                          <div className="inline-flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                              🔄 Evaluando
                            </span>
                            <button
                              type="button"
                              data-testid={`btn-finalizar-${st.id}`}
                              disabled={confirmingId === st.id}
                              onClick={() => setTimerModalStudent(st)}
                              className="py-1 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer flex items-center gap-1"
                              title="Escoger segundos antes de finalizar y bloquear la calificación"
                            >
                              <span>⏱️ Finalizar</span>
                            </button>
                          </div>
                          {st.desafioActual && (
                            <div
                              data-testid={`desafio-escogido-${st.id}`}
                              className={`text-[10px] rounded-lg px-2 py-1 max-w-[260px] whitespace-normal text-left border ${st.desafioActual.aceptado
                                ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                                : 'bg-purple-50 text-purple-900 border-purple-200'
                                }`}
                            >
                              <span className="font-black block">🎯 Escogido: {st.desafioActual.oponenteNombre}</span>
                              <span className={st.desafioActual.aceptado ? 'text-emerald-700 font-bold' : 'text-purple-700'}>
                                {st.desafioActual.aceptado ? '✅ Desafío aceptado' : '⏳ Esperando aceptación...'}
                              </span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            ⏳ Pendiente
                          </span>
                          <button
                            type="button"
                            data-testid={`btn-evaluar-${st.id}`}
                            disabled={confirmingId === st.id}
                            onClick={() => handleChangeEvaluationState(st, 'evaluando', 0)}
                            className="py-1 px-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer flex items-center gap-1"
                            title="Habilitar al estudiante para que sus compañeros puedan evaluarlo"
                          >
                            <span>{confirmingId === st.id ? 'Habilitando...' : '▶ Evaluar'}</span>
                          </button>
                        </div>
                      )}
                    </td>

                    {/* Acciones */}
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => onSelectStudent(st.id)}
                          className="py-1.5 px-3 bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1 shadow-xs cursor-pointer"
                          title="Ingresar a maquetas y carpetas"
                        >
                          <span>Ingresar</span>
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                          </svg>
                        </button>

                        {st.estado_evaluacion === 'evaluando' && !st.calificacion_confirmada && (
                          <button
                            type="button"
                            data-testid={`btn-oponente-${st.id}`}
                            disabled={confirmingId === st.id}
                            onClick={() => handleSelectRandomOpponent(st)}
                            className="py-1.5 px-3 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg transition-all shadow-xs cursor-pointer flex items-center gap-1"
                            title="Elegir un oponente al azar y asignar un desafío"
                          >
                            <span>⚔️ Oponente</span>
                          </button>
                        )}

                        {st.estado_evaluacion === 'finalizado' || st.calificacion_confirmada ? (
                          <span
                            className="py-1.5 px-3 bg-slate-100 text-slate-400 text-xs font-bold rounded-lg border border-slate-200 inline-flex items-center gap-1 select-none"
                            title="Evaluación finalizada y cerrada. No se permiten más modificaciones."
                          >
                            <span>🔒 Cerrada</span>
                          </span>
                        ) : activeTimers[st.id] && activeTimers[st.id].secondsLeft > 0 ? (
                          <button
                            onClick={() => handleChangeEvaluationState(st, 'finalizado', 0)}
                            className="py-1.5 px-3 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg transition-all shadow-xs cursor-pointer flex items-center gap-1"
                            title="Finalizar inmediatamente ahora"
                          >
                            <span>⚡ Finalizar Ya</span>
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Modal para escoger segundos antes de finalizar la evaluación */}
      {timerModalStudent && (
        <FinalizeTimerModal
          student={timerModalStudent}
          onClose={() => setTimerModalStudent(null)}
          onConfirm={(segundos) => {
            const st = timerModalStudent;
            setTimerModalStudent(null);
            handleChangeEvaluationState(st, 'finalizado', segundos);
          }}
        />
      )}
    </div>
  );
}

/**
 * -------------------------------------------------------------
 * UTILIDAD DE OPTIMIZACIÓN DE IMÁGENES (Client-side)
 * - Escala imágenes gigantes a resolución máxima recomendada (1920px)
 * - Comprime a WebP/JPEG manteniendo fidelidad visual y detalles de diseño
 * - Preserva archivos vectoriales SVG intactos
 * - Reduce el peso hasta un 90% para transferencia inmediata en red local
 * -------------------------------------------------------------
 */
export async function optimizeImageFile(file: File | null, maxDimension = 1920, quality = 0.85) {
  if (!file) return null;

  // Si es SVG, preservar como vector
  if (file.type === 'image/svg+xml' || (file.name && file.name.toLowerCase().endsWith('.svg'))) {
    return new Promise<OptimizedImage | null>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve({
        filename: file.name,
        base64Data: String(reader.result),
        optimized: false
      });
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  }

  // Fallback si no hay canvas en el entorno
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return new Promise<OptimizedImage | null>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve({
        filename: file.name,
        base64Data: String(reader.result),
        optimized: false
      });
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  }

  return new Promise<OptimizedImage | null>((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, width, height);
        }

        let outputType = 'image/webp';
        let optimizedBase64 = canvas.toDataURL(outputType, quality);

        // Fallback a JPEG si WebP no es compatible
        if (!optimizedBase64 || !optimizedBase64.startsWith('data:image/webp')) {
          outputType = 'image/jpeg';
          optimizedBase64 = canvas.toDataURL(outputType, quality);
        }

        const ext = outputType === 'image/webp' ? '.webp' : '.jpg';
        const cleanName = (file.name || 'maqueta').replace(/\.[^/.]+$/, "") + ext;

        resolve({
          filename: cleanName,
          base64Data: optimizedBase64,
          optimized: true,
          width,
          height
        });
      };
      img.onerror = () => {
        resolve({
          filename: file.name,
          base64Data: String(e.target.result),
          optimized: false
        });
      };
      img.src = String(e.target.result);
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

/**
 * -------------------------------------------------------------
 * COMPONENTE: VISTA DETALLADA DEL ESTUDIANTE (3 SECCIONES DE IMÁGENES)
 * -------------------------------------------------------------
 */
function StudentDetailView({ studentId, onBack, onOpenLightbox }) {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState(null);
  const [showTimerModal, setShowTimerModal] = useState(false);

  const loadDetail = async () => {
    try {
      const data = await api.getStudentDetail(studentId);
      setStudent(data.student);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    loadDetail();

    // Sincronización en vivo vía WebSockets para actualizar calificaciones y maquetas al instante
    const socket = api.createRealtimeSocket((evt) => {
      if (['EVALUATION_SUBMITTED', 'STUDENT_STATE_UPDATED', 'GRADE_CONFIRMED', 'IMAGES_UPDATED'].includes(evt.type)) {
        loadDetail();
      }
    });

    return () => {
      if (socket) socket.close();
    };
  }, [studentId]);

  const handleUploadImages = async (seccion, files) => {
    const fileList = Array.isArray(files) ? files : [files];
    if (fileList.length === 0) return;

    // Optimizar imágenes antes de la transferencia para aligerar la carga en red local
    const optimizedResults = await Promise.all(fileList.map(f => optimizeImageFile(f)));
    const validItems = optimizedResults.filter(Boolean);
    if (validItems.length === 0) return;

    const items = validItems.map(item => ({
      filename: item.filename,
      base64Data: item.base64Data,
      titulo: `${seccion.toUpperCase()} - ${item.filename}`
    }));

    if (items.length === 1) {
      await api.uploadImage(studentId, {
        seccion,
        filename: items[0].filename,
        base64Data: items[0].base64Data,
        titulo: items[0].titulo
      });
    } else {
      await api.uploadImages(studentId, {
        seccion,
        imagenes: items
      });
    }
    await loadDetail();
  };

  const handleDeleteImage = async (imageId) => {
    if (confirm('¿Deseas eliminar esta imagen de la sección?')) {
      await api.deleteImage(imageId);
      loadDetail();
    }
  };

  // Botón para registrar automáticamente los datos de las imágenes para que los estudiantes puedan evaluar
  const handleSyncImages = async () => {
    setSyncing(true);
    setSyncResult(null);
    try {
      const res = await api.syncStudentImages(studentId);
      setSyncResult(res);
      await loadDetail();
    } catch (err) {
      setSyncResult({ error: 'Error al registrar y sincronizar imágenes en el servidor.' });
    } finally {
      setSyncing(false);
    }
  };

  if (loading || !student) {
    return (
      <div className="py-20 text-center">
        <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-indigo-600 border-t-transparent"></div>
        <p className="text-xs text-slate-400 mt-2">Cargando perfil del estudiante...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Barra de Retorno */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-indigo-600 bg-white px-4 py-2 rounded-xl border border-slate-200 hover:border-indigo-300 transition-all self-start cursor-pointer shadow-xs"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Volver a la lista de estudiantes registrados
        </button>
        <span className="text-xs font-mono text-slate-400">ID Estudiante: #{student.id}</span>
      </div>

      {/* Cabecera del Estudiante */}
      <section className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8 mb-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <img
            src={student.avatar}
            alt={student.nombre}
            className="w-20 h-20 rounded-2xl object-cover ring-4 ring-slate-100 border border-slate-200"
          />
          <div className="text-center sm:text-left flex-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h2 className="text-2xl font-black text-slate-900">{student.nombre}</h2>
              <span className="px-3 py-0.5 text-xs font-mono font-bold rounded-full bg-slate-100 text-slate-700">
                {student.codigo}
              </span>
              <span className="px-3 py-0.5 text-xs font-bold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                {student.grupo}
              </span>
              {student.estado_evaluacion === 'finalizado' || student.calificacion_confirmada ? (
                <span className="px-3 py-1 text-xs font-black rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                  🔒 Finalizado (Evaluación Cerrada y Bloqueada)
                </span>
              ) : student.estado_evaluacion === 'evaluando' ? (
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                    🔄 Evaluando
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowTimerModal(true)}
                    className="px-3 py-1 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer flex items-center gap-1"
                  >
                    ⏱️ Finalizar
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                    ⏳ Pendiente
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.updateEvaluationState(student.id, 'evaluando', 0);
                      loadDetail();
                    }}
                    className="px-3 py-1 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs cursor-pointer flex items-center gap-1"
                  >
                    ▶ Evaluar
                  </button>
                </div>
              )}
              {showTimerModal && (
                <FinalizeTimerModal
                  student={student}
                  onClose={() => setShowTimerModal(false)}
                  onConfirm={async (segundos) => {
                    setShowTimerModal(false);
                    await api.updateEvaluationState(student.id, 'finalizado', segundos);
                    loadDetail();
                  }}
                />
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {student.email} • Registrado el {new Date(student.created_at).toLocaleDateString('es-BO')}
            </p>
            <p className="text-xs text-slate-600 mt-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
              📌 Como docente titular, carga las capturas o maquetas en sus 3 subcarpetas (<strong>desktop</strong>, <strong>tablet</strong> y <strong>movil</strong>). Luego pulsa el botón de registro automático para habilitar la coevaluación entre pares.
            </p>
          </div>
        </div>
      </section>

      {/* PANEL DEL DOCENTE: ESTRUCTURA DE CARPETAS Y BOTÓN DE REGISTRO AUTOMÁTICO */}
      <section className="bg-slate-900 text-white rounded-3xl p-6 sm:p-7 mb-8 shadow-xl border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                🔒 Almacenamiento Exclusivo Docente
              </span>
              <span className="text-xs font-mono text-indigo-300">
                uploads/estudiantes/{student.id}/
              </span>
            </div>
            <h3 className="text-xl font-black text-white">Estructura de Subcarpetas en Disco</h3>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              El sistema creó automáticamente las 3 subcarpetas del estudiante: <code className="text-indigo-400 bg-slate-800 px-1 py-0.5 rounded">desktop/</code>, <code className="text-purple-400 bg-slate-800 px-1 py-0.5 rounded">tablet/</code> y <code className="text-emerald-400 bg-slate-800 px-1 py-0.5 rounded">movil/</code>. Al cargar fotos o subirlas al disco, pulsa el botón para registrar automáticamente los datos y dejar las maquetas listas para la evaluación de los estudiantes.
            </p>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={handleSyncImages}
              disabled={syncing}
              className="px-5 py-3.5 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white text-xs font-black rounded-2xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{syncing ? '🔄 Sincronizando con PostgreSQL...' : '⚡ Registrar Automáticamente Imágenes para Evaluación'}</span>
            </button>
          </div>
        </div>

        {/* Mensaje de Confirmación de Sincronización */}
        {syncResult && (
          <div className={`mt-5 p-4 rounded-2xl text-xs border transition-all ${syncResult.error
            ? 'bg-rose-500/20 text-rose-200 border-rose-500/30'
            : 'bg-emerald-500/20 text-emerald-200 border-emerald-500/30'
            }`}>
            {syncResult.error ? (
              <p>❌ {syncResult.error}</p>
            ) : (
              <div>
                <div className="flex items-center gap-2 font-black text-emerald-300 text-sm">
                  <span>✓ Registro Automático Completado</span>
                </div>
                <p className="mt-1 text-slate-200">{syncResult.message}</p>
                <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] font-semibold text-slate-300">
                  <span className="bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700">
                    💻 Desktop: <strong className="text-indigo-400">{student.imagenes.desktop.length}</strong> maquetas
                  </span>
                  <span className="bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700">
                    📱 Tablet: <strong className="text-purple-400">{student.imagenes.tablet.length}</strong> maquetas
                  </span>
                  <span className="bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700">
                    📲 Móvil: <strong className="text-emerald-400">{student.imagenes.movil.length}</strong> maquetas
                  </span>
                  <span className="bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-lg border border-emerald-500/30 font-bold">
                    ✓ Listas para ser evaluadas por compañeros
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* LAS TRES SECCIONES DE IMÁGENES */}
      <div className="space-y-8">
        {/* SECCIÓN 1: DESKTOP */}
        <ImageSection
          seccion="desktop"
          title="1. Desktop (Escritorio)"
          subtitle="Resoluciones >= 1024px (Maquetación completa, CSS Grid y Flexbox expandido)"
          badgeColor="indigo"
          icon="💻"
          images={student.imagenes.desktop}
          onUpload={(files) => handleUploadImages('desktop', files)}
          onDelete={handleDeleteImage}
          onOpenLightbox={onOpenLightbox}
        />

        {/* SECCIÓN 2: TABLET */}
        <ImageSection
          seccion="tablet"
          title="2. Tablet (Tableta)"
          subtitle="Resoluciones entre 768px y 1023px (Adaptación fluida de columnas y media queries)"
          badgeColor="purple"
          icon="📱"
          images={student.imagenes.tablet}
          onUpload={(files) => handleUploadImages('tablet', files)}
          onDelete={handleDeleteImage}
          onOpenLightbox={onOpenLightbox}
        />

        {/* SECCIÓN 3: MÓVIL */}
        <ImageSection
          seccion="movil"
          title="3. Móvil (Smartphones)"
          subtitle="Resoluciones < 768px (Diseño Mobile First, navegación vertical y menús colapsables)"
          badgeColor="emerald"
          icon="📲"
          images={student.imagenes.movil}
          onUpload={(files) => handleUploadImages('movil', files)}
          onDelete={handleDeleteImage}
          onOpenLightbox={onOpenLightbox}
        />
      </div>
    </div>
  );
}

/**
 * -------------------------------------------------------------
 * UTILIDADES: EXTRACCIÓN RECURSIVA DE CARPETAS Y FILTRADO DE IMÁGENES
 * -------------------------------------------------------------
 */

function isFileEntry(entry: FileSystemEntry): entry is FileSystemFileEntry {
  return entry.isFile;
}

function isDirectoryEntry(entry: FileSystemEntry): entry is FileSystemDirectoryEntry {
  return entry.isDirectory;
}

// Función recursiva para extraer archivos de FileSystemEntry (soporta carpetas y subcarpetas)
async function traverseFileSystemEntry(entry: FileSystemEntry | null) {
  const files: File[] = [];
  if (!entry) return files;

  if (isFileEntry(entry)) {
    const file = await new Promise<File | null>((resolve) => {
      entry.file(
        (f) => resolve(f),
        (err) => {
          console.warn('Error al leer archivo de entrada:', err);
          resolve(null);
        }
      );
    });
    if (file) files.push(file);
  } else if (isDirectoryEntry(entry)) {
    const dirReader = entry.createReader();
    // readEntries puede devolver los elementos en lotes (chunks); se lee recursivamente hasta array vacío
    const readAllEntries = async () => {
      const allEntries: FileSystemEntry[] = [];
      const readNextBatch = () =>
        new Promise<FileSystemEntry[]>((resolve) => {
          dirReader.readEntries(
            (entries) => resolve(entries || []),
            (err) => {
              console.warn('Error al leer directorio:', err);
              resolve([]);
            }
          );
        });

      let batch;
      do {
        batch = await readNextBatch();
        if (batch && batch.length > 0) {
          allEntries.push(...batch);
        }
      } while (batch && batch.length > 0);

      return allEntries;
    };

    const childEntries = await readAllEntries();
    for (const child of childEntries) {
      const childFiles = await traverseFileSystemEntry(child);
      files.push(...childFiles);
    }
  }

  return files;
}

// Extrae todos los archivos de DataTransfer (soporta archivos sueltos y carpetas completas arrastradas)
async function extractFilesFromDataTransfer(dataTransfer) {
  const files = [];

  // Método moderno con FileSystem API mediante webkitGetAsEntry
  if (dataTransfer.items && dataTransfer.items.length > 0) {
    const entryPromises = [];
    let hasEntries = false;

    for (let i = 0; i < dataTransfer.items.length; i++) {
      const item = dataTransfer.items[i];
      if (typeof item.webkitGetAsEntry === 'function') {
        const entry = item.webkitGetAsEntry();
        if (entry) {
          hasEntries = true;
          entryPromises.push(traverseFileSystemEntry(entry));
          continue;
        }
      }
      if (item.kind === 'file') {
        const f = item.getAsFile();
        if (f) files.push(f);
      }
    }

    if (hasEntries) {
      const results = await Promise.all(entryPromises);
      for (const res of results) {
        files.push(...res);
      }
      return files;
    }
  }

  // Fallback estándar a dataTransfer.files
  if (dataTransfer.files && dataTransfer.files.length > 0) {
    return Array.from(dataTransfer.files);
  }

  return files;
}

// Comprueba estrictamente si un archivo es una imagen válida (PNG, JPG, WEBP, SVG, GIF, BMP)
function isImageFile(file) {
  if (!file || !file.name) return false;
  if (file.type && file.type.startsWith('image/')) return true;
  return /\.(png|jpe?g|webp|svg|gif|bmp|avif)$/i.test(file.name);
}

/**
 * -------------------------------------------------------------
 * COMPONENTE: SECCIÓN INDIVIDUAL DE IMÁGENES (ImageSection)
 * Con soporte de Arrastrar y Soltar Carpetas Completas e Imágenes
 * -------------------------------------------------------------
 */
function ImageSection({ seccion, title, subtitle, badgeColor, icon, images, onUpload, onDelete, onOpenLightbox }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');

  const processFiles = async (fileList) => {
    const rawFiles = Array.from(fileList);
    // Filtrar estrictamente solo archivos de imagen válidos (ignora directorios, docs, archivos de sistema)
    const validFiles = rawFiles.filter(isImageFile);

    if (validFiles.length === 0) {
      alert('No se encontraron imágenes válidas (PNG, JPG, WEBP o SVG) dentro de los archivos o carpetas seleccionadas.');
      return;
    }

    setUploading(true);
    setUploadProgress(`Subiendo y optimizando ${validFiles.length} imagen${validFiles.length > 1 ? 'es' : ''}...`);
    try {
      await onUpload(validFiles);
    } catch (err) {
      console.error('Error al subir imágenes:', err);
      alert('Ocurrió un error al subir las imágenes.');
    } finally {
      setUploading(false);
      setUploadProgress('');
    }
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget)) return;
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    try {
      const extractedFiles = await extractFilesFromDataTransfer(e.dataTransfer);
      if (extractedFiles && extractedFiles.length > 0) {
        await processFiles(extractedFiles);
      }
    } catch (err) {
      console.error('Error al extraer archivos de la carpeta:', err);
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        await processFiles(e.dataTransfer.files);
      }
    }
  };

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      await processFiles(e.target.files);
      e.target.value = '';
    }
  };

  return (
    <section className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-6 border-b border-slate-100 gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-lg">
            {icon}
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 bg-amber-50 text-amber-800 font-bold text-[10px] rounded-lg border border-amber-200">
            🔒 Solo Docente
          </span>
          <span className={`px-3 py-1 bg-${badgeColor}-50 text-${badgeColor}-700 font-bold text-xs rounded-xl border border-${badgeColor}-200`}>
            {images.length} imágenes
          </span>
        </div>
      </div>

      {/* Zona de Subida con Soporte Drag & Drop de Imágenes y Carpetas Completas */}
      <div
        data-testid={`dropzone-${seccion}`}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-2xl p-7 text-center transition-all duration-200 ${isDragging
          ? 'border-indigo-600 bg-indigo-50/90 ring-4 ring-indigo-200 shadow-xl scale-[1.01]'
          : 'border-slate-300 hover:border-indigo-400 bg-slate-50/70 hover:bg-slate-50'
          }`}
      >
        {/* Input para selección múltiple de archivos sueltos */}
        <input
          type="file"
          id={`upload-${seccion}`}
          accept="image/png, image/jpeg, image/webp, image/svg+xml"
          multiple
          disabled={uploading}
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Input para selección de carpeta completa */}
        <input
          type="file"
          id={`upload-folder-${seccion}`}
          webkitdirectory=""
          directory=""
          multiple
          disabled={uploading}
          onChange={handleFileChange}
          className="hidden"
        />

        {isDragging ? (
          <div className="py-4 pointer-events-none animate-pulse">
            <div className="w-16 h-16 bg-indigo-600 text-white rounded-2xl shadow-lg flex items-center justify-center mx-auto mb-3">
              <svg className="w-9 h-9" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </div>
            <span className="text-base font-black text-indigo-800 block">
              ¡Suelta aquí imágenes o carpetas completas para {title}!
            </span>
            <span className="text-xs font-semibold text-indigo-600 mt-1 block">
              El sistema extraerá automáticamente solo las imágenes y las guardará en la subcarpeta {seccion}/
            </span>
          </div>
        ) : (
          <div>
            <div className="w-14 h-14 bg-white rounded-2xl shadow-sm text-slate-700 flex items-center justify-center mx-auto mb-3 border border-slate-200 hover:scale-105 transition-transform">
              <svg className="w-7 h-7 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <span className="text-sm font-black text-slate-800 block">
              Arrastra y suelta imágenes o carpetas aquí
            </span>
            <span className="text-xs text-slate-500 mt-1 block max-w-md mx-auto">
              Puedes arrastrar carpetas enteras (el sistema extraerá automáticamente solo las imágenes) o usar los botones:
            </span>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <label
                htmlFor={`upload-${seccion}`}
                className={`inline-flex items-center gap-2 px-4 py-2 bg-white text-xs font-bold text-slate-700 rounded-xl border border-slate-200 shadow-xs hover:border-indigo-400 hover:text-indigo-600 transition-all cursor-pointer ${uploading ? 'opacity-50 pointer-events-none' : ''}`}
              >
                <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                <span>Seleccionar Archivos</span>
              </label>

              <label
                htmlFor={`upload-folder-${seccion}`}
                className={`inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-xs font-bold text-indigo-700 rounded-xl border border-indigo-200 shadow-xs hover:bg-indigo-100 hover:border-indigo-300 transition-all cursor-pointer ${uploading ? 'opacity-50 pointer-events-none' : ''}`}
              >
                <span>📁</span>
                <span>Seleccionar Carpeta</span>
              </label>
            </div>
            {uploading && (
              <div className="mt-3 flex items-center justify-center gap-2 text-xs font-bold text-indigo-600">
                <span className="inline-block animate-spin rounded-full h-3.5 w-3.5 border-2 border-indigo-600 border-t-transparent"></span>
                <span>{uploadProgress || 'Guardando en el servidor...'}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Galería de la Sección */}
      <div className="mt-6">
        {images.length === 0 ? (
          <p className="text-xs text-slate-400 italic text-center py-4 bg-slate-50/40 rounded-xl">
            No hay imágenes cargadas en la sección {seccion.toUpperCase()} aún.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {images.map((img) => (
              <div key={img.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all group flex flex-col justify-between">
                <div
                  onClick={() => onOpenLightbox(`/${img.ruta_archivo}`, img.nombre_archivo)}
                  className="relative bg-slate-100 aspect-video overflow-hidden cursor-pointer"
                >
                  <img
                    src={`/${img.ruta_archivo}`}
                    alt={img.nombre_archivo}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
                    </svg>
                    Ver Completa
                  </div>
                </div>

                <div className="p-3">
                  <div className="text-xs font-bold text-slate-800 truncate" title={img.nombre_archivo}>
                    {img.nombre_archivo}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                    <span>{(img.tamano_bytes / 1024).toFixed(1)} KB</span>
                    <span>{new Date(img.created_at).toLocaleDateString('es-BO')}</span>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                    <button
                      onClick={() => onOpenLightbox(`/${img.ruta_archivo}`, img.nombre_archivo)}
                      className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                    >
                      Ampliar
                    </button>
                    <button
                      onClick={() => onDelete(img.id)}
                      className="text-[11px] font-bold text-rose-600 hover:text-rose-800 cursor-pointer"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * -------------------------------------------------------------
 * COMPONENTE: PANEL DEL ESTUDIANTE (StudentDashboardView)
 * -------------------------------------------------------------
 */
function StudentDashboardView({ currentUser, onOpenLightbox, onOpenEvaluateModal }) {
  const [peers, setPeers] = useState([]);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liveToast, setLiveToast] = useState(null);
  const [activeTimers, setActiveTimers] = useState<Record<number, { endsAt: number; secondsLeft: number; studentId?: number; studentName?: string }>>({});
  const [myChallenge, setMyChallenge] = useState(null);

  // Ticker de cuenta regresiva para los estudiantes
  useEffect(() => {
    const timerInterval = setInterval(() => {
      setActiveTimers((prev) => {
        let hasChanges = false;
        const next = { ...prev };
        const now = Date.now();
        for (const [id, t] of Object.entries(next)) {
          const remaining = Math.max(0, Math.round((t.endsAt - now) / 1000));
          if (remaining !== t.secondsLeft) {
            hasChanges = true;
            if (remaining <= 0) {
              delete next[id];
            } else {
              next[id] = { ...t, secondsLeft: remaining };
            }
          }
        }
        return hasChanges ? next : prev;
      });
    }, 1000);
    return () => clearInterval(timerInterval);
  }, []);

  const loadStudentData = async (isBackground = false) => {
    if (!isBackground) setLoading(true);
    try {
      const [peersData, studentData, timersData, challengesData] = await Promise.all([
        api.getPeers(currentUser.id),
        api.getStudentDetail(currentUser.id),
        api.getEvaluationTimers().catch(() => ({ temporizadores: [] })),
        api.getActiveChallenges().catch(() => ({ desafios: [] }))
      ]);
      setPeers(peersData.peers || []);
      setDetail(studentData.student || null);

      if (challengesData?.desafios) {
        const mine = challengesData.desafios.filter(c => c.oponenteId === currentUser.id);
        if (mine.length > 0) {
          setMyChallenge(mine[mine.length - 1]);
        }
      }

      if (timersData?.temporizadores) {
        const timersMap = {};
        const now = Date.now();
        for (const t of timersData.temporizadores) {
          if (t.endsAt > now) {
            timersMap[t.studentId] = {
              studentId: t.studentId,
              studentName: t.studentName,
              secondsLeft: Math.max(0, Math.round((t.endsAt - now) / 1000)),
              endsAt: t.endsAt
            };
          }
        }
        setActiveTimers((prev) => ({ ...prev, ...timersMap }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  useEffect(() => {
    loadStudentData();

    // 1. Sincronización nativa por WebSockets para obtener calificaciones, notas y nuevos compañeros en tiempo real
    const socket = api.createRealtimeSocket((evt) => {
      if (['STUDENT_REGISTERED', 'IMAGES_UPDATED', 'IMAGES_DELETED', 'GRADE_CONFIRMED', 'EVALUATION_SUBMITTED', 'STUDENT_STATE_UPDATED'].includes(evt.type)) {
        loadStudentData(true);
        if (evt.type === 'STUDENT_REGISTERED') {
          const stName = evt.payload?.student?.nombre || 'Nuevo estudiante';
          setLiveToast(`👋 ¡Nuevo compañero registrado: ${stName}! Añadido automáticamente a tu tabla.`);
          setTimeout(() => setLiveToast(null), 6000);
        } else if (evt.type === 'EVALUATION_SUBMITTED') {
          setLiveToast('⚡ Se ha registrado una nueva coevaluación en tiempo real vía WebSockets.');
          setTimeout(() => setLiveToast(null), 5000);
        } else if (evt.type === 'GRADE_CONFIRMED' || evt.type === 'STUDENT_STATE_UPDATED') {
          setLiveToast('🎓 ¡Tu calificación ha sido confirmada por el docente! Puedes ver tu nota oficial ahora.');
          setTimeout(() => setLiveToast(null), 7000);
        } else if (evt.type === 'IMAGES_UPDATED') {
          setLiveToast('⚡ El docente cargó o actualizó maquetas. Se han visualizado automáticamente en tu equipo.');
          setTimeout(() => setLiveToast(null), 6000);
        }
      } else if (evt.type === 'EVALUATION_COUNTDOWN_STARTED') {
        const { studentId, segundos, endsAt, studentName } = evt.payload || {};
        setActiveTimers((prev) => ({
          ...prev,
          [studentId]: {
            studentId,
            studentName,
            secondsLeft: segundos,
            endsAt
          }
        }));
        setLiveToast(`⏳ ¡Atención! El docente inició cuenta regresiva (${segundos}s) para calificar a ${studentName || 'un compañero'}.`);
        setTimeout(() => setLiveToast(null), 6000);
        loadStudentData(true);
      } else if (evt.type === 'EVALUATION_COUNTDOWN_ENDED') {
        const { studentId } = evt.payload || {};
        setActiveTimers((prev) => {
          const next = { ...prev };
          delete next[studentId];
          return next;
        });
        setLiveToast('✓ El tiempo de gracia para evaluar ha finalizado.');
        setTimeout(() => setLiveToast(null), 4000);
        loadStudentData(true);
      } else if (evt.type === 'EVALUATION_COUNTDOWN_CANCELLED') {
        const { studentId } = evt.payload || {};
        setActiveTimers((prev) => {
          const next = { ...prev };
          delete next[studentId];
          return next;
        });
        loadStudentData(true);
      } else if (evt.type === 'OPPONENT_CHALLENGE_SELECTED') {
        const ch = evt.payload;
        if (ch && ch.oponenteId === currentUser.id) {
          setMyChallenge(ch);
          setLiveToast(`🎯 ¡Fuiste seleccionado como oponente de ${ch.expositorNombre}!`);
          setTimeout(() => setLiveToast(null), 8000);
        }
      } else if (evt.type === 'OPPONENT_CHALLENGE_ACCEPTED') {
        const ch = evt.payload;
        if (ch && ch.oponenteId === currentUser.id) {
          setMyChallenge(ch);
        }
      }
    });

    // 2. Sincronización complementaria vía Server-Sent Events (SSE)
    let es = null;
    try {
      if (typeof window !== 'undefined' && typeof window.EventSource !== 'undefined') {
        const sseUrl = `${api.API_BASE || ''}/api/events`;
        es = new EventSource(sseUrl);

        es.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (['STUDENT_REGISTERED', 'IMAGES_UPDATED', 'IMAGES_DELETED', 'GRADE_CONFIRMED', 'EVALUATION_SUBMITTED', 'STUDENT_STATE_UPDATED'].includes(data.type)) {
              loadStudentData(true);
            }
          } catch (e) { }
        };
      }
    } catch (err) {}

    // 3. Polling inteligente de respaldo cada 5 segundos
    const pollInterval = setInterval(() => {
      loadStudentData(true);
    }, 5000);

    return () => {
      if (socket) socket.close();
      if (es) es.close();
      clearInterval(pollInterval);
    };
  }, [currentUser.id]);

  const imgs = detail?.imagenes || { desktop: [], tablet: [], movil: [] };
  const sortedPeers = useMemo(() => {
    const priority = (p) => {
      if (p.estado_evaluacion === 'evaluando' && !p.calificacion_confirmada) return 0;
      if (p.estado_evaluacion === 'finalizado' || p.calificacion_confirmada) return 2;
      return 1;
    };
    return [...peers].sort((a, b) => priority(a) - priority(b));
  }, [peers]);
  const completedPeers = peers.filter(p => p.yaEvaluado).length;

  return (
    <div>
      {/* Cabecera Estudiante */}
      <section className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8 mb-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <img
            src={currentUser.avatar}
            alt={currentUser.nombre}
            className="w-20 h-20 rounded-2xl object-cover ring-4 ring-emerald-50 border border-emerald-400"
          />
          <div className="text-center sm:text-left flex-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-emerald-100 text-emerald-800">
                Estudiante Registrado
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                <span>WebSockets Activo (Calificación en Vivo)</span>
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 mt-1">{currentUser.nombre}</h2>
            <p className="text-xs text-slate-500 font-mono">{currentUser.codigo} • {currentUser.email}</p>
          </div>
        </div>
      </section>

      {/* Mensaje interno cuando el estudiante es seleccionado como oponente */}
      {myChallenge && (
        <div
          data-testid="mensaje-fuiste-seleccionado"
          className="mb-6 p-5 rounded-2xl bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-800 text-white shadow-xl border-2 border-purple-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <span className="text-3xl shrink-0">🎯</span>
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 mb-1">
                ¡Fuiste seleccionado!
              </span>
              <h4 className="text-base font-black">
                Fuiste seleccionado como oponente de {myChallenge.expositorNombre}
              </h4>
              <p className="text-xs text-purple-100 mt-1">
                {myChallenge.aceptado
                  ? 'Has aceptado el desafío. ¡Prepárate para competir!'
                  : 'Presiona el botón para aceptar el desafío.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
            {!myChallenge.aceptado ? (
              <button
                type="button"
                data-testid="btn-aceptar-desafio"
                onClick={async () => {
                  const res = await api.acceptOpponentChallenge(myChallenge.expositorId, currentUser.id);
                  if (res.success && res.desafio) {
                    setMyChallenge(res.desafio);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black shadow-md cursor-pointer transition-all"
              >
                ✅ Aceptar Desafío
              </button>
            ) : (
              <span
                data-testid="desafio-aceptado-badge"
                className="px-3.5 py-1.5 rounded-xl bg-emerald-400 text-slate-950 text-xs font-black"
              >
                ✅ Desafío Aceptado
              </span>
            )}
          </div>
        </div>
      )}

      {/* Notificación en vivo cuando el docente sube fotos */}
      {liveToast && (
        <div className="mb-6 p-4 bg-gradient-to-r from-emerald-600 to-indigo-600 text-white rounded-2xl text-xs font-bold shadow-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-300 animate-ping"></span>
            <span>{liveToast}</span>
          </div>
          <button onClick={() => setLiveToast(null)} className="text-white/80 hover:text-white ml-3 font-bold cursor-pointer text-sm">✕</button>
        </div>
      )}

      {/* Alerta de Cuenta Regresiva Activa para los estudiantes */}
      {Object.keys(activeTimers).length > 0 && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-500/15 border-2 border-amber-500/30 text-amber-900 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md animate-pulse">
          <div className="flex items-center gap-3">
            <span className="text-3xl">⏱️</span>
            <div>
              <h4 className="text-sm font-black">Cuenta Regresiva de Evaluación Activa</h4>
              <p className="text-xs text-amber-800">
                El docente titular ha concedido un tiempo de gracia antes del cierre definitivo de la calificación.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {Object.values(activeTimers).map((t) => (
              <div
                key={t.studentId}
                className="bg-amber-100 px-3 py-1.5 rounded-xl border border-amber-300 font-mono text-xs font-black text-amber-950 flex items-center gap-2"
              >
                <span>{t.studentName || 'Compañero'}:</span>
                <span className="text-sm font-black text-amber-900 bg-white px-2 py-0.5 rounded-lg border border-amber-200">
                  {t.secondsLeft}s restantes
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ESTADO OFICIAL DE EVALUACIÓN Y CALIFICACIÓN FINAL (Visible cuando está Finalizado) */}
      {detail?.estado_evaluacion === 'finalizado' || detail?.calificacion_confirmada ? (
        <section className="bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 mb-8 shadow-xl border border-emerald-500/30">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-emerald-500/20">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-400 text-slate-950 uppercase tracking-wider">
                  ✓ Evaluación Finalizada
                </span>
                <span className="text-xs text-emerald-300 font-bold">
                  Calificación Oficial Confirmada por el Docente
                </span>
              </div>
              <h3 className="text-2xl font-black text-white mt-1">Calificación Personal</h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl">
                El docente titular ha finalizado y cerrado tu proceso de evaluación. A continuación puedes consultar tu nota oficial y las retroalimentaciones formativas de tus compañeros.
              </p>
            </div>

            <div className="text-center md:text-right bg-slate-900/90 p-5 rounded-2xl border border-emerald-500/30 min-w-[200px] shadow-lg">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Nota Oficial</span>
              <span className="text-4xl sm:text-5xl font-black text-emerald-400">
                {detail.promedioNota !== null ? Number(detail.promedioNota).toFixed(1) : '0.0'}
              </span>
              <span className="text-xs text-slate-400 block mt-1">/ 100 puntos</span>
            </div>
          </div>

          {/* Lista de Retroalimentaciones y Evaluaciones Recibidas */}
          {detail.evaluacionesRecibidas && detail.evaluacionesRecibidas.length > 0 && (
            <div className="mt-6">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
                Evaluaciones y Retroalimentaciones Recibidas ({detail.evaluacionesRecibidas.length})
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {detail.evaluacionesRecibidas.map((ev, idx) => (
                  <div key={ev.id || idx} className="bg-slate-800/70 p-4 rounded-2xl border border-slate-700/60 text-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-slate-200">Evaluación #{idx + 1}</span>
                      <span className="font-black text-emerald-400 bg-emerald-500/20 px-2.5 py-0.5 rounded-lg border border-emerald-500/30">
                        {Number(ev.nota_final).toFixed(1)} / 100 pts
                      </span>
                    </div>
                    {ev.calificaciones && (
                      <div className="flex flex-wrap gap-2 text-[11px] text-slate-300 mb-2 font-mono">
                        <span>💻 Desktop: <strong className="text-indigo-400">{ev.calificaciones.desktop}</strong></span>
                        <span>• 📱 Tablet: <strong className="text-purple-400">{ev.calificaciones.tablet}</strong></span>
                        <span>• 📲 Móvil: <strong className="text-emerald-400">{ev.calificaciones.movil}</strong></span>
                      </div>
                    )}
                    {ev.comentario ? (
                      <p className="text-slate-300 italic bg-slate-900/60 p-3 rounded-xl border border-slate-700/40">
                        "{ev.comentario}"
                      </p>
                    ) : (
                      <p className="text-slate-400 italic text-[11px]">Sin comentarios cualitativos adicionales.</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className="bg-amber-50 border border-amber-200 rounded-3xl p-5 mb-8 text-amber-900 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⏳</span>
            <div>
              <h4 className="text-sm font-bold">
                Pendiente de defensa
              </h4>
              <p className="text-xs text-amber-800">
                Tu calificación personal estará disponible aquí una vez que el docente finalice tu evaluación.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* MÓDULO: COEVALUACIÓN DE COMPAÑEROS */}
      <section className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg font-black text-slate-900">Calificar a tus Compañeros de Equipo</h3>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Auto-sincronizado</span>
              </span>
            </div>
            <p className="text-xs text-slate-500">Evalúa cada vista (Desktop, Tablet y Móvil) de 0 a 100 puntos observando las maquetas del proyecto. Las imágenes cargadas por el docente aparecen automáticamente en tu pantalla.</p>
          </div>
          <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200">
            {completedPeers} de {peers.length} evaluados
          </span>
        </div>

        {peers.length === 0 ? (
          <p className="text-xs text-slate-400 italic text-center py-6">
            No tienes otros compañeros registrados en tu mismo equipo ({currentUser.grupo}) por el momento.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-xs">
            <table className="w-full text-left border-collapse text-xs" data-testid="tabla-companeros">
              <thead>
                <tr className="bg-slate-50 text-slate-600 uppercase text-[11px] font-bold tracking-wider border-b border-slate-200">
                  <th className="py-3.5 px-4">Compañero de Equipo</th>
                  <th className="py-3.5 px-4 text-center">Estado Tu Evaluación</th>
                  <th className="py-3.5 px-4 text-center">Nota Asignada</th>
                  <th className="py-3.5 px-4 text-center">Estado Docente</th>
                  <th className="py-3.5 px-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {sortedPeers.map((peer) => (
                  <tr key={peer.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Compañero */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={peer.avatar}
                          alt={peer.nombre}
                          className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <div className="font-bold text-slate-900 text-sm">{peer.nombre}</div>
                          <div className="text-[11px] text-slate-400">{peer.email}</div>
                        </div>
                      </div>
                    </td>

                    {/* Estado de tu evaluación */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      {peer.yaEvaluado ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          ✓ Evaluado
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 animate-pulse">
                          ⏳ Pendiente
                        </span>
                      )}
                    </td>

                    {/* Nota Asignada */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      {peer.yaEvaluado && peer.nota_final !== null ? (
                        <div>
                          <span className="inline-block px-2.5 py-1 text-xs font-black text-emerald-800 bg-emerald-100 rounded-lg border border-emerald-200">
                            {peer.nota_final.toFixed(1)} / 100 pts
                          </span>
                          {peer.calificaciones && peer.calificaciones.desktop !== undefined && (
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              💻 {peer.calificaciones.desktop} • 📱 {peer.calificaciones.tablet} • 📲 {peer.calificaciones.movil}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">
                          Sin calificar
                        </span>
                      )}
                    </td>

                    {/* Estado Docente (3 Estados) */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      {activeTimers[peer.id] && activeTimers[peer.id].secondsLeft > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300 animate-pulse">
                          ⏳ Cierre: {activeTimers[peer.id].secondsLeft}s
                        </span>
                      ) : peer.estado_evaluacion === 'finalizado' || peer.calificacion_confirmada ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                          ✓ Finalizado
                        </span>
                      ) : peer.estado_evaluacion === 'evaluando' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                          🔄 Evaluando
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                          ⏳ Pendiente
                        </span>
                      )}
                    </td>

                    {/* Acción */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {peer.estado_evaluacion === 'finalizado' || peer.calificacion_confirmada ? (
                        <span
                          className="py-1.5 px-3 bg-slate-100 text-slate-400 text-xs font-bold rounded-lg border border-slate-200 inline-flex items-center gap-1 select-none"
                          data-testid={`peer-confirmado-${peer.id}`}
                          title="Evaluación finalizada y cerrada por el docente titular. No se permiten modificaciones."
                        >
                          <span>🔒 Finalizado</span>
                        </span>
                      ) : peer.estado_evaluacion === 'evaluando' ? (
                        <button
                          onClick={() => onOpenEvaluateModal(peer, () => loadStudentData(true), activeTimers[peer.id])}
                          data-testid={`peer-evaluar-${peer.id}`}
                          className={`py-1.5 px-3 text-xs font-bold rounded-lg transition-all shadow-xs cursor-pointer inline-flex items-center gap-1.5 ${peer.yaEvaluado
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100'
                            }`}
                        >
                          <span>{peer.yaEvaluado ? '✏️ Modificar' : '⭐ Evaluar (0 a 100)'}</span>
                        </button>
                      ) : (
                        <span
                          className="py-1.5 px-3 bg-amber-50 text-amber-700 text-xs font-bold rounded-lg border border-amber-200 inline-flex items-center gap-1 select-none"
                          data-testid={`peer-pendiente-${peer.id}`}
                          title="El docente aún no ha habilitado a este expositor en estado Evaluando."
                        >
                          <span>⏳ Esperando al docente</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* SECCIÓN DESPLEGABLE (COLAPSADA POR DEFECTO): RETROALIMENTACIÓN Y NOTA FINAL DE COEVALUACIÓN */}
      <details className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8 mt-8 group">
        <summary className="list-none cursor-pointer flex items-center justify-between gap-3 select-none">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-400 group-open:rotate-90 transition-transform inline-block">▶</span>
            <div>
              <h3 className="text-base font-black text-slate-900">Tu Calificación Oficial de Coevaluación</h3>
              <p className="text-[11px] text-slate-500">Haz clic para desplegar el detalle de coevaluación y retroalimentación.</p>
            </div>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
            🔒 Confidencial
          </span>
        </summary>

        <div className="mt-6 pt-6 border-t border-slate-100">
          {detail?.notaRevelada && detail?.promedioNota && (
            <div className="text-right mb-4">
              <span className="text-xs text-slate-400 block font-medium">Nota Promedio Oficial</span>
              <span className="text-3xl font-black text-emerald-600">{detail.promedioNota.toFixed(1)}</span>
              <span className="text-xs text-slate-400 font-bold"> / 100 pts</span>
            </div>
          )}

        {detail?.notaRevelada === false ? (
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-center">
            <span className="text-3xl block mb-2">⏳</span>
            <h4 className="text-sm font-bold text-slate-800">Evaluación de tus compañeros en progreso</h4>
            <p className="text-xs text-slate-600 mt-1 max-w-lg mx-auto">
              {detail.mensajeEstado || 'Tus compañeros de equipo se encuentran evaluando tus maquetas.'}
            </p>
            <div className="mt-4 max-w-md mx-auto bg-white p-4 rounded-xl border border-slate-200 text-xs">
              <div className="flex justify-between text-[11px] font-bold text-slate-500 mb-1.5">
                <span>Progreso de evaluaciones del equipo:</span>
                <span>{detail.totalEvaluacionesRecibidas || 0} de {detail.totalCompanerosEquipo || 1} completadas</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-600 h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, (((detail.totalEvaluacionesRecibidas || 0) / (detail.totalCompanerosEquipo || 1)) * 100))}%` }}
                ></div>
              </div>
              <p className="text-[10px] text-slate-400 mt-2.5 italic">
                🔒 Regla de Privacidad: Tu nota se revelará automáticamente una vez que todos los integrantes de tu equipo terminen de evaluarte. Ningún otro compañero puede ver tu nota.
              </p>
            </div>
          </div>
        ) : detail?.evaluacionesRecibidas && detail.evaluacionesRecibidas.length > 0 ? (
          <div>
            <div className="mb-4 p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2">
              <span className="text-emerald-800 font-semibold flex items-center gap-1.5">
                <span>✓ Coevaluación completada por los compañeros de tu equipo.</span>
              </span>
              <span className="text-[10px] font-mono font-bold text-emerald-700 bg-white px-2.5 py-0.5 rounded-md border border-emerald-200 self-start sm:self-auto">
                🔒 Calificación Privada: Visible únicamente para ti y el docente
              </span>
            </div>

            <div className="space-y-4">
              {detail.evaluacionesRecibidas.map((ev, idx) => (
                <div key={ev.id || idx} className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-700">Compañero de Equipo Anónimo #{idx + 1}</span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-800">
                      {ev.nota_final.toFixed(1)} / 100 pts
                    </span>
                  </div>
                  {ev.calificaciones && (ev.calificaciones.desktop !== undefined || ev.calificaciones.tablet !== undefined) && (
                    <div className="flex flex-wrap gap-2 mb-2.5">
                      <span className="text-[11px] bg-white px-2.5 py-1 rounded-lg border border-slate-200 font-semibold text-slate-700">
                        💻 Desktop: <strong className="text-indigo-600">{ev.calificaciones.desktop}</strong>/100
                      </span>
                      <span className="text-[11px] bg-white px-2.5 py-1 rounded-lg border border-slate-200 font-semibold text-slate-700">
                        📱 Tablet: <strong className="text-purple-600">{ev.calificaciones.tablet}</strong>/100
                      </span>
                      <span className="text-[11px] bg-white px-2.5 py-1 rounded-lg border border-slate-200 font-semibold text-slate-700">
                        📲 Móvil: <strong className="text-emerald-600">{ev.calificaciones.movil}</strong>/100
                      </span>
                    </div>
                  )}
                  <p className="text-xs text-slate-600 italic bg-white p-3 rounded-xl border border-slate-100 mb-2">
                    "{ev.comentario}"
                  </p>
                  <span className="text-[10px] text-slate-400 block text-right">
                    {new Date(ev.created_at).toLocaleDateString('es-BO')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic text-center py-6 bg-slate-50/50 rounded-2xl">
            Aún no has recibido evaluaciones de tus compañeros de equipo.
          </p>
        )}
        </div>
      </details>

      {/* Globo flotante de cuenta regresiva en la parte superior derecha cuando el docente habilita el contador */}
      {Object.keys(activeTimers).length > 0 && (
        <div
          data-testid="globo-cuenta-regresiva"
          className="fixed top-5 right-5 z-[95] flex flex-col gap-2 max-w-xs w-full pointer-events-auto"
        >
          {Object.values(activeTimers).map((t) => (
            <div
              key={t.studentId}
              className="bg-amber-950 text-amber-50 border-2 border-amber-400 rounded-2xl p-3.5 shadow-2xl flex items-center justify-between gap-3 animate-bounce"
              style={{ animationDuration: '2.5s' }}
            >
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 block">
                  ⏳ Tiempo para evaluar
                </span>
                <p className="text-xs font-bold truncate">
                  {t.studentName || 'Expositor'}
                </p>
              </div>
              <div className="shrink-0 bg-amber-400 text-slate-950 font-mono font-black text-base px-3 py-1.5 rounded-xl shadow-inner">
                {t.secondsLeft}s
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * -------------------------------------------------------------
 * COMPONENTE: MODAL PARA EVALUAR COMPAÑERO (EvaluatePeerModal)
 * Coevaluación por Vistas de Diseño: Desktop, Tablet y Móvil
 * Escala Oficial de 0 a 100 puntos con Visualización de Imágenes
 * -------------------------------------------------------------
 */
function EvaluatePeerModal({ peer, currentStudentId, onClose, onSuccess, rubric, onOpenLightbox, activeTimer }) {
  const [liveTimer, setLiveTimer] = useState(activeTimer || null);
  const [secondsLeft, setSecondsLeft] = useState(activeTimer?.secondsLeft || 0);

  useEffect(() => {
    if (activeTimer) {
      setLiveTimer(activeTimer);
      setSecondsLeft(activeTimer.secondsLeft || Math.max(0, Math.round((activeTimer.endsAt - Date.now()) / 1000)));
    }
  }, [activeTimer?.endsAt]);

  useEffect(() => {
    const socket = api.createRealtimeSocket((evt) => {
      if (evt.type === 'EVALUATION_COUNTDOWN_STARTED' && evt.payload?.studentId === peer?.id) {
        const { endsAt, segundos } = evt.payload;
        setLiveTimer({ studentId: peer.id, endsAt, secondsLeft: segundos });
        setSecondsLeft(segundos);
      } else if (evt.type === 'EVALUATION_COUNTDOWN_CANCELLED' && evt.payload?.studentId === peer?.id) {
        setLiveTimer(null);
        setSecondsLeft(0);
      } else if (
        (evt.type === 'EVALUATION_COUNTDOWN_ENDED' && evt.payload?.studentId === peer?.id) ||
        (evt.type === 'GRADE_CONFIRMED' && evt.payload?.studentId === peer?.id) ||
        (evt.type === 'STUDENT_STATE_UPDATED' && evt.payload?.studentId === peer?.id && evt.payload?.estado === 'finalizado')
      ) {
        setSecondsLeft(0);
        if (onSuccess) onSuccess();
        onClose();
      }
    });
    return () => {
      if (socket) socket.close();
    };
  }, [peer?.id]);

  useEffect(() => {
    if (!liveTimer?.endsAt) return;
    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.round((liveTimer.endsAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        if (onSuccess) onSuccess();
        onClose();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [liveTimer?.endsAt]);

  // Inicializar calificaciones de 0 a 100 para cada vista (iniciando por defecto desde 0 pts)
  const [calificaciones, setCalificaciones] = useState(() => {
    if (peer.calificaciones && peer.calificaciones.desktop !== undefined) {
      return {
        desktop: Math.max(0, Math.min(100, Number(peer.calificaciones.desktop) ?? 0)),
        tablet: Math.max(0, Math.min(100, Number(peer.calificaciones.tablet) ?? 0)),
        movil: Math.max(0, Math.min(100, Number(peer.calificaciones.movil) ?? 0))
      };
    }
    return { desktop: 0, tablet: 0, movil: 0 };
  });

  const [peerImages, setPeerImages] = useState(peer.imagenes || { desktop: [], tablet: [], movil: [] });
  const [loadingImages, setLoadingImages] = useState(!peer.imagenes);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'desktop', 'tablet', 'movil'
  const [comentario, setComentario] = useState(peer.comentario || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Cargar y sincronizar automáticamente las imágenes más recientes del estudiante evaluado
  useEffect(() => {
    const refreshImages = () => {
      if (peer?.id) {
        api.getStudentDetail(peer.id)
          .then(res => {
            if (res?.student?.imagenes) {
              setPeerImages(res.student.imagenes);
            }
          })
          .catch(() => { })
          .finally(() => setLoadingImages(false));
      }
    };

    refreshImages();

    // Sincronización en tiempo real para visualizar imágenes al instante mientras el modal está abierto
    let es = null;
    try {
      if (typeof window !== 'undefined' && typeof window.EventSource !== 'undefined') {
        es = new EventSource(`${api.API_BASE || ''}/api/events`);
        es.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (['IMAGES_UPDATED', 'IMAGES_DELETED'].includes(data.type)) {
              refreshImages();
            }
          } catch (e) { }
        };
      }
    } catch (e) { }

    const interval = setInterval(refreshImages, 4000);

    return () => {
      if (es) es.close();
      clearInterval(interval);
    };
  }, [peer?.id]);

  const numDesktop = Math.max(0, Math.min(100, Number(calificaciones.desktop) || 0));
  const numTablet = Math.max(0, Math.min(100, Number(calificaciones.tablet) || 0));
  const numMovil = Math.max(0, Math.min(100, Number(calificaciones.movil) || 0));
  const averageScore = Number(((numDesktop + numTablet + numMovil) / 3).toFixed(1));

  const getScoreTier = (score) => {
    if (score >= 90) return { label: '🌟 Excelente / Sobresaliente', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
    if (score >= 75) return { label: '👍 Muy Bueno / Aprobado', badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' };
    if (score >= 51) return { label: '⚠️ Regular / Aprobado Mínimo', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
    return { label: '❌ Insuficiente / Requiere Correcciones', badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30' };
  };

  const SECCIONES = [
    {
      id: 'desktop',
      nombre: '1. Vista Desktop (Escritorio)',
      icono: '💻',
      resolucion: '1920 × 1080 px',
      accent: 'indigo',
      badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      pillsClass: 'border-indigo-300 text-indigo-700 hover:bg-indigo-50',
      activePillClass: 'bg-indigo-600 text-white border-indigo-600',
      descripcion: 'Evalúa la estructura general, CSS Grid/Flexbox expandido, alineación pixel-perfect, jerarquía de tipografías y aprovechamiento armónico del espacio amplio.'
    },
    {
      id: 'tablet',
      nombre: '2. Vista Tablet (Tableta)',
      icono: '📱',
      resolucion: '768 × 1024 px',
      accent: 'purple',
      badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
      pillsClass: 'border-purple-300 text-purple-700 hover:bg-purple-50',
      activePillClass: 'bg-purple-600 text-white border-purple-600',
      descripcion: 'Evalúa la adaptabilidad fluida: reorganización armónica de 2 a 3 columnas, legibilidad en orientación vertical u horizontal y ergonomía táctil intermedia.'
    },
    {
      id: 'movil',
      nombre: '3. Vista Móvil (Smartphones)',
      icono: '📲',
      resolucion: '375 × 812 px',
      accent: 'emerald',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      pillsClass: 'border-emerald-300 text-emerald-700 hover:bg-emerald-50',
      activePillClass: 'bg-emerald-600 text-white border-emerald-600',
      descripcion: 'Evalúa la filosofía Mobile-First: navegación vertical accesible con una sola mano, menús desplegables/hamburguesa, tamaños táctiles y optimización de datos.'
    }
  ];

  const handleScoreChange = (seccionId, val) => {
    const clean = Math.max(0, Math.min(100, Number(val) || 0));
    setCalificaciones(prev => ({ ...prev, [seccionId]: clean }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (peer.calificacion_confirmada || peer.estado_evaluacion === 'finalizado') {
      setError('La evaluación de este estudiante ya fue finalizada y cerrada por el docente titular. No se permiten más modificaciones.');
      return;
    }
    if (peer.estado_evaluacion !== 'evaluando') {
      setError('El docente aún no ha habilitado a este expositor en estado "Evaluando".');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await api.submitEvaluation({
        evaluadorId: currentStudentId,
        evaluadoId: peer.id,
        calificaciones: {
          desktop: numDesktop,
          tablet: numTablet,
          movil: numMovil
        },
        comentario: (comentario || '').trim()
      });

      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setError(res.error || 'Error al registrar la evaluación.');
      }
    } catch (err) {
      setError('Error al comunicar con el servidor.');
    } finally {
      setSubmitting(false);
    }
  };

  const currentTier = getScoreTier(averageScore);

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 p-5 sm:p-8 relative">
        {/* Cabecera del Modal */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <img
              src={peer.avatar}
              alt={peer.nombre}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover ring-2 ring-indigo-500 shadow-sm"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200 uppercase tracking-wider">
                  Evaluando Diseño Web
                </span>
                <span className="text-[11px] font-mono font-bold text-slate-500">{peer.codigo}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">{peer.nombre}</h3>
              <p className="text-xs text-slate-500">{peer.grupo} • Calificación de 0 a 100 puntos por cada vista responsiva</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
            title="Cerrar modal"
          >
            ✕
          </button>
        </div>

        {/* Selector de pestañas para enfocarse en una vista o ver todas */}
        <div className="flex items-center justify-between gap-2 mt-4 pb-2 border-b border-slate-100">
          <span className="text-xs font-bold text-slate-500">Filtrar vista a inspeccionar:</span>
          <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${activeTab === 'all' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            >
              👁️ Las 3 Vistas
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('desktop')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${activeTab === 'desktop' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            >
              💻 Desktop ({numDesktop} pts)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tablet')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${activeTab === 'tablet' ? 'bg-white text-purple-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            >
              📱 Tablet ({numTablet} pts)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('movil')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${activeTab === 'movil' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            >
              📲 Móvil ({numMovil} pts)
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Banner de Cuenta Regresiva Activa dentro del Modal */}
          {liveTimer && secondsLeft > 0 && (
            <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white p-3.5 rounded-2xl shadow-md flex items-center justify-between font-bold text-xs animate-pulse">
              <div className="flex items-center gap-2">
                <span className="text-xl">⏱️</span>
                <div>
                  <span className="block font-black uppercase tracking-wider text-[10px] text-amber-100">
                    Cuenta Regresiva Activa por el Docente
                  </span>
                  <span>Tiempo restante para guardar tu calificación:</span>
                </div>
              </div>
              <div className="bg-black/30 px-3.5 py-1.5 rounded-xl font-mono text-base font-black text-amber-200 border border-white/20">
                {secondsLeft}s
              </div>
            </div>
          )}

          {liveTimer && secondsLeft <= 0 && (
            <div className="bg-rose-50 text-rose-800 border border-rose-300 p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2">
              <span>🔒 El tiempo de gracia ha finalizado. La evaluación de este compañero ha sido cerrada por el docente.</span>
            </div>
          )}

          {/* RENDERIZADO DE LAS 3 VISTAS: DESKTOP, TABLET Y MÓVIL */}
          {SECCIONES.filter(s => activeTab === 'all' || activeTab === s.id).map((seccion) => {
            const score = calificaciones[seccion.id] ?? 0;
            const images = peerImages[seccion.id] || [];

            return (
              <div
                key={seccion.id}
                className="bg-slate-50 rounded-2xl p-5 border border-slate-200/90 shadow-xs"
              >
                {/* Cabecera de la Sección */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-200/60">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{seccion.icono}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-black text-slate-900">{seccion.nombre}</h4>
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${seccion.badgeClass}`}>
                          {seccion.resolucion}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{seccion.descripcion}</p>
                    </div>
                  </div>

                  {/* Badge de Puntaje Actual */}
                  <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-xs">
                    <span className="text-xs font-medium text-slate-400">Puntaje:</span>
                    <span className="text-lg font-black text-indigo-700">{score}</span>
                    <span className="text-xs font-bold text-slate-400">/ 100 pts</span>
                  </div>
                </div>

                {/* VISUALIZACIÓN DE LAS IMÁGENES DE ESTA VISTA */}
                <div className="mb-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <span>🖼️ Maqueta(s) cargada(s) por {peer.nombre} para esta vista:</span>
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">
                      {images.length} {images.length === 1 ? 'imagen disponible' : 'imágenes disponibles'}
                    </span>
                  </div>

                  {loadingImages ? (
                    <div className="p-6 text-center bg-white rounded-xl border border-slate-200">
                      <div className="inline-block animate-spin rounded-full h-5 w-5 border-2 border-indigo-600 border-t-transparent"></div>
                      <p className="text-xs text-slate-400 mt-1">Cargando maquetas del estudiante...</p>
                    </div>
                  ) : images.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {images.map((img, imgIdx) => {
                        const imgUrl = img.ruta_archivo.startsWith('uploads') ? `/${img.ruta_archivo}` : img.ruta_archivo;
                        const galleryImages = images.map(i => ({
                          ...i,
                          url: i.ruta_archivo.startsWith('uploads') ? `/${i.ruta_archivo}` : i.ruta_archivo,
                          title: i.titulo || i.nombre_archivo
                        }));
                        return (
                          <div
                            key={img.id}
                            className="group relative bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md hover:border-indigo-400 transition-all cursor-pointer"
                            onClick={() => onOpenLightbox && onOpenLightbox(imgUrl, img.titulo || img.nombre_archivo, {
                              images: galleryImages,
                              index: imgIdx,
                              category: seccion.nombre
                            })}
                          >
                            <div className="aspect-video bg-slate-900 flex items-center justify-center overflow-hidden">
                              <img
                                src={imgUrl}
                                alt={img.titulo || img.nombre_archivo}
                                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                              />
                            </div>
                            <div className="p-2.5 bg-white flex items-center justify-between">
                              <div className="truncate mr-2">
                                <p className="text-[11px] font-bold text-slate-800 truncate">{img.titulo || img.nombre_archivo}</p>
                                <span className="text-[10px] text-slate-400 block">{img.nombre_archivo}</span>
                              </div>
                              <span className="shrink-0 px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white text-[10px] font-bold transition-colors">
                                🔍 Zoom
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-5 text-center bg-white/70 rounded-xl border border-dashed border-slate-300">
                      <span className="text-2xl block mb-1">📁</span>
                      <p className="text-xs font-semibold text-slate-600">
                        El estudiante aún no ha cargado maquetas en la sección {seccion.nombre.split('(')[0].trim()}.
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Puedes evaluar según el avance acordado o indicar la falta de maquetas en la retroalimentación.
                      </p>
                    </div>
                  )}
                </div>

                {/* CONTROLES DE CALIFICACIÓN DE 0 A 100 PARA ESTA VISTA */}
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between gap-4 mb-2">
                    <label className="text-xs font-bold text-slate-800">
                      Asignar Calificación de esta Vista (0 al 100):
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={score}
                        onChange={(e) => handleScoreChange(seccion.id, e.target.value)}
                        className="w-18 text-center text-sm font-black text-indigo-700 bg-slate-50 border border-slate-300 rounded-lg p-1.5 focus:bg-white focus:border-indigo-600 outline-none"
                      />
                      <span className="text-xs font-bold text-slate-500">/ 100 pts</span>
                    </div>
                  </div>

                  {/* Slider de 0 a 100 */}
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={score}
                    onChange={(e) => handleScoreChange(seccion.id, e.target.value)}
                    className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />

                  {/* Botones de calificación rápida */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5 mt-3 pt-2 border-t border-slate-100">
                    <span className="text-[11px] text-slate-400 font-medium">Accesos rápidos:</span>
                    <div className="flex flex-wrap gap-1">
                      {[50, 70, 80, 90, 100].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => handleScoreChange(seccion.id, preset)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${score === preset
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                            : 'bg-slate-50 hover:bg-indigo-50 text-slate-700 border-slate-200'
                            }`}
                        >
                          {preset} pts
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* RESUMEN FINAL EN VIVO Y CÁLCULO DE PROMEDIO (0 A 100) */}
          <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-lg border border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs text-indigo-300 font-bold uppercase tracking-wider block">
                  Cálculo Oficial en Vivo
                </span>
                <h4 className="text-lg font-black text-white mt-0.5">Nota Promedio de Coevaluación</h4>
                <p className="text-xs text-slate-400">
                  Promedio de las 3 vistas: Desktop ({numDesktop}) + Tablet ({numTablet}) + Móvil ({numMovil}) ÷ 3
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${currentTier.badge}`}>
                    {currentTier.label}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-4xl sm:text-5xl font-black text-emerald-400">{averageScore.toFixed(1)}</span>
                <span className="text-sm text-slate-400 font-bold"> / 100 pts</span>
              </div>
            </div>

            {/* Barra de Progreso Visual */}
            <div className="w-full bg-slate-800 h-2.5 rounded-full mt-4 overflow-hidden border border-slate-700">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, averageScore))}%` }}
              ></div>
            </div>
          </div>

          {/* RETROALIMENTACIÓN FORMATIVA (OPCIONAL) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Retroalimentación Formativa (Opcional)
            </label>
            <p className="text-xs text-slate-400 mb-2">
              Puedes dejar observaciones o sugerencias constructivas a tu compañero sobre sus maquetas (opcional).
            </p>
            <textarea
              rows={3}
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder="Comentarios u observaciones sobre el diseño, colores, fuentes o distribución (opcional)..."
              className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
            />
          </div>

          {(peer.calificacion_confirmada || peer.estado_evaluacion === 'finalizado' || (liveTimer && secondsLeft <= 0)) && (
            <div className="bg-amber-50 text-amber-900 border border-amber-300 p-4 rounded-2xl text-xs font-bold flex items-center gap-2">
              <span>🔒 Esta evaluación ya fue finalizada y cerrada por el docente titular. No se permiten modificaciones.</span>
            </div>
          )}

          {error && (
            <div className="text-xs text-rose-600 bg-rose-50 p-3 rounded-xl border border-rose-200">
              {error}
            </div>
          )}

          {/* Botones de Acción */}
          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting || peer.calificacion_confirmada || peer.estado_evaluacion === 'finalizado' || (liveTimer && secondsLeft <= 0)}
              className={`w-full sm:w-auto px-6 py-2.5 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 ${peer.calificacion_confirmada || peer.estado_evaluacion === 'finalizado' || (liveTimer && secondsLeft <= 0)
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-200 cursor-pointer'
                }`}
            >
              <span>{peer.calificacion_confirmada || peer.estado_evaluacion === 'finalizado' || (liveTimer && secondsLeft <= 0) ? '🔒 Evaluación Cerrada (No Modificable)' : submitting ? 'Guardando...' : `Guardar Evaluación (${averageScore.toFixed(1)} / 100 pts)`}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/**
 * -------------------------------------------------------------
 * COMPONENTE: MODAL DE AUDITORÍA DOCENTE (DocenteAuditoriaModal)
 * -------------------------------------------------------------
 */
function DocenteAuditoriaModal({ onClose }) {
  const [audit, setAudit] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAuditoria().then(data => {
      setAudit(data.auditoria || []);
      setLoading(false);
    });
  }, []);

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 md:p-8 relative">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
          <div>
            <span className="text-xs font-bold text-indigo-600 uppercase">Panel Docente Titular</span>
            <h3 className="text-xl font-bold text-slate-900">Auditoría Completa de Coevaluaciones (0 a 100 pts)</h3>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full cursor-pointer">
            ✕
          </button>
        </div>

        {loading ? (
          <p className="text-center py-10 text-xs text-slate-400">Cargando auditoría desde PostgreSQL...</p>
        ) : audit.length === 0 ? (
          <p className="text-center py-10 text-xs text-slate-400">Aún no se han enviado evaluaciones entre compañeros.</p>
        ) : (
          <div className="space-y-4">
            {audit.map((ev) => (
              <div key={ev.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span>
                    <strong className="text-indigo-600">{ev.evaluador_nombre}</strong> ({ev.evaluador_codigo}) evaluó a <strong className="text-slate-800">{ev.evaluado_nombre}</strong>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full font-black bg-emerald-100 text-emerald-800">
                    {Number(ev.nota_final).toFixed(1)} / 100 pts
                  </span>
                </div>
                {ev.calificaciones && (ev.calificaciones.desktop !== undefined || ev.calificaciones.tablet !== undefined) && (
                  <div className="flex flex-wrap gap-2 mb-2">
                    <span className="text-[11px] bg-white px-2 py-0.5 rounded-md border border-slate-200 font-semibold text-slate-700">
                      💻 Desktop: <strong className="text-indigo-600">{ev.calificaciones.desktop}</strong>/100
                    </span>
                    <span className="text-[11px] bg-white px-2 py-0.5 rounded-md border border-slate-200 font-semibold text-slate-700">
                      📱 Tablet: <strong className="text-purple-600">{ev.calificaciones.tablet}</strong>/100
                    </span>
                    <span className="text-[11px] bg-white px-2 py-0.5 rounded-md border border-slate-200 font-semibold text-slate-700">
                      📲 Móvil: <strong className="text-emerald-600">{ev.calificaciones.movil}</strong>/100
                    </span>
                  </div>
                )}
                <p className="text-xs text-slate-600 italic bg-white p-2.5 rounded-xl border border-slate-100 mb-2">
                  "{ev.comentario}"
                </p>
                <div className="flex justify-between items-center text-[10px] text-slate-400">
                  <span>Equipo: {ev.grupo_nombre}</span>
                  <span>{new Date(ev.created_at).toLocaleString('es-BO')}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * -------------------------------------------------------------
 * COMPONENTE: MODAL LIGHTBOX PARA PANTALLA COMPLETA
 * Con z-[100] para superponerse con prioridad sobre cualquier modal abierto
 * -------------------------------------------------------------
 */
function LightboxModal({ image, onClose }) {
  // `image` puede ser { url, title } (simple) o { images: [...], index: N, category: '' } (galería por categoría)
  const isGallery = image && Array.isArray(image.images) && image.images.length > 0;
  const [currentIndex, setCurrentIndex] = useState(isGallery ? (image.index || 0) : 0);

  if (!image) return null;

  const images = isGallery ? image.images : [{ url: image.url, title: image.title }];
  const current = images[currentIndex] || images[0];
  const total = images.length;

  const goPrev = (e) => {
    e.stopPropagation();
    setCurrentIndex((i) => (i - 1 + total) % total);
  };
  const goNext = (e) => {
    e.stopPropagation();
    setCurrentIndex((i) => (i + 1) % total);
  };

  // Navegación con teclado
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') setCurrentIndex((i) => (i - 1 + total) % total);
      else if (e.key === 'ArrowRight') setCurrentIndex((i) => (i + 1) % total);
      else if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [total, onClose]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-slate-950/92 backdrop-blur-md z-[100] flex flex-col items-center justify-start p-4 overflow-y-auto cursor-pointer"
    >
      {/* Cabecera */}
      <div className="w-full max-w-5xl flex items-center justify-between text-white pb-3 mb-2 border-b border-white/10 sticky top-0 bg-slate-950/90 z-10 rounded-b-xl px-2" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 min-w-0">
          {image.category && (
            <span className="text-xs font-bold bg-white/10 px-2.5 py-0.5 rounded-full text-white/80 shrink-0">
              {image.category}
            </span>
          )}
          <h4 className="text-sm font-bold truncate">{current.title || current.nombre_archivo}</h4>
        </div>
        <div className="flex items-center gap-2 shrink-0 ml-2">
          {total > 1 && (
            <span className="text-xs text-white/60 font-mono bg-white/10 px-2 py-0.5 rounded-full">
              {currentIndex + 1} / {total}
            </span>
          )}
          <button onClick={onClose} className="p-2 text-white/70 hover:text-white rounded-full transition-colors cursor-pointer text-lg font-bold" title="Cerrar (Esc)">
            ✕
          </button>
        </div>
      </div>

      {/* Imagen principal con overflow scroll si es muy alta */}
      <div
        className="max-w-5xl w-full flex items-start justify-center rounded-2xl bg-slate-900/40 overflow-y-auto"
        style={{ maxHeight: 'calc(100vh - 120px)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={current.url || `/${current.ruta_archivo}`}
          alt={current.title || current.nombre_archivo}
          className="max-w-full object-contain rounded-xl shadow-2xl"
          style={{ display: 'block', margin: '0 auto' }}
        />
      </div>

      {/* Controles de navegación */}
      {total > 1 && (
        <div className="flex items-center gap-4 mt-4" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={goPrev}
            className="px-5 py-2.5 bg-white/15 hover:bg-white/25 text-white font-bold rounded-xl transition-all cursor-pointer text-sm flex items-center gap-1.5"
          >
            ← Anterior
          </button>
          {/* Miniaturas */}
          <div className="flex items-center gap-1.5">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={(e) => { e.stopPropagation(); setCurrentIndex(idx); }}
                className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${idx === currentIndex ? 'bg-white scale-125' : 'bg-white/40 hover:bg-white/70'}`}
                title={`Imagen ${idx + 1}`}
              />
            ))}
          </div>
          <button
            onClick={goNext}
            className="px-5 py-2.5 bg-white/15 hover:bg-white/25 text-white font-bold rounded-xl transition-all cursor-pointer text-sm flex items-center gap-1.5"
          >
            Siguiente →
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * -------------------------------------------------------------
 * COMPONENTE: MODAL DE RÚBRICA GLOBAL
 * -------------------------------------------------------------
 */
function GlobalRubricModal({ rubric, onClose }) {
  if (!rubric) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 md:p-8 relative">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
          <h3 className="text-lg font-black text-slate-900">{rubric.titulo}</h3>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full cursor-pointer">
            ✕
          </button>
        </div>

        <div className="space-y-4">
          {rubric.criterios.map((c) => (
            <div key={c.id} className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex justify-between items-center mb-1">
                <h4 className="text-sm font-bold text-slate-800">{c.nombre}</h4>
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200">
                  {c.peso}%
                </span>
              </div>
              <p className="text-xs text-slate-500 mb-2">{c.descripcion}</p>
              <div className="grid grid-cols-5 gap-1.5 text-[10px]">
                {[1, 2, 3, 4, 5].map((v) => (
                  <div key={v} className="bg-white p-1.5 rounded-lg border text-center">
                    <strong className="text-indigo-600 block">Nivel {v}</strong>
                    <span className="text-slate-500 leading-tight block mt-0.5">{c.descriptores[v]}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * -------------------------------------------------------------
 * COMPONENTE PRINCIPAL: APP
 * -------------------------------------------------------------
 */
function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = typeof window !== 'undefined' ? localStorage.getItem('upds_session_user') : null;
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  const [currentView, setCurrentView] = useState(() => {
    try {
      const saved = typeof window !== 'undefined' ? localStorage.getItem('upds_session_user') : null;
      if (!saved) return 'login';
      const user = JSON.parse(saved);
      if (!user) return 'login';
      return user.rol === 'docente' ? 'docente-students' : 'student-dashboard';
    } catch (e) {
      return 'login';
    }
  });

  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [rubric, setRubric] = useState(null);
  const [showRubricModal, setShowRubricModal] = useState(false);
  const [showAuditoriaModal, setShowAuditoriaModal] = useState(false);
  const [evaluatePeerTarget, setEvaluatePeerTarget] = useState(null);

  useEffect(() => {
    api.getRubric()
      .then(d => {
        if (d && d.rubrica) setRubric(d.rubrica);
      })
      .catch(err => console.warn('No se pudo cargar la rúbrica en este momento:', err));
  }, []);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('upds_session_user', JSON.stringify(user));
    } catch (e) { }
    if (user.rol === 'docente') {
      setCurrentView('docente-students');
    } else {
      setCurrentView('student-dashboard');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('upds_session_user');
    } catch (e) { }
    setSelectedStudentId(null);
    setCurrentView('login');
  };

  const handleSelectStudent = (studentId) => {
    setSelectedStudentId(studentId);
    setCurrentView('student-detail');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-800 antialiased">
      {/* Barra de Notificación Superior */}
      <aside className="bg-slate-900 text-slate-300 text-xs py-2 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>
              <strong>🐘 PostgreSQL 16 en Docker Activo (Puerto 5433):</strong> Docente registrado: <code className="text-indigo-300 font-mono">raul.noguera.rocha</code> / <code className="text-indigo-300 font-mono">admin.123</code>.
            </span>
          </div>
          <span className="text-slate-400 font-mono text-[11px]">Diseño Web I • UPDS</span>
        </div>
      </aside>

      {/* Barra de Navegación */}
      <Navbar
        currentUser={currentUser}
        onLogout={handleLogout}
        onNavigate={setCurrentView}
        onOpenRubric={() => setShowRubricModal(true)}
        currentView={currentView}
      />

      {/* Contenedor Principal Garantizado sin Pantallas en Blanco */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        {!currentUser ? (
          currentView === 'register' ? (
            <RegisterView
              onRegisterSuccess={handleLoginSuccess}
              onGoLogin={() => setCurrentView('login')}
            />
          ) : (
            <LoginView
              onLoginSuccess={handleLoginSuccess}
              onGoRegister={() => setCurrentView('register')}
            />
          )
        ) : currentUser.rol === 'docente' ? (
          selectedStudentId ? (
            <StudentDetailView
              studentId={selectedStudentId}
              onBack={() => {
                setSelectedStudentId(null);
                setCurrentView('docente-students');
              }}
              onOpenLightbox={(url, title) => setLightboxImage({ url, title })}
            />
          ) : (
            <DocenteDashboard
              currentUser={currentUser}
              onSelectStudent={handleSelectStudent}
              onOpenAuditoria={() => setShowAuditoriaModal(true)}
            />
          )
        ) : (
          <StudentDashboardView
            currentUser={currentUser}
            onOpenLightbox={(url, title, gallery) => setLightboxImage(gallery || { url, title })}
            onOpenEvaluateModal={(peer, onSuccessCallback, activeTimer) =>
              setEvaluatePeerTarget({ peer, onSuccessCallback, activeTimer })
            }
          />
        )}
      </main>

      {/* Modales del Sistema */}
      {showRubricModal && (
        <GlobalRubricModal
          rubric={rubric}
          onClose={() => setShowRubricModal(false)}
        />
      )}

      {showAuditoriaModal && (
        <DocenteAuditoriaModal
          onClose={() => setShowAuditoriaModal(false)}
        />
      )}

      {evaluatePeerTarget && (
        <EvaluatePeerModal
          peer={evaluatePeerTarget.peer}
          currentStudentId={currentUser?.id}
          rubric={rubric}
          onClose={() => {
            setEvaluatePeerTarget(null);
            setLightboxImage(null);
          }}
          onSuccess={evaluatePeerTarget.onSuccessCallback}
          onOpenLightbox={(url, title, gallery) => setLightboxImage(gallery || { url, title })}
          activeTimer={evaluatePeerTarget.activeTimer}
        />
      )}

      {/* Lightbox con z-[100] renderizado al final para superponerse directamente sobre el modal de coevaluación */}
      {lightboxImage && (
        <LightboxModal
          image={lightboxImage}
          onClose={() => setLightboxImage(null)}
        />
      )}

      {/* Pie de Página */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Universidad Privada Domingo Savio (UPDS) • Asignatura: <strong>Diseño Web I</strong></p>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Stack: React 18 + Node.js + SQLite Nativo</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
