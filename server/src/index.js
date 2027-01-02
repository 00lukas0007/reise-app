// Nimmt Chat-Nachrichten der Reise-App an, prüft die Anmeldung und das Kostenlimit und fragt dann Claude.
// Modell, Anweisungen und Werkzeuge stehen fest, damit ein Zugang zu nichts anderem benutzt werden kann.
import Anthropic from '@anthropic-ai/sdk';
import { DurableObject } from 'cloudflare:workers';
import { waehle, SYSTEM, WERKZEUGE } from './claude.js';

const TAGE = 90, FEHLVERSUCHE = 10, SPERRE = 15 * 60e3, MAX_BYTES = 1.5e6;
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const hash = s => crypto.subtle.digest('SHA-256', enc.encode(s));
const gleich = async (a, b) => crypto.subtle.timingSafeEqual(await hash(a), await hash(b));
// Der Ausweis hängt an Passwort und Schlüssel: Wird eins davon geändert, sind alle Geräte abgemeldet.
const signiere = async (env, t) => hex(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', enc.encode(env.APP_PASSWORT + '\n' + env.ANTHROPIC_API_KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), enc.encode(t)));
const gueltig = async (env, kopf) => { const m = /^Bearer (\d{13})\.([0-9a-f]{64})$/.exec(kopf || ''); return !!m && +m[1] > Date.now() && gleich(m[2], await signiere(env, m[1])); };

// Zählt Kosten (in Millionstel Dollar) und falsche Passwörter.
export class Zaehler extends DurableObject {
  async stand() { const t = new Date().toISOString().slice(0, 10), s = await this.ctx.storage.get(['tag', 'monat']); const tag = s.get('tag'), monat = s.get('monat'); return { tag: tag?.t == t ? tag : { t, k: 0 }, monat: monat?.t == t.slice(0, 7) ? monat : { t: t.slice(0, 7), k: 0 } }; }
  async buche(k) { const s = await this.stand(); s.tag.k += k; s.monat.k += k; await this.ctx.storage.put(s); }
  async gesperrt() { const f = await this.ctx.storage.get('falsch'); return !!f && f.n >= FEHLVERSUCHE && Date.now() - f.t < SPERRE; }
  async falsch() { const f = await this.ctx.storage.get('falsch'); await this.ctx.storage.put('falsch', { n: f && Date.now() - f.t < SPERRE ? f.n + 1 : 1, t: Date.now() }); }
  async richtig() { await this.ctx.storage.delete('falsch'); }
}

// Kosten in Millionstel Dollar. Websuche 0,01 $ je Suche. Haiku wird ab 100.000 Token Eingabe fünfmal so teuer.
const kosten = (u, { id, preis: [e, w, l, a] }) => { const ein = u.input_tokens || 0, neu = u.cache_creation_input_tokens || 0, alt = u.cache_read_input_tokens || 0, x = ein + neu + alt > 1e5 && id.includes('haiku') ? 5 : 1; return Math.ceil(x * (ein * e + neu * w + alt * l + (u.output_tokens || 0) * a) + (u.server_tool_use?.web_search_requests || 0) * 1e4); };
const zaehle = async (strom, z, modell) => {
  let u = {}, rest = '';
  try { for await (const s of strom.pipeThrough(new TextDecoderStream())) { const zeilen = (rest + s).split('\n'); rest = zeilen.pop(); for (const l of zeilen) if (l.startsWith('data:') && /"type":\s*"message_(start|delta)"/.test(l)) { const d = JSON.parse(l.slice(5)); for (const [k, v] of Object.entries(d.message?.usage || d.usage || {})) if (v != null) u[k] = v; } } } catch {}
  await z.buche(kosten(u, modell));
};

const FEHLER = e => {
  const m = String(e?.message || '');
  if (/credit balance/i.test(m)) return [402, 'guthaben'];
  if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return [502, 'schluessel'];
  if (e instanceof Anthropic.RateLimitError) return [429, 'zuviel'];
  if (e instanceof Anthropic.BadRequestError) return [400, 'anfrage'];
  if (e instanceof Anthropic.APIConnectionError || e?.status >= 500) return [503, 'ausgelastet'];
  return [500, 'unbekannt'];
};

export default {
  async fetch(req, env, ctx) {
    const von = req.headers.get('Origin') || '', ok = env.ERLAUBT.split(',').includes(von);
    const cors = ok ? { 'Access-Control-Allow-Origin': von, 'Access-Control-Allow-Headers': 'authorization,content-type', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Max-Age': '86400', Vary: 'Origin' } : {};
    const sag = (status, o) => Response.json(o, { status, headers: { ...cors, 'Cache-Control': 'no-store' } });
    if (req.method == 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (!ok || req.method != 'POST') return sag(403, { fehler: 'verboten' });
    if (!env.ANTHROPIC_API_KEY || (env.APP_PASSWORT || '').length < 12) return sag(503, { fehler: 'einrichtung' });
    if (+(req.headers.get('Content-Length') || 0) > MAX_BYTES) return sag(413, { fehler: 'zulang' });
    const pfad = new URL(req.url).pathname, z = env.ZAEHLER.get(env.ZAEHLER.idFromName('lukas'));
    let b; try { b = await req.json(); } catch { return sag(400, { fehler: 'anfrage' }); }

    if (pfad == '/anmelden') {
      if (await z.gesperrt()) return sag(429, { fehler: 'gesperrt' });
      if (typeof b?.passwort != 'string' || !await gleich(b.passwort, env.APP_PASSWORT)) { await z.falsch(); return sag(401, { fehler: 'passwort' }); }
      await z.richtig(); const bis = String(Date.now() + TAGE * 864e5); return sag(200, { zugang: `${bis}.${await signiere(env, bis)}` });
    }
    if (pfad != '/chat') return sag(404, { fehler: 'unbekannt' });
    if (!await gueltig(env, req.headers.get('Authorization'))) return sag(401, { fehler: 'abgemeldet' });
    if (!Array.isArray(b?.messages) || !b.messages.length || b.messages.length > 200 || b.messages.some(m => !['user', 'assistant'].includes(m?.role))) return sag(400, { fehler: 'anfrage' });
    const s = await z.stand();
    if (s.tag.k >= env.LIMIT_TAG_USD * 1e6) return sag(402, { fehler: 'limit_tag' });
    if (s.monat.k >= env.LIMIT_MONAT_USD * 1e6) return sag(402, { fehler: 'limit_monat' });
    try {
      const modell = waehle(b.messages), client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL || undefined });
      const r = await client.messages.create({ model: modell.id, max_tokens: 8000, stream: true, thinking: { type: 'adaptive' }, output_config: { effort: 'medium' }, cache_control: { type: 'ephemeral' }, system: SYSTEM, tools: WERKZEUGE, messages: b.messages }).asResponse();
      const [a, c] = r.body.tee(); ctx.waitUntil(zaehle(c, z, modell));
      return new Response(a, { headers: { ...cors, 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store' } });
    } catch (e) { console.error(e?.status, e?.message); const [st, f] = FEHLER(e); return sag(st, { fehler: f }); }
  },
};
