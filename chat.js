// Verbindung zum geschützten Chat-Server: anmelden, Antwort Stück für Stück lesen.
const CHATAPI = (() => {
  const AT = 'reise-chat-zugang'; let key = ''; try { key = localStorage.getItem(AT) || ''; } catch {}
  const TXT = {
    passwort: 'Das Passwort stimmt nicht.', gesperrt: 'Zu viele falsche Versuche. Probier es in einer Viertelstunde noch einmal.', abgemeldet: 'Bitte melde dich neu an.', einrichtung: 'Im Server-Teil fehlt noch der Schlüssel oder das Passwort.',
    limit_tag: 'Dein Tageslimit für den Chat ist erreicht. Morgen geht es weiter.', limit_monat: 'Dein Monatslimit für den Chat ist erreicht.', guthaben: 'Dein Claude-Guthaben ist leer. Aufladen kannst du es in der Claude Console.',
    schluessel: 'Claude nimmt den hinterlegten Schlüssel nicht an.', zuviel: 'Gerade zu viele Anfragen. Warte kurz und versuch es noch einmal.', ausgelastet: 'Claude ist gerade nicht erreichbar. Versuch es gleich noch einmal.',
    netz: 'Keine Verbindung. Prüf dein Internet und versuch es noch einmal.', abbruch: 'Die Antwort ist unterwegs abgebrochen. Versuch es noch einmal.', zulang: 'Der Verlauf ist zu lang. Starte einen neuen Chat.',
  };
  const err = code => Object.assign(new Error(TXT[code] || 'Da ist etwas schiefgegangen. Versuch es noch einmal.'), { code });
  const set = k => { key = k; try { k ? localStorage.setItem(AT, k) : localStorage.removeItem(AT); } catch {} };
  const post = async (path, body) => {
    let r; try { r = await fetch(CHAT_URL + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(key && { Authorization: 'Bearer ' + key }) }, body: JSON.stringify(body) }); } catch { throw err('netz'); }
    if (!r.ok) { const c = (await r.json().catch(() => ({}))).fehler; if (c == 'abgemeldet') set(''); throw err(c); } return r; };
  // Setzt die Antwort aus dem Datenstrom wieder zusammen. on(text, suche) meldet Zwischenstände.
  const run = async (messages, on) => {
    const r = await post('/chat', { messages }), rd = r.body.pipeThrough(new TextDecoderStream()).getReader(), B = [], J = []; let rest = '', stop = null, tok = 0, end = false;
    const eat = d => {
      if (d.type == 'error') throw err(/overloaded|api_error/.test(d.error?.type) ? 'ausgelastet' : '');
      if (d.type == 'message_start') { const u = d.message.usage || {}; tok = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0); }
      else if (d.type == 'content_block_start') { B[d.index] = { ...d.content_block }; J[d.index] = ''; }
      else if (d.type == 'content_block_delta') { const b = B[d.index], x = d.delta;
        if (x.type == 'text_delta') b.text += x.text; else if (x.type == 'thinking_delta') b.thinking += x.thinking; else if (x.type == 'signature_delta') b.signature = (b.signature || '') + x.signature;
        else if (x.type == 'input_json_delta') J[d.index] += x.partial_json; else if (x.type == 'citations_delta') (b.citations ||= []).push(x.citation); }
      else if (d.type == 'content_block_stop') { const b = B[d.index]; if (/tool_use$/.test(b.type)) { try { b.input = J[d.index] ? JSON.parse(J[d.index]) : b.input || {}; } catch { b.input = {}; b.bad = 1; } } }
      else if (d.type == 'message_delta') { stop = d.delta.stop_reason || stop; const u = d.usage || {}; tok = Math.max(tok, (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0)); }
      else if (d.type == 'message_stop') end = true;
      on(B); };
    try { for (;;) { const { done, value } = await rd.read(); if (done) break; const L = (rest + value).split('\n'); rest = L.pop(); for (const l of L) if (l.startsWith('data:')) eat(JSON.parse(l.slice(5))); } } catch (e) { throw e.code != null ? e : err('abbruch'); }
    if (!end) throw err('abbruch');
    const bad = new Set(B.filter(b => b.bad).map(b => b.id)); B.forEach(b => delete b.bad);
    return { content: B.filter(b => b.type != 'text' || b.text), stop, tok, bad };
  };
  return { get on() { return !!CHAT_URL; }, get in() { return !!key; }, login: async p => set((await (await post('/anmelden', { passwort: p })).json()).zugang), logout: () => set(''), run };
})();
