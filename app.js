{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.star}</svg>`;
const chev = ic('chevron-right', 'chev');
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'], WL = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const wd = d => new Date(2027, 0, d).getDay();
const dayName = d => d == TODAY ? 'Heute' : d == TODAY + 1 ? 'Morgen' : WL[wd(d)];
const hm = h => { const m = Math.round(h * 60); return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const eur = n => n.toLocaleString('de-DE') + ' €';
const dur = m => m < 60 ? m + ' Min.' : Math.floor(m / 60) + (m % 60 ? ':' + String(m % 60).padStart(2, '0') : '') + ' Std.';
const nights = n => n + (n == 1 ? ' Nacht' : ' Nächte');

// ---------- Zustand (bleibt nur in diesem Browser) ----------
const KEY = 'reise-entwurf-1';
const fresh = () => ({ ev: structuredClone(EV0), rub: [], acts: [], own: [], st: {}, v: 'rep', dec: null, note: {}, rem: {}, f: { c: 'cnx', rain: 0, open: 0, free: 0 }, mf: { k: 'all', r: '', rain: 0 }, draft: '' });
let S = fresh();
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

// ---------- Abgeleitetes ----------
const rubs = () => [...RUB, ...S.rub], acts = () => [...ACT, ...S.acts], act = id => acts().find(a => a.id == id), rub = id => rubs().find(r => r.id == id) || RUB[0];
const pts = () => [...PTS, ...S.own], pt = id => pts().find(p => p.id == id);
const stOf = p => p.pre != null ? { s: 'booked', o: p.pre } : S.st[p.id] || { s: 'open' };
const booked = p => stOf(p).s == 'booked';
const pick = p => p.opt[stOf(p).o ?? 0];
const inVar = (p, v) => !p.v || p.v == v;
const cur = () => S.dec || S.v;
const other = v => v == 'rep' ? 'tao' : 'rep';
const vName = v => v == 'rep' ? 'Kambodscha' : 'Koh Tao';
const cityOn = d => d < 4 ? 'bkk' : d < 8 ? 'cnx' : d < 10 ? 'pai' : d < 12 ? 'cnx' : d < 18 ? cur() : 'bkk';
const openOn = (a, d) => !(a.wd && !a.wd.includes(wd(d))) && !(a.off || []).includes(wd(d));
const isOpen = a => openOn(a, TODAY) && (!a.h || (NOW >= a.h[0] && NOW < a.h[1]));
const stay = d => pts().find(p => p.ty == 'stay' && p.d <= d && d < p.e && inVar(p, cur()) && booked(p));
const km = (a, b) => { const r = Math.PI / 180, x = (b[0] - a[0]) * r * Math.cos((a[1] + b[1]) / 2 * r), y = (b[1] - a[1]) * r; return Math.hypot(x, y) * 6371 * 1.3; };
const way = a => { if (!a.ll) return ''; const p = pts().find(p => p.ty == 'stay' && p.c == a.c && booked(p) && p.e > TODAY); if (!p) return ''; const k = km(pick(p).ll, a.ll); return k < 2.2 ? `${Math.max(2, Math.round(k * 13))} Min. zu Fuß` : `${k.toFixed(0)} km, ca. ${Math.round(k * 2.6 + 4)} Min. Fahrt`; };
const moveIcon = p => pick(p)?.i || 'route';
// Alles, was feststeht
const events = () => [
  ...S.ev.map(e => { const a = act(e.a); return a && { id: 'a-' + e.a, k: 'act', d: e.d, h: e.h, n: a.n, i: a.i, c: rub(a.r).c, a, s: a.dur, ll: a.ll }; }).filter(Boolean),
  ...pts().filter(booked).flatMap(p => { const o = pick(p), b = { p, o, id: p.id, ll: o.ll }; return p.ty == 'stay' ? [{ ...b, k: 'stay', d: p.d, e: p.e, h: 14, n: o.n, i: 'bed-double', c: 'indigo', s: 'Einchecken ab 14:00' }] : [{ ...b, k: 'move', d: p.d, h: p.h, n: p.n, i: o.i, c: 'blue', s: `${o.k}, Ankunft ${o.arr}` }]; }),
].sort((a, b) => a.d - b.d || a.h - b.h);

// ---------- Blatt von unten ----------
let stack = [], back;
const sheet = (f, push = 1) => { if (push && stack.length) stack.at(-1).y = $('#sh-b').scrollTop; if (push) stack.push({ f }); const r = f(), s = $('#sheet'); if (!s.classList.contains('on')) back = document.activeElement;
  $('#sh-h').innerHTML = (stack.length > 1 ? `<button class="round" data-do="back" aria-label="Zurück">${ic('chevron-left')}</button>` : r.chat ? `<button class="round" data-do="chat" data-id="${esc(r.chat)}" aria-label="Im Chat dazu fragen">${ic('message-circle')}</button>` : '<span class="gap"></span>') + `<h2 id="sh-t">${esc(r.t)}</h2><button class="round" data-do="close" aria-label="Schließen">${ic('x')}</button>`;
  $('#sh-b').innerHTML = r.b; $('#sh-f').innerHTML = r.foot || ''; s.classList.toggle('tall', !!r.tall); s.hidden = $('#shade').hidden = false; $('#sh-b').scrollTop = 0; $('#app').inert = true; s.offsetHeight; s.classList.add('on'); $('#shade').classList.add('on'); s.style.transform = ''; s.tabIndex = -1; if (push) s.focus({ preventScroll: true }); r.after?.(); };
const again = () => { if (!stack.length) return; const y = $('#sh-b').scrollTop; sheet(stack.at(-1).f, 0); $('#sh-b').scrollTop = y; };
const close = () => { stack = []; const s = $('#sheet'); s.style.transform = ''; s.classList.remove('on'); $('#shade').classList.remove('on'); $('#app').inert = false; back?.focus?.({ preventScroll: true }); setTimeout(() => { if (!stack.length) s.hidden = $('#shade').hidden = true; }, 420); };
const goBack = () => { stack.pop(); if (!stack.length) return close(); const t = stack.at(-1); sheet(t.f, 0); $('#sh-b').scrollTop = t.y || 0; };
{ let y0 = null, t0; const s = $('#sheet');
  for (const el of [$('#grab'), $('#sh-h')]) {
    el.addEventListener('pointerdown', e => { if (e.target.closest('button') || innerWidth >= 760) return; y0 = e.clientY; t0 = Date.now(); el.setPointerCapture(e.pointerId); s.style.transition = 'none'; });
    el.addEventListener('pointermove', e => { if (y0 != null) s.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; });
    const up = e => { if (y0 == null) return; const d = e.clientY - y0; y0 = null; s.style.transition = ''; s.offsetHeight; d > 130 || (d > 40 && Date.now() - t0 < 250) ? close() : s.style.transform = ''; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  } }
let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); };

// ---------- Bausteine ----------
const tile = (a, x = '') => `<button class="tile ${rub(a.r).c}" data-do="act" data-id="${esc(a.id)}"><span class="row">${ic(a.i)}<span class="st ${isOpen(a) ? 'on' : ''}">${x || (isOpen(a) ? 'Offen' : 'Zu')}</span></span><h3>${esc(a.n)}</h3><p>${esc(a.vibe)}</p></button>`;
const evRow = e => `<li><button data-do="ev" data-id="${esc(e.id)}"><span class="ic ${e.c}">${ic(e.i)}</span><span class="grow"><h3>${esc(e.n)}</h3><span class="sub">${esc(e.s)}</span></span><span class="sub nowrap">${hm(e.h)}</span>${chev}</button></li>`;
const nav = (ll, n) => `https://maps.apple.com/?daddr=${ll[1]},${ll[0]}&q=${encodeURIComponent(n)}`;
const gmaps = a => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(a.n + ' ' + CITY[a.c].n);

// ---------- Home ----------
let day = TODAY;
const DAYS = [0, 1, 2, 3, 4, 5, 6].map(i => TODAY + i);
const dayPage = d => {
  const w = WX[d], E = events(), list = E.filter(e => e.d == d), c = cityOn(d), nx = list.find(e => d > TODAY || e.h >= NOW), rest = list.filter(e => e != nx), st = stay(d);
  const open = pts().filter(p => p.d == d && inVar(p, cur()) && !booked(p));
  const sug = acts().filter(a => a.c == c && openOn(a, d) && !S.ev.some(e => e.a == a.id) && !(d == TODAY && a.h && a.h[1] <= NOW + 1) && (!w?.rain || a.rain)).slice(0, 7);
  return `<div class="day" data-d="${d}" aria-label="${dayName(d)}"><div class="in"><div class="dayt"><h1>${dayName(d)}</h1><p>${d}. Januar, ${CITY[c].n}</p></div>
  ${w ? `<div class="card wx ${w.rain ? 'rain' : ''}"><div class="row">${ic(w.i)}<div class="grow"><b>${w.s}</b><div>${w.lo}° bis ${w.t}°</div></div><span class="t">${d == TODAY ? w.h[0][2] : w.t}°</span></div><ol>${w.h.map((h, i) => `<li><span>${d == TODAY && !i ? 'Jetzt' : h[0] + ' Uhr'}</span>${ic(h[1])}<b>${h[2]}°</b></li>`).join('')}</ol></div>` : ''}
  ${nx ? `<div class="card next"><div class="row"><div class="grow"><p class="sub">${d == TODAY ? `Als Nächstes, in ${dur(Math.round((nx.h - NOW) * 60))}` : 'Zuerst um ' + hm(nx.h)}</p><h2>${esc(nx.n)}</h2><p class="sub">${hm(nx.h)} Uhr${nx.a && way(nx.a) ? ', ' + way(nx.a) : ', ' + esc(nx.s)}</p></div><span class="ic ${nx.c}">${ic(nx.i)}</span></div><div class="acts">${nx.ll ? `<a class="btn sm" target="_blank" rel="noopener" href="${nav(nx.ll, nx.n)}">${ic('navigation')}Route</a>` : ''}<button class="btn sm soft" data-do="ev" data-id="${esc(nx.id)}">Details</button></div></div>` : ''}
  ${rest.length ? `<ul class="card list">${rest.map(evRow).join('')}</ul>` : ''}
  ${open.length ? `<ul class="card list">${open.map(p => `<li><button data-do="goplan" data-id="${p.id}"><span class="ic gray">${ic(p.ty == 'stay' ? 'bed-double' : 'route')}</span><span class="grow"><h3>${esc(p.n)}</h3><span class="sub">Noch nicht gebucht</span></span>${chev}</button></li>`).join('')}</ul>` : ''}
  ${st && st.d != d ? `<ul class="card list"><li><button data-do="ev" data-id="${st.id}"><span class="ic indigo">${ic('bed-double')}</span><span class="grow"><h3>${esc(pick(st).n)}</h3><span class="sub">Noch ${nights(st.e - d)}</span></span>${chev}</button></li></ul>` : ''}
  ${sug.length ? `<div class="sec"><h2>${w?.rain ? 'Passt auch bei Regen' : list.length ? 'Aus deiner Sammlung' : 'Noch nichts geplant. Lust auf?'}</h2><button class="link" data-do="tab" data-id="aktivitaeten">Alle</button></div><div class="tiles">${sug.map(a => tile(a, d == TODAY ? '' : a.h ? 'ab ' + String(Math.floor(a.h[0])) + ' Uhr' : 'Immer offen')).join('')}</div>` : ''}
  </div></div>`; };
const R = {};
R.heute = () => {
  const tops = {}; $$('.day').forEach(x => tops[x.dataset.d] = x.scrollTop);
  $('#v-heute').innerHTML = `<div id="hh"><button id="trip" data-do="trips">Thailand 2027 ${ic('chevron-down')}</button><div id="strip">${DAYS.map(d => `<button data-do="day" data-id="${d}" class="${d == TODAY ? 'now' : ''}" aria-pressed="${d == day}" aria-label="${dayName(d)}, ${d}. Januar">${WD[wd(d)]}<b>${d}</b></button>`).join('')}</div></div><div id="pager">${DAYS.map(dayPage).join('')}</div>`;
  const p = $('#pager'); p.scrollLeft = (day - TODAY) * p.clientWidth; $$('.day').forEach(x => x.scrollTop = tops[x.dataset.d] || 0);
  p.addEventListener('scroll', () => { const d = TODAY + Math.round(p.scrollLeft / (p.clientWidth || 1)); if (d != day && DAYS.includes(d)) { day = d; $$('#strip button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id == d)); } }, { passive: true });
};

// ---------- Kalender (Tag, Woche, Monat) ----------
// Tage zählen ab dem 1. Januar 2027: 0 ist der 31. Dezember, 32 der 1. Februar.
const D0 = -31, WKS = 18, HH = 52, dt = d => new Date(2027, 0, d), MN = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const weekOf = d => Math.floor((d - D0) / 7), fullDay = d => `${WL[wd(d)]}, ${dt(d).getDate()}. ${MN[dt(d).getMonth()]}`;
let calDay = TODAY;
const evLen = e => { if (e.k == 'move') { const t = s => +s.slice(0, 2) + s.slice(3) / 60; let l = t(e.o.arr) - t(e.o.dep); if (l <= 0) l += 24; if (e.o.min / 60 > l + 12) l += 24; return l; } const x = /(\d+(?:,\d+)?)(?:–(\d+(?:,\d+)?))?\s*(Min|Std)/.exec(e.s || ''); return x ? Math.max(.5, (x[2] || x[1]).replace(',', '.') / (x[3] == 'Min' ? 60 : 1)) : 1; };
// Termine eines Tages als Blöcke, über Mitternacht hinweg geteilt, Überschneidungen nebeneinander
const blocks = (E, d) => { const B = []; for (const e of E) { if (e.k == 'stay') continue; const a = (e.d - d) * 24 + e.h, b = a + evLen(e); if (a < 24 && b > 0) B.push({ e, a: Math.max(0, a), b: Math.min(24, b), cont: a < 0 }); } B.sort((x, y) => x.a - y.a); let grp = [], end = -1; const fin = () => grp.forEach(x => x.n = Math.max(...grp.map(y => y.c)) + 1); for (const x of B) { if (x.a >= end) { fin(); grp = []; } let c = 0; while (grp.some(y => y.c == c && y.b > x.a)) c++; x.c = c; grp.push(x); end = Math.max(end, x.b); } fin(); return B; };
const dayCol = (E, d) => `<div class="col ${d == TODAY ? 'now' : ''} ${[0, 6].includes(wd(d)) ? 'we' : ''}" aria-label="${fullDay(d)}">${blocks(E, d).map(x => `<button class="blk ${x.e.k}" data-do="ev" data-id="${esc(x.e.id)}" style="top:${x.a * HH + 1}px;height:${Math.max(24, (x.b - x.a) * HH - 2)}px;left:calc(${x.c / x.n * 100}% + 1px);width:calc(${100 / x.n}% - 3px)"><b>${esc(x.e.n)}</b><span>${x.cont ? 'bis ' + hm(x.b) : hm(x.a) + (x.b < 24 ? '–' + hm(x.b) : '')}</span></button>`).join('')}${d == TODAY ? `<i class="nowl" style="top:${NOW * HH}px"></i>` : ''}</div>`;
// Unterkünfte als Balken: von der Mitte des Anreisetags bis zur Mitte des Abreisetags
const stays = (E, w) => { const L = [], out = []; for (const e of E.filter(e => e.k == 'stay' && e.d <= w + 6 && e.e >= w)) { let l = L.findIndex(x => x <= e.d); if (l < 0) l = L.length; L[l] = e.e; const a = Math.max(0, e.d - w + .5), b = Math.min(7, e.e - w + .5); if (b - a > .02) out.push({ e, l, a, b, s: e.d >= w, z: e.e <= w + 6 }); } return { n: L.length, out }; };
const bars = (S, top) => S.out.map(x => `<span class="bar ${x.s ? 's' : ''} ${x.z ? 'z' : ''}" style="left:calc(${x.a / 7 * 100}% + ${x.s ? 1 : 0}px);width:calc(${(x.b - x.a) / 7 * 100}% - ${x.z ? 2 : 0}px);top:${top + x.l * 19}px">${esc(x.e.n)}</span>`).join('');
const gutter = () => `<div class="gut" aria-hidden="true">${Array.from({ length: 23 }, (_, i) => `<span style="top:${(i + 1) * HH}px" ${i + 1 == NOW ? 'class="n"' : ''}>${String(i + 1).padStart(2, '0')}:00</span>`).join('')}</div>`;
const calTitle = () => { const x = dt(calDay); $('#calt').innerHTML = `${MN[x.getMonth()]} <span>${x.getFullYear()}</span>`; };
const calStrip = () => { const w = D0 + weekOf(calDay) * 7, st = events().filter(e => e.k == 'stay' && e.d <= calDay && calDay <= e.e);
  $('#calh').innerHTML = `<div class="wk">${[0, 1, 2, 3, 4, 5, 6].map(i => w + i).map(d => `<button data-do="cald" data-id="${d}" class="${d == TODAY ? 'now' : ''} ${[0, 6].includes(wd(d)) ? 'we' : ''}" aria-pressed="${d == calDay}" aria-label="${fullDay(d)}">${WD[wd(d)]}<b>${dt(d).getDate()}</b></button>`).join('')}</div><p class="dline">${fullDay(calDay)}</p>${st.length ? `<div class="allday"><span>ganztägig</span><div>${st.map(e => `<button class="bar s z" data-do="ev" data-id="${e.id}">${esc(e.n)}${calDay == e.e ? ', Abreise' : calDay == e.d ? ', Anreise' : ''}</button>`).join('')}</div></div>` : ''}`; };
const monthPage = (E, mo) => { const a = Math.round((new Date(2027, mo, 1) - dt(1)) / 864e5) + 1, n = new Date(2027, mo + 1, 0).getDate(), z = a + n - 1, rows = [];
  for (let w = D0 + weekOf(a) * 7; w <= z; w += 7) { const X = E.filter(e => e.k == 'stay' && e.d <= z && e.e >= a), st = stays(X, w); st.out = st.out.map(x => ({ ...x, a: Math.max(x.a, a - w), b: Math.min(x.b, z - w + 1) })).filter(x => x.b > x.a);
    rows.push(`<div class="mw">${[0, 1, 2, 3, 4, 5, 6].map(i => w + i).map(d => d < a || d > z ? '<div class="off"></div>' : `<button data-do="calopen" data-id="${d}" class="${d == TODAY ? 'now' : ''} ${[0, 6].includes(wd(d)) ? 'we' : ''}" aria-label="${fullDay(d)}${E.some(e => e.d == d || (e.k == 'stay' && e.d < d && e.e >= d)) ? ', mit Terminen' : ''}"><b>${d - a + 1}</b><span class="evs" style="margin-top:${st.n * 19}px">${E.filter(e => e.d == d && e.k != 'stay').map(e => `<span class="ce ${e.k}">${esc(e.n)}</span>`).join('')}</span></button>`).join('')}${bars(st, 35)}</div>`); }
  return `<div class="mo" data-m="${mo}"><div class="mg">${rows.join('')}</div></div>`; };
R.kalender = () => {
  const E = events(), v = S.cv || 'm', el = $('#v-kalender'), old = $('#hours')?.scrollTop;
  el.innerHTML = `<div id="calhead"><div class="row"><h1 id="calt"></h1><span class="grow"></span><button class="link" data-do="caltoday">Heute</button></div><div class="seg" role="group" aria-label="Ansicht">${[['d', 'Tag'], ['w', 'Woche'], ['m', 'Monat']].map(([k, n]) => `<button aria-pressed="${v == k}" data-do="calv" data-id="${k}">${n}</button>`).join('')}</div></div>${v == 'm' ? `<div class="wn" aria-hidden="true">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((x, i) => `<span class="${i > 4 ? 'we' : ''}">${x}</span>`).join('')}</div><div id="months">${[-1, 0, 1, 2].map(m => monthPage(E, m)).join('')}</div>` : `<div id="calh" class="${v}"></div><div id="hours" tabindex="0" aria-label="Stunden">${gutter()}<div id="cols">${Array.from({ length: v == 'd' ? WKS * 7 : WKS }, (_, i) => v == 'd' ? `<div class="pg">${dayCol(E, D0 + i)}</div>` : `<div class="pg">${[0, 1, 2, 3, 4, 5, 6].map(k => dayCol(E, D0 + i * 7 + k)).join('')}</div>`).join('')}</div></div>`}`;
  calTitle();
  if (v == 'm') { const M = $('#months'), at = dt(calDay).getFullYear() < 2027 ? 0 : dt(calDay).getMonth() + 1; M.scrollTop = at * M.clientHeight; M.addEventListener('scroll', () => { const k = Math.round(M.scrollTop / M.clientHeight) - 1, x = dt(calDay), c = x.getFullYear() < 2027 ? -1 : x.getMonth(); if (k != c) { calDay = k == 0 ? TODAY : Math.round((new Date(2027, k, 1) - dt(1)) / 864e5) + 1; calTitle(); } }, { passive: true }); return; }
  const C = $('#cols'), W = () => C.clientWidth || 1, H = $('#calh'); $('#hours').scrollTop = old ?? 7.25 * HH;
  if (v == 'd') { calStrip(); C.scrollLeft = (calDay - D0) * W(); C.addEventListener('scroll', () => { const d = D0 + Math.round(C.scrollLeft / W()); if (d != calDay) { calDay = d; calTitle(); calStrip(); } }, { passive: true }); }
  else { H.innerHTML = `<div class="wpg">${Array.from({ length: WKS }, (_, i) => D0 + i * 7).map(w => { const st = stays(E, w); return `<div class="pg"><div class="wk">${[0, 1, 2, 3, 4, 5, 6].map(k => w + k).map(d => `<button data-do="calopen" data-id="${d}" class="${d == TODAY ? 'now' : ''} ${[0, 6].includes(wd(d)) ? 'we' : ''}" aria-label="${fullDay(d)}">${WD[wd(d)]}<b>${dt(d).getDate()}</b></button>`).join('')}</div><div class="wst">${bars(st, 0)}</div></div>`; }).join('')}</div>`;
    const P = H.firstChild, sync = () => P.scrollLeft = C.scrollLeft; C.scrollLeft = weekOf(calDay) * W(); sync(); C.addEventListener('scroll', () => { sync(); const k = Math.round(C.scrollLeft / W()); if (k != weekOf(calDay)) { calDay = k == weekOf(TODAY) ? TODAY : D0 + k * 7; calTitle(); } }, { passive: true }); }
};

// ---------- Aktivitäten ----------
const aMenu = on => { const m = $('#aplaces'); if (!m) return; m.classList.toggle('on', on); m.inert = !on; const b = $('[data-do=aplaces]'); b.setAttribute('aria-expanded', on); if (on) m.querySelector('[aria-checked=true]')?.focus({ preventScroll: true }); else if (m.contains(document.activeElement)) b.focus(); };
const chip = (on, act, id, t, i) => `<button class="chip" aria-pressed="${!!on}" data-do="${act}" data-id="${id}">${i ? ic(i) : ''}${esc(t)}</button>`;
R.aktivitaeten = () => {
  const f = S.f, L = acts().filter(a => (f.c == 'all' || a.c == f.c) && (!f.rain || a.rain) && (!f.open || isOpen(a)) && (!f.free || a.p === 0)), filt = f.rain || f.open || f.free;
  const secs = rubs().map(r => [r, L.filter(a => a.r == r.id)]).filter(([r, l]) => l.length || (!filt && (f.c == 'all' || S.rub.includes(r))));
  const pos = {}; $$('#v-aktivitaeten .tiles,#v-aktivitaeten .chips').forEach(x => pos[x.dataset.k] = x.scrollLeft);
  $('#v-aktivitaeten').innerHTML = `<div class="in"><div class="top"><div class="grow"><h1>Aktivitäten</h1><p class="sub">${f.c == 'all' ? 'Alle Orte' : CITY[f.c].n}</p></div><button class="round" data-do="aplaces" aria-label="Ort wechseln" aria-expanded="false">${ic('plane')}</button><button class="round" data-do="newrub" aria-label="Neue Rubrik">${ic('plus')}</button><div id="aplaces" class="pmenu" role="menu" aria-label="Ort wechseln" inert>${['all', ...['cnx', 'pai', 'rep', 'tao', 'bkk'].filter(c => c != 'bkk' || f.c == c || acts().some(a => a.c == c))].map(c => { const n = acts().filter(a => c == 'all' || a.c == c).length; return `<button role="menuitemradio" aria-checked="${f.c == c}" data-do="fc" data-id="${c}"><span class="grow"><b>${c == 'all' ? 'Alle Orte' : CITY[c].n}</b><small>${n == 1 ? '1 Aktivität' : n + ' Aktivitäten'}</small></span>${f.c == c ? ic('check') : ''}</button>`; }).join('')}</div></div>
  <div class="chips" data-k="f">${chip(f.open, 'ff', 'open', 'Jetzt offen', 'clock')}${chip(f.rain, 'ff', 'rain', 'Geht bei Regen', 'umbrella')}${chip(f.free, 'ff', 'free', 'Kostenlos', 'wallet')}</div>
  ${secs.map(([r, l]) => `<div class="sec"><h2>${esc(r.n)}</h2><span class="sub">${l.length}</span></div><div class="tiles" data-k="${esc(r.id)}">${l.map(a => tile(a)).join('')}<button class="tile add" data-do="newact" data-id="${esc(r.id)}" aria-label="Neue Aktivität in ${esc(r.n)}">${ic('plus')}Hinzufügen</button></div>`).join('') || `<div class="card" style="margin-top:20px"><h3>Nichts passt zu diesen Filtern</h3><p class="sub">In ${f.c == 'all' ? 'deiner Sammlung' : CITY[f.c].n} gibt es dafür gerade keinen Eintrag.</p><button class="link" data-do="fclear">Filter zurücksetzen</button></div>`}
  <p class="small" style="margin:26px 2px 0">Alle Einträge sind Beispiele. Preise, Zeiten und Stimmung sind geschätzt und nicht geprüft.</p></div>`;
  $$('#v-aktivitaeten [data-k]').forEach(x => x.scrollLeft = pos[x.dataset.k] || 0);
};
const packed = new Set();
const actSheet = id => () => {
  const a = act(id), r = rub(a.r), w = way(a), e = S.ev.find(e => e.a == id), own = a.own;
  const fact = (i, l, v, c = '') => v ? `<div class="${c}"><span>${ic(i)}${l}</span><b>${esc(v)}</b></div>` : '';
  const hrs = a.h ? `${hm(a.h[0])} bis ${hm(a.h[1])} Uhr${a.wd ? ', nur ' + a.wd.map(d => WL[d]).join(', ') : ''}${a.off ? ', ' + a.off.map(d => WL[d]).join(', ') + ' zu' : ''}` : 'Immer offen';
  return { t: r.n, chat: 'act:' + id, b: `<div class="hero ${r.c}"><div class="row">${ic(a.i)}<span class="st ${isOpen(a) ? 'on' : ''}">${own ? 'Selbst angelegt' : isOpen(a) ? 'Jetzt offen' : 'Gerade zu'}</span></div><h2>${esc(a.n)}</h2><p>${esc(a.vibe)}, ${CITY[a.c].n}</p></div>
  ${own ? `<div class="card"><h3>Noch keine Infos</h3><p class="sub">In der fertigen App ergänzt die KI hier Stimmung, Crowd, Öffnungszeiten und alles Weitere.</p></div>` : `
  <div class="card"><div class="row" style="justify-content:space-between;margin-bottom:8px"><h3>Stimmung</h3><span class="tag">Schätzung</span></div><p>${esc(a.mood)}</p><h3 style="margin:14px 0 4px">Crowd</h3><p>${esc(a.crowd)}</p>${a.solo ? `<p class="sub" style="margin-top:10px">${esc(a.solo)}</p>` : ''}</div>
  ${a.res ? `<div class="card note" style="background:var(--atint)">${ic('calendar-plus')}<div><h3>Reservierung</h3><p>${esc(a.res)}</p></div></div>` : ''}
  <div class="facts">${fact('clock', 'Übliche Dauer', a.dur)}${fact('sun', 'Beste Uhrzeit', a.best)}${fact('wallet', 'Preis pro Person', a.price)}${fact('footprints', 'Ab Unterkunft', w || 'Noch keine gebucht')}${fact('shirt', 'Kleiderordnung', a.dress, 'wide')}</div>
  <div class="card"><h3>Öffnungszeiten</h3><p class="sub">${hrs}</p><div class="row" style="justify-content:space-between;margin-top:14px"><h3>Stoßzeiten</h3><span class="tag">Schätzung</span></div><div class="bars" role="img" aria-label="Am vollsten gegen ${8 + a.busy.indexOf(Math.max(...a.busy))} Uhr">${a.busy.map((b, i) => `<i class="${i + 8 == Math.floor(NOW) ? 'now' : ''}" style="height:${b * 10}%"></i>`).join('')}</div><div class="axis"><span>8</span><span>12</span><span>16</span><span>20</span><span>24 Uhr</span></div></div>
  <div class="card"><div class="note" style="color:var(--warm)">${ic('lightbulb')}<div><h3>Tipp</h3><p>${esc(a.tip)}</p></div></div><div class="note" style="color:var(--red)">${ic('triangle-alert')}<div><h3>Gut zu wissen</h3><p>${esc(a.warn)}</p></div></div></div>`}
  <div class="acts" style="margin:0 0 14px">${a.ll ? `<button class="btn gray sm" data-do="onmap" data-id="${esc(id)}">${ic('map')}Auf der Karte</button><a class="btn gray sm" target="_blank" rel="noopener" href="${nav(a.ll, a.n)}">${ic('navigation')}Route</a>` : ''}<a class="btn gray sm" style="grid-column:1/-1" target="_blank" rel="noopener" href="${gmaps(a)}">${ic('external-link')}In Google Maps ansehen</a></div>
  ${own ? '' : packed.has(id) ? `<div class="card"><h3>Was mitbringen</h3><ul style="margin-top:8px;display:grid;gap:8px">${a.bring.map(b => `<li class="row">${ic('check')}${esc(b)}</li>`).join('')}</ul></div>` : `<button class="card row" data-do="pack" data-id="${esc(id)}" style="color:var(--blue);font-weight:500">${ic('backpack')}<span class="grow">Was soll ich mitbringen?</span></button>`}
  <details class="card"><summary>Mehr ${chev}</summary>${own ? '' : `<dl><dt>Lautstärke</dt><dd>${esc(a.loud)}</dd><dt>Bei Regen</dt><dd>${esc(a.rainT)}</dd></dl>`}<label class="f" for="note">Eigene Notiz</label><textarea id="note" data-note="${esc(id)}" style="background:var(--bg)" placeholder="Nur für dich">${esc(S.note[id])}</textarea></details>`,
  foot: e ? `<button class="btn soft" data-do="ev" data-id="a-${esc(id)}">${ic('check')}Am ${e.d}. Januar um ${hm(e.h)} Uhr</button>` : `<button class="btn" data-do="when" data-id="${esc(id)}">${ic('calendar-plus')}In den Kalender</button>` };
};
let wh = {};
const whenSheet = id => () => {
  const a = act(id), ds = []; for (let d = TODAY; d <= LAST; d++) if (cityOn(d) == a.c) ds.push(d);
  const alt = !ds.length; if (alt) for (let d = TODAY; d <= LAST; d++) ds.push(d);
  const ok = ds.filter(d => openOn(a, d)), at = a.at ?? 10, lo = a.h ? a.h[0] : 6, hi = a.h ? a.h[1] - .5 : 21;
  let hs = [...new Set([at - 2, at - 1, at, at + 1, at + 2, at + 4].filter(h => h >= lo && h <= hi))].sort((x, y) => x - y);
  const free = d => d > TODAY || at > NOW;
  if (wh.id != id) wh = { id, d: ok.find(free) ?? ok[0], h: at };
  if (wh.d == TODAY) { hs = hs.filter(h => h > NOW); if (!hs.includes(wh.h)) wh.h = hs[0]; } else if (!hs.includes(wh.h)) wh.h = at;
  const clash = events().filter(e => e.d == wh.d && e.k != 'stay' && Math.abs(e.h - wh.h) < 3);
  return { t: 'In den Kalender', b: `<h2>${esc(a.n)}</h2><p class="sub" style="margin:4px 0 16px">${alt ? `${CITY[a.c].n} liegt gerade nicht auf deiner Route.` : ok.length ? `Diese Tage bist du in ${CITY[a.c].n}.` : `An deinen Tagen in ${CITY[a.c].n} ist hier leider zu.`}</p>
  <div class="grid">${ds.map(d => `<button class="chip" ${openOn(a, d) ? '' : 'disabled style="opacity:.4"'} aria-pressed="${d == wh.d}" data-do="wd" data-id="${d}">${WD[wd(d)]} ${d}.</button>`).join('')}</div>
  ${hs.length && ok.length ? `<h3 style="margin:22px 0 10px">Uhrzeit</h3><div class="grid">${hs.map(h => `<button class="chip" aria-pressed="${h == wh.h}" data-do="whh" data-id="${h}">${hm(h)}</button>`).join('')}</div><p class="sub" style="margin-top:10px">Beste Zeit: ${esc(a.best || 'egal')}</p>` : ok.length ? '<p class="sub" style="margin-top:18px">Für heute ist es dafür zu spät. Wähl einen anderen Tag.</p>' : ''}
  ${clash.length ? `<div class="card note" style="margin-top:16px;background:var(--atint)">${ic('triangle-alert')}<p>Um ${hm(clash[0].h)} Uhr steht schon „${esc(clash[0].n)}“ an.</p></div>` : ''}`,
  foot: ok.length && hs.length ? `<button class="btn" data-do="addev" data-id="${esc(id)}">Eintragen</button>` : '' };
};
const ICO = ['star', 'heart', 'utensils', 'coffee', 'waves', 'bike', 'camera', 'leaf'], COL = ['violet', 'blue', 'mint', 'pink', 'brown', 'orange'];
let nr = { m: 'ki', i: 'star', c: 'violet' }, cand = null;
const rubSheet = () => ({ t: 'Neue Rubrik', b: `<div class="seg">${[['ki', 'Mit KI'], ['me', 'Selbst']].map(([k, n]) => `<button aria-pressed="${nr.m == k}" data-do="nrm" data-id="${k}">${n}</button>`).join('')}</div>
  <label class="f" for="rn">${nr.m == 'ki' ? 'Worauf hast du Lust?' : 'Name der Rubrik'}</label><input id="rn" maxlength="40" autocomplete="off" value="${esc(nr.n)}" placeholder="${nr.m == 'ki' ? 'z. B. gute Cafés in Chiang Mai' : 'z. B. Tauchen'}">
  ${nr.m == 'ki' ? `<div class="chips" style="margin-top:12px">${[['Gute Cafés zum Arbeiten', 'coffee'], ['Etwas zum Entspannen', 'leaf']].map(([t, i]) => `<button class="chip" data-do="nrt" data-id="${t}">${ic(i)}${t}</button>`).join('')}</div>` : `<label class="f">Symbol</label><div class="grid" style="grid-template-columns:repeat(8,1fr);gap:4px">${ICO.map(i => `<button class="chip" style="padding:0;min-height:42px" aria-label="Symbol ${i}" aria-pressed="${nr.i == i}" data-do="nri" data-id="${i}">${ic(i)}</button>`).join('')}</div><label class="f">Farbe</label><div class="row">${COL.map(c => `<button class="ic ${c}" style="border-radius:50%" aria-label="Farbe ${c}" aria-pressed="${nr.c == c}" data-do="nrc" data-id="${c}">${nr.c == c ? ic('check') : ''}</button>`).join('')}</div>`}`,
  foot: `<button class="btn" data-do="nrgo">${nr.m == 'ki' ? ic('sparkles') + 'Vorschläge holen' : 'Anlegen'}</button>` });
const candSheet = () => ({ t: cand.n, b: cand.wait ? `<div style="text-align:center;padding:50px 0"><div class="dots"><i></i><i></i><i></i></div><p class="sub" style="margin-top:14px">Ich suche passende Orte</p></div>` : `<p class="sub" style="margin-bottom:12px">Nur was du auswählst, kommt in deine Sammlung.${cand.hit ? '' : ' Im Entwurf kenne ich nur ein paar feste Beispiele, deshalb passt das hier vielleicht nicht genau.'}</p><ul class="card list">${cand.a.map((a, i) => `<li><label class="row" style="cursor:pointer"><span class="ic ${cand.c}">${ic(a.i)}</span><span class="grow"><h3>${esc(a.n)}</h3><span class="sub">${esc(a.vibe)}, ${esc(a.price)}</span></span><input class="ck" type="checkbox" id="ck${i}" data-ck="${i}" ${cand.on[i] ? 'checked' : ''}></label></li>`).join('')}</ul>`, foot: cand.wait ? '' : '<button class="btn" data-do="candgo">In die Sammlung</button>' });
let na = {};
const newAct = r => () => ({ t: 'Neue Aktivität', b: `<label class="f" for="an" style="margin-top:0">Name oder Ort</label><input id="an" maxlength="60" autocomplete="off" value="${esc(na.n)}" placeholder="z. B. Dachterrasse am Fluss"><label class="f">Wo?</label><div class="chips">${['cnx', 'pai', 'rep', 'tao', 'bkk'].map(c => chip((na.c || (S.f.c == 'all' ? 'cnx' : S.f.c)) == c, 'nac', c, CITY[c].n)).join('')}</div><p class="sub" style="margin-top:16px">In der fertigen App sucht die KI danach Standort, Zeiten, Stimmung und den Rest heraus.</p>`, foot: `<button class="btn" data-do="nago" data-id="${esc(r)}">Hinzufügen zu ${esc(rub(r).n)}</button>` });

// ---------- Termine ----------
const evSheet = id => () => {
  const e = events().find(e => e.id == id); if (!e) return { t: 'Termin', b: '<p class="sub">Dieser Termin steht nicht mehr im Kalender.</p>' };
  const { p, o } = e, cancel = p && o.f && /bis (\d+)\./.exec(o.f);
  const rem = e.k == 'move' ? [...(o.k.includes('Flug') ? [['ci', 'Online-Check-in', '24 Std. vorher', 1]] : []), ['go', 'Losfahren', 'rechtzeitig vor der Abfahrt', 1]] : e.k == 'stay' ? (cancel ? [['cx', 'Stornofrist', `am ${cancel[1]}. Januar`, 1]] : []) : [['go', 'Erinnern', '1 Std. vorher', 0]];
  return { t: e.k == 'move' ? 'Transport' : e.k == 'stay' ? 'Unterkunft' : 'Aktivität', chat: 'ev:' + id, b: `<div class="hero ${e.c}"><div class="row">${ic(e.i)}<span class="st on">Steht fest</span></div><h2>${esc(e.n)}</h2><p>${WL[wd(e.d)]}, ${e.d}. Januar${e.k == 'stay' ? ` bis ${e.e}. Januar` : ', ' + hm(e.h) + ' Uhr'}</p></div>
  ${p ? `<div class="card"><dl style="margin:0">${e.k == 'move' ? `<dt>Abfahrt</dt><dd>${o.dep}</dd><dt>Ankunft</dt><dd>${o.arr}</dd><dt>Dauer</dt><dd>${dur(o.min)}</dd>` : `<dt>Einchecken</dt><dd>ab 14:00</dd><dt>Auschecken</dt><dd>bis 11:00</dd><dt>Dauer</dt><dd>${nights(p.e - p.d)}</dd>`}<dt>Bezahlt</dt><dd>${eur(o.p)}</dd>${o.f ? `<dt>Storno</dt><dd>${esc(o.f)}</dd>` : ''}</dl></div>` : `<button class="card row" data-do="act" data-id="${esc(e.a.id)}"><span class="grow"><h3>Alle Infos zum Ort</h3><span class="sub">Stimmung, Zeiten, Tipp</span></span>${chev}</button>`}
  ${p ? `<button class="card row" data-do="doc" data-id="${p.id}">${ic('file-text')}<span class="grow"><h3>${e.k == 'move' ? 'Ticket' : 'Buchungsbestätigung'}</h3><span class="sub">Auch ohne Internet verfügbar</span></span>${chev}</button>` : ''}
  ${rem.length ? `<ul class="card list">${rem.map(([k, n, s, on]) => `<li><label class="row" style="cursor:pointer">${ic('bell')}<span class="grow"><h3>${n}</h3><span class="sub">${s}</span></span><input type="checkbox" class="sw" id="r-${esc(id)}-${k}" data-rem="${esc(id)}-${k}" ${(S.rem[id + '-' + k] ?? on) ? 'checked' : ''}></label></li>`).join('')}</ul>` : ''}
  ${e.k == 'act' ? `<button class="btn gray" style="color:var(--red)" data-do="delev" data-id="${esc(e.a.id)}">Aus dem Kalender nehmen</button>` : p.pre == null ? `<button class="btn gray" data-do="unbook" data-id="${p.id}">Buchung im Entwurf zurücknehmen</button>` : ''}`,
  foot: e.ll ? `<a class="btn" target="_blank" rel="noopener" href="${nav(e.ll, e.n)}">${ic('navigation')}Route starten</a>` : '' };
};
const docSheet = id => () => { const p = pt(id), o = pick(p), mv = p.ty == 'move', ab = { bkk: 'Bangkok', cnx: 'Chiang Mai', pai: 'Pai', rep: 'Siem Reap', tao: 'Koh Tao' }, to = { 't-cnx': 'cnx', 't-pai': 'pai', 't-back': 'cnx', 't-rep': 'rep', 't-tao': 'tao' }[id] || 'bkk';
  return { t: mv ? 'Ticket' : 'Bestätigung', b: `<div class="doc"><div class="hd ${mv ? 'blue' : 'indigo'}"><p>${esc(o.k)}, ${p.d}. Januar 2027</p><div class="big" style="margin-top:12px;font-size:24px">${mv ? `<span>${ab[p.c]}</span>${ic(o.i)}<span>${id == 't-home' ? 'Frankfurt' : ab[to]}</span>` : esc(o.n)}</div></div><div><dl style="margin:0">${mv ? `<dt>Abfahrt</dt><dd>${o.dep}</dd><dt>Ankunft</dt><dd>${o.arr}</dd>` : `<dt>Anreise</dt><dd>${p.d}. Januar ab 14:00</dd><dt>Abreise</dt><dd>${p.e}. Januar bis 11:00</dd>`}<dt>Personen</dt><dd>1</dd><dt>Preis</dt><dd>${eur(o.p)}</dd></dl></div><div class="cut"><div class="code" aria-hidden="true">${Array.from({ length: 46 }, (_, i) => `<i style="width:${1 + (i * 7 + p.d * 3) % 4}px"></i>`).join('')}</div><p class="sub">Muster, kein echtes Ticket</p></div></div>` }; };

// ---------- Karte ----------
let MAP, selPin = null, pend = null;
const mapItems = () => { const f = S.mf, L = [];
  if (f.k == 'all' || f.k == 'act') acts().filter(a => a.ll && (!f.rain || a.rain) && (f.k == 'all' || !f.r || a.r == f.r)).forEach(a => L.push({ id: 'a-' + a.id, n: a.n, s: a.vibe, i: a.i, c: rub(a.r).c, ll: a.ll, st: isOpen(a) ? 'Offen' : 'Zu', ok: isOpen(a), a }));
  if (!f.rain && (f.k == 'all' || f.k == 'stay')) pts().filter(p => p.ty == 'stay' && p.opt?.length && !(p.v && S.dec && p.v != S.dec)).forEach(p => (booked(p) ? [pick(p)] : p.opt).forEach(o => { if (o.ll && !L.some(x => x.n == o.n && x.k == 's')) L.push({ k: 's', id: 's-' + p.id + p.opt.indexOf(o), n: o.n, s: `${p.d}. bis ${p.e}. Januar, ${eur(o.p)}`, i: 'bed-double', c: 'indigo', ll: o.ll, st: booked(p) ? 'Gebucht' : 'Option', ok: booked(p), opt: !booked(p), p, o: p.opt.indexOf(o) }); }));
  if (!f.rain && (f.k == 'all' || f.k == 'move')) PLACES.forEach((x, i) => L.push({ id: 'p-' + i, n: x.n, s: 'Transport', i: x.i, c: 'gray', ll: x.ll }));
  return L; };
const near = ll => Object.keys(CITY).reduce((a, b) => km(CITY[b].ll, ll) < km(CITY[a].ll, ll) ? b : a);
const GOES = { 't-cnx': 'cnx', 't-pai': 'pai', 't-back': 'cnx', 't-rep': 'rep', 't-rep2': 'bkk', 't-tao': 'tao', 't-tao2': 'bkk' };
const ride = (a, b) => { const p = PTS.find(p => p.ty == 'move' && p.c == a && GOES[p.id] == b) || PTS.find(p => p.ty == 'move' && p.c == b && GOES[p.id] == a); return p ? pick(p).i : 'plane'; };
const places = () => ['bkk', 'cnx', 'pai', 'rep', 'tao'].filter(k => !(S.dec && k == other(S.dec)));
const cityView = k => { const L = mapItems().filter(x => near(x.ll) == k && km(x.ll, CITY[k].ll) < 5.5).map(x => x.ll); const v = L.length > 1 ? MAP.fitView(L, 13.9) : null; return v && v.zoom > 12.6 ? v : MAP.at(CITY[k].ll, 13); };
let mOpen = false;
const WHEN = { '': '1. bis 20. Januar', bkk: '1. bis 3. und 18. bis 20. Januar', cnx: '4. bis 8. und 10. bis 12. Januar', pai: '8. bis 10. Januar', rep: '12. bis 18. Januar', tao: '12. bis 18. Januar' };
const mapTools = () => { const c = MAP.city || ''; $('#maptools').innerHTML = `<button data-do="mplaces" aria-label="Ort wechseln" aria-expanded="${mOpen}">${ic('plane')}</button><button data-do="mlist" aria-label="Orte als Liste">${ic('list')}</button><button data-do="mme" aria-label="Mein Standort">${ic('locate-fixed')}</button>`;
  const m = $('#mplaces'); m.innerHTML = ['', ...places()].map(k => `<button role="menuitemradio" aria-checked="${c == k}" data-do="mgo" data-id="${k}"><span class="grow"><b>${k ? CITY[k].n : 'Ganze Reise'}</b><small>${WHEN[k]}${!S.dec && (k == 'rep' || k == 'tao') ? ', Variante' : ''}</small></span>${c == k ? ic('check') : ''}</button>`).join(''); m.classList.toggle('on', mOpen); m.inert = !mOpen; };
// Zu einem Ort reisen; ll: dort gleich auf diesen Punkt
const mapGo = (k, ll, now) => { k = k || null; const v = ll ? MAP.at(ll, 15.2) : k ? cityView(k) : MAP.fitView(places().map(c => CITY[c].ll)); if (k && k == MAP.city) return MAP.fly(v); if (!ll) selPin = null; const from = MAP.city; MAP.go(k, v, k && from && ride(from, k), now); drawPins(); };
const mapFail = m => { const e = $('#mapmsg'); e.hidden = !m; if (m) e.innerHTML = `<div class="card">${m == 'key' ? `<h3>Mapbox-Schlüssel eingeben</h3><p class="sub">Nur einmal pro Gerät. Er bleibt auf diesem Gerät gespeichert.</p><input id="mk" aria-label="Mapbox-Schlüssel" placeholder="pk. …" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn" data-do="mapkey">Karte öffnen</button>` : m == 'limit' ? '<h3>Mapbox lädt gerade nichts mehr</h3><p class="sub">Wahrscheinlich ist das kostenlose Kontingent für diesen Monat aufgebraucht.</p>' : '<h3>Keine Verbindung zur Karte</h3><p class="sub">Prüf deine Internetverbindung und öffne die Karte noch einmal.</p>'}</div>`; };
const drawPins = () => { const L = mapItems(), v = cur(), box = MAP.pins; box.innerHTML = '<div id="veh" hidden></div>'; const marks = []; MAP.veh = box.firstChild; MAP.veh.innerHTML = `<div>${ic(MAP.trav?.icon || 'plane')}</div>`;
  const mk = (cls, h, o) => { const el = document.createElement('div'); el.className = 'pin ' + cls; el.style.display = 'none'; el.innerHTML = h; box.append(el); marks.push({ el, vis: false, ...o }); };
  for (const k of places()) mk(`city ${k == other(v) ? 'dim' : ''} ${k == 'pai' ? 'lft' : k == 'rep' ? 'lft low' : ''}`, `<button data-do="mgo" data-id="${k}" aria-label="${CITY[k].n} heranzoomen"></button><span data-do="mgo" data-id="${k}">${CITY[k].n}</span>`, { ll: CITY[k].ll, k });
  const rank = x => selPin == x.id ? 0 : x.ok && x.p ? 1 : x.a ? 2 : x.p ? 3 : 4;
  for (const x of L.sort((p, q) => rank(p) - rank(q))) mk((x.opt ? 'maybe ' : '') + (selPin == x.id ? 'sel' : ''), `<button class="${x.opt ? '' : x.c}" data-do="pin" data-id="${esc(x.id)}" aria-label="${esc(x.n)}">${ic(x.i)}</button><span>${esc(x.n)}</span>`, { ll: x.ll, city: near(x.ll), name: x.n, sel: selPin == x.id });
  const C = (a, b, bend, off) => ({ ka: a, kb: b, a: CITY[a].ll, b: CITY[b].ll, bend, off }), leg = (k, off) => [C('cnx', k, k == 'rep' ? -.16 : .16, off), C(k, 'bkk', k == 'rep' ? -.2 : -.12, off)];
  MAP.marks = marks; MAP.lines = [...(S.dec ? [] : leg(other(v), 1)), C('bkk', 'cnx', .08), C('cnx', 'pai', .2), ...leg(v)]; MAP.draw();
  const x = L.find(x => x.id == selPin); $('#mapcard').innerHTML = x ? `<div class="card"><div class="row"><span class="ic ${x.c}">${ic(x.i)}</span><div class="grow"><h3>${esc(x.n)}</h3><p class="sub">${esc(x.s)}</p></div>${x.st ? `<span class="tag ${x.ok ? 'ok' : ''}">${x.st}</span>` : ''}<button class="round" style="background:var(--fill);color:var(--ink2)" data-do="pin" data-id="" aria-label="Karte schließen">${ic('x')}</button></div><div class="acts">${x.a ? `<button class="btn sm soft" data-do="act" data-id="${esc(x.a.id)}">Details</button>` : x.p ? `<button class="btn sm soft" data-do="opt" data-id="${x.p.id}|${x.o}">Details</button>` : ''}<a class="btn sm" ${x.a || x.p ? '' : 'style="grid-column:1/-1"'} target="_blank" rel="noopener" href="${nav(x.ll, x.n)}">${ic('navigation')}Route</a></div></div>` : ''; };
R.karte = () => {
  const f = S.mf, t = $('#maptop'), sc = [...t.children].map(x => x.scrollLeft);
  t.innerHTML = `<div class="chips">${[['all', 'Alles'], ['act', 'Aktivitäten', 'sparkles'], ['stay', 'Unterkünfte', 'bed-double'], ['move', 'Transport', 'train-front']].map(([k, n, i]) => chip(f.k == k && !(k == 'all' && f.rain), 'mk', k, n, i)).join('')}${f.k == 'all' ? chip(f.rain, 'mrain', '', 'Bei Regen', 'umbrella') : ''}</div>${f.k == 'act' ? `<div class="chips">${chip(f.rain, 'mrain', '', 'Bei Regen', 'umbrella')}${rubs().map(r => chip(f.r == r.id, 'mr', esc(r.id), r.n, r.i)).join('')}</div>` : ''}`;
  [...t.children].forEach((x, i) => x.scrollLeft = sc[i] || 0);
  if (!MAPBOX_KEY) return mapFail('key');
  const first = !MAP; if (first) { MAP = new TripMap($('#map'), CITY, { pins: $('#pins'), dark: dark(), onFail: mapFail, onMe: e => toast(e == 'deny' ? 'Der Standort ist für diese Seite nicht erlaubt. Ändern kannst du das in den Browser-Einstellungen.' : e == 'none' ? 'Dieser Browser kann den Standort nicht bestimmen.' : 'Dein Standort ist gerade nicht verfügbar.'), onTap: () => { if (selPin) { selPin = null; drawPins(); } }, onCity: () => { mapTools(); if (MAP.trav) drawPins(); } }); $('#zoom').innerHTML = `<button data-do="mz" data-id="0.8" aria-label="Näher heran">${ic('plus')}</button><button data-do="mz" data-id="-0.8" aria-label="Weiter weg">${ic('minus')}</button>`; window.TRIPMAP = MAP; }
  if (MAP.city && !places().includes(MAP.city)) { MAP.stop(); MAP.city = null; pend ||= [cur()]; }
  MAP.size(); mapTools(); drawPins(); MAP.track(!document.hidden);
  // Beim ersten Öffnen von der Weltkugel zum aktuellen Ort fliegen
  if (pend) { const p = pend; pend = null; mapGo(p[0], p[1], 1); } else if (first) { const g = () => setTimeout(() => { if (!MAP.city && MAP.m.getZoom() < 2) mapGo('cnx'); }, 500); MAP.m.loaded() ? g() : MAP.m.once('load', g); }
};
const mapList = () => { const L = mapItems(), g = {}; L.forEach(x => (g[near(x.ll)] ||= []).push(x)); return { t: 'Orte', b: Object.keys(CITY).filter(c => g[c]).map(c => `<p class="dhead">${CITY[c].n}</p><ul class="card list">${g[c].map(x => `<li><button data-do="topin" data-id="${esc(x.id)}"><span class="ic ${x.c}">${ic(x.i)}</span><span class="grow"><h3>${esc(x.n)}</h3><span class="sub">${esc(x.s)}</span></span>${x.st ? `<span class="tag ${x.ok ? 'ok' : ''}">${x.st}</span>` : ''}</button></li>`).join('')}</ul>`).join('') || '<p class="sub">Zu diesem Filter gibt es keine Orte.</p>' }; };

// ---------- Planung ----------
const openMore = new Set();
const ptHtml = p => { const s = stOf(p), b = s.s == 'booked', ops = p.opt.map((o, i) => [o, i]), show = b && !openMore.has(p.id) ? ops.filter(([, i]) => i == s.o) : ops, rest = p.opt.length - 1;
  return `<section class="pt" id="p-${p.id}"><div class="row"><div class="grow"><h2>${esc(p.n)}</h2><p class="sub">${p.d ? p.ty == 'stay' ? `${p.d}. bis ${p.e}. Januar, ${nights(p.e - p.d)}` : `${WL[wd(p.d)]}, ${p.d}. Januar` : 'Ohne Datum'}</p></div><span class="tag ${b ? 'ok' : s.s == 'plan' ? 'plan' : 'open'}">${b ? ic('check') + 'Gebucht' : s.s == 'plan' ? 'Vorgemerkt' : 'Offen'}</span></div>
  ${b && !openMore.has(p.id) ? `<ul class="card list" style="margin-bottom:6px">${show.map(([o]) => `<li><button data-do="ev" data-id="${p.id}"><span class="ic ${p.ty == 'stay' ? 'indigo' : 'blue'}">${ic(o.i || 'bed-double')}</span><span class="grow"><h3>${esc(o.n)}</h3><span class="sub">${esc(o.t)}</span></span><b>${eur(o.p)}</b>${chev}</button></li>`).join('')}</ul>` : p.opt.length ? `<div class="tiles" data-k="${p.id}">${show.map(([o, i]) => `<button class="opt ${s.o == i ? 'on' : ''}" data-do="opt" data-id="${p.id}|${i}"><span class="row" style="justify-content:space-between"><span class="ic ${p.ty == 'stay' ? 'indigo' : 'blue'}">${ic(o.i || 'bed-double')}</span>${s.o == i ? `<span class="tag ${b ? 'ok' : 'plan'}">${b ? 'Gebucht' : 'Vorgemerkt'}</span>` : `<span class="tag">${esc(o.k)}</span>`}</span><h3>${esc(o.n)}</h3><p class="sub">${esc(o.t)}</p><span class="pr"><b>${eur(o.p)}</b><span class="sub">${o.min ? dur(o.min) : eur(Math.round(o.p / Math.max(1, p.e - p.d))) + ' pro Nacht'}</span></span></button>`).join('')}</div>` : `<div class="card"><p class="sub">Noch keine Optionen.</p><div class="acts"><button class="btn sm soft" data-do="ask" data-id="${p.id}">${ic('message-circle')}Im Chat</button><button class="btn sm gray" data-do="delpt" data-id="${p.id}">Entfernen</button></div></div>`}
  ${b && rest ? `<button class="link more" data-do="more" data-id="${p.id}">${openMore.has(p.id) ? 'Optionen einklappen' : rest == 1 ? '1 weitere Option' : rest + ' weitere Optionen'} ${ic('chevron-down')}</button>` : ''}</section>`; };
const vStat = v => { const P = PTS.filter(p => p.v == v); return { eur: P.reduce((s, p) => s + pick(p).p, 0), min: P.filter(p => p.ty == 'move').reduce((s, p) => s + pick(p).min, 0), book: P.filter(booked).length }; };
R.planung = () => {
  const v = cur(), a = vStat('rep'), b = vStat('tao'), mx = Math.max(a.eur, b.eur), mm = Math.max(a.min, b.min), el = $('#v-planung'), pos = {}; $$('#v-planung [data-k]').forEach(x => pos[x.dataset.k] = x.scrollLeft); const rl = $('#route')?.scrollLeft;
  const past = PTS.filter(p => p.d < TODAY && booked(p)), now = PTS.filter(p => p.d >= TODAY && !p.v && !p.after), vs = PTS.filter(p => p.v == v), af = PTS.filter(p => p.after), op = pts().filter(p => inVar(p, v) && !booked(p)).length;
  const legs = [['Bangkok', '1. bis 3.', 'done'], ['Chiang Mai', '4. bis 8.', 'here'], ['Pai', '8. bis 10.', ''], ['Chiang Mai', '10. bis 12.', ''], [v == 'rep' ? 'Siem Reap' : 'Koh Tao', '12. bis 18.', 'var'], ['Bangkok', '18. bis 20.', '']];
  const bar = (k, n, x, m, t) => `<div class="${v == k ? 'on' : ''}"><span>${n}</span><i style="width:${x / m * 100}%"></i><span>${t}</span></div>`;
  el.innerHTML = `<div class="in"><div class="top"><div><h1>Planung</h1><p class="sub">${op ? `Noch ${op} ${op == 1 ? 'Punkt' : 'Punkte'} offen` : 'Alles gebucht'}</p></div><div class="row"><button class="round" data-do="newpt" aria-label="Eigenen Punkt ergänzen">${ic('plus')}</button><button class="round" data-do="money" aria-label="Kosten und Dokumente">${ic('wallet')}</button></div></div>
  <ul id="route">${legs.map(([n, t, c]) => `<li><div class="${c}"><b>${n}</b><small>${t} Jan.</small></div></li>`).join('')}</ul>
  ${S.dec ? '' : `<div class="seg" aria-label="Variante ab 12. Januar">${['rep', 'tao'].map(k => `<button aria-pressed="${v == k}" data-do="var" data-id="${k}">${vName(k)}</button>`).join('')}</div>`}
  ${now.map(ptHtml).join('')}${S.own.map(ptHtml).join('')}
  ${S.dec ? `<div class="sec" style="margin-top:34px"><h2>Ab 12. Januar: ${vName(v)}</h2></div><div class="card row"><span class="grow"><h3>${vName(other(v))}</h3><span class="sub">${vStat(other(v)).book ? 'Nicht gewählt, aber hier ist noch etwas gebucht. Stornieren musst du selbst.' : 'Nicht gewählt, bleibt aber gespeichert'}</span></span><button class="btn sm soft" data-do="undec">Wieder öffnen</button></div>` : `<div class="card fork" id="fork" style="margin-top:30px"><h2>Wohin nach Chiang Mai?</h2><div class="seg">${['rep', 'tao'].map(k => `<button aria-pressed="${v == k}" data-do="var" data-id="${k}">${vName(k)}</button>`).join('')}</div>
  <div class="vs"><h3>Kosten für Weg und Unterkunft</h3>${bar('rep', 'Kambodscha', a.eur, mx, eur(a.eur))}${bar('tao', 'Koh Tao', b.eur, mx, eur(b.eur))}</div><div class="vs"><h3>Reisezeit hin und zurück</h3>${bar('rep', 'Kambodscha', a.min, mm, Math.round(a.min / 60) + ' Std.')}${bar('tao', 'Koh Tao', b.min, mm, Math.round(b.min / 60) + ' Std.')}</div>
  <p class="small" style="margin:12px 0 16px">Gerechnet mit deiner vorgemerkten Option, sonst mit der ersten.${v == 'rep' ? ' Nur Flüge, weil die Landgrenze zwischen Thailand und Kambodscha zuletzt geschlossen war (Stand Oktober 2026).' : ''}</p><button class="btn soft" data-do="dec" data-id="${v}">Für ${vName(v)} entscheiden</button></div>`}
  ${vs.map(ptHtml).join('')}${af.map(ptHtml).join('')}
  <details class="card" style="margin-top:30px"><summary>Schon erledigt (${past.length}) ${chev}</summary><ul class="list" style="padding:0;margin-top:8px">${past.map(p => `<li><button data-do="ev" data-id="${p.id}"><span class="ic gray">${ic(pick(p).i || 'bed-double')}</span><span class="grow"><h3>${esc(p.n)}</h3><span class="sub">${esc(pick(p).n)}</span></span><b>${eur(pick(p).p)}</b></button></li>`).join('')}</ul></details>
  <p class="small">Unterkünfte, Verbindungen und Preise sind erfunden.</p></div>`;
  $$('#v-planung [data-k]').forEach(x => x.scrollLeft = pos[x.dataset.k] || 0); $('#route').scrollLeft = rl ?? 110;
};
const optSheet = (id, i) => () => { const p = pt(id), o = p.opt[i], s = stOf(p), mine = s.o == i;
  return { t: p.n, chat: 'pt:' + id, b: `<div class="hero ${p.ty == 'stay' ? 'indigo' : 'blue'}"><div class="row">${ic(o.i || 'bed-double')}<span class="st">${esc(o.k)}</span></div><h2>${esc(o.n)}</h2><p>${esc(o.t)}</p></div>
  <div class="facts"><div><span>${ic('wallet')}Gesamtpreis</span><b>${eur(o.p)}</b></div>${o.min ? `<div><span>${ic('clock')}Reisezeit</span><b>${dur(o.min)}</b></div>` : `<div><span>${ic('moon-star')}Aufenthalt</span><b>${nights(p.e - p.d)}</b></div>`}${o.dep ? `<div class="wide"><span>${ic('route')}Zeiten</span><b>${o.dep} bis ${o.arr} Uhr</b></div>` : ''}</div>
  ${o.g ? `<div class="card"><div class="note" style="color:var(--green)">${ic('check')}<p>${esc(o.g)}</p></div><div class="note" style="color:var(--warm)">${ic('triangle-alert')}<p>${esc(o.b)}</p></div>${o.f ? `<div class="note" style="color:var(--blue)">${ic('clock')}<p>${esc(o.f)}</p></div>` : ''}</div>` : ''}`,
  foot: s.s == 'booked' ? (mine ? `<button class="btn soft" data-do="ev" data-id="${id}">${ic('check')}Gebucht, zum Termin</button>` : '<p class="sub" style="text-align:center;width:100%">Hier ist schon etwas anderes gebucht.</p>') : `<button class="btn soft" data-do="mark" data-id="${id}|${i}">${mine ? 'Nicht mehr vormerken' : 'Vormerken'}</button><button class="btn" data-do="book" data-id="${id}|${i}">Buchen</button>` }; };
const bookSheet = (id, i) => () => { const p = pt(id), o = p.opt[i], own = (o.s || '').split('/')[0];
  return { t: 'Buchung vorbereiten', b: `<div class="card"><h3>Schon ausgefüllt</h3><dl>${p.ty == 'stay' ? `<dt>Anreise</dt><dd>${p.d}. Januar 2027</dd><dt>Abreise</dt><dd>${p.e}. Januar 2027</dd>` : `<dt>Datum</dt><dd>${p.d}. Januar 2027</dd><dt>Abfahrt</dt><dd>${o.dep}</dd>`}<dt>Personen</dt><dd>1</dd><dt>Preis</dt><dd>${eur(o.p)}</dd></dl></div>
  <div class="card note" style="color:var(--green)">${ic('shield-check')}<p>Ausweis- und Zahlungsdaten gibst du immer selbst beim Anbieter ein.</p></div>
  ${own ? `<a class="btn" target="_blank" rel="noopener" href="https://www.${o.s}">${ic('external-link')}Weiter zu ${own}</a><p class="small" style="margin:10px 2px 24px">Im Entwurf öffnet sich nur die Startseite. Die Option selbst ist erfunden.</p>` : ''}
  <h3>Und danach?</h3><p class="sub" style="margin:4px 0 12px">Die App findet die Bestätigung in deinem Postfach und trägt alles von allein ein. Hier kannst du das nachspielen:</p><button class="btn gray" data-do="mail" data-id="${id}|${i}">${ic('mail')}Bestätigung eintreffen lassen</button>` }; };
let mt = 'eur';
const moneySheet = () => { const P = pts().filter(p => inVar(p, cur()) && p.opt.length), B = P.filter(booked), O = P.filter(p => !booked(p)), sum = L => L.reduce((s, p) => s + pick(p).p, 0), b = sum(B), o = sum(O), st = sum(P.filter(p => p.ty == 'stay')), mv = sum(P.filter(p => p.ty == 'move'));
  const extra = pts().filter(p => booked(p) && !inVar(p, cur()));
  return { t: 'Kosten und Dokumente', tall: 1, b: `<div class="seg" style="margin-bottom:16px">${[['eur', 'Kosten'], ['doc', 'Dokumente']].map(([k, n]) => `<button aria-pressed="${mt == k}" data-do="mt" data-id="${k}">${n}</button>`).join('')}</div>` + (mt == 'eur' ? `<div class="card"><p class="sub">Reise mit ${vName(cur())}</p><p class="sum">${eur(b + o)}</p><div class="split"><i style="width:${b / (b + o) * 100}%;background:var(--blue)"></i><i style="flex:1;background:var(--bar2)"></i></div><div class="row" style="justify-content:space-between"><span><b>${eur(b)}</b> gebucht</span><span><b>${eur(o)}</b> noch offen</span></div></div>
  <div class="facts"><div><span>${ic('bed-double')}Unterkünfte</span><b>${eur(st)}</b></div><div><span>${ic('route')}Transport</span><b>${eur(mv)}</b></div></div>${extra.length ? `<div class="card note" style="background:var(--atint)">${ic('triangle-alert')}<p>Für ${vName(other(cur()))} sind noch ${eur(sum(extra))} gebucht. Das ist hier nicht eingerechnet.</p></div>` : ''}
  <h2 style="margin:22px 2px 10px">Gebucht</h2><ul class="card list">${B.map(p => `<li><button data-do="ev" data-id="${p.id}"><span class="ic ${p.ty == 'stay' ? 'indigo' : 'blue'}">${ic(pick(p).i || 'bed-double')}</span><span class="grow"><h3>${esc(pick(p).n)}</h3><span class="sub">${p.d}. Januar</span></span><b>${eur(pick(p).p)}</b></button></li>`).join('')}</ul><p class="small">Offene Punkte sind mit der vorgemerkten oder ersten Option gerechnet. Ausgaben unterwegs zählen nicht mit.</p>` : `<ul class="card list">${pts().filter(booked).map(p => `<li><button data-do="doc" data-id="${p.id}"><span class="ic ${p.ty == 'stay' ? 'indigo' : 'blue'}">${ic('file-text')}</span><span class="grow"><h3>${esc(p.n)}</h3><span class="sub">${p.ty == 'stay' ? 'Bestätigung' : 'Ticket'}, ${p.d}. Januar</span></span><span class="tag ok">Offline</span></button></li>`).join('')}</ul><p class="small">Neue Dokumente kommen mit der Buchungsmail von allein hierher. Ausweiskopien werden nie gespeichert.</p>`) }; };
const tripSheet = () => ({ t: 'Deine Reisen', b: `<ul class="card list"><li><button data-do="close"><span class="ic green">${ic('tree-palm')}</span><span class="grow"><h3>Thailand 2027</h3><span class="sub">1. bis 20. Januar</span></span>${ic('check')}</button></li><li><button data-do="soon"><span class="ic gray">${ic('landmark')}</span><span class="grow"><h3>Lissabon</h3><span class="sub">Oktober 2026, vorbei</span></span></button></li></ul><button class="btn soft" data-do="soon" style="margin-bottom:26px">${ic('plus')}Neue Reise</button><h3>Zum Entwurf</h3><p class="sub" style="margin:4px 0 12px">Heute ist hier immer Dienstag, der 5. Januar 2027, 15 Uhr. Alle Daten sind Beispiele, und deine Änderungen bleiben nur auf diesem Gerät.</p><button class="btn gray" data-do="reset">${ic('undo-2')}Entwurf zurücksetzen</button>` });
let np = 'stay';
const ptSheet = () => ({ t: 'Eigener Punkt', b: `<label class="f" for="pn" style="margin-top:0">Woran willst du denken?</label><input id="pn" maxlength="50" autocomplete="off" placeholder="z. B. Roller in Pai mieten"><p class="sub" style="margin-top:14px">Unterkünfte und Wege zwischen deinen Orten entstehen von allein aus der Route.</p>`, foot: '<button class="btn" data-do="ptgo">Hinzufügen</button>' });

// ---------- Chat (nachgestellt) ----------
let chat = null;
const TABN = { heute: 'Home', kalender: 'Kalender', aktivitaeten: 'Aktivitäten', karte: 'Karte', planung: 'Planung' };
const chatCtx = id => { const [k, x] = (id || '').split(/:(.*)/s);
  if (k == 'act') { const a = act(x); return { l: a.n, q: [['Wann ist am wenigsten los?', a.own ? 'Dazu habe ich noch keine Infos.' : `Am besten ${a.best.charAt(0).toLowerCase() + a.best.slice(1)}. Das ist eine Schätzung.`], ['Worauf muss ich achten?', a.own ? 'Dazu habe ich noch keine Infos.' : `${a.warn}\n\nMein Tipp: ${a.tip}`]] }; }
  if (k == 'ev') { const e = events().find(e => e.id == x); return { l: e.n, q: [['Wann muss ich los?', e.k == 'stay' ? 'Einchecken geht ab 14:00 Uhr. Vorher kannst du meist schon dein Gepäck abstellen.' : `Plane so, dass du vor ${hm(e.h)} Uhr da bist.${e.a && way(e.a) ? ' Der Weg: ' + way(e.a) + '.' : ''}`]] }; }
  if (k == 'pt') { const p = pt(x); if (!p.opt.length) return { l: p.n, q: [['Such mir Optionen', `Im fertigen Chat suche ich dir dann Optionen für „${p.n}“ und lege sie als Karten nebeneinander ab.`]] };
    const ch = p.opt.reduce((a, b) => b.p < a.p ? b : a), ex = p.opt.reduce((a, b) => b.p > a.p ? b : a);
    return { l: p.n, q: [['Was würdest du nehmen?', p.opt.length < 2 ? `Es gibt nur ${ch.n} für ${eur(ch.p)}. ${ch.g}.` : `${ch.n} ist mit ${eur(ch.p)} am günstigsten. Der Haken: ${ch.b}.\n\nWenn dir Komfort wichtiger ist, nimm ${ex.n} für ${eur(ex.p)}: ${ex.g}.`, ['Optionen ansehen', 'goplan', p.id]], ['Was kann ich kostenlos stornieren?', p.opt.filter(o => /Kostenlos/.test(o.f || '')).map(o => `${o.n}: ${o.f.replace('Kostenlos stornierbar ', '')}`).join('\n') || 'Bei diesen Optionen ist dazu nichts hinterlegt.']] }; }
  const first = pts().find(p => p.d >= TODAY && inVar(p, cur()) && !booked(p)), a = vStat('rep'), b = vStat('tao');
  const Q = { heute: () => [['Was mache ich morgen bei Regen?', 'Morgen regnet es ab Mittag. Aus deiner Sammlung passen der Warorot-Markt am Vormittag und abends der Jazz im North Gate, beides überdacht.', ['Warorot-Markt ansehen', 'act', 'warorot']], ['Was ist als Nächstes offen?', first ? `${first.n} am ${first.d}. Januar ist noch nicht gebucht.` : 'Es ist alles gebucht.', first && ['Jetzt ansehen', 'goplan', first.id]]],
    kalender: () => [['Welcher Tag ist noch frei?', (() => { const E = events(), f = []; for (let d = TODAY; d < 12; d++) if (!E.some(e => e.d == d && e.k != 'stay')) f.push(`${WL[wd(d)]}, ${d}. Januar`); return f.length ? 'Bis zum 12. Januar ist hier noch nichts eingetragen:\n' + f.join('\n') : 'Bis zum 12. Januar ist jeder Tag belegt.'; })()]],
    aktivitaeten: () => [['Finde etwas zum Entspannen', 'Ich habe zwei Ideen in Chiang Mai. Du entscheidest, was davon in deine Sammlung kommt.', ['Ideen ansehen', 'idea', 'ruhe']], ['Gute Cafés zum Arbeiten?', 'Zwei Cafés könnten dir gefallen.', ['Ideen ansehen', 'idea', 'kaffee']]],
    karte: () => [['Was liegt nah an meinem Hostel?', acts().filter(a => a.c == 'cnx' && a.ll && way(a).includes('zu Fuß')).sort((a, b) => parseInt(way(a)) - parseInt(way(b))).slice(0, 3).map(a => `${a.n}: ${way(a)}`).join('\n')]],
    planung: () => [['Kambodscha oder Koh Tao?', `Kambodscha kostet etwa ${eur(a.eur)} und ${Math.round(a.min / 60)} Stunden Weg, Koh Tao ${eur(b.eur)} und ${Math.round(b.min / 60)} Stunden.\n\nFür Tempel und Kultur spricht Kambodscha, für Strand und Tauchen Koh Tao.`, ['Vergleich ansehen', 'gofork', '']], ['Was muss ich zuerst buchen?', first ? `${first.n}, denn das ist schon am ${first.d}. Januar.` : 'Es ist alles gebucht.', first && ['Jetzt ansehen', 'goplan', first.id]]] };
  return { l: TABN[tab], q: Q[tab]() }; };
const chatSheet = () => ({ t: 'Chat', tall: 1, b: `<div id="log"><p class="ctx">Ich sehe gerade: ${esc(chat.c.l)}</p>${chat.m.map(m => m.w ? '<div class="msg dots"><i></i><i></i><i></i></div>' : `<div class="msg ${m.me ? 'me' : ''}">${esc(m.t)}${m.b ? `<button class="btn sm soft" data-do="${m.b[1]}" data-id="${esc(m.b[2])}">${esc(m.b[0])}</button>` : ''}</div>`).join('')}</div>`,
  foot: `<form id="chatform"><div class="chips">${chat.c.q.filter(q => !chat.m.some(m => m.t == q[0])).map(q => `<button type="button" class="chip" data-do="q" data-id="${chat.c.q.indexOf(q)}">${esc(q[0])}</button>`).join('')}</div><div class="row"><input id="ci" aria-label="Nachricht" placeholder="Frag etwas" autocomplete="off" maxlength="300" value="${esc(S.draft)}"><button id="send" class="round" aria-label="Senden">${ic('arrow-up')}</button></div></form>`, after: () => $('#sh-b').scrollTop = 1e6 });
const say = (t, a, b) => { const c = chat; c.m.push({ me: 1, t }, { w: 1 }); sheet(chatSheet, 0); setTimeout(() => { c.m.pop(); c.m.push({ t: a, b: b || null }); if (stack.at(-1)?.f == chatSheet && chat == c) sheet(chatSheet, 0); }, 800); };
const openChat = id => { const c = chatCtx(id); chat = { c, m: [{ t: 'Womit kann ich helfen?' }] }; sheet(chatSheet); };

// ---------- Aktionen ----------
let tab = 'heute';
const render = () => R[tab]();
const go = t => { if (!TABN[t]) t = 'heute'; tab = t; if (MAP && t != 'karte') MAP.track(false); for (const k in TABN) $('#v-' + k).hidden = k != t; $('#tabs').innerHTML = [['heute', 'Home', 'house'], ['kalender', 'Kalender', 'calendar-days'], ['aktivitaeten', 'Aktivitäten', 'sparkles'], ['karte', 'Karte', 'map'], ['planung', 'Planung', 'route']].map(([k, n, i]) => `<button data-do="tab" data-id="${k}" ${k == t ? 'aria-current="page"' : ''}>${ic(i)}${n}</button>`).join(''); render(); if (location.hash.slice(1) != t) try { history.replaceState(null, '', '#' + t); } catch {} };
const done = m => { save(); render(); if (m) toast(m); };
const smooth = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
const focusPt = id => { if (stack.length) close(); const p = id == 'fork' ? null : pt(id); if (p?.v && !S.dec) S.v = p.v; save(); go('planung'); requestAnimationFrame(() => { const e = $(id == 'fork' ? '#fork' : '#p-' + id); if (e) $('#v-planung').scrollTo({ top: e.offsetTop - 24, behavior: smooth() }); }); };
const A = {
  tab: id => { if (tab == id) { if (id == 'heute') A.day(TODAY); else if (id == 'kalender') A.caltoday(); else $('#v-' + id).scrollTo?.({ top: 0, behavior: smooth() }); } else go(id); },
  day: id => { const p = $('#pager'); p.scrollTo({ left: (id - TODAY) * p.clientWidth, behavior: smooth() }); },
  close, back: goBack, trips: () => sheet(tripSheet), soon: () => toast('Im Entwurf ist nur Thailand 2027 gefüllt'),
  reset: () => { S = fresh(); selPin = null; if (MAP) { MAP.stop(); MAP.city = null; } day = TODAY; calDay = TODAY; openMore.clear(); packed.clear(); close(); done('Alles wieder wie am Anfang'); },
  calv: k => { S.cv = k; save(); render(); }, calopen: d => { calDay = +d; S.cv = 'd'; save(); render(); },
  cald: d => { const C = $('#cols'); Math.abs(d - calDay) > 7 ? (calDay = +d, render()) : C.scrollTo({ left: (d - D0) * C.clientWidth, behavior: smooth() }); },
  caltoday: () => { calDay = TODAY; render(); const h = $('#hours'); if (h) h.scrollTop = 7.25 * HH; },
  act: id => sheet(actSheet(id)), ev: id => sheet(evSheet(id)), doc: id => sheet(docSheet(id)), pack: id => { packed.add(id); again(); },
  aplaces: () => aMenu(!$('#aplaces').classList.contains('on')), fc: id => { aMenu(false); S.f.c = id; done(); }, ff: id => { S.f[id] = S.f[id] ? 0 : 1; done(); }, fclear: () => { Object.assign(S.f, { rain: 0, open: 0, free: 0 }); done(); },
  when: id => { wh = {}; sheet(whenSheet(id)); }, wd: d => { wh.d = +d; again(); }, whh: h => { wh.h = +h; again(); },
  addev: id => { S.ev.push({ a: id, d: wh.d, h: wh.h }); close(); done(`Eingetragen für ${WL[wd(wh.d)]}, ${hm(wh.h)} Uhr`); },
  delev: id => { S.ev = S.ev.filter(e => e.a != id); close(); done('Aus dem Kalender genommen, bleibt in der Sammlung'); },
  newrub: () => { nr = { m: 'ki', i: 'star', c: 'violet', n: '' }; sheet(rubSheet); }, nrm: k => { nr.m = k; again(); }, nri: i => { nr.i = i; again(); }, nrc: c => { nr.c = c; again(); }, nrt: t => { nr.n = t; A.nrgo(); },
  nrgo: () => { const n = (nr.n || '').trim(); if (!n) { $('#rn').focus(); return toast('Schreib kurz, worum es geht'); }
    if (nr.m == 'me') { S.rub.push({ id: 'r' + Date.now(), n, i: nr.i, c: nr.c }); close(); return done(`„${n}“ angelegt`); }
    const k = Object.keys(POOL).find(k => POOL[k].k.test(n)); A.idea(k || 'ruhe', !k && n); },
  idea: (k, title) => { const P = POOL[k]; cand = { k, ...P, n: title || P.n, hit: !title, on: P.a.map(() => true), wait: 1 }; const c = cand; sheet(candSheet); setTimeout(() => { c.wait = 0; if (stack.at(-1)?.f == candSheet) sheet(candSheet, 0); }, 1100); },
  candgo: () => { const L = cand.a.filter((a, i) => cand.on[i] && !act(a.id)); if (!cand.on.some(Boolean)) return toast('Wähl mindestens einen Ort aus'); if (!L.length) return toast('Das ist schon in deiner Sammlung'); let r = S.rub.find(r => r.n == cand.n); if (!r) S.rub.push(r = { id: 'r' + Date.now(), n: cand.n, i: cand.i, c: cand.c }); L.forEach(a => S.acts.push({ ...a, r: r.id })); Object.assign(S.f, { c: 'cnx', rain: 0, open: 0, free: 0 }); close(); save(); go('aktivitaeten'); requestAnimationFrame(() => $('#v-aktivitaeten').scrollTo({ top: 1e5, behavior: smooth() })); toast(L.length == 1 ? '1 Ort hinzugefügt' : L.length + ' Orte hinzugefügt'); },
  newact: r => { na = {}; sheet(newAct(r)); }, nac: c => { na.c = c; again(); },
  nago: r => { const n = (na.n || '').trim(); if (!n) { $('#an').focus(); return toast('Gib der Aktivität einen Namen'); } const c = na.c || (S.f.c == 'all' ? 'cnx' : S.f.c); S.acts.push({ id: 'x' + Date.now(), own: 1, c, r, i: rub(r).i, n, vibe: 'Eigener Eintrag', h: null, at: 10, dur: 'Ohne Dauer' }); if (S.f.c != 'all') S.f.c = c; close(); done(`„${n}“ hinzugefügt`); },
  mk: k => { S.mf = { k, r: '', rain: k == 'act' ? S.mf.rain : 0 }; selPin = null; done(); }, mr: r => { S.mf.r = S.mf.r == r ? '' : r; selPin = null; done(); }, mrain: () => { S.mf.rain = S.mf.rain ? 0 : 1; selPin = null; done(); },
  pin: id => { selPin = id || null; drawPins(); const x = mapItems().find(x => x.id == id); if (!x) return; const k = near(x.ll); k == MAP.city ? MAP.fly(MAP.at(x.ll, Math.max(MAP.m.getZoom(), 14.2))) : mapGo(k, x.ll); },
  topin: id => { close(); A.pin(id); }, mlist: () => { mOpen = false; mapTools(); sheet(mapList); }, mgo: k => { mOpen = false; mapTools(); mapGo(k); }, mplaces: () => { mOpen = !mOpen; mapTools(); if (mOpen) $('#mplaces [aria-checked=true]')?.focus({ preventScroll: true }); else $('#maptools button').focus(); }, mz: n => MAP.step(+n), mme: () => { mOpen = false; mapTools(); if (selPin) { selPin = null; drawPins(); } if (!MAP.toMe()) toast('Ich suche deinen Standort'); }, mapkey: () => { const k = $('#mk').value.trim(); if (!/^pk\.[\w.-]+$/.test(k)) return toast('Der Schlüssel beginnt mit pk.'); try { localStorage.setItem(KEYAT, k); } catch {} location.hash = 'karte'; location.reload(); },
  onmap: id => { close(); S.mf = { k: 'all', r: '', rain: 0 }; selPin = 'a-' + id; const ll = act(id).ll; pend = [near(ll), ll]; save(); go('karte'); },
  var: k => { S.v = k; done(); }, dec: k => { const o = PTS.filter(p => p.v == other(k) && booked(p)); S.dec = S.v = k; openMore.clear(); done(o.length ? `${vName(k)} steht. Achtung, offene Buchung` : `${vName(k)} steht. ${vName(other(k))} bleibt gespeichert.`); }, undec: () => { S.dec = null; done(); },
  more: id => { openMore.has(id) ? openMore.delete(id) : openMore.add(id); render(); },
  opt: x => { const [p, i] = x.split('|'); sheet(optSheet(p, +i)); }, mark: x => { const [p, i] = x.split('|'); S.st[p]?.o == i ? delete S.st[p] : S.st[p] = { s: 'plan', o: +i }; again(); done(); }, book: x => { const [p, i] = x.split('|'); sheet(bookSheet(p, +i)); },
  mail: x => { const [p, i] = x.split('|'); S.st[p] = { s: 'booked', o: +i }; openMore.delete(p); close(); save(); pt(p).v && !S.dec && (S.v = pt(p).v); if (tab == 'planung') render(); else go('planung'); toast('Gebucht und im Kalender'); requestAnimationFrame(() => { const e = $('#p-' + p); e && $('#v-planung').scrollTo({ top: e.offsetTop - 60, behavior: smooth() }); }); },
  unbook: id => { delete S.st[id]; close(); done('Buchung zurückgenommen'); },
  goplan: focusPt, gofork: () => focusPt('fork'), money: () => { mt = 'eur'; sheet(moneySheet); }, mt: k => { mt = k; again(); },
  newpt: () => sheet(ptSheet), ptgo: () => { const n = $('#pn').value.trim(); if (!n) { $('#pn').focus(); return toast('Schreib kurz, worum es geht'); } const id = 'o' + Date.now(); S.own.push({ id, ty: 'own', n, opt: [] }); close(); done(); focusPt(id); }, delpt: id => { S.own = S.own.filter(p => p.id != id); done('Punkt entfernt'); },
  ask: id => openChat('pt:' + id), chat: id => openChat(id), q: i => { const q = chat.c.q[i]; say(q[0], q[1], q[2]); },
};
document.addEventListener('pointerdown', e => { if (mOpen && !e.target.closest('#mplaces,#maptools')) { mOpen = false; mapTools(); } if ($('#aplaces.on') && !e.target.closest('#aplaces,[data-do=aplaces]')) aMenu(false); }, true);
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) A[b.dataset.do]?.(b.dataset.id ?? ''); });
document.addEventListener('visibilitychange', () => { if (MAP && tab == 'karte') MAP.track(!document.hidden); });
document.addEventListener('submit', e => { e.preventDefault(); const t = $('#ci').value.trim(); if (!t) return; S.draft = ''; save(); const q = chat.c.q.find(q => q[0].toLowerCase() == t.toLowerCase()); q ? say(...q) : say(t, 'Im Entwurf kann ich nur auf die Vorschläge unten antworten. Später beantworte ich hier alles, was du zu deiner Reise fragst.'); });
document.addEventListener('input', e => { const t = e.target; if (t.dataset.note) { S.note[t.dataset.note] = t.value; save(); } else if (t.id == 'ci') { S.draft = t.value; save(); } else if (t.id == 'rn') nr.n = t.value; else if (t.id == 'an') na.n = t.value; });
document.addEventListener('change', e => { const t = e.target; if (t.dataset.rem) { S.rem[t.dataset.rem] = t.checked; save(); } else if (t.dataset.ck) cand.on[t.dataset.ck] = t.checked; });
document.addEventListener('keydown', e => { if (e.key == 'Escape' && mOpen) A.mplaces(); else if (e.key == 'Escape' && $('#aplaces.on')) aMenu(false); else if (e.key == 'Escape' && stack.length) close(); else if (e.key == 'Enter' && e.target.id == 'rn') A.nrgo(); else if (tab == 'heute' && !stack.length && /^Arrow(Left|Right)$/.test(e.key)) A.day(Math.max(TODAY, Math.min(TODAY + 6, day + (e.key == 'ArrowRight' ? 1 : -1)))); });
$('#shade').addEventListener('click', close);
$('#chatbtn').innerHTML = ic('message-circle'); $('#chatbtn').addEventListener('click', () => openChat(tab == 'karte' && selPin?.startsWith('a-') ? 'act:' + selPin.slice(2) : ''));
addEventListener('hashchange', () => { const t = location.hash.slice(1); if (TABN[t] && t != tab) { if (stack.length) close(); go(t); } });
addEventListener('resize', () => { const p = $('#pager'); if (p) p.scrollLeft = (day - TODAY) * p.clientWidth; if (tab == 'kalender') render(); });
const dark = () => { const t = document.documentElement.dataset.theme; return t ? t == 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; };
const theme = () => { document.documentElement.classList.toggle('dk', dark()); if (MAP) MAP.setDark(dark()); };
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme); new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); theme();
go(location.hash.slice(1) || 'heute');
}
