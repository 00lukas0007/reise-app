// Holt neue Fassungen von selbst: beim Öffnen, bei der Rückkehr in die App und alle paar Minuten. Eingaben bleiben gespeichert.
(() => {
  const mine = document.documentElement.dataset.v; let last = 0;
  const look = async () => {
    if (document.hidden || Date.now() - last < 15e3) return; last = Date.now();
    try {
      const r = await fetch('version.txt?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return; const v = (await r.text()).trim();
      if (!/^\d+$/.test(v) || +v <= +mine || sessionStorage.getItem('reise-v') == v) return;
      const sheet = document.getElementById('sheet'); if (sheet && !sheet.hidden) { last = 0; return; } // nicht mitten in einer Eingabe
      const h = await fetch(location.pathname, { cache: 'reload' }); if (!(await h.text()).includes(`data-v="${v}"`)) return; // noch nicht überall angekommen
      sessionStorage.setItem('reise-v', v); location.reload();
    } catch {}
  };
  look(); setInterval(look, 12e4); document.addEventListener('visibilitychange', look); addEventListener('pageshow', e => e.persisted && look());
})();
