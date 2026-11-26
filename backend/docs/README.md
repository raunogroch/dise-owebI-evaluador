# PLAN DE ENSEÑANZA – DISEÑO WEB I

> **Proyecto integrador:** backend NestJS + PostgreSQL, frontend React + TypeScript con Vite e imágenes en `backend/uploads/`.
> `docker-compose.yml` y `.env` están en la raíz y levantan `postgres`, `backend` y `frontend`.
> Arranque recomendado: `docker compose up -d --build` y acceso en `http://localhost:3000`.
> Guía completa de uso, estructura y ejecución local: [SETUP.md](SETUP.md).

## 1. Objetivo general de la asignatura

Desarrollar sitios web utilizando HTML5 y CSS3, aplicando principios de diseño responsivo, reproducción visual Pixel Perfect y frameworks CSS como Bootstrap y Tailwind CSS, gestionando el código fuente mediante Git y GitHub, y respetando los estándares de calidad y validación del W3C.

## 2. Microcompetencia específica

**DESARROLLA SITIOS WEB EN HTML Y CSS DISEÑADOS PARA MÚLTIPLES PLATAFORMAS Y RESPONSIVE USANDO FRAMEWORK CSS Y BAJO LOS ESTÁNDARES DE CALIDAD W3C.**

## 3. Contenidos generales

### Unidad 1. Control de versiones y gestión de proyectos

- Introducción al control de versiones.
- Conceptos fundamentales de Git.
- Instalación y configuración de Git.
- Inicialización de repositorios.
- Comandos básicos: `git init`, `git status`, `git add`, `git commit`, `git log`.
- Gestión de ramas: `git branch`, `git switch` y `git merge`.
- Introducción a GitHub.
- Creación de repositorios remotos.
- Conexión entre repositorios locales y remotos.
- Publicación de cambios mediante `git push`.
- Actualización de proyectos mediante `git pull`.
- Archivo README.md y documentación de proyectos.
- Buenas prácticas para organizar y versionar proyectos web.

### Unidad 2. Fundamentos de HTML5

- Introducción a HTML y HTML5.
- Estructura básica de un documento HTML.
- Etiquetas, atributos y elementos.
- Encabezados, párrafos y textos.
- Enlaces e hipervínculos.
- Imágenes y recursos multimedia.
- Listas ordenadas y desordenadas.
- Tablas y organización de información.
- Etiquetas semánticas: `header`, `nav`, `main`, `section`, `article`, `aside` y `footer`.
- Formularios HTML5.
- Tipos de campos y atributos de formularios.
- Validaciones nativas: `required`, `minlength`, `maxlength`, `pattern`, `type` y `placeholder`.
- Organización de contenido mediante HTML semántico.
- Buenas prácticas de accesibilidad y estructura.

### Unidad 3. Fundamentos de CSS3

- Introducción a CSS3.
- Formas de aplicar CSS: inline, interno y externo.
- Selectores básicos, combinadores y selectores de atributos.
- Especificidad y herencia.
- Colores, fondos y transparencias.
- Tipografías y propiedades de texto.
- Unidades absolutas y relativas: px, %, em, rem, vw y vh.
- Modelo de caja (Box Model).
- Márgenes, bordes, rellenos y dimensiones.
- Propiedad `display`.
- Posicionamiento: static, relative, absolute, fixed y sticky.
- Pseudoclases y pseudoelementos.
- Flexbox.
- CSS Grid.
- Sombras, bordes y efectos visuales.
- Transiciones y animaciones.
- Organización y reutilización de estilos CSS.

### Unidad 4. Diseño visual y metodología Pixel Perfect

- Introducción al concepto Pixel Perfect.
- Diferencia entre diseño visual y desarrollo frontend.
- Interpretación de diseños y prototipos en Figma.
- Análisis de referencias visuales.
- Identificación de dimensiones, márgenes y espaciados.
- Análisis de colores, tipografías y jerarquías visuales.
- Identificación de componentes y secciones.
- Construcción de estructuras HTML a partir de diseños.
- Reproducción de estilos mediante CSS3.
- Comparación entre diseño original e implementación.
- Uso de herramientas de desarrollador (DevTools).
- Ajuste de tamaños, alineaciones, márgenes y proporciones.
- Comparación mediante capturas de pantalla y superposición de imágenes (overlay).
- Adaptación del diseño a diferentes resoluciones.
- Corrección progresiva de diferencias visuales.

### Unidad 5. Diseño web responsivo

- Conceptos de diseño responsivo.
- Diseño Mobile First.
- Viewport y configuración para dispositivos móviles.
- Unidades relativas y fluidas.
- Media Queries.
- Breakpoints.
- Flexbox y Grid aplicados al diseño responsivo.
- Imágenes y elementos multimedia adaptables.
- Navegaciones responsivas.
- Adaptación de formularios y componentes.
- Pruebas en resoluciones de escritorio, tabletas y móviles.
- Verificación de compatibilidad entre navegadores.

### Unidad 6. Framework CSS Bootstrap

- Introducción a los frameworks CSS.
- Características y ventajas de Bootstrap.
- Instalación mediante CDN.
- Estructura y sistema de contenedores.
- Sistema de grillas (Grid System).
- Filas y columnas responsivas.
- Breakpoints de Bootstrap.
- Utilidades de espaciado, colores y tipografía.
- Botones, tarjetas y alertas.
- Barras de navegación.
- Formularios y validaciones visuales.
- Componentes de interfaz.
- Modales, acordeones y elementos interactivos.
- Personalización de componentes.
- Construcción de páginas responsivas utilizando Bootstrap.
- Aplicación de Bootstrap en el proyecto integrador.

### Unidad 7. Framework CSS Tailwind CSS

- Introducción a Tailwind CSS.
- Filosofía Utility First.
- Instalación y configuración.
- Estructura de trabajo.
- Clases utilitarias.
- Colores, fondos y tipografías.
- Márgenes, padding y dimensiones.
- Flexbox y Grid mediante utilidades.
- Diseño responsivo con prefijos de breakpoint.
- Estados hover, focus y active.
- Bordes, sombras y efectos visuales.
- Personalización de estilos y configuración.
- Construcción de componentes reutilizables.
- Desarrollo de interfaces responsivas con Tailwind CSS.
- Aplicación de Tailwind CSS en ejercicios y componentes del proyecto.

### Unidad 8. Estándares, calidad y publicación

- Estándares de calidad del W3C.
- Validación de documentos HTML.
- Validación de hojas de estilo CSS.
- Buenas prácticas de codificación.
- Accesibilidad y estructura semántica.
- Optimización de imágenes y recursos.
- Organización de carpetas y archivos.
- Compatibilidad entre navegadores.
- Pruebas de funcionamiento y visualización.
- Revisión de diseño responsivo.
- Documentación técnica mediante README.md.
- Publicación de proyectos mediante GitHub Pages u otro servicio de alojamiento estático.

---

## 4. Planificación diaria de contenidos

### Día 2 – Introducción a Git e inicio del proyecto integrador

- Presentación del control de versiones.
- Conceptos de repositorio, commit y seguimiento de cambios.
- Instalación y configuración de Git.
- Comandos iniciales: `git init`, `git status`, `git add` y `git commit`.
- Presentación del proyecto integrador.
- Selección del contexto del sitio web que desarrollará cada estudiante.
- Definición del nombre, objetivo, público destinatario y necesidad que atenderá.
- Creación de la estructura inicial del proyecto.

**Actividad:** crear el repositorio local e iniciar la documentación del proyecto.

### Día 3 – GitHub y planificación visual del proyecto

- Introducción a GitHub.
- Creación de repositorios remotos.
- Vinculación del repositorio local con GitHub.
- Comandos `git push`, `git pull` y `git clone`.
- Introducción a README.md.
- Introducción a Figma y referencias visuales.
- Identificación de páginas web de referencia.
- Selección del diseño que servirá como guía para el proyecto integrador.

**Actividad:** publicar el repositorio en GitHub y seleccionar una referencia visual para el proyecto.

### Día 4 – HTML5 I: estructura básica de documentos web

- Introducción a HTML5.
- Estructura básica del documento.
- Etiquetas y atributos.
- Encabezados y párrafos.
- Enlaces e imágenes.
- Listas ordenadas y desordenadas.
- Organización de archivos y recursos.

**Actividad:** construir la primera estructura HTML del proyecto integrador.

**Práctica 1 (4%):** creación de una página web utilizando la estructura básica de HTML5.

### Día 5 – HTML5 II: semántica y análisis Pixel Perfect

- Etiquetas semánticas de HTML5.
- Estructura de encabezado, navegación, contenido principal y pie de página.
- Organización de secciones y artículos.
- Introducción a Pixel Perfect.
- Análisis de referencias visuales.
- Identificación de componentes, dimensiones, márgenes, colores y tipografías.
- Interpretación de diseños realizados en Figma.
- Relación entre estructura HTML y composición visual.

**Actividad:** descomponer el diseño de referencia en secciones y componentes HTML.

### Día 6 – HTML5 III: formularios y tablas

- Creación de formularios.
- Tipos de campos de entrada.
- Etiquetas `label`, `input`, `textarea`, `select` y `button`.
- Atributos de validación HTML5.
- Tablas y organización de datos.
- Buenas prácticas de formularios.
- Aplicación de formularios al proyecto integrador.

**Actividad:** construir un formulario y una tabla relacionados con el contexto del proyecto.

**Práctica 2 (4%):** desarrollo de formularios y tablas utilizando HTML5.

### Día 7 – CSS3 I: fundamentos y reproducción visual

- Introducción a CSS3.
- Aplicación de estilos externos.
- Selectores y especificidad.
- Colores, fondos y tipografías.
- Tamaños y unidades de medida.
- Márgenes, bordes y rellenos.
- Box Model.
- Identidad visual del proyecto.
- Reproducción de colores, fuentes y estilos de la referencia.

**Actividad:** aplicar los estilos iniciales al proyecto integrador siguiendo la referencia visual.

### Día 8 – CSS3 II: maquetación y Pixel Perfect

- Propiedad `display`.
- Posicionamiento de elementos.
- Flexbox.
- CSS Grid.
- Distribución de contenido.
- Alineación y distribución de componentes.
- Dimensiones y proporciones.
- Espaciados y márgenes.
- Comparación entre referencia e implementación.
- Ajustes visuales mediante DevTools.

**Actividad:** maquetar la página principal del proyecto buscando fidelidad con el diseño de referencia.

**Práctica 3 (4%):** reproducción de una interfaz web utilizando HTML5 y CSS3.

### Día 9 – Evaluación 1: HTML5 y CSS3

- Desarrollo práctico individual.
- Construcción de una interfaz web.
- Aplicación de etiquetas semánticas.
- Uso de selectores CSS.
- Aplicación del Box Model.
- Maquetación mediante Flexbox o Grid.
- Organización de archivos y carpetas.
- Verificación del funcionamiento visual.

**Evaluación 1 (20%).**

### Día 10 – CSS3 III: diseño responsivo

- Introducción al diseño responsivo.
- Metodología Mobile First.
- Configuración del viewport.
- Media Queries.
- Breakpoints.
- Unidades relativas.
- Adaptación de imágenes y elementos.
- Navegaciones responsivas.
- Flexbox y Grid responsivos.
- Pixel Perfect adaptado a diferentes dispositivos.

**Actividad:** adaptar el proyecto integrador a resoluciones de escritorio, tabletas y móviles.

**Práctica 4 (4%):** implementación de diseño responsivo mediante CSS3.

### Día 11 – CSS3 IV: efectos y componentes visuales

- Pseudoclases.
- Pseudoelementos.
- Estados hover, focus y active.
- Sombras y bordes.
- Transiciones.
- Transformaciones.
- Animaciones.
- Personalización de botones, tarjetas y elementos visuales.
- Mejora de la experiencia de usuario.

**Actividad:** incorporar efectos y mejorar la presentación visual del proyecto integrador.

### Día 12 – Bootstrap I: introducción y sistema de grillas

- Introducción a Bootstrap.
- Instalación mediante CDN.
- Estructura de Bootstrap.
- Contenedores.
- Sistema de grillas.
- Filas y columnas.
- Breakpoints.
- Utilidades de espaciado.
- Utilidades de colores y tipografía.
- Diseño responsivo con Bootstrap.

**Actividad:** reconstruir una sección de la interfaz utilizando Bootstrap.

**Práctica 5 (4%):** desarrollo de una interfaz responsiva utilizando Bootstrap.

### Día 13 – Bootstrap II: componentes y construcción de interfaces

- Barra de navegación.
- Botones.
- Tarjetas.
- Formularios.
- Alertas.
- Tablas.
- Modales.
- Acordeones.
- Componentes interactivos.
- Personalización de componentes.
- Integración de Bootstrap en proyectos web.

**Actividad:** desarrollar una interfaz con componentes Bootstrap y aplicar sus funcionalidades visuales.

### Día 14 – Evaluación 2: Bootstrap y diseño responsivo

- Desarrollo práctico individual.
- Implementación de una interfaz mediante Bootstrap.
- Uso del sistema de grillas.
- Aplicación de componentes.
- Diseño responsivo.
- Organización de archivos.
- Verificación de visualización en diferentes dispositivos.

**Evaluación 2 (20%).**

### Día 15 – Tailwind CSS I: fundamentos y configuración

- Introducción a Tailwind CSS.
- Filosofía Utility First.
- Instalación y configuración.
- Clases utilitarias.
- Colores y fondos.
- Tipografías.
- Márgenes y padding.
- Dimensiones.
- Bordes y sombras.
- Construcción de componentes básicos.

**Actividad:** construir una interfaz sencilla utilizando clases utilitarias de Tailwind CSS.

### Día 16 – Tailwind CSS II: diseño responsivo y componentes

- Flexbox con Tailwind CSS.
- CSS Grid con Tailwind CSS.
- Diseño responsivo.
- Breakpoints.
- Estados hover, focus y active.
- Personalización de componentes.
- Organización de clases.
- Construcción de tarjetas, formularios y navegaciones.
- Comparación entre Bootstrap y Tailwind CSS.

**Actividad:** desarrollar una sección responsiva utilizando Tailwind CSS.

### Día 17 – Integración, optimización y estándares W3C

- Integración de conocimientos HTML5 y CSS3.
- Aplicación de Bootstrap o Tailwind CSS.
- Revisión de estructura y semántica.
- Validación HTML mediante herramientas W3C.
- Validación CSS mediante herramientas W3C.
- Compatibilidad entre navegadores.
- Optimización de imágenes.
- Revisión de diseño responsivo.
- Comparación Pixel Perfect con la referencia original.
- Corrección de diferencias visuales.
- Actualización del repositorio GitHub.

**Actividad:** realizar una revisión técnica y visual completa del proyecto integrador.

### Día 18 – Revisión final y preparación de defensas

- Revisión del proyecto integrador.
- Verificación de navegación y secciones.
- Revisión de estructura de carpetas y archivos.
- Verificación de HTML y CSS.
- Pruebas en dispositivos y resoluciones.
- Revisión del repositorio GitHub.
- Actualización del README.md.
- Preparación de tres diapositivas para la defensa.
- Preparación de la presentación y demostración del proyecto.

**Actividad:** entregar la versión final del proyecto y preparar su defensa individual.

### Día 19 – Defensa de proyectos finales I

- Presentación individual de los proyectos.
- Exposición del contexto y objetivo del proyecto.
- Justificación de las decisiones de diseño.
- Presentación de la estructura y organización de archivos.
- Demostración del funcionamiento del sitio web.
- Explicación de HTML5, CSS3 y frameworks utilizados.
- Verificación del conocimiento del código fuente por parte del estudiante.

### Día 20 – Defensa de proyectos finales II

- Continuación de las defensas individuales.
- Presentación y demostración de los proyectos restantes.
- Justificación de la estructura y decisiones técnicas.
- Explicación de la implementación responsiva.
- Verificación del uso de HTML5, CSS3, Bootstrap o Tailwind CSS.
- Comprobación del dominio del código fuente.
- Evaluación final del proyecto integrador.

---

## 5. Planificación de prácticas y evaluaciones

| Actividad                            | Día de solicitud o realización | Ponderación |
| ------------------------------------ | -----------------------------: | ----------: |
| Práctica 1: HTML5 básico             |                          Día 4 |          4% |
| Práctica 2: Formularios y tablas     |                          Día 6 |          4% |
| Práctica 3: Maquetación HTML5 y CSS3 |                          Día 8 |          4% |
| Evaluación 1: HTML5 y CSS3           |                          Día 9 |         20% |
| Práctica 4: Diseño responsivo        |                         Día 10 |          4% |
| Práctica 5: Bootstrap                |                         Día 12 |          4% |
| Evaluación 2: Bootstrap y responsivo |                         Día 14 |         20% |
| Proyecto final: desarrollo y defensa |                   Días 19 y 20 |         40% |
| **TOTAL**                            |                                |    **100%** |

## 6. Proyecto integrador final

**Título:** Desarrollo de un sitio web responsivo mediante HTML5, CSS3 y frameworks CSS.

El proyecto integrador consiste en diseñar y desarrollar un sitio web de acuerdo con un contexto seleccionado por cada estudiante. El proyecto deberá evolucionar progresivamente durante las clases, aplicando los conocimientos adquiridos en cada unidad.

### Etapas de desarrollo

1. **Planificación:** definición del contexto, nombre, objetivo y público destinatario.
2. **Control de versiones:** creación del repositorio Git y publicación en GitHub.
3. **Diseño de referencia:** selección de un prototipo o referencia visual en Figma.
4. **Estructura:** construcción de las páginas utilizando HTML5 semántico.
5. **Diseño visual:** aplicación de CSS3 y reproducción Pixel Perfect.
6. **Maquetación:** organización de componentes mediante Flexbox y Grid.
7. **Responsividad:** adaptación para computadoras, tabletas y teléfonos móviles.
8. **Framework CSS:** aplicación de Bootstrap o Tailwind CSS, según los requisitos establecidos.
9. **Optimización:** validación de código, revisión visual y compatibilidad.
10. **Entrega:** documentación, repositorio actualizado y defensa individual.

### Requisitos mínimos del proyecto

- Sitio web con un contexto definido.
- Estructura HTML5 semántica.
- Hojas de estilo CSS3 organizadas.
- Diseño visual basado en una referencia.
- Aplicación de criterios Pixel Perfect.
- Diseño responsivo para diferentes dispositivos.
- Uso de Bootstrap o Tailwind CSS.
- Navegación funcional entre las secciones.
- Formularios con validaciones HTML5 cuando corresponda.
- Código organizado y legible.
- Repositorio GitHub actualizado.
- Archivo README.md con información del proyecto.
- Validación técnica y visual.

### Presentación del proyecto

La defensa deberá incluir tres diapositivas:

**Diapositiva 1: Identificación del proyecto**

- Nombre del proyecto.
- Contexto o necesidad identificada.
- Objetivo.
- Justificación.

**Diapositiva 2: Estructura y funcionalidades**

- Secciones principales.
- Funcionalidades implementadas.
- Navegación del sitio.
- Adaptación responsiva.

**Diapositiva 3: Implementación técnica**

- Estructura de carpetas y archivos.
- Tecnologías utilizadas.
- Uso de HTML5 y CSS3.
- Framework CSS aplicado.
- Repositorio GitHub.

Durante la defensa, cada estudiante deberá ejecutar su proyecto, demostrar su funcionamiento y explicar las decisiones técnicas y visuales implementadas.

---

## 7. Metodología de enseñanza

La asignatura se desarrollará mediante una metodología teórico-práctica y participativa, priorizando la aplicación inmediata de los contenidos en el proyecto integrador.

Cada sesión combinará:

- Explicación de conceptos y fundamentos.
- Demostraciones prácticas del docente.
- Ejercicios guiados.
- Desafíos individuales.
- Aplicación de conocimientos al proyecto integrador.
- Revisión y retroalimentación.

## 8. Recursos y herramientas

- Visual Studio Code.
- Git.
- GitHub.
- Navegadores web.
- Herramientas de desarrollador (DevTools).
- Figma.
- HTML5.
- CSS3.
- Bootstrap.
- Tailwind CSS.
- Validadores W3C.
- GitHub Pages u otro servicio de publicación estática.

## 9. Criterios generales de evaluación

- Estructura semántica y correcta utilización de HTML5.
- Aplicación de propiedades y selectores CSS3.
- Organización y legibilidad del código.
- Reproducción visual de referencias mediante Pixel Perfect.
- Implementación de diseños responsivos.
- Uso adecuado de Bootstrap o Tailwind CSS.
- Aplicación de buenas prácticas y estándares W3C.
- Gestión del proyecto mediante Git y GitHub.
- Funcionamiento, presentación y dominio del proyecto final.
