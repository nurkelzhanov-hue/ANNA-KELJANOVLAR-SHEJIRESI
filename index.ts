// Telegram Mini App arqalı kiriw / email akkauntqa Telegram baylaw
// Deploy: supabase functions deploy tg-auth --no-verify-jwt
// Secret:  supabase secrets set BOT_TOKEN=<BotFather token>
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

const enc = new TextEncoder();
async function hmac(key: ArrayBuffer | Uint8Array, msg: string) {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
}
const hex = (u: Uint8Array) => [...u].map((b) => b.toString(16).padStart(2, "0")).join("");

async function verify(initData: string, bot: string, maxAge = 3600) {
  if (initData.length > 4096) throw new Error("Telegram maǵlıwmatı jaramsız");
  const p = new URLSearchParams(initData);
  const hash = p.get("hash");
  if (!hash) throw new Error("hash joq");
  p.delete("hash");
  const dcs = [...p.entries()].map(([k, v]) => `${k}=${v}`).sort().join("\n");
  const secret = await hmac(enc.encode("WebAppData"), bot);
  const calc = hex(await hmac(secret, dcs));
  if (calc.length !== hash.length) throw new Error("Telegram maǵlıwmatı jaramsız");
  let diff = 0;
  for (let i = 0; i < calc.length; i++) diff |= calc.charCodeAt(i) ^ hash.charCodeAt(i);
  if (diff) throw new Error("Telegram maǵlıwmatı jaramsız");
  if (Date.now() / 1000 - Number(p.get("auth_date") || 0) > maxAge) throw new Error("Telegram sessiyası eskirgen, qayta ashıń");
  return JSON.parse(p.get("user") || "{}");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { initData, link } = await req.json();
    const user = await verify(typeof initData === "string" ? initData : "", Deno.env.get("BOT_TOKEN")!, link ? 600 : 3600);
    if (!user.id) throw new Error("Telegram paydalanıwshısı tabılmadı");
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
      auth: { persistSession: false },
    });
    const uname = user.username || "";
    const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ") || "Telegram paydalanıwshısı";
    const { data: existing } = await sb.from("profiles").select("id, blocked").eq("tg_id", user.id).maybeSingle();

    /* ---- Email akkauntqa Telegram baylaw ---- */
    if (link) {
      const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
      const { data: me, error } = await sb.auth.getUser(jwt);
      if (error || !me.user) throw new Error("Aldın akkauntqa kiriń");
      if (existing && existing.id !== me.user.id) {
        const { count: tc } = await sb.from("trees").select("id", { count: "exact", head: true }).eq("owner_id", existing.id);
        if (tc) throw new Error("Bul Telegram basqa akkauntqa baylanǵan hám shejiresi bar. Admin menen baylanısıń.");
        await sb.auth.admin.deleteUser(existing.id); // bos Telegram akkaunt óshiriledi
      }
      await sb.from("profiles").update({ tg_id: user.id, tg_username: uname }).eq("id", me.user.id);
      return json({ ok: true });
    }

    /* ---- Kiriw ---- */
    let uid = existing?.id as string | undefined;
    if (existing?.blocked) throw new Error("Akkaunt bloklanǵan");
    if (!uid) {
      const { data, error } = await sb.auth.admin.createUser({
        email: `tg${user.id}@telegram.shejire.example`,
        email_confirm: true,
        app_metadata: { tg: "1" },
        user_metadata: { name: fullName.slice(0, 120), telegram: true },
      });
      if (error) throw error;
      uid = data.user.id;
      await sb.from("profiles").update({ tg_id: user.id, tg_username: uname }).eq("id", uid);
    } else if (uname) {
      await sb.from("profiles").update({ tg_username: uname }).eq("id", uid);
    }
    const { data: au } = await sb.auth.admin.getUserById(uid);
    const { data: lk, error: le } = await sb.auth.admin.generateLink({ type: "magiclink", email: au.user!.email! });
    if (le) throw le;
    return json({ token_hash: lk.properties.hashed_token });
  } catch (e) {
    return json({ error: (e as Error).message || String(e) }, 400);
  }
});
