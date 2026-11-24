# Sistema de Evaluación por Pares (Peer Evaluation System)
**Asignatura:** Diseño Web I  
**Institución:** Universidad Privada Domingo Savio (UPDS)  
**Rol del Sistema:** Arquitectura de Software y Desarrollo de Solución Web

---

## 1. Visión General del Proyecto

Este sistema permite gestionar el proceso de **evaluación por pares (peer evaluation)** para proyectos de desarrollo web en equipo. Facilita la coevaluación objetiva y estructurada de los estudiantes hacia sus compañeros de grupo y proporciona al docente/administrador un panel de control con métricas, auditoría de calificaciones y exportación de notas.

---

## 2. Arquitectura de Roles (RBAC)

### 🧑‍🎓 Rol Estudiante
* **Visualización de Compañeros:** Accede a la lista de integrantes de su mismo equipo de proyecto, excluyendo su propia persona (regla de no autoevaluación).
* **Rúbrica Interactiva Ponderada:** Evalúa a cada compañero mediante 4 criterios oficiales con escala 1 a 5 y cálculo de nota en tiempo real:
  1. *Aporte Técnico y Calidad de Código* (30%)
  2. *Compromiso y Puntualidad* (25%)
  3. *Trabajo en Equipo y Comunicación* (25%)
  4. *Iniciativa y Proactividad* (20%)
* **Retroalimentación Cualitativa Obligatoria:** Brinda comentarios formativos y constructivos sobre fortalezas y áreas de mejora.
* **Módulo de Feedback Anónimo:** Consulta su promedio global recibido, el desglose por criterio de la rúbrica y los comentarios recibidos de sus compañeros de manera 100% anónima para preservar la objetividad y cordialidad del equipo.

### 🛡️ Rol Administrador (Docente / Coordinador)
* **Panel de Control con KPIs:** Monitorea en tiempo real el porcentaje de avance global de evaluaciones, total de estudiantes, equipos y promedio general del curso.
* **Matriz de Calificaciones:** Tabla consolidada con filtros por equipo y búsqueda por nombre o código de estudiante.
* **Auditoría Desanonimizada:** Puede inspeccionar a cualquier estudiante para ver exactamente qué compañero lo evaluó, qué nota le asignó en cada criterio y qué comentario escribió.
* **Exportación Oficial (CSV):** Descarga inmediata de las calificaciones consolidadas para importar en sistemas de actas académicas.
* **Restablecimiento de Datos:** Botón para reiniciar a los datos semilla iniciales durante pruebas y demostraciones.

---

## 3. Estructura del Proyecto

```text
sistema-evaluacion/
├── index.html            # Estructura semántica HTML5 y maquetación responsiva
├── css/
│   └── styles.css        # Tipografías, scrollbar y transiciones personalizadas
├── js/
│   ├── app.js            # Controlador principal y selector de usuario/rol
│   ├── data.js           # Datos iniciales (estudiantes, grupos, rúbrica, evaluaciones)
│   ├── storage.js        # Capa de persistencia (localStorage) y lógica de negocio
│   ├── student.js        # Vistas y formularios interactivos del estudiante
│   └── admin.js          # Métricas, auditoría y reportes del administrador
└── README.md             # Documentación técnica de arquitectura
```

---

## 4. Cómo Probar el Sistema

1. Abre el archivo `sistema-evaluacion/index.html` en cualquier navegador web moderno (Chrome, Edge, Safari, Firefox) o mediante una extensión como **Live Server**.
2. En la barra superior, usa el **Selector de Usuario** para cambiar de rol:
   * **Como Estudiante (ej. Alejandro Morales o Beatriz Rojas):** Realiza una evaluación a un compañero pendiente, experimenta con los botones de la rúbrica (1 a 5), observa el cálculo dinámico de la nota ponderada y envía el formulario. Luego ve a la pestaña *"Mi Retroalimentación Recibida"*.
   * **Como Administrador (Ing. Carlos Arana):** Observa cómo se actualizaron los porcentajes de avance, filtra por equipo, haz clic en *"Ver Auditoría"* para verificar el desglose y descarga el archivo CSV con *"Exportar Calificaciones"*.

