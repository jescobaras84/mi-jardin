# MJ-20/21 — Avisos diarios

Activado el 09/12/2026 con el flujo «Activar avisos» de GitHub Actions (.github/workflows/activar-avisos.yml), que hace los pasos 1, 2, 3, 5 y 6 de abajo sin exponer secretos. Resumen del jardín completo para cada dispositivo suscrito; el reparto por responsable corresponde a la siguiente historia.

## Activación controlada

1. Revisar y aplicar `supabase/migrations/002_avisos.sql` en SQL Editor. No modifica plantas ni eventos. La suscripción pertenece al usuario y jardín; RLS impide leer las de otras personas y la FK elimina suscripciones al quitar miembros.
2. Generar un par ECDSA P-256 con Web Crypto (exportar la clave privada como JWK) en un entorno privado. Guardar el JSON únicamente como secreto Supabase `VAPID_JWK`. Guardar también `VAPID_SUBJECT` (un `mailto:` válido) y `PUSH_CRON_SECRET` (aleatorio de al menos 32 bytes). No guardar valores en el repo o en el chat. Conservar el par VAPID: cambiarlo exige volver a suscribir los dispositivos.
3. Desplegar manualmente: `supabase functions deploy avisos --project-ref dinamuxieqpoiarruhks --no-verify-jwt`. La función verifica la sesión en `config` y exige el secreto independiente para enviar; `--no-verify-jwt` permite el secreto del cron. No se agregó despliegue automático de avisos.
4. Publicar la app y comprobar versión 0.10.0. En Ajustes, iniciar sesión y pulsar Activar avisos. El permiso se solicita con el gesto del usuario. Desactivar elimina la suscripción remota y la del navegador. Cerrar sesión desactiva primero los avisos del dispositivo.
5. Invocar la función desde un entorno privado con `Authorization: Bearer <PUSH_CRON_SECRET>` y cuerpo `{"dry_run":true}`. Debe responder con contadores y cero envíos. Una sesión corriente no puede enviar avisos.
6. Tras validar la simulación, configurar Cron con el SQL de abajo. Ejecutar el envío real solo a las 7:00 a. m. CR (13 UTC). No se promete entrega al segundo: depende de la conexión y del sistema del teléfono.

## Programación (ejecutar solo al activar)

Habilitar `pg_cron` y `pg_net` en Supabase. Crear en Vault dos secretos desde su interfaz: `mj_push_url` (URL completa de `/functions/v1/avisos`) y `mj_push_cron_secret` (el mismo valor privado de `PUSH_CRON_SECRET`). Luego:

```sql
select cron.schedule('mi-jardin-avisos-0700', '0 13 * * *', $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name='mj_push_url'),
    headers := jsonb_build_object('Content-Type','application/json',
      'Authorization','Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name='mj_push_cron_secret')),
    body := '{"dry_run":false}'::jsonb,
    timeout_milliseconds := 120000
  );
$$);
```

Desactivar: `select cron.unschedule('mi-jardin-avisos-0700');`. Revisar antes que no exista ya un trabajo con ese nombre. Consultar resultados en Cron y respuestas de pg_net; HTTP 200 no implica entrega: revisar `sent`, `failed` y `expired`.

## Prueba en iPhone

- iOS 16.4 o posterior: Safari → Compartir → Agregar a pantalla de inicio. Abrir desde ese icono, iniciar sesión y activar avisos desde Ajustes.
- Con tareas sincronizadas vencidas o de hoy, ejecutar primero simulación. En la siguiente ventana real comprobar aviso con la app cerrada; tocarlo debe abrir Mi Jardín.
- Repetir la invocación del día: no debe duplicar. Sin tareas pendientes no se envía aviso. Comprobar Desactivar y cierre de sesión.
- Probar dos cuentas: cada una administra solo sus suscripciones. Quitar a un miembro debe eliminar las suyas. No importar datos ficticios en el jardín real.

## Verificación y límites

`node --test supabase/functions/avisos/avisos.test.mjs`: paridad del cálculo con la PWA (tierra, húmeda, hidro, tratamiento, fotos y recordatorios), descifrado independiente aes128gcm, firma VAPID verificable y bloqueo de destinos arbitrarios.

La reserva por día es atómica y anterior al envío. Favorece evitar duplicados: un fallo o interrupción después de reservar no se reintenta ese día. Las suscripciones 404/410 se eliminan. Solo se usan datos ya sincronizados. Se procesa secuencialmente para el jardín familiar; grandes volúmenes requerirían una cola. No se comprobó SQL/RLS contra un Supabase real ni entrega en un iPhone en esta sesión.

Fuentes: [programación en Supabase](https://supabase.com/docs/guides/functions/schedule-functions), [RFC 8291](https://www.rfc-editor.org/rfc/rfc8291), [RFC 8292](https://www.rfc-editor.org/rfc/rfc8292).
