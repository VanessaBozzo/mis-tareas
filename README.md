# MIS TAREAS

Aplicación web funcional desarrollada para organizar tareas académicas de manera simple, visual y ordenada.

## Descripción

Esta aplicación permite crear, visualizar, buscar, filtrar, editar, completar, eliminar lógicamente, restaurar y eliminar definitivamente tareas. Además, incorpora almacenamiento local para conservar la información incluso al recargar la página.

## Tecnologías utilizadas

- HTML5
- CSS3
- JavaScript
- Bootstrap 5

## Funcionalidades principales

- Crear tareas con:
  - título
  - ramo
  - fecha límite
  - prioridad
  - descripción
- Validaciones con HTML5 y JavaScript
- Sanitización básica de entradas
- Título en mayúscula
- Ramo en mayúscula
- Autocompletado dinámico del ramo según los ramos ya creados por la persona usuaria
- Búsqueda por título, ramo o descripción
- Filtro por:
  - activas
  - pendientes
  - completadas
  - eliminadas
  - prioridad
  - ramo
- Contadores de tareas:
  - activas
  - pendientes
  - completadas
  - eliminadas
- Tarjetas resumen superiores que también funcionan como filtros rápidos
- Cambio de estado de pendiente a completada
- Edición de tareas existentes
- Eliminación lógica
- Restauración de tareas eliminadas
- Eliminación definitiva de tareas eliminadas
- Guardado en `localStorage`
- Diseño responsive para escritorio, tablet y celular

## Estructura del proyecto

```plaintext
index.html
styles.css
script.js
README.md
USO_IA.md