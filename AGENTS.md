# AGENTS.md — Mi Jardín (instrucciones para Codex)

Eres **Codex** en este proyecto. Claude trabaja el mismo repo con CLAUDE.md; las reglas son las mismas.

**Antes de empezar:** lee `CONTEXTO_IA.md` (reglas completas), luego HANDOFF.md, STATUS.md, PROJECT.md y ROADMAP.md,
y comprueba que el código real coincide con STATUS.md antes de cambiar nada.

Reglas que no se rompen:
- Siempre en español; fechas dd/mm/aaaa, zona America/Costa_Rica.
- Una historia por sesión; no tocar nada fuera de la historia pedida.
- NUNCA secretos en app/ (solo URL de Supabase + anon key). NUNCA datos reales de Jonathan en el repo; datos de prueba en docs/ejemplo.json.
- No instalar paquetes sin preguntar. Sin alert/confirm/prompt: diálogos dentro de la página.
- La app es un solo archivo sin build: app/index.html. Si cambias la app, sube la versión en APP_VERSION (index.html)
  y en VERSION de app/sw.js, o el iPhone no se entera del cambio.
- Al terminar: explica cómo probarlo en el iPhone y lista los archivos cambiados. Actualiza STATUS.md y reescribe HANDOFF.md
  (asistente «Codex» y tu modelo). Agrega al final de CHANGELOG.md una fila:
  | dd/mm/aaaa | Codex | modelo | historia | resultado | verificación | siguiente |
  Hazlo todo en el mismo commit.
- Commits en español. Agrega al final del mensaje la línea: `Agente: Codex`.
