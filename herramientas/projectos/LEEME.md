# Mi Jardín en ProjectOS

Este script deja Mi Jardín como ficha en ProjectOS, vinculada a GitHub. Úsalo en la computadora donde está instalado ProjectOS (la Lenovo).

## Primera vez
1. En GitHub Desktop: File → Clone repository → `jescobaras84/mi-jardin`. Clónalo junto a tus otros repos.
2. Abre la carpeta del repo y entra a `herramientas\projectos`.
3. Doble clic en `Registrar-en-ProjectOS.cmd`. Se abre una ventana con el resultado; al final debe decir `RESULTADO: OK`.

El script hace esto:
- abre ProjectOS si está cerrado;
- crea la ficha «Mi Jardín» y la vincula con GitHub;
- carga los pendientes de la v1;
- pasa cada fila de `docs/bitacora.md` a la ficha como tarea hecha, con quién la hizo (Claude o Codex).

No mueve ni borra nada.

## Después
Cada vez que Claude o Codex terminen algo en la nube:
1. En GitHub Desktop, haz «Fetch origin» y luego «Pull».
2. Repite el doble clic en `Registrar-en-ProjectOS.cmd`.

Las tareas que ya existen no se duplican.

## Cómo comparar a Claude y a Codex
- En la ficha, cada tarea hecha dice «Hecho por Claude» o «Hecho por Codex», con su verificación.
- En GitHub, los commits de Claude llevan `Co-Authored-By: Claude`. Los de Codex llevan `Agente: Codex`.
- Las reglas son las mismas para los dos. Claude lee `CLAUDE.md` y Codex lee `AGENTS.md`; los dos remiten a `CONTEXTO_IA.md`.
