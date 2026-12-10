# CHANGELOG — Mi Jardín

Una fila por historia terminada, al final y en orden. La escribe quien hizo el trabajo (Claude o Codex), en el mismo commit.
Sin el carácter «|» dentro de las celdas. `herramientas/projectos/Registrar-en-ProjectOS.cmd` pasa estas filas a ProjectOS.

| Fecha | Asistente | Modelo | Historia | Resultado | Verificación | Siguiente |
|---|---|---|---|---|---|---|
| 21/11/2026 | Claude | Claude Opus 5.5 | v0.8.0 Diseño profesional | Letra Geist local, paleta de la web, iconos Lucide, sin degradados; la función ia se publica sola desde GitHub | Revisión visual en el teléfono y publicación correcta en GitHub Pages y Supabase | Quitar invitados desde Ajustes |
| 25/11/2026 | Claude | Claude Opus 5.5 | v0.8.1 Quitar invitados y personas | Quitar invitados y miembros desde Ajustes con confirmación dentro de la página | Prueba con Playwright y con cuentas reales | Tierra húmeda y Mis productos |
| 25/11/2026 | Claude | Claude Opus 5.5 | v0.9.0 Tierra húmeda y Mis productos | Botón Húmeda que corre el riego, sugerencia de frecuencia, registro de productos y aplicaciones, abonos caseros en el recetario | Prueba con Playwright usando docs/ejemplo.json | Pulido visual con unslop |
| 28/11/2026 | Claude | Claude Opus 5.5 | v0.9.1 Pulido visual (unslop) | Sin emojis en la interfaz, rojo solo para lo urgente, etiqueta de vivero cuando no hay foto | Revisión visual con capturas a 390 px | Pantalla sin parpadeo |
| 28/11/2026 | Claude | Claude Opus 5.5 | v0.9.2 Sin parpadeo y fotos de galería | La pantalla solo actualiza lo que cambió; los botones de foto ofrecen cámara o galería | Prueba con Playwright: menú y scroll se conservan, la foto entra una vez; Pages publicado | Avisos diarios 7:00 a. m. |
| 09/12/2026 | Claude | Claude Opus 5.5 | Preparar el repo para ProjectOS y Codex | AGENTS.md, PROJECT.md, STATUS.md, ROADMAP.md, HANDOFF.md y este CHANGELOG; script de registro en ProjectOS | Revisión de los archivos y prueba del lector del CHANGELOG; la app no cambió | Correr Registrar-en-ProjectOS.cmd en la Lenovo |
| 09/12/2026 | Codex | GPT-6 | MJ-20/21 Avisos diarios | Implementación local v0.10.0: suscripciones, envío cifrado, RLS, simulación y guía de Cron; sin despliegue ni activación | 4 pruebas Node aprobadas, sintaxis JS/TS y diff comprobados; pendiente SQL/RLS e iPhone reales | Configurar Supabase, validar dry_run y activar tras revisión |
| 09/12/2026 | Claude | Claude Opus 5.5 | Revisión de MJ-20/21 (Codex) | Sin secretos en app/; 4 pruebas Node aprobadas; la app carga sin errores en 0.10.0; se ordenó este CHANGELOG y STATUS | node --test y Playwright con docs/ejemplo.json | Configurar Supabase según docs/avisos-diarios.md |
| 09/12/2026 | Claude | Claude Opus 5.5 | MJ-20/21 Activar avisos en Supabase | Migración 002, secretos VAPID, función avisos publicada y programación 7:00 a. m. con pg_cron, todo desde GitHub Actions | Flujo Activar avisos correcto; simulación HTTP 200 con 0 suscritos | Activar en el iPhone y confirmar el aviso de las 7:00 a. m. |
