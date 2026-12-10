import { createClient } from "npm:@supabase/supabase-js@2";
import { dueTasks } from "./tasks.js";
import { sendPush } from "./webpush.js";

const cors = {"Access-Control-Allow-Origin":"*", "Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods":"POST, OPTIONS"};
const json = (data: unknown, status=200) => new Response(JSON.stringify(data), {status, headers:{...cors, "Content-Type":"application/json"}});
const env = (name: string) => Deno.env.get(name) || "";
const sb = () => createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"));
const check = (r: any) => { if (r.error) throw r.error; return r.data; };
async function all(client: any, table: string, gid: string) {
  let rows: any[] = [];
  for (let offset=0;;offset+=500) {
    const page = check(await client.from(table).select("id,data").eq("garden_id",gid).eq("deleted",false).order("id").range(offset,offset+499));
    rows = rows.concat(page); if (page.length < 500) return rows.map(r=>r.data);
  }
}
export async function handle(req: Request) {
  if (req.method === "OPTIONS") return new Response("ok", {headers:cors});
  if (req.method !== "POST") return json({message:"Solo POST"},405);
  try {
    const body = await req.json();
    const token = (req.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
    if (body.action === "config") {
      const client = sb();
      const {data,error} = await client.auth.getUser(token);
      if (error || !data.user) return json({message:"Inicia sesión"},401);
      const jwk = JSON.parse(env("VAPID_JWK") || "null");
      if (!jwk) return json({message:"Los avisos aún no están configurados"},503);
      const {encode,decode} = await import("./webpush.js");
      const pub = new Uint8Array(65); pub[0]=4; pub.set(decode(jwk.x),1); pub.set(decode(jwk.y),33);
      return json({publicKey:encode(pub)});
    }
    // El cron usa un secreto independiente; ninguna sesión de usuario autoriza envíos.
    if (!env("PUSH_CRON_SECRET") || token !== env("PUSH_CRON_SECRET")) return json({message:"No autorizado"},401);
    const dry = body.dry_run !== false;
    const now = new Date();
    const date = new Intl.DateTimeFormat("en-CA",{timeZone:"America/Costa_Rica",year:"numeric",month:"2-digit",day:"2-digit"}).format(now);
    if (!dry && now.getUTCHours() !== 13) return json({message:"Fuera de la ventana de las 7:00 a. m."},409);
    const client = sb(), subscriptions: any[] = [];
    for (let offset=0;;offset+=500) {
      const page = check(await client.from("push_subscriptions").select("*").order("id").range(offset,offset+499));
      subscriptions.push(...page); if (page.length<500) break;
    }
    const cache = new Map(); let sent=0, skipped=0, failed=0, expired=0, candidates=0;
    for (const sub of subscriptions) {
      if (!cache.has(sub.garden_id)) {
        const [plants,log] = await Promise.all([all(client,"plants",sub.garden_id),all(client,"events",sub.garden_id)]);
        cache.set(sub.garden_id,dueTasks({plants,log},date).length);
      }
      const count = cache.get(sub.garden_id);
      if (!count || sub.last_sent_date >= date) { skipped++; continue; }
      candidates++; if (dry) continue;
      if (!check(await client.rpc("claim_daily_push",{s:sub.id,d:date}))) { skipped++; continue; }
      try {
        const response = await sendPush(sub,{title:"Mi Jardín",body:count+" tareas para hoy o atrasadas. Abre tu jardín para revisarlas.",tag:"tareas-"+date},JSON.parse(env("VAPID_JWK")),env("VAPID_SUBJECT"));
        if (response.status===404 || response.status===410) { check(await client.from("push_subscriptions").delete().eq("id",sub.id)); expired++; }
        else if (!response.ok) { failed++; }
        else sent++;
      } catch { failed++; }
    }
    return json({dry_run:dry,date,candidates,sent,skipped,failed,expired});
  } catch { return json({message:"No se pudo procesar avisos. Revisa migración y secretos del servidor."},500); }
}
Deno.serve(handle);
