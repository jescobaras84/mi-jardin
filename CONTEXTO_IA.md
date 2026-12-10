# CONTEXTO_IA — Mi Jardín
(Renombra o copia como CLAUDE.md / AGENTS.md / instrucciones de un GPT o Gem.)

## Resumen
App para cuidar plantas (tierra e hidroponía): riego, abono, pH/EC, recordatorios, diagnóstico por foto con IA,
planes de tratamiento con prioridad, evolución con fotos, diario, hijos/esquejes. Dueño: Jonathan (no programa;
construye con Claude Code + subagentes VoltAgent). Usuarios: Jonathan y su familia.

## Objetivo del proyecto (v1, fin 23 dic 2026)
Sacar la app de Claude: PWA instalable (GitHub Pages) + IndexedDB + Supabase (familia, sync, fotos)
+ Cloudflare Worker (IA y avisos). Detalle: PRD.md, BACKLOG.md, SPRINTS.md, docs/arquitectura.md.

## Stack
- app/: HTML/CSS/JS sin framework ni build. PWA (manifest + service worker).
- Datos locales: IndexedDB (base "mi-jardin"). Nube: Supabase (Auth enlace mágico, Postgres + RLS, Storage).
- worker/: Cloudflare Worker. Endpoints IA: identify, diagnose, compare, plan, care, propagation, match.
  Proveedor principal Gemini Flash (nivel gratis); respaldo DeepSeek Flash si 429/5xx. Cron 7:00 CR (13:00 UTC) → Web Push.

## Estructura
app/ (index.html, js/, css/, icons/, manifest.webmanifest, sw.js) · supabase/ (migraciones SQL y funciones) · docs/ (bitacora.md) · herramientas/projectos/ · web/ (página en Netlify)

## Reglas
- Siempre en español; fechas dd/mm/aaaa, zona America/Costa_Rica.
- Una historia por sesión; no tocar nada fuera de la historia pedida.
- NUNCA secretos en app/: claves de Gemini, DeepSeek, VAPID y service_role solo como secrets del Worker.
  En app/ solo URL de Supabase + anon key (protegida por RLS).
- NUNCA datos reales en el repo (respaldos *.html/*.json de Jonathan van fuera). Datos de prueba inventados en docs/ejemplo.json.
- No instalar paquetes sin preguntar. Sin alert/confirm/prompt: diálogos dentro de la página.
- Conservar: tareas calculadas a partir de eventos (no guardadas), validación del JSON de la IA, guía local de síntomas sin conexión.
- Al terminar cada historia: explicar cómo probarla en el iPhone y listar archivos cambiados; actualizar "Estado" abajo.

## Bitácora y ProjectOS (Claude y Codex)
- Este repo lo trabajan Claude (CLAUDE.md) y Codex (AGENTS.md) con las mismas reglas. Cada uno se identifica como «Claude» o «Codex».
- Al cerrar cada historia, agrega UNA fila al final de docs/bitacora.md (sin borrar ni editar filas anteriores):
  | dd/mm/aaaa | Claude o Codex | ID y nombre de la historia | Qué quedó hecho | Cómo se verificó | Siguiente paso |
  Sin el carácter «|» dentro de las celdas. Esa fila va en el mismo commit que el cambio.
- Si la skill ProjectOS está disponible (Claude Code o Codex en la Lenovo de Jonathan), guarda además el avance con ella:
  resultado, verificación y siguiente tarea, usando la tarea existente si ya hay una con ese nombre.
- En la nube (sin ProjectOS) basta con la fila de la bitácora: herramientas/projectos/Registrar-en-ProjectOS.cmd la pasa a ProjectOS después.

## Estado (21 nov 2026)
- Hecho: Sprint 0 completo (PWA en https://jescobaras84.github.io/mi-jardin/, IndexedDB, importar/exportar).
- Hecho: cuenta por correo con código (Supabase Auth + Gmail SMTP), sincronización por registro (supabase/migrations/001), invitar familia.
- Hecho: IA Gemini gratis vía Supabase Edge Function supabase/functions/ia (desplegada en Supabase como "ia"; thinkingBudget 0 para rapidez; secreto GEMINI_API_KEY; opcional GEMINI_MODELS lista separada por comas; por defecto gemini-flash-latest → gemini-flash-lite-latest → gemini-2.5-flash). La app la usa solo con sesión iniciada.
- Cambio de arquitectura: ya no se usa Cloudflare Worker; IA y (luego) avisos van en Supabase. Ver CAMBIOS.md.
- Hecho: recetario con respaldo (app/js/recetas.js) · lugares (registros log kind "lugar": nombre, zona, lat/lon, aire libre) con clima Open-Meteo y geolocalización/BigDataCloud · responsable por planta (plant.resp) · «hecho por» (log.by) · botón «Llovió» · interior/exterior por planta (plant.exp) · resumen por lugar · cosechas (log kind "cosecha") · temporada de floración/cosecha en la ficha · recordatorios sugeridos para árboles.
- Hecho (21 nov): diseño profesional v0.8.0 — letra Geist local, paleta igual a la web, iconos de línea Lucide (ISC) en lugar de emojis en la interfaz, sin degradados; la función «ia» se publica sola desde GitHub (secreto SUPABASE_ACCESS_TOKEN).
- Hecho (25 nov): v0.8.1 — quitar invitados (cualquier miembro) y personas del jardín (solo el dueño) desde Ajustes, con confirmación en la página (MJSync.remove).
- Hecho (25 nov): v0.9.0 — botón «Húmeda» en la tarea de riego (log kind "humeda" con dias=2: corre el riego sin anotar riego; con 3 en 30 días sugiere regar cada +2 días, plant.waterAdjOn) · Mis productos (log kind "producto" sin planta: name, uso abono|plaga|hongo|otro, dosis, casero, recId; al abonar se elige producto → log.prodId/prod; botón «Fumigué / apliqué» → log kind "aplica") · recetario con categoría «Abonos caseros» (compost, humus de lombriz, bokashi, cáscara de huevo; mito: agua de banano).
- Hecho (28 nov): v0.9.1 — pulido con la skill unslop (Damir Sokolovsky, CC BY 4.0): dirección «sereno, exacto, de huerta»; sin emojis en la interfaz (todo con iconos Lucide, incluido el ✕ de cerrar); tareas e iconos neutros, el rojo solo para lo urgente y lo atrasado; «Húmeda» como botón de texto; filtros de Plantas en un renglón; detalle propio: «etiqueta de vivero» (función av(): inicial con agujero perforado y tono por categoría, TONO_CAT) cuando la planta no tiene foto; selector de emoji retirado del formulario (el campo emoji se conserva en los datos).
- Hecho (28 nov): v0.9.2 — render sin parpadeo: render() ya no reemplaza innerHTML; patch()/morphKids()/morphNode() actualizan solo lo distinto (claves data-key en tareas, alertas y tarjetas; data-k en la hoja para rearmarla al cambiar de hoja; fotos ya cargadas no se recargan; bindOnce() evita listeners duplicados) · fotos: sin capture="environment", el teléfono ofrece cámara o galería en todos los botones de foto.
- Hecho (9 dic): AGENTS.md para Codex · docs/bitacora.md (una fila por historia, con agente) · herramientas/projectos/Registrar-en-ProjectOS.cmd registra la ficha en ProjectOS (Lenovo) y pasa la bitácora y los pendientes como tareas.
- Siguiente: avisos por persona · probar IA con fotos reales (MJ-13) · fotos a Supabase Storage (MJ-18) · avisos diarios 7:00 a. m. con Web Push desde Supabase (MJ-20/21).
