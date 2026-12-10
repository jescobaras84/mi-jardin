# PROJECT — Mi Jardín

## Resumen
App para cuidar plantas (tierra e hidroponía): riego, abono, pH/EC, recordatorios, diagnóstico por foto con IA,
planes de tratamiento con prioridad, evolución con fotos, diario, hijos/esquejes. Dueño: Jonathan (no programa;
construye con Claude Code + subagentes VoltAgent). Usuarios: Jonathan y su familia.

## Objetivo del proyecto (v1, fin 23 dic 2026)
Sacar la app de Claude: PWA instalable (GitHub Pages) + IndexedDB + Supabase (familia, sync, fotos)
+ IA y avisos en Supabase (Edge Functions). Plan completo: https://claude.ai/artifact/5W7SBB9zbzd8UwoPWqxZBj · docs/arquitectura.md · CAMBIOS.md (control de cambios).

## Stack
- app/: HTML/CSS/JS sin framework ni build. PWA (manifest + service worker).
- Datos locales: IndexedDB (base "mi-jardin"). Nube: Supabase (Auth enlace mágico, Postgres + RLS, Storage).
- supabase/functions/ia: Edge Function con Gemini (nivel gratis): identify, diagnose, compare, plan, care, propagation, match.
  Se publica sola desde GitHub (.github/workflows/supabase-functions.yml). Avisos 7:00 CR (13:00 UTC) con Web Push: pendiente.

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
- Al terminar cada historia: explicar cómo probarla en el iPhone y listar archivos cambiados; actualizar "Estado" abajo.
