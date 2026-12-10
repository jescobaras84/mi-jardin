# AGENTS.md — Mi Jardín (instrucciones para Codex)

Eres **Codex** en este proyecto. Claude trabaja el mismo repo con CLAUDE.md; las reglas son las mismas.

**Antes de empezar, lee completo `CONTEXTO_IA.md`.** Ahí están el resumen, el stack, la estructura, las reglas,
la sección «Bitácora y ProjectOS» y el Estado actual (qué está hecho y qué sigue).

Reglas que no se rompen:
- Siempre en español; fechas dd/mm/aaaa, zona America/Costa_Rica.
- Una historia por sesión; no tocar nada fuera de la historia pedida.
- NUNCA secretos en app/ (solo URL de Supabase + anon key). NUNCA datos reales de Jonathan en el repo; datos de prueba en docs/ejemplo.json.
- No instalar paquetes sin preguntar. Sin alert/confirm/prompt: diálogos dentro de la página.
- La app es un solo archivo sin build: app/index.html. Si cambias la app, sube la versión en APP_VERSION (index.html)
  y en VERSION de app/sw.js, o el iPhone no se entera del cambio.
- Al terminar: explica cómo probarlo en el iPhone, lista los archivos cambiados, actualiza «Estado» en CONTEXTO_IA.md
  y CLAUDE.md, y agrega tu fila a docs/bitacora.md con «Codex» en la columna Agente.
- Commits en español. Agrega al final del mensaje la línea: `Agente: Codex`.
