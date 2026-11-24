/**
 * Datos semilla iniciales para el Sistema de Evaluación por Pares
 * Asignatura: Diseño Web I - UPDS
 */

export const INITIAL_DATA = {
  rubric: {
    id: 'rubrica_web_1',
    titulo: 'Rúbrica de Evaluación por Pares - Proyecto Web I',
    descripcion: 'Evaluación integral del desempeño individual, aporte técnico y colaboración en equipo.',
    escalaMaxima: 5,
    criterios: [
      {
        id: 'crit_tecnico',
        nombre: 'Aporte Técnico y Calidad',
        descripcion: 'Calidad del código HTML5 semántico, CSS responsivo, buenas prácticas y resolución de problemas técnicos.',
        peso: 30, // 30%
        descriptores: {
          1: 'Aporte mínimo o con errores graves de sintaxis y estructura.',
          2: 'Aporte básico, con deficiencias en responsividad y maquetación.',
          3: 'Aporte aceptable, cumple los requerimientos básicos del proyecto.',
          4: 'Buen aporte, código limpio, estructurado y responsivo.',
          5: 'Aporte sobresaliente, código modular, pixel-perfect y accesible.'
        }
      },
      {
        id: 'crit_puntualidad',
        nombre: 'Compromiso y Puntualidad',
        descripcion: 'Cumplimiento de las entregas asignadas dentro de los plazos del sprint y asistencia a reuniones de equipo.',
        peso: 25, // 25%
        descriptores: {
          1: 'Frecuentes retrasos e incumplimiento en sus tareas asignadas.',
          2: 'Entregas tardías que afectaron el flujo de trabajo del equipo.',
          3: 'Entregó sus partes a tiempo con recordatorios previos.',
          4: 'Puntual y comprometido en la mayoría de las actividades.',
          5: 'Siempre puntual, constante y riguroso con los compromisos acordados.'
        }
      },
      {
        id: 'crit_comunicacion',
        nombre: 'Trabajo en Equipo y Comunicación',
        descripcion: 'Disposición para escuchar, comunicar avances/bloqueos a tiempo y colaborar constructivamente.',
        peso: 25, // 25%
        descriptores: {
          1: 'Aislado, no comunica su avance ni responde a mensajes del equipo.',
          2: 'Comunicación limitada o reactiva sólo ante insistencia.',
          3: 'Se comunica de forma adecuada y colabora cuando se le solicita.',
          4: 'Buena comunicación, receptivo al feedback y apoya al grupo.',
          5: 'Comunicación ejemplar, facilita consensos y apoya activamente a todos.'
        }
      },
      {
        id: 'crit_iniciativa',
        nombre: 'Iniciativa y Proactividad',
        descripcion: 'Capacidad para proponer mejoras, resolver imprevistos y aportar valor más allá de lo estrictamente asignado.',
        peso: 20, // 20%
        descriptores: {
          1: 'Pasivo, espera indicaciones constantes sin proponer nada.',
          2: 'Poca iniciativa, se limita estrictamente a lo mínimo indispensable.',
          3: 'Muestra interés y propone soluciones ocasionalmente.',
          4: 'Proactivo, investiga alternativas y mejora los componentes.',
          5: 'Altamente innovador, impulsa soluciones creativas y eleva el nivel del equipo.'
        }
      }
    ]
  },

  grupos: [
    {
      id: 'g1',
      nombre: 'Equipo Alpha',
      proyecto: 'Portal Web E-Commerce Responsivo',
      descripcion: 'Plataforma de ventas con catálogo responsivo, carrito dinámico y validación de formularios.'
    },
    {
      id: 'g2',
      nombre: 'Equipo Beta',
      proyecto: 'Dashboard de Gestión Universitaria',
      descripcion: 'Interfaz analítica con gráficos CSS Grid, diseño Mobile First y componentes accesibles.'
    },
    {
      id: 'g3',
      nombre: 'Equipo Gamma',
      proyecto: 'Landing Page Interactiva de Turismo',
      descripcion: 'Sitio promocional con efectos CSS modernos, animaciones fluidas y maquetación Pixel Perfect.'
    }
  ],

  usuarios: [
    // Docente / Administrador
    {
      id: 'usr_admin',
      nombre: 'Ing. Carlos Arana',
      email: 'carana@upds.edu.bo',
      rol: 'admin',
      cargo: 'Docente Titular - Diseño Web I',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
      grupoId: null
    },

    // Estudiantes - Grupo 1
    {
      id: 'usr_1',
      nombre: 'Alejandro Morales',
      email: 'amorales@estudiantes.upds.edu.bo',
      codigo: 'UPDS-74921',
      rol: 'estudiante',
      rolEquipo: 'Líder & Frontend Developer',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
      grupoId: 'g1'
    },
    {
      id: 'usr_2',
      nombre: 'Beatriz Rojas',
      email: 'brojas@estudiantes.upds.edu.bo',
      codigo: 'UPDS-75104',
      rol: 'estudiante',
      rolEquipo: 'Diseñadora UI/UX & CSS',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      grupoId: 'g1'
    },
    {
      id: 'usr_3',
      nombre: 'Carlos Mendoza',
      email: 'cmendoza@estudiantes.upds.edu.bo',
      codigo: 'UPDS-73892',
      rol: 'estudiante',
      rolEquipo: 'Maquetador HTML5 & Accesibilidad',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      grupoId: 'g1'
    },
    {
      id: 'usr_4',
      nombre: 'Diana Vargas',
      email: 'dvargas@estudiantes.upds.edu.bo',
      codigo: 'UPDS-76210',
      rol: 'estudiante',
      rolEquipo: 'Integración JS & Responsividad',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
      grupoId: 'g1'
    },

    // Estudiantes - Grupo 2
    {
      id: 'usr_5',
      nombre: 'Esteban Flores',
      email: 'eflores@estudiantes.upds.edu.bo',
      codigo: 'UPDS-74115',
      rol: 'estudiante',
      rolEquipo: 'Frontend Lead',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      grupoId: 'g2'
    },
    {
      id: 'usr_6',
      nombre: 'Fernanda Ortiz',
      email: 'fortiz@estudiantes.upds.edu.bo',
      codigo: 'UPDS-75893',
      rol: 'estudiante',
      rolEquipo: 'UI/UX & Mobile First',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
      grupoId: 'g2'
    },
    {
      id: 'usr_7',
      nombre: 'Gabriel Paz',
      email: 'gpaz@estudiantes.upds.edu.bo',
      codigo: 'UPDS-76342',
      rol: 'estudiante',
      rolEquipo: 'Estructuración Web & Grid',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
      grupoId: 'g2'
    },

    // Estudiantes - Grupo 3
    {
      id: 'usr_8',
      nombre: 'Helena Ramos',
      email: 'hramos@estudiantes.upds.edu.bo',
      codigo: 'UPDS-74890',
      rol: 'estudiante',
      rolEquipo: 'Frontend Architecture',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      grupoId: 'g3'
    },
    {
      id: 'usr_9',
      nombre: 'Ignacio Silva',
      email: 'isilva@estudiantes.upds.edu.bo',
      codigo: 'UPDS-75432',
      rol: 'estudiante',
      rolEquipo: 'Diseño Visual & CSS3 Effects',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
      grupoId: 'g3'
    }
  ],

  // Evaluaciones iniciales pre-cargadas para evidenciar el comportamiento del sistema
  evaluaciones: [
    {
      id: 'eval_101',
      evaluadorId: 'usr_2', // Beatriz evalúa a Alejandro
      evaluadoId: 'usr_1',
      grupoId: 'g1',
      fecha: '2026-11-20T14:30:00Z',
      calificaciones: {
        crit_tecnico: 5,
        crit_puntualidad: 4,
        crit_comunicacion: 5,
        crit_iniciativa: 5
      },
      notaCalculada: 4.75, // (5*0.3)+(4*0.25)+(5*0.25)+(5*0.2) = 1.5 + 1.0 + 1.25 + 1.0 = 4.75
      comentario: 'Excelente liderazgo en el proyecto. Alejandro ayudó a resolver la estructura del Flexbox cuando el menú se desbordaba y siempre estuvo dispuesto a explicar el código.'
    },
    {
      id: 'eval_102',
      evaluadorId: 'usr_3', // Carlos evalúa a Alejandro
      evaluadoId: 'usr_1',
      grupoId: 'g1',
      fecha: '2026-11-21T10:15:00Z',
      calificaciones: {
        crit_tecnico: 4,
        crit_puntualidad: 5,
        crit_comunicacion: 4,
        crit_iniciativa: 4
      },
      notaCalculada: 4.25, // (4*0.3)+(5*0.25)+(4*0.25)+(4*0.2) = 1.2 + 1.25 + 1.0 + 0.8 = 4.25
      comentario: 'Muy buen trabajo en la integración general del sitio. Se mantuvo muy puntual en todas las entregas parciales del repositorio.'
    },
    {
      id: 'eval_103',
      evaluadorId: 'usr_1', // Alejandro evalúa a Beatriz
      evaluadoId: 'usr_2',
      grupoId: 'g1',
      fecha: '2026-11-22T16:00:00Z',
      calificaciones: {
        crit_tecnico: 5,
        crit_puntualidad: 5,
        crit_comunicacion: 5,
        crit_iniciativa: 5
      },
      notaCalculada: 5.0,
      comentario: 'El diseño en Figma y su posterior conversión a CSS fue impecable. Muy detallista con los contrastes cromáticos y la accesibilidad.'
    },
    {
      id: 'eval_104',
      evaluadorId: 'usr_5', // Esteban evalúa a Fernanda
      evaluadoId: 'usr_6',
      grupoId: 'g2',
      fecha: '2026-11-22T11:20:00Z',
      calificaciones: {
        crit_tecnico: 4,
        crit_puntualidad: 4,
        crit_comunicacion: 4,
        crit_iniciativa: 4
      },
      notaCalculada: 4.0,
      comentario: 'Fernanda resolvió muy bien los media queries para dispositivos móviles. Buen trabajo colaborativo.'
    }
  ]
};

