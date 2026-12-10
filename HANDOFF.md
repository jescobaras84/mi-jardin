# HANDOFF — Mi Jardín

**Última sesión:** 09/12/2026 · Claude · Claude Opus 5.5 (activación) — antes: Codex · GPT-6 (implementación)
**Historia:** MJ-20/21 — Avisos diarios a las 7:00 a. m. Costa Rica.

## Activación (Claude, 09/12 19:34)
Supabase quedó configurado con el flujo manual `.github/workflows/activar-avisos.yml` (Actions → Activar avisos): migración 002 aplicada, claves VAPID generadas dentro del flujo y guardadas como secretos (nunca impresas), función avisos publicada, pg_cron a las 13:00 UTC y simulación correcta. El flujo se puede repetir: conserva las VAPID y renueva el secreto del cron. `supabase-functions.yml` ahora publica también avisos cuando cambia.
**Siguiente:** Jonathan activa los avisos en su iPhone (PWA instalada, Ajustes → Activar avisos) y confirma que llegue el aviso a las 7:00 a. m.; luego, avisos por responsable.

## Resultado
Implementación local v0.10.0 preparada, sin despliegue ni activación en producción. Ajustes permite suscribir/desuscribir este dispositivo; el service worker muestra el aviso y abre el jardín. Cerrar sesión desactiva antes la suscripción.

Servidor: supabase/functions/avisos (sin dependencias nuevas; reutiliza supabase-js existente), Web Crypto para cifrado y VAPID, tareas calculadas desde eventos, simulación por defecto, autorización con secreto independiente, reserva atómica por dispositivo/día y limpieza de 404/410. Resumen del jardín completo; el reparto por responsable sigue fuera de esta historia.

## Validación
4 pruebas Node aprobadas: paridad con la PWA, descifrado independiente aes128gcm, firma VAPID y lista de destinos permitidos. Sintaxis de scripts inline, push.js, sw.js e index.ts correcta; diff sin errores de espacios. Sin prueba real de RLS/SQL, Deno desplegado o iPhone.

## Siguiente paso
Seguir docs/avisos-diarios.md: revisar/aplicar migración 002, configurar VAPID_JWK, VAPID_SUBJECT y PUSH_CRON_SECRET en Supabase; desplegar avisos con autenticación propia, publicar app, suscribir dispositivo y hacer dry_run. Activar Cron solo después de la simulación y validar entrega a las 7:00 a. m. CR. No se añadieron envíos automáticos ni se modificó infraestructura remota.

Reserva previa al envío: un fallo no se reintenta ese día para evitar duplicados; revisar contadores. En iPhone se requiere PWA instalada e iOS 16.4+. Conservar claves VAPID; no pegarlas en chat ni repo.

## Contexto del relevo anterior
HANDOFF/STATUS originales seguían en Claude del 09/12/2026, preparación para ProjectOS. La sesión Codex de 18:54 a 19:11 marcada «Abandonada» por el usuario no tenía registro en ellos; el árbol inicial estaba limpio. No se recuperaron cambios de esa sesión.

sync.js contiene código de subida de fotos aunque MJ-18 figura pendiente: verificarlo cuando toque esa historia. La app sigue siendo un archivo principal sin build; mantener versiones de app y service worker juntas.

- Commit: Codex no pudo escribir en .git; Jonathan lo subió desde GitHub Desktop directo a main, así que la app 0.10.0 ya está publicada (el botón de avisos aparece pero falla hasta configurar Supabase).
- Revisión de Claude (09/12, 19:40): sin secretos en app/, 4 pruebas Node aprobadas, la app carga sin errores. Pendiente de mejora: si la función avisos no está desplegada, el botón pide permiso y luego muestra un error genérico; conviene ocultarlo o explicarlo mientras no esté activo.
