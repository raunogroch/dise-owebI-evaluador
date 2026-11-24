/**
 * Aplicación Web Principal en React 18
 * Asignatura: Diseño Web I - UPDS
 * Arquitectura: React Hooks, Componentes Funcionales, State Management y REST API
 */

const { useState, useEffect, useMemo, useCallback } = React;
const api = window.api;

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
              Sistema de Evaluación y Portafolio Web <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100 ml-1">React 18</span>
            </h1>
          </div>
        </div>

        {/* Acciones de Navegación y Usuario */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenRubric}
            className="hidden md:inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 px-3 py-1.5 rounded-xl border border-slate-200 transition-colors"
          >
            📋 <span>Rúbrica Oficial</span>
          </button>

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

  const handleQuickDocente = async () => {
    setLoading(true);
    try {
      const res = await api.login('raunogroch', 'admin123');
      if (res.success) {
        onLoginSuccess(res.user);
      } else {
        setError(res.error || 'No se pudo iniciar sesión con las credenciales de docente.');
      }
    } catch (err) {
      setError('No se pudo conectar con el servidor.');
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

      {/* Acceso Rápido Docente */}
      <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-4 mb-6">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] font-bold text-indigo-800 uppercase tracking-wider block">
            👑 Primer Usuario: Docente
          </span>
          <span className="text-[10px] font-mono font-bold bg-indigo-200/60 text-indigo-900 px-2 py-0.5 rounded-md">
            raunogroch
          </span>
        </div>
        <p className="text-xs text-indigo-700 mb-3">
          Docente titular registrado en PostgreSQL con usuario <strong>raunogroch</strong> y contraseña <strong>admin123</strong>.
        </p>
        <button
          type="button"
          onClick={handleQuickDocente}
          disabled={loading}
          className="w-full py-2.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-indigo-200 flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Ingresar como Docente (raunogroch / admin123)</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Usuario o Correo Electrónico</label>
          <input
            type="text"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="raunogroch o correo de estudiante"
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
            placeholder="admin123"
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
    codigo: '',
    grupo: 'Equipo Alpha - E-Commerce',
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Código Universitario <span className="text-rose-500">*</span></label>
            <input
              type="text"
              required
              name="codigo"
              value={formData.codigo}
              onChange={handleChange}
              placeholder="UPDS-84920"
              className="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition-all font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Equipo / Grupo <span className="text-rose-500">*</span></label>
            <select
              name="grupo"
              value={formData.grupo}
              onChange={handleChange}
              className="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition-all font-medium"
            >
              <option value="Equipo Alpha - E-Commerce">Equipo Alpha - E-Commerce</option>
              <option value="Equipo Beta - Dashboard">Equipo Beta - Dashboard</option>
              <option value="Equipo Gamma - Turismo">Equipo Gamma - Turismo</option>
              <option value="Equipo Delta - Portafolio">Equipo Delta - Portafolio</option>
            </select>
          </div>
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
 * COMPONENTE: PANEL DOCENTE - SECCIÓN ESTUDIANTES REGISTRADOS
 * -------------------------------------------------------------
 */
function DocenteDashboard({ currentUser, onSelectStudent, onOpenAuditoria }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterGroup, setFilterGroup] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const loadStudents = async () => {
    setLoading(true);
    try {
      const data = await api.getStudents();
      setStudents(data.students || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const totalDesktop = students.reduce((acc, s) => acc + s.count_desktop, 0);
  const totalTablet = students.reduce((acc, s) => acc + s.count_tablet, 0);
  const totalMovil = students.reduce((acc, s) => acc + s.count_movil, 0);

  const filteredStudents = useMemo(() => {
    return students.filter(st => {
      const matchGroup = filterGroup === 'all' || st.grupo === filterGroup;
      const matchSearch = searchTerm === '' ||
        st.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        st.codigo.toLowerCase().includes(searchTerm.toLowerCase());
      return matchGroup && matchSearch;
    });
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
            <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              SQLite Conectado
            </span>
          </div>
        </div>

        {/* KPIs del Curso */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-800">
          <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
            <span className="text-[11px] font-medium text-slate-400 uppercase">Estudiantes Registrados</span>
            <p className="text-2xl font-black text-white mt-1">{students.length}</p>
          </div>
          <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
            <span className="text-[11px] font-medium text-indigo-300 uppercase">💻 Maquetas Desktop</span>
            <p className="text-2xl font-black text-indigo-400 mt-1">{totalDesktop}</p>
          </div>
          <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
            <span className="text-[11px] font-medium text-purple-300 uppercase">📱 Maquetas Tablet</span>
            <p className="text-2xl font-black text-purple-400 mt-1">{totalTablet}</p>
          </div>
          <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
            <span className="text-[11px] font-medium text-emerald-300 uppercase">📲 Maquetas Móvil</span>
            <p className="text-2xl font-black text-emerald-400 mt-1">{totalMovil}</p>
          </div>
        </div>
      </section>

      {/* SECCIÓN PRINCIPAL: ESTUDIANTES REGISTRADOS */}
      <section className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-black text-slate-900">Sección: Estudiantes Registrados</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Ingresa al perfil de cualquier estudiante para cargar y gestionar imágenes en las tres secciones: <strong>Desktop</strong>, <strong>Tablet</strong> y <strong>Móvil</strong>.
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
            <select
              value={filterGroup}
              onChange={(e) => setFilterGroup(e.target.value)}
              className="text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none font-semibold text-slate-700"
            >
              <option value="all">Todos los Equipos</option>
              <option value="Equipo Alpha - E-Commerce">Equipo Alpha - E-Commerce</option>
              <option value="Equipo Beta - Dashboard">Equipo Beta - Dashboard</option>
              <option value="Equipo Gamma - Turismo">Equipo Gamma - Turismo</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-indigo-600 border-t-transparent"></div>
            <p className="text-xs text-slate-400 mt-2">Cargando estudiantes desde SQLite...</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <p className="text-sm font-bold text-slate-700">No se encontraron estudiantes registrados con los filtros aplicados.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStudents.map((st) => (
              <article
                key={st.id}
                className="bg-white rounded-2xl border border-slate-200 hover:border-indigo-400 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <img
                      src={st.avatar}
                      alt={st.nombre}
                      className="w-14 h-14 rounded-2xl object-cover border border-slate-200 group-hover:ring-2 group-hover:ring-indigo-500 transition-all"
                    />
                    <span className="px-2.5 py-1 text-[11px] font-mono font-bold rounded-lg bg-slate-100 text-slate-700">
                      {st.codigo}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {st.nombre}
                  </h4>
                  <p className="text-xs text-slate-400 mb-1">{st.email}</p>
                  <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 mb-4">
                    {st.grupo}
                  </span>

                  {/* Conteo de las 3 secciones */}
                  <div className="grid grid-cols-3 gap-1.5 py-3 border-t border-slate-100 text-center">
                    <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-500 block uppercase">Desktop</span>
                      <span className="text-xs font-black text-indigo-600">{st.count_desktop} img</span>
                    </div>
                    <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-500 block uppercase">Tablet</span>
                      <span className="text-xs font-black text-purple-600">{st.count_tablet} img</span>
                    </div>
                    <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-500 block uppercase">Móvil</span>
                      <span className="text-xs font-black text-emerald-600">{st.count_movil} img</span>
                    </div>
                  </div>

                  {st.promedio_recibido && (
                    <div className="mt-2 text-right">
                      <span className="text-[11px] text-slate-400">Promedio Coevaluación: </span>
                      <strong className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        {Number(st.promedio_recibido).toFixed(2)} / 5.0
                      </strong>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => onSelectStudent(st.id)}
                    className="w-full py-2.5 px-4 bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                  >
                    <span>Ingresar al Estudiante</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/**
 * -------------------------------------------------------------
 * COMPONENTE: VISTA DETALLADA DEL ESTUDIANTE (3 SECCIONES DE IMÁGENES)
 * -------------------------------------------------------------
 */
function StudentDetailView({ studentId, onBack, onOpenLightbox }) {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDetail = async () => {
    setLoading(true);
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
    loadDetail();
  }, [studentId]);

  const handleUploadImage = async (seccion, file) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result;
      await api.uploadImage(studentId, {
        seccion,
        filename: file.name,
        base64Data,
        titulo: `${seccion.toUpperCase()} - ${file.name}`
      });
      loadDetail();
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteImage = async (imageId) => {
    if (confirm('¿Deseas eliminar esta imagen de la sección?')) {
      await api.deleteImage(imageId);
      loadDetail();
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
      <section className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8 mb-8">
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
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {student.email} • Registrado el {new Date(student.created_at).toLocaleDateString('es-BO')}
            </p>
            <p className="text-xs text-slate-600 mt-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
              📌 Carga y gestiona las maquetas de diseño web del estudiante en las tres secciones obligatorias: <strong>Desktop</strong>, <strong>Tablet</strong> y <strong>Móvil</strong>.
            </p>
          </div>
        </div>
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
          onUpload={(file) => handleUploadImage('desktop', file)}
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
          onUpload={(file) => handleUploadImage('tablet', file)}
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
          onUpload={(file) => handleUploadImage('movil', file)}
          onDelete={handleDeleteImage}
          onOpenLightbox={onOpenLightbox}
        />
      </div>
    </div>
  );
}

/**
 * -------------------------------------------------------------
 * COMPONENTE: SECCIÓN INDIVIDUAL DE IMÁGENES (ImageSection)
 * -------------------------------------------------------------
 */
function ImageSection({ seccion, title, subtitle, badgeColor, icon, images, onUpload, onDelete, onOpenLightbox }) {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      await onUpload(file);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <section className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-lg">
            {icon}
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
        </div>
        <span className={`px-3 py-1 bg-${badgeColor}-50 text-${badgeColor}-700 font-bold text-xs rounded-xl border border-${badgeColor}-200`}>
          {images.length} imágenes
        </span>
      </div>

      {/* Zona de Subida */}
      <div className="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-2xl p-6 text-center bg-slate-50/60 transition-all">
        <input
          type="file"
          id={`upload-${seccion}`}
          accept="image/png, image/jpeg, image/webp, image/svg+xml"
          onChange={handleFileChange}
          className="hidden"
        />
        <label htmlFor={`upload-${seccion}`} className="cursor-pointer block">
          <div className="w-12 h-12 bg-white rounded-2xl shadow-sm text-slate-700 flex items-center justify-center mx-auto mb-2 border border-slate-200">
            <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <span className="text-xs font-bold text-slate-800 block">Cargar Imagen para {title}</span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Soporta formatos PNG, JPG, WEBP o SVG</span>
          <span className="inline-block mt-3 px-3 py-1 bg-white text-xs font-bold text-slate-700 rounded-lg border border-slate-200 shadow-xs hover:border-slate-400">
            {uploading ? '⏳ Guardando en el servidor...' : 'Seleccionar Archivo'}
          </span>
        </label>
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

  const loadStudentData = async () => {
    setLoading(true);
    try {
      const [peersData, studentData] = await Promise.all([
        api.getPeers(currentUser.id),
        api.getStudentDetail(currentUser.id)
      ]);
      setPeers(peersData.peers || []);
      setDetail(studentData.student || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudentData();
  }, [currentUser.id]);

  const imgs = detail?.imagenes || { desktop: [], tablet: [], movil: [] };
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
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-emerald-100 text-emerald-800">
              Estudiante Registrado
            </span>
            <h2 className="text-2xl font-black text-slate-900 mt-1">{currentUser.nombre}</h2>
            <p className="text-xs text-slate-500 font-mono">{currentUser.codigo} • {currentUser.email}</p>
            <p className="text-xs font-semibold text-indigo-600 mt-1">{currentUser.grupo}</p>

            <div className="mt-4 p-4 bg-indigo-50/60 rounded-2xl border border-indigo-100 text-xs text-indigo-900">
              🎉 <strong>¡Bienvenido a tu panel de Diseño Web I!</strong> Aquí puedes consultar tus maquetas en las 3 secciones (Desktop, Tablet y Móvil) y calificar a tus compañeros de equipo con la rúbrica oficial.
            </div>
          </div>
        </div>
      </section>

      {/* MÓDULO: COEVALUACIÓN DE COMPAÑEROS */}
      <section className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-6 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-black text-slate-900">Calificar a tus Compañeros de Equipo</h3>
            <p className="text-xs text-slate-500">Evalúa a los integrantes de tu mismo proyecto con los 4 criterios de la rúbrica.</p>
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {peers.map((peer) => (
              <article
                key={peer.id}
                className={`bg-white rounded-2xl border ${peer.yaEvaluado ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200'} p-5 flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <img src={peer.avatar} alt={peer.nombre} className="w-12 h-12 rounded-2xl object-cover border" />
                    {peer.yaEvaluado ? (
                      <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-emerald-100 text-emerald-800">
                        ✓ Evaluado
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-amber-100 text-amber-800 animate-pulse">
                        Pendiente
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-slate-800">{peer.nombre}</h4>
                  <p className="text-xs text-slate-400 font-mono">{peer.codigo}</p>

                  {peer.yaEvaluado && (
                    <div className="mt-3 p-2.5 bg-white rounded-xl border border-emerald-100 text-xs">
                      <span className="text-slate-500">Nota asignada: </span>
                      <strong className="text-emerald-700 font-black">{peer.nota_final.toFixed(2)} / 5.0</strong>
                      <p className="italic text-slate-500 mt-1 line-clamp-2">"{peer.comentario}"</p>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => onOpenEvaluateModal(peer, () => loadStudentData())}
                    className={`w-full py-2 px-3 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                      peer.yaEvaluado
                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-200'
                    }`}
                  >
                    {peer.yaEvaluado ? 'Modificar Evaluación' : 'Evaluar Compañero'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* TUS ENTREGAS EN LAS 3 SECCIONES */}
      <section className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
        <h3 className="text-lg font-black text-slate-900 mb-2">Tus Maquetas en las Tres Secciones</h3>
        <p className="text-xs text-slate-500 mb-6">Visualiza las imágenes que el docente y tus compañeros revisarán de tu proyecto.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-700">💻 Desktop</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700">
                {imgs.desktop.length} img
              </span>
            </div>
            {imgs.desktop.length > 0 ? (
              <img
                src={`/${imgs.desktop[0].ruta_archivo}`}
                alt="Desktop"
                onClick={() => onOpenLightbox(`/${imgs.desktop[0].ruta_archivo}`, imgs.desktop[0].nombre_archivo)}
                className="w-full aspect-video object-cover rounded-xl cursor-pointer"
              />
            ) : (
              <p className="text-xs text-slate-400 italic py-4 text-center">Sin imágenes aún</p>
            )}
          </div>

          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-700">📱 Tablet</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-purple-50 text-purple-700">
                {imgs.tablet.length} img
              </span>
            </div>
            {imgs.tablet.length > 0 ? (
              <img
                src={`/${imgs.tablet[0].ruta_archivo}`}
                alt="Tablet"
                onClick={() => onOpenLightbox(`/${imgs.tablet[0].ruta_archivo}`, imgs.tablet[0].nombre_archivo)}
                className="w-full aspect-video object-cover rounded-xl cursor-pointer"
              />
            ) : (
              <p className="text-xs text-slate-400 italic py-4 text-center">Sin imágenes aún</p>
            )}
          </div>

          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-700">📲 Móvil</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700">
                {imgs.movil.length} img
              </span>
            </div>
            {imgs.movil.length > 0 ? (
              <img
                src={`/${imgs.movil[0].ruta_archivo}`}
                alt="Móvil"
                onClick={() => onOpenLightbox(`/${imgs.movil[0].ruta_archivo}`, imgs.movil[0].nombre_archivo)}
                className="w-full aspect-video object-cover rounded-xl cursor-pointer"
              />
            ) : (
              <p className="text-xs text-slate-400 italic py-4 text-center">Sin imágenes aún</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * -------------------------------------------------------------
 * COMPONENTE: MODAL PARA EVALUAR COMPAÑERO (EvaluatePeerModal)
 * -------------------------------------------------------------
 */
function EvaluatePeerModal({ peer, currentStudentId, onClose, onSuccess, rubric }) {
  const [calificaciones, setCalificaciones] = useState(() => {
    if (peer.calificaciones) return peer.calificaciones;
    const initial = {};
    rubric?.criterios?.forEach(c => initial[c.id] = 4);
    return initial;
  });
  const [comentario, setComentario] = useState(peer.comentario || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const calculateScore = () => {
    if (!rubric?.criterios) return 0;
    let total = 0;
    rubric.criterios.forEach(c => {
      const val = Number(calificaciones[c.id]) || 1;
      total += val * (c.peso / 100);
    });
    return total.toFixed(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (comentario.trim().length < 15) {
      setError('Por favor redacta un comentario cualitativo más completo (mínimo 15 caracteres).');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await api.submitEvaluation({
        evaluadorId: currentStudentId,
        evaluadoId: peer.id,
        calificaciones,
        comentario: comentario.trim()
      });

      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setError(res.error || 'Error al guardar la evaluación.');
      }
    } catch (err) {
      setError('Error al comunicar con el servidor.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 md:p-8 relative">
        <div className="flex items-start justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <img src={peer.avatar} alt={peer.nombre} className="w-14 h-14 rounded-full object-cover ring-2 ring-indigo-500" />
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Evaluando a</span>
              <h3 className="text-xl font-bold text-slate-900">{peer.nombre}</h3>
              <p className="text-xs text-indigo-600 font-medium">{peer.codigo} • {peer.grupo}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {rubric?.criterios?.map((crit) => {
            const currentVal = calificaciones[crit.id] || 4;
            const desc = crit.descriptores[currentVal] || '';

            return (
              <div key={crit.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-slate-800">{crit.nombre}</h4>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {crit.peso}% peso
                  </span>
                </div>
                <p className="text-xs text-slate-500 mb-3">{crit.descripcion}</p>

                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setCalificaciones({ ...calificaciones, [crit.id]: v })}
                      className={`py-2 px-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        currentVal === v
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-300 scale-[1.02]'
                          : 'bg-white hover:bg-indigo-50 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>

                <div className="mt-2 text-[11px] text-indigo-900 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">
                  <strong>Nivel {currentVal}:</strong> {desc}
                </div>
              </div>
            );
          })}

          <div className="bg-slate-900 text-white p-4 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-xs text-indigo-200 font-medium uppercase">Cálculo de Nota en Vivo</span>
              <p className="text-xs text-slate-400">Media ponderada de los 4 criterios</p>
            </div>
            <div className="text-right">
              <span className="text-3xl font-black text-emerald-400">{calculateScore()}</span>
              <span className="text-sm text-slate-400 font-bold"> / 5.0</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Retroalimentación Cualitativa Constructiva <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows="3"
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder="Escribe comentarios constructivos sobre el aporte de tu compañero..."
              className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
            />
          </div>

          {error && <div className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200">{error}</div>}

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md cursor-pointer"
            >
              {submitting ? 'Guardando...' : 'Guardar Evaluación'}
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
            <span className="text-xs font-bold text-indigo-600 uppercase">Panel Docente</span>
            <h3 className="text-xl font-bold text-slate-900">Auditoría Completa de Evaluaciones</h3>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full cursor-pointer">
            ✕
          </button>
        </div>

        {loading ? (
          <p className="text-center py-10 text-xs text-slate-400">Cargando auditoría...</p>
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
                    {Number(ev.nota_final).toFixed(2)} / 5.0
                  </span>
                </div>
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
 * -------------------------------------------------------------
 */
function LightboxModal({ image, onClose }) {
  if (!image) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4 cursor-pointer"
    >
      <div className="w-full max-w-5xl flex items-center justify-between text-white pb-3 mb-2 border-b border-white/10" onClick={(e) => e.stopPropagation()}>
        <h4 className="text-sm font-bold truncate max-w-lg">{image.title}</h4>
        <button onClick={onClose} className="p-2 text-white/70 hover:text-white rounded-full transition-colors cursor-pointer">
          ✕
        </button>
      </div>
      <div className="max-w-5xl max-h-[80vh] overflow-hidden flex items-center justify-center rounded-2xl bg-slate-900/40 p-2" onClick={(e) => e.stopPropagation()}>
        <img src={image.url} alt={image.title} className="max-w-full max-h-[75vh] object-contain rounded-xl shadow-2xl" />
      </div>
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
    const saved = localStorage.getItem('upds_session_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [currentView, setCurrentView] = useState(() => {
    const saved = localStorage.getItem('upds_session_user');
    if (!saved) return 'login';
    const user = JSON.parse(saved);
    return user.rol === 'docente' ? 'docente-students' : 'student-dashboard';
  });

  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [rubric, setRubric] = useState(null);
  const [showRubricModal, setShowRubricModal] = useState(false);
  const [showAuditoriaModal, setShowAuditoriaModal] = useState(false);
  const [evaluatePeerTarget, setEvaluatePeerTarget] = useState(null);

  useEffect(() => {
    api.getRubric().then(d => setRubric(d.rubrica));
  }, []);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem('upds_session_user', JSON.stringify(user));
    if (user.rol === 'docente') {
      setCurrentView('docente-students');
    } else {
      setCurrentView('student-dashboard');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('upds_session_user');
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
              <strong>🐘 PostgreSQL 16 en Docker Activo (Puerto 5433):</strong> Docente registrado: <code className="text-indigo-300 font-mono">raunogroch</code> / <code className="text-indigo-300 font-mono">admin123</code>.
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

      {/* Contenedor Principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        {currentView === 'login' && (
          <LoginView
            onLoginSuccess={handleLoginSuccess}
            onGoRegister={() => setCurrentView('register')}
          />
        )}

        {currentView === 'register' && (
          <RegisterView
            onRegisterSuccess={handleLoginSuccess}
            onGoLogin={() => setCurrentView('login')}
          />
        )}

        {currentView === 'docente-students' && currentUser?.rol === 'docente' && (
          <DocenteDashboard
            currentUser={currentUser}
            onSelectStudent={handleSelectStudent}
            onOpenAuditoria={() => setShowAuditoriaModal(true)}
          />
        )}

        {currentView === 'student-detail' && currentUser?.rol === 'docente' && selectedStudentId && (
          <StudentDetailView
            studentId={selectedStudentId}
            onBack={() => {
              setSelectedStudentId(null);
              setCurrentView('docente-students');
            }}
            onOpenLightbox={(url, title) => setLightboxImage({ url, title })}
          />
        )}

        {currentView === 'student-dashboard' && currentUser?.rol === 'estudiante' && (
          <StudentDashboardView
            currentUser={currentUser}
            onOpenLightbox={(url, title) => setLightboxImage({ url, title })}
            onOpenEvaluateModal={(peer, onSuccessCallback) => setEvaluatePeerTarget({ peer, onSuccessCallback })}
          />
        )}
      </main>

      {/* Modales */}
      {lightboxImage && (
        <LightboxModal
          image={lightboxImage}
          onClose={() => setLightboxImage(null)}
        />
      )}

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
          onClose={() => setEvaluatePeerTarget(null)}
          onSuccess={evaluatePeerTarget.onSuccessCallback}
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

// Montar la aplicación React en el DOM
const rootElement = document.getElementById('root');
const root = ReactDOM.createRoot(rootElement);
root.render(<App />);
