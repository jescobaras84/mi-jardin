# CONTEXTO_IA — Mi Jardín
(Renombra o copia como CLAUDE.md / AGENTS.md / instrucciones de un GPT o Gem.)

## Resumen
App para cuidar plantas (tierra e hidroponía): riego, abono, pH/EC, recordatorios, diagnóstico por foto con IA,
planes de tratamiento con prioridad, evolución con fotos, diario, hijos/esquejes. Dueño: Jonathan (no programa;
construye con Claude Code + subagentes VoltAgent). Usuarios: Jonathan y su familia.

## Objetivo del proyecto (v1, fin 23 dic 2026)
Sacar la app de Claude: PWA instalable (GitHub Pages) + IndexedDB + Supabase (familia, sync, fotos)
+ IA y avisos en Supabase. Detalle: PROJECT.md, ROADMAP.md, docs/arquitectura.md.

## Stack
- app/: HTML/CSS/JS sin framework ni build. PWA (manifest + service worker).
- Datos locales: IndexedDB (base "mi-jardin"). Nube: Supabase (Auth enlace mágico, Postgres + RLS, Storage).
- supabase/functions/ia: Edge Function con Gemini (nivel gratis); se publica sola desde GitHub. Avisos 7:00 CR (13:00 UTC) con Web Push: pendiente.

## Estructura
app/ (index.html, js/, css/, icons/, manifest.webmanifest, sw.js) · supabase/ (migraciones SQL y funciones) · docs/ · herramientas/projectos/ · web/ (página en Netlify)

## Reglas
- Siempre en español; fechas dd/mm/aaaa, zona America/Costa_Rica.
- Una historia por sesión; no tocar nada fuera de la historia pedida.
- NUNCA secretos en app/: claves de Gemini, DeepSeek, VAPID y service_role solo como secretos de Supabase o de GitHub.
  En app/ solo URL de Supabase + anon key (protegida por RLS).
- NUNCA datos reales en el repo (respaldos *.html/*.json de Jonathan van fuera). Datos de prueba inventados en docs/ejemplo.json.
- No instalar paquetes sin preguntar. Sin alert/confirm/prompt: diálogos dentro de la página.
- Conservar: tareas calculadas a partir de eventos (no guardadas), validación del JSON de la IA, guía local de síntomas sin conexión.
- Al terminar cada historia: explicar cómo probarla en el iPhone y listar archivos cambiados; actualizar los archivos de seguimiento (abajo).

## Archivos de seguimiento (Claude y Codex)
Este repo lo trabajan Claude (CLAUDE.md) y Codex (AGENTS.md) con las mismas reglas; también se sigue en ProjectOS.
- Al empezar: lee HANDOFF.md, STATUS.md, PROJECT.md y ROADMAP.md, y comprueba que el código coincide con STATUS.md antes de cambiar nada.
- Al terminar cada historia:
  - actualiza STATUS.md;
  - agrega UNA fila al final de CHANGELOG.md (| dd/mm/aaaa | Claude o Codex | modelo | historia | resultado | verificación | siguiente |), sin «|» dentro de las celdas;
  - reescribe HANDOFF.md con asistente, modelo y siguiente tarea;
  - todo en el mismo commit que el cambio.
- Si la skill ProjectOS está disponible (en la Lenovo), guarda además el avance con ella. En la nube basta con los archivos: herramientas/projectos/Registrar-en-ProjectOS.cmd los pasa a ProjectOS.
- CAMBIOS.md es otra cosa: el control de cambios de alcance (qué se pidió fuera del plan y su impacto).

## Estado
Ver STATUS.md (estado real), ROADMAP.md (qué sigue) y HANDOFF.md (relevo de la última sesión).
