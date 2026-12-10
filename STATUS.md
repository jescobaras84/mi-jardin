# STATUS — Mi Jardín
Estado real del proyecto. Actualízalo al terminar cada historia (quien la haga: Claude o Codex).

**Al 09/12/2026**
- Versión publicada: **0.10.0** (09/12/2026 19:30). Avisos diarios ACTIVOS en Supabase desde el 09/12 19:34: tabla push_subscriptions (migración 002), secretos VAPID_JWK/VAPID_SUBJECT/PUSH_CRON_SECRET, función avisos publicada (--no-verify-jwt), pg_cron «mi-jardin-avisos-0700» a las 13:00 UTC. Simulación correcta (0 teléfonos suscritos todavía). Falta: activar en un iPhone y comprobar la entrega real.
- En línea: https://jescobaras84.github.io/mi-jardin/ (GitHub Pages, se publica sola con cada push a main).
- Página de presentación: web/ en Netlify (mi-jardin-ma08.netlify.app).
- Nube: Supabase (cuenta por correo con código, sincronización, familia, función «ia» con Gemini). No se usa Cloudflare Worker.
- Cierre de la v1: 23/12/2026.

## Hecho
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
- Hecho (9 dic): repo listo para Claude, Codex y ProjectOS: AGENTS.md, PROJECT.md, STATUS.md, ROADMAP.md, HANDOFF.md, CHANGELOG.md (una fila por historia con asistente y modelo) y herramientas/projectos/Registrar-en-ProjectOS.cmd.

## Siguiente (ver ROADMAP.md)
- avisos por persona · probar IA con fotos reales (MJ-13) · fotos a Supabase Storage (MJ-18) · avisos diarios 7:00 a. m. con Web Push desde Supabase (MJ-20/21).

## Sesión 09/12/2026 — Codex · GPT-6 — MJ-20/21
- Base local comprobada: v0.9.2, sin cambios pendientes antes de empezar. HANDOFF y STATUS no registraban la sesión Codex 18:54–19:11 que el usuario marcó «Abandonada» en ProjectOS; no se atribuye trabajo a esa sesión sin evidencia.
- Implementado localmente v0.10.0 (APP_VERSION y sw.js): activación/desactivación de Web Push por dispositivo en Ajustes, recepción y apertura desde el aviso; desuscripción antes de cerrar sesión.
- Nueva función avisos: resumen de tareas pendientes calculado desde plantas/eventos sincronizados, cifrado aes128gcm y VAPID con Web Crypto, simulación por defecto, autenticación separada del cron, reserva atómica diaria y eliminación de suscripciones caducadas.
- Migración 002 con RLS por usuario/jardín, FK de membresía y reserva exclusiva del servidor. Programación 13:00 UTC documentada en docs/avisos-diarios.md; no instalada.
- Verificado: 4 pruebas Node aprobadas (paridad de tareas, descifrado independiente, firma VAPID y destinos permitidos); sintaxis JS/TS y git diff --check. No se ejecutó SQL/RLS real ni prueba de entrega en iPhone.
- Estado: la app 0.10.0 quedó publicada en GitHub Pages el 09/12 a las 19:30 (Jonathan subió el commit desde GitHub Desktop). La función avisos NO está desplegada ni activada (el flujo automático solo publica «ia»).
- Siguiente dentro de MJ-20/21: revisar migración, configurar secretos privados, desplegar y validar simulación antes de activar Cron y probar iPhone. Después: avisos por responsable.
- Observación fuera de alcance: sync.js ya contiene subida a Storage; MJ-18 requiere verificar funcionamiento antes de declararlo pendiente o completo.

- Commit: Codex no pudo escribir en .git (entorno de solo lectura); Jonathan hizo el commit y el push desde GitHub Desktop.
