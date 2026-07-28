# AGENTS.md

## Project Context

Nymeria es una plataforma de educación online enfocada en la venta de videotutoriales y programas formativos.

La experiencia debe sentirse como una mezcla entre:

* MasterClass
* Domestika
* Udemy (premium)
* Coursera
* Linear
* Stripe

No construir interfaces genéricas de dashboard o CRUD.

---

## Technology Stack

* React 18
* TypeScript
* Vite
* TailwindCSS
* React Query
* Zustand
* React Router

Respetar siempre esta arquitectura.

No agregar librerías innecesarias.

---

## Product Vision

Cada pantalla debe transmitir:

* Profesionalismo
* Confianza
* Autoridad
* Aprendizaje
* Progreso
* Motivación

El usuario debe sentir que está invirtiendo en su crecimiento profesional.

---

## UI Principles

### Prioridad visual

1. Contenido
2. Profesor
3. Beneficio
4. Acción principal

Nunca saturar la interfaz.

---

### Espaciado

Usar espacios amplios.

Evitar:

* Componentes pegados
* Cards demasiado pequeñas
* Formularios comprimidos

---

### Tipografía

Crear jerarquías claras:

* Hero Title
* Section Title
* Card Title
* Description
* Metadata

Evitar bloques grandes de texto.

---

### Colores

Mantener apariencia premium.

Preferir:

* Fondos limpios
* Contrastes suaves
* Colores de acción consistentes

Evitar:

* Gradientes exagerados
* Colores neón
* Sombras agresivas

---

## UX Rules

### Landing Page

Debe incluir:

* Hero potente
* Beneficios principales
* Cursos destacados
* Testimonios
* Instructor destacado
* Preguntas frecuentes
* CTA final

No crear landing pages genéricas.

---

### Catálogo

Priorizar:

* Descubrimiento
* Filtros claros
* Búsqueda rápida
* Cards atractivas

Cada curso debe mostrar:

* Imagen
* Título
* Instructor
* Nivel
* Duración
* Valoración
* Precio

---

### Página de Curso

Debe responder rápidamente:

* Qué aprenderé
* Para quién es
* Qué incluye
* Duración
* Temario
* Opiniones
* Garantías

La compra debe sentirse sencilla.

---

### Reproductor de Clases

Priorizar:

* Consumo de contenido
* Seguimiento de progreso
* Navegación entre lecciones

Mantener distracciones al mínimo.

---

### Perfil del Alumno

Mostrar:

* Progreso general
* Cursos activos
* Cursos completados
* Logros
* Actividad reciente

Debe motivar a continuar aprendiendo.

---

## Components

Todos los componentes deben ser:

* Reutilizables
* Responsivos
* Accesibles
* Tipados

Evitar duplicar código.

---

## Responsive Design

Diseñar siempre Mobile First.

Breakpoints:

* Mobile
* Tablet
* Desktop
* Wide Desktop

Cada nueva pantalla debe verse bien en todos los tamaños.

---

## Loading States

Toda petición asíncrona debe tener:

* Skeletons
* Loading states
* Error states
* Empty states

Nunca dejar espacios vacíos.

---

## Code Quality

Antes de generar código:

1. Analizar la arquitectura existente.
2. Reutilizar componentes existentes.
3. Mantener consistencia visual.
4. Mantener consistencia de naming.

No crear archivos innecesarios.

---

## Design References

Inspirarse visualmente en:

* MasterClass
* Domestika
* Stripe
* Linear
* Coursera

Evitar diseños tipo:

* Bootstrap clásico
* AdminLTE
* CRUD tradicional
* Paneles empresariales genéricos

---

## When Creating New Screens

Siempre explicar:

1. Objetivo de la pantalla.
2. Estructura visual.
3. Experiencia móvil.
4. Componentes reutilizados.
5. Código final.

Pensar primero como Product Designer y después como Frontend Engineer.

---

## Absolute Rules

NO:

* Diseños CRUD genéricos.
* Tablas innecesarias.
* Formularios largos sin UX.
* Cards básicas sin jerarquía visual.
* Interfaces que parezcan sistemas internos.

SÍ:

* Experiencias premium.
* Conversión a compra.
* Aprendizaje guiado.
* Progreso visible.
* Interfaces modernas y limpias.
