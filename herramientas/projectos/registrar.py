"""ProjectOS - registra Mi Jardín y lo mantiene al día (Windows, solo biblioteca estándar).

Se ejecuta desde la copia local del repo (doble clic en Registrar-en-ProjectOS.cmd). Hace:
  1. Comprueba que esta carpeta es el repo jescobaras84/mi-jardin y lo actualiza desde GitHub si está limpio en main.
  2. Abre ProjectOS si no está abierto, crea la ficha «Mi Jardín» (o reutiliza la existente) y la vincula con GitHub.
  3. Con la skill ProjectOS carga las tareas pendientes de la v1 y pasa a «hecho» cada fila de CHANGELOG.md.
     Si una tarea con el mismo nombre ya existe, no la duplica.
No mueve, borra ni modifica archivos del repo. Se puede repetir las veces que quieras.
El resultado queda en resultado-registrar.txt junto a este script.
"""
import datetime
import http.client
import json
import os
import re
import subprocess
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO_DIR = HERE.parents[1]
OUT = HERE / "resultado-registrar.txt"
SLUG = "jescobaras84/mi-jardin"
NAME = "Mi Jardín"
CATEGORY = "Personal"
DESCRIPTION = ("App PWA para cuidar plantas (tierra e hidroponía) de Jonathan y su familia: riego, abono, pH/EC, "
               "diagnóstico con IA (Gemini en Supabase), fotos y avisos. Publicada en "
               "https://jescobaras84.github.io/mi-jardin/. v1 cierra el 23/12/2026. "
               "La trabajan Claude (CLAUDE.md) y Codex (AGENTS.md); el avance de cada uno está en CHANGELOG.md.")
LOCAL = Path(os.environ.get("LOCALAPPDATA", Path.home() / "AppData" / "Local"))
DATA = LOCAL / "ProjectOS"
APP = LOCAL / "Programs" / "ProjectOS"
CFG = Path(os.environ["CLAUDE_CONFIG_DIR"]) if os.environ.get("CLAUDE_CONFIG_DIR") else Path.home() / ".claude"
SKILL = CFG / "skills" / "projectos" / "scripts" / "projectos.py"
FLAGS = getattr(subprocess, "CREATE_NO_WINDOW", 0)

PENDIENTES = [
    ("MJ-20/21 · Avisos diarios 7:00 a. m.",
     "Web Push desde Supabase (cron 13:00 UTC) con las tareas del día de cada persona del jardín.",
     "Pendiente: aún no hay suscripción push ni función programada.",
     "Crear la tabla de suscripciones y la función programada en Supabase."),
    ("Avisos por persona",
     "Cada aviso va a quien es responsable de la planta (plant.resp); si no hay responsable, al dueño.",
     "Pendiente: plant.resp ya existe en los datos.",
     "Hacerlo junto con los avisos diarios."),
    ("MJ-13 · Probar la IA con fotos reales",
     "Identificar, diagnosticar y comparar con fotos reales del jardín; revisar que el JSON de la IA se valide.",
     "Pendiente.",
     "Jonathan prueba 5 fotos desde el iPhone y anota qué falló."),
    ("MJ-18 · Fotos a Supabase Storage",
     "Subir las fotos a Storage para que la familia las vea en cualquier teléfono, no solo en el que las tomó.",
     "Pendiente: hoy las fotos viven en el teléfono (IndexedDB).",
     "Crear el bucket con RLS por jardín y subir en segundo plano."),
    ("Cierre · Prueba con dos teléfonos",
     "Prueba de punta a punta: dos cuentas de la familia en dos teléfonos, sincronización, fotos y avisos.",
     "Pendiente: va en el sprint de cierre.",
     "Hacerla después de avisos y fotos en Storage."),
    ("Cierre · Revisión de seguridad",
     "Sin secretos en app/, RLS de Supabase revisado, sin datos reales en el repo.",
     "Pendiente.",
     "Revisión con un subagente que no haya visto el código."),
    ("Cierre · Manual de una página",
     "Cómo instalar la app en el iPhone, invitar a la familia y usar las funciones principales.",
     "Pendiente.",
     "Escribirlo al final, con capturas reales."),
]

lines = []


def w(text=""):
    lines.append(str(text))


def git(*args):
    r = subprocess.run(["git", "-C", str(REPO_DIR), *args], capture_output=True, encoding="utf-8",
                       errors="replace", timeout=120, creationflags=FLAGS)
    return r.returncode, r.stdout.strip(), r.stderr.strip()


class Api:
    def __init__(self):
        info = json.loads((DATA / "instance.json").read_text(encoding="utf-8-sig"))
        self.port, self.token = int(info["port"]), str(info["token"])

    def call(self, method, path, body=None):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=30)
        headers = {"X-ProjectOS-Token": self.token}
        data = None
        if body is not None:
            headers["Content-Type"] = "application/json; charset=utf-8"
            data = json.dumps(body, ensure_ascii=False).encode("utf-8")
        try:
            conn.request(method, path, body=data, headers=headers)
            resp = conn.getresponse()
            raw = resp.read().decode("utf-8", errors="replace")
            if resp.status not in (200, 201):
                raise RuntimeError(f"HTTP {resp.status} en {method} {path}: {raw[:300]}")
            return json.loads(raw) if raw else {}
        finally:
            conn.close()


def ensure_running():
    try:
        api = Api()
        api.call("GET", "/api/ping")
        return api, "ya estaba abierta"
    except Exception:  # noqa: BLE001
        pass
    launcher = APP / "ProjectOS.cmd"
    if not launcher.exists():
        raise RuntimeError(f"No encuentro ProjectOS en {APP}. ¿Está instalado en esta computadora?")
    os.startfile(str(launcher))
    for _ in range(60):
        time.sleep(0.5)
        try:
            api = Api()
            api.call("GET", "/api/ping")
            return api, "se abrió con ProjectOS.cmd"
        except Exception:  # noqa: BLE001
            continue
    raise RuntimeError("ProjectOS no respondió; ábrela desde el acceso directo y repite.")


def skill(*args, stdin=None):
    r = subprocess.run(["py", "-3", "-B", str(SKILL), "--project-dir", str(REPO_DIR), *args], input=stdin,
                       capture_output=True, encoding="utf-8", errors="replace", timeout=60, creationflags=FLAGS)
    return r.returncode, r.stdout.strip(), r.stderr.strip()


def cut(text, limit):
    text = " ".join(str(text).split())
    return text if len(text) <= limit else text[: limit - 1] + "…"


def task(title, status, summary, verification, next_step):
    return {"title": cut(title, 140), "status": status, "summary": cut(summary, 950),
            "verification": cut(verification, 650), "next_step": cut(next_step, 650)}


def changelog():
    path = REPO_DIR / "CHANGELOG.md"
    rows = []
    for line in path.read_text(encoding="utf-8").splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) == 7 and re.fullmatch(r"\d{2}/\d{2}/\d{4}", cells[0]):
            fecha, agente, modelo, historia, resultado, verif, siguiente = cells
            rows.append(task(historia, "done", f"Hecho por {agente} ({modelo}) el {fecha}. {resultado}",
                             verif, siguiente))
    return rows


def save(t, existing):
    if t["title"] in existing:
        return "ya existía"
    tried = []
    for status in ([t["status"]] + (["completed"] if t["status"] == "done" else [])):
        t2 = dict(t, status=status)
        code, out, err = skill("save", stdin=json.dumps(t2, ensure_ascii=False))
        if code == 0:
            return f"guardada ({status})"
        tried.append(f"{status}: {out} {err}"[:300])
    return "ERROR " + " | ".join(tried)


def main():
    w(f"Fecha: {datetime.datetime.now().isoformat(timespec='seconds')}")
    w(f"Repo: {REPO_DIR}")
    code, origin, _ = git("remote", "get-url", "origin")
    if code != 0 or SLUG not in origin.lower():
        raise RuntimeError(f"Esta carpeta no es un clon de {SLUG} (origin: {origin or 'ninguno'}).")
    branch = git("rev-parse", "--abbrev-ref", "HEAD")[1] or "main"
    dirty = [x for x in git("status", "--porcelain")[1].splitlines() if x.strip()]
    git("fetch", "-q", "origin")
    behind = git("rev-list", "--count", "HEAD..@{u}")[1] or "?"
    if branch == "main" and not dirty and behind not in ("0", "?"):
        ok = git("merge", "--ff-only", "@{u}")[0] == 0
        w(f"Git: estaba {behind} commits atrás -> {'actualizado' if ok else 'no se pudo actualizar'}")
    else:
        w(f"Git: rama {branch}, cambios sin commit {len(dirty)}, atrás {behind} (no se toca)")
    if not SKILL.exists():
        raise RuntimeError(f"No encuentro la skill ProjectOS en {SKILL}.")

    api, how = ensure_running()
    w(f"ProjectOS: {how}")
    key = os.path.normcase(str(REPO_DIR.resolve()))
    found = [p for p in api.call("GET", "/api/state")["projects"]
             if os.path.normcase(str(Path(p["path"]).resolve())) == key]
    if found:
        pid = found[0]["id"]
        api.call("PATCH", f"/api/projects/{pid}", {"description": DESCRIPTION})
        w(f"Ficha: ya existía ({pid}); descripción actualizada.")
    else:
        body = {"name": NAME, "path": str(REPO_DIR), "description": DESCRIPTION, "category": CATEGORY,
                "status": "active"}
        try:
            pid = api.call("POST", "/api/projects", body)["project"]["id"]
        except RuntimeError as exc:
            w(f"Con categoría «{CATEGORY}» no se pudo ({exc}); reintento sin categoría.")
            body.pop("category")
            pid = api.call("POST", "/api/projects", body)["project"]["id"]
        w(f"Ficha creada: {NAME} ({pid})")
    gh = api.call("PUT", f"/api/projects/{pid}/github", {"repository": SLUG, "branch": branch}).get("github", {})
    w(f"GitHub vinculado: {gh.get('repository', SLUG)}@{branch}")
    try:
        chk = api.call("POST", f"/api/projects/{pid}/github/check", {}).get("github", {})
        w(f"Comprobación GitHub: estado={chk.get('state')} adelante={chk.get('ahead')} atrás={chk.get('behind')}")
    except RuntimeError as exc:
        w(f"Comprobación GitHub no disponible: {exc}")

    code, out, err = skill("inspect")
    if code != 0:
        raise RuntimeError(f"La skill no pudo leer la ficha: {out} {err}")
    existing = {t["title"] for t in json.loads(out).get("tasks", [])}
    w(f"Tareas que ya tenía la ficha: {len(existing)}")
    w("")
    w("=== Historias hechas (CHANGELOG.md) ===")
    for t in changelog():
        w(f"  {t['title']}: {save(t, existing)}")
    w("=== Pendientes de la v1 ===")
    for title, summary, verif, nxt in PENDIENTES:
        w(f"  {title}: {save(task(title, 'todo', summary, verif, nxt), existing)}")

    w("")
    code, out, err = skill("inspect")
    try:
        tasks = json.loads(out)["tasks"]
        w(f"Reapertura: {len(tasks)} tareas en la ficha")
        for t in tasks:
            w(f"  [{t['status']}] {t['title']}")
    except (ValueError, KeyError):
        w(f"Reapertura: {out} {err}")
    errors = [l for l in lines if "ERROR" in l]
    w("RESULTADO: " + ("OK" if not errors else f"PARCIAL ({len(errors)} errores)"))


try:
    main()
except Exception as exc:  # noqa: BLE001
    w(f"RESULTADO: ERROR - {exc}")
OUT.write_text("\n".join(lines), encoding="utf-8")
