# HANDOFF — Mi Jardín
Nota de relevo para la próxima sesión, sea de Claude o de Codex. Reescríbela al terminar cada sesión; el historial va en CHANGELOG.md.

**Última sesión:** 09/12/2026 · Claude · Claude Opus 5.5
- **Qué se hizo:** se preparó el repo para ProjectOS y Codex (AGENTS.md, PROJECT.md, STATUS.md, ROADMAP.md, HANDOFF.md y CHANGELOG.md) y el script herramientas/projectos/Registrar-en-ProjectOS.cmd. La app no cambió y sigue en la v0.9.2.
- **Siguiente tarea:** el punto 1 de ROADMAP.md (avisos diarios a las 7:00 a. m.).
- **Pendiente de Jonathan:** correr Registrar-en-ProjectOS.cmd en la Lenovo y revisar que la ficha quede bien.

## Cosas que conviene saber
- La app es un solo archivo (app/index.html), con todo el código dentro de un IIFE. No tiene build ni paquetes.
- render() usa patch() (morph del DOM) y no innerHTML. Las filas repetidas llevan data-key. Los listeners de change van con bindOnce().
- Si cambias la app, sube la versión en los dos lugares (APP_VERSION y sw.js); si no, el iPhone sigue con la anterior.
- Pruebas: `python3 -m http.server 8765` desde app/, más Playwright. Importa los datos de prueba con docs/ejemplo.json (Ajustes → Importar).
- GitHub Pages a veces falla al publicar («No artifacts named github-pages»). Se arregla volviendo a lanzar el flujo «Publicar Mi Jardín».
- Nunca pegues claves ni contraseñas en el chat ni en el repo: Jonathan las pone directamente en los secretos de GitHub o Supabase.
