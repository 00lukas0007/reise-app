// Karte mit Mapbox: Weltkugel, Landschaft und 3D-Gebäude kommen von Mapbox; Pins, Route und Flüge zwischen den Orten von hier.
const ease = u => u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const ROADS = { colorRoads: 'hsl(224, 25%, 80%)', colorTrunks: 'hsl(235, 20%, 70%)', colorMotorways: 'hsl(214, 23%, 70%)' };
const NEAR = 9.4; // ab dieser Nähe sieht man die einzelnen Pins, darunter die Orte
const mc = ll => { const m = mapboxgl.MercatorCoordinate.fromLngLat(ll); return [m.x, m.y]; }, lngLat = p => new mapboxgl.MercatorCoordinate(p[0], p[1]).toLngLat().toArray();
// Leichter Bogen zwischen zwei Orten
const bow = (a, b, n) => { const p = mc(a), q = mc(b), c = [(p[0] + q[0]) / 2 + (q[1] - p[1]) * n, (p[1] + q[1]) / 2 - (q[0] - p[0]) * n]; return t => [0, 1].map(i => (1 - t) ** 2 * p[i] + 2 * t * (1 - t) * c[i] + t * t * q[i]); };
const path = (f, r) => Array.from({ length: 65 }, (_, i) => lngLat(f(r ? 1 - i / 64 : i / 64)));
class TripMap {
  constructor(el, cities, o) {
    Object.assign(this, { el, cities, city: null, marks: [], lines: [], tw: new Map(), ...o });
    mapboxgl.accessToken = MAPBOX_KEY;
    const m = this.m = new mapboxgl.Map({ container: el, style: this.url(), config: this.conf(), center: [72, 16], zoom: 1.15, minZoom: .6, maxPitch: 72, language: ['de', 'en'], attributionControl: false, logoPosition: 'bottom-left', fadeDuration: 200 });
    m.addControl(new mapboxgl.AttributionControl({ compact: true }), 'bottom-left');
    m.setPadding({ top: 96, bottom: 130, left: 0, right: 0 });
    m.getCanvasContainer().append(this.pins);
    this.meEl = document.createElement('div'); this.meEl.className = 'me'; this.meEl.hidden = true; this.meEl.innerHTML = '<i></i><b></b>'; m.getCanvasContainer().append(this.meEl);
    m.getCanvas().setAttribute('aria-label', 'Karte der Reise. Mit Pfeiltasten verschieben, mit Plus und Minus zoomen.');
    m.on('style.load', () => this.layers()); m.on('render', () => this.paint()); m.on('zoom', () => this.roads());
    m.on('moveend', () => this.where()); m.on('click', e => { if (e.originalEvent.target == m.getCanvas()) this.onTap?.(); });
    for (const t of ['mousedown', 'touchstart', 'wheel']) m.on(t, () => this.stop());
    m.on('error', e => { if (this.ok) return; const s = e.error?.status; this.onFail?.(s == 401 || s == 403 ? 'key' : s == 429 ? 'limit' : 'net'); });
  }
  url() { return 'mapbox://styles/mapbox/standard'; }
  // Ohne fremde Ortsnamen und Grenzen; Straßen stören in der Übersicht und blenden dort aus
  conf() { const c = { lightPreset: this.dark ? 'night' : 'day', showPlaceLabels: false, showPointOfInterestLabels: false, showTransitLabels: false, showAdminBoundaries: false, showRoadLabels: !!this.rl, show3dObjects: true }; if (this.far !== false) for (const k in ROADS) c[k] = 'rgba(0,0,0,0)'; return { basemap: c }; }
  set(k, v) { try { this.m.setConfigProperty('basemap', k, v); } catch {} }
  setDark(d) { if (d == this.dark) return; this.dark = d; if (this.ok) this.set('lightPreset', d ? 'night' : 'day'); }
  // Straßen ab Ortsnähe, ihre Namen erst ganz nah
  roads() { const z = this.m.getZoom(), r = z > 14.9, f = z < 9; if (r != this.rl) { this.rl = r; if (this.ok) this.set('showRoadLabels', r); } if (f != (this.far !== false)) { this.far = f; if (this.ok) for (const k in ROADS) this.set(k, f ? 'rgba(0,0,0,0)' : ROADS[k]); } }
  layers() {
    const m = this.m; this.ok = true; this.onFail?.('');
    const c = this.conf().basemap; for (const k in c) this.set(k, c[k]);
    const fc = { type: 'FeatureCollection', features: [] }, far = (a, b = 0) => ['interpolate', ['linear'], ['zoom'], NEAR, a, NEAR + 1.2, b];
    for (const s of ['legs', 'trav']) if (!m.getSource(s)) m.addSource(s, { type: 'geojson', data: fc, lineMetrics: true });
    const L = (id, source, filter, paint) => { if (!m.getLayer(id)) m.addLayer({ id, type: 'line', source, slot: 'top', ...(filter ? { filter } : {}), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-emissive-strength': 1, ...paint } }); };
    L('off', 'legs', ['==', ['get', 'off'], 1], { 'line-color': '#fff', 'line-width': 3, 'line-dasharray': [.1, 2.4], 'line-opacity': far(.9) });
    L('leg1', 'legs', ['==', ['get', 'off'], 0], { 'line-color': '#fff', 'line-width': 7, 'line-opacity': far(.95) });
    L('leg2', 'legs', ['==', ['get', 'off'], 0], { 'line-color': '#0a7cff', 'line-width': 4, 'line-opacity': far(1) });
    L('tr1', 'trav', null, { 'line-color': '#fff', 'line-width': 9 }); L('tr2', 'trav', null, { 'line-color': '#0a7cff', 'line-width': 5.5 });
    this.draw();
  }
  draw() {
    const s = this.ok && this.m.getSource('legs'), k = JSON.stringify(this.lines);
    if (s && (s != this.src || k != this.lk)) { this.src = s; this.lk = k; s.setData({ type: 'FeatureCollection', features: this.lines.map(l => ({ type: 'Feature', properties: { off: l.off ? 1 : 0 }, geometry: { type: 'LineString', coordinates: path(bow(l.a, l.b, l.bend)) } })) }); }
    this.m.triggerRepaint(); this.paint();
  }
  size() { this.m.resize(); }
  // ---- Kamera
  at(ll, zoom) { return { center: ll, zoom, pitch: zoom > 11 ? 48 : 0, bearing: zoom > 11 ? -12 : 0 }; }
  fitView(lls, max = 13.6) { const b = new mapboxgl.LngLatBounds(); lls.forEach(l => b.extend(l)); return this.at(b.getCenter().toArray(), this.fit(b, max) ?? Math.min(max, 5)); }
  fit(b, maxZoom) { return this.m.cameraForBounds(b, { padding: { top: 146, bottom: 165, left: 55, right: 55 }, maxZoom, pitch: 0, bearing: 0 })?.zoom; }
  now() { const m = this.m; return { center: m.getCenter().toArray(), zoom: m.getZoom(), pitch: m.getPitch(), bearing: m.getBearing() }; }
  where() { if (this.trav || this.to) return; const m = this.m, c = m.getCenter(); let k = null; if (m.getZoom() > NEAR) { const n = Object.entries(this.cities).map(([k, o]) => [c.distanceTo(mapboxgl.LngLat.convert(o.ll)), k]).sort((a, b) => a[0] - b[0])[0]; if (n[0] < 9e4) k = n[1]; } if (k != this.city) { this.city = k; this.onCity?.(); } }
  stop() { cancelAnimationFrame(this.an); this.to = 0; if (this.trav) { this.trav = null; this.trail([]); this.onDone?.(); this.where(); this.paint(); } }
  trail(c) { const s = this.ok && this.m.getSource('trav'); s?.setData({ type: 'FeatureCollection', features: c.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: c } }] : [] }); }
  jump(v) { this.m.jumpTo({ center: v.center, zoom: v.zoom, pitch: v.pitch, bearing: v.bearing }); }
  fly(v, now) { this.stop(); if (now || calm()) return this.jump(v); this.m.easeTo({ ...v, duration: 900, easing: ease }); }
  // Reise von Ort zu Ort: Die Kamera steigt auf, begleitet das Fahrzeug auf der Strecke und sinkt am Ziel wieder ab.
  go(c, v, icon, now) {
    this.stop(); const from = this.city, ride = from && c && from != c; this.city = c;
    if (now || calm()) { this.to = 1; this.jump(v); this.to = 0; return this.onCity?.(); }
    if (!ride) { this.onCity?.(); this.to = 1; const m = this.m, slow = m.getZoom() < 3; m.flyTo({ ...v, duration: slow ? 4200 : 2600, curve: 1.3, essential: true }); return m.once('moveend', () => { this.to = 0; this.where(); }); }
    const s = this.now(), A = this.cities[from].ll, B = this.cities[c].ll, L = this.lines.find(l => l.ka == from && l.kb == c) || this.lines.find(l => l.ka == c && l.kb == from), rev = L && L.ka == c, f0 = bow(L ? L.a : A, L ? L.b : B, L ? L.bend : .14), f = t => f0(rev ? 1 - t : t);
    const b = new mapboxgl.LngLatBounds(); b.extend(A); b.extend(B); const mid = Math.min(s.zoom, v.zoom, 8.6, (this.fit(b) ?? 5) + .2);
    const a = mc(A), e = mc(B), da = mc(s.center).map((x, i) => x - a[i]), de = mc(v.center).map((x, i) => x - e[i]), full = path(f0, rev), T = 4600, t0 = performance.now();
    const tr = this.trav = { icon, a: from, b: c, show: false }; this.onCity?.();
    const step = n => {
      if (this.trav != tr) return; const u = clamp((n - t0) / T), p = ease(clamp((u - .1) / .78)), up = ease(clamp(u / .42)), dn = ease(clamp((u - .56) / .44)), q = f(p), mix = (x, m, y) => x + (m - x) * up + (y - m) * dn;
      this.jump({ center: lngLat(q.map((x, i) => x + da[i] * (1 - p) + de[i] * p)), zoom: mix(s.zoom, mid, v.zoom), pitch: mix(s.pitch, 32, v.pitch), bearing: mix(s.bearing, 0, v.bearing) });
      tr.p = q; tr.q = f(Math.min(1, p + .01)); tr.o = f(Math.max(0, p - .01)); tr.show = u > .08 && u < .93;
      const k = Math.floor(p * 64); if (k != tr.k) { tr.k = k; this.trail([...full.slice(0, k + 1), lngLat(q)]); }
      if (u < 1) this.an = requestAnimationFrame(step); else this.stop();
    };
    this.an = requestAnimationFrame(step);
  }
  step(n) { this.stop(); this.m.easeTo({ zoom: this.m.getZoom() + n * 1.25, duration: 350 }); }
  // ---- Eigener Standort: bleibt auf dem Gerät und wird nur bei offener Karte abgefragt
  track(on) {
    const g = navigator.geolocation; if (!g) { this.meErr = 'none'; return; }
    if (!on) { if (this.wid != null) g.clearWatch(this.wid); this.wid = null; return; } if (this.wid != null) return;
    this.wid = g.watchPosition(p => { this.meErr = ''; this.me = { ll: [p.coords.longitude, p.coords.latitude], r: p.coords.accuracy }; this.paint(); if (this.want) this.toMe(); }, e => { if (e.code == 1) { this.meErr = 'deny'; this.me = null; this.track(false); this.paint(); } else this.meErr = this.me ? '' : 'wait'; if (this.want && this.meErr) { this.want = false; this.onMe?.(this.meErr); } }, { enableHighAccuracy: true, maximumAge: 15000, timeout: 20000 });
  }
  toMe() { if (!this.me) { this.want = true; this.track(false); this.track(true); if (this.meErr == 'none') { this.want = false; this.onMe?.('none'); return true; } return false; } this.want = false; this.stop(); const v = this.at(this.me.ll, 14.8), far = mapboxgl.LngLat.convert(this.me.ll).distanceTo(this.m.getCenter()) > 3e4; if (calm()) this.jump(v); else if (far) this.m.flyTo({ ...v, duration: 2600, curve: 1.3 }); else this.fly(v); return true; }
  // ---- Pins
  xy(ll) { const p = this.m.project(ll); return [p.x, p.y]; }
  paint() {
    const m = this.m, w = this.el.clientWidth, h = this.el.clientHeight, z = m.getZoom(), T = this.trav, mid = m.getCenter(); if (!w) return;
    const veh = this.veh; if (veh) { veh.hidden = !T?.show; if (T?.show) { const [p, q, o] = [T.p, T.q, T.o].map(x => this.xy(lngLat(x))); veh.style.transform = `translate(${p[0]}px,${p[1]}px)`; veh.firstChild.style.transform = T.icon == 'plane' ? `rotate(${Math.atan2(q[1] - o[1], q[0] - o[0]) * 180 / Math.PI + 45}deg)` : ''; } }
    const E = this.meEl, me = this.me; { let on = !!me && (z > 5 || mid.distanceTo(mapboxgl.LngLat.convert(me.ll)) < 8.5e6); if (on) { const p = this.xy(me.ll), r = Math.min(600, me.r / (40075016 * Math.cos(me.ll[1] * Math.PI / 180) / (512 * 2 ** z))); E.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`; E.firstChild.style.cssText = r > 14 ? `width:${2 * r}px;height:${2 * r}px;margin:${-r}px` : 'display:none'; } E.hidden = !on; }
    const boxes = [], hit = (a, b, c, e) => boxes.some(r => a < r[2] && c > r[0] && b < r[3] && e > r[1]), full = [], seen = [];
    for (const k of this.marks) {
      let vis = k.city ? z > NEAR : z <= NEAR && !T?.show, p; if (vis && z < 5) vis = mid.distanceTo(mapboxgl.LngLat.convert(k.ll)) < 8.5e6; // Rückseite der Kugel
      if (vis) { p = this.xy(k.ll); vis = p[0] > -40 && p[0] < w + 40 && p[1] > -10 && p[1] < h + 50; }
      if (k.vis !== vis) { k.vis = vis; k.el.style.display = vis ? '' : 'none'; } if (!vis) continue; k.el.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`; if (!k.city) { const s = z < 3.4; if (k.bare !== s) { k.bare = s; k.el.classList.toggle('bare', s); } continue; }
      const dot = !k.sel && full.some(q => Math.abs(q[0] - p[0]) < 31 && Math.abs(q[1] - p[1]) < 33); if (k.dot !== dot) { k.dot = dot; k.el.classList.toggle('dot', dot); }
      if (dot) boxes.push([p[0] - 8, p[1] - 8, p[0] + 8, p[1] + 8]); else { full.push(p); boxes.push([p[0] - 19, p[1] - 44, p[0] + 19, p[1] + 2]); seen.push([k, p]); }
    }
    // Namen der eigenen Orte, wo Platz ist: unter oder neben dem Pin
    for (const [k, p] of seen) {
      let n = ''; if (!T && (z > 13.1 || k.sel)) { let t = this.tw.get(k.name); if (!t) { const g = this.g ||= document.createElement('canvas').getContext('2d'); g.font = '600 13px -apple-system,BlinkMacSystemFont,Inter,"Segoe UI",sans-serif'; this.tw.set(k.name, t = g.measureText(k.name).width + 4); }
        for (const [c, x, y] of [['dn', p[0] - t / 2, p[1] + 4], ['rt', p[0] + 23, p[1] - 33]]) if (!hit(x - 3, y, x + t + 3, y + 18)) { n = c; boxes.push([x, y, x + t, y + 18]); break; } }
      if (k.nm !== n) { k.nm = n; k.el.dataset.nm = n; }
    }
  }
}
