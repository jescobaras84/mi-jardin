// Usado por .github/workflows/activar-avisos.yml. Nunca imprime claves ni secretos.
import { readFileSync, writeFileSync } from "node:fs";
import { webcrypto as crypto } from "node:crypto";

const REF = process.env.PROJECT_REF;
const TOKEN = process.env.SUPABASE_ACCESS_TOKEN;
const API = `https://api.supabase.com/v1/projects/${REF}`;
const FN_URL = `https://${REF}.supabase.co/functions/v1/avisos`;
const SECRET_FILE = `${process.env.RUNNER_TEMP || "/tmp"}/mj-cron.secret`;
const SUBJECT = "https://jescobaras84.github.io/mi-jardin/";

if (!TOKEN) { console.error("Falta el secreto SUPABASE_ACCESS_TOKEN en GitHub."); process.exit(1); }

async function api(method, path, body) {
  const r = await fetch(API + path, {
    method,
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`${method} ${path} → HTTP ${r.status}: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : null;
}
const sql = (query) => api("POST", "/database/query", { query });
const b64url = (buf) => Buffer.from(buf).toString("base64url");

function mask(value) { console.log(`::add-mask::${value}`); return value; }

async function prepare() {
  // Tabla y función de reserva (migración 002), solo si aún no existen.
  const [{ existe }] = await sql("select to_regclass('public.push_subscriptions') is not null as existe");
  if (existe) console.log("Tabla push_subscriptions: ya existía.");
  else {
    await sql(readFileSync("supabase/migrations/002_avisos.sql", "utf8"));
    console.log("Tabla push_subscriptions: creada (migración 002 aplicada).");
  }

  const names = new Set((await api("GET", "/secrets")).map((s) => s.name));
  const secrets = [];
  if (names.has("VAPID_JWK")) console.log("Claves VAPID: ya existían, se conservan.");
  else {
    const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    const jwk = await crypto.subtle.exportKey("jwk", pair.privateKey);
    const value = JSON.stringify({ kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y, d: mask(jwk.d) });
    mask(value);
    secrets.push({ name: "VAPID_JWK", value });
    console.log("Claves VAPID: generadas.");
  }
  if (!names.has("VAPID_SUBJECT")) secrets.push({ name: "VAPID_SUBJECT", value: SUBJECT });
  const cron = mask(b64url(crypto.getRandomValues(new Uint8Array(32))));
  secrets.push({ name: "PUSH_CRON_SECRET", value: cron });
  await api("POST", "/secrets", secrets);
  writeFileSync(SECRET_FILE, cron, { mode: 0o600 });
  console.log(`Secretos guardados en Supabase: ${secrets.map((s) => s.name).join(", ")}.`);
}

async function schedule() {
  const cron = mask(readFileSync(SECRET_FILE, "utf8").trim());
  if (!/^[A-Za-z0-9_-]+$/.test(cron)) throw new Error("Secreto del cron inválido.");
  await sql("create extension if not exists pg_cron; create extension if not exists pg_net;");
  console.log("Extensiones pg_cron y pg_net: listas.");
  await sql(`
    delete from vault.secrets where name in ('mj_push_url','mj_push_cron_secret');
    select vault.create_secret('${FN_URL}', 'mj_push_url');
    select vault.create_secret('${cron}', 'mj_push_cron_secret');`);
  console.log("Vault: URL y secreto del cron guardados.");
  await sql(`
    select cron.unschedule(jobid) from cron.job where jobname = 'mi-jardin-avisos-0700';
    select cron.schedule('mi-jardin-avisos-0700', '0 13 * * *', $job$
      select net.http_post(
        url := (select decrypted_secret from vault.decrypted_secrets where name='mj_push_url'),
        headers := jsonb_build_object('Content-Type','application/json',
          'Authorization','Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name='mj_push_cron_secret')),
        body := '{"dry_run":false}'::jsonb,
        timeout_milliseconds := 120000);
    $job$);`);
  const jobs = await sql("select jobname, schedule, active from cron.job where jobname = 'mi-jardin-avisos-0700'");
  console.log("Programación:", JSON.stringify(jobs), "(13:00 UTC = 7:00 a. m. Costa Rica)");

  // Simulación: la función ya tiene el secreto nuevo; puede tardar unos segundos en tomarlo.
  let last = "";
  for (let i = 0; i < 6; i++) {
    const r = await fetch(FN_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${cron}`, "Content-Type": "application/json" },
      body: JSON.stringify({ dry_run: true }),
    });
    last = `HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`;
    if (r.ok) { console.log("Simulación correcta →", last); return; }
    await new Promise((res) => setTimeout(res, 10000));
  }
  throw new Error("La simulación no respondió bien: " + last);
}

const step = process.argv[2];
(step === "prepare" ? prepare() : step === "schedule" ? schedule() : Promise.reject(new Error("Paso desconocido")))
  .catch((e) => { console.error("ERROR:", e.message); process.exit(1); });
