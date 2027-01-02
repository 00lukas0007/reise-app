// Der Mapbox-Schlüssel steht absichtlich nicht im Code, weil er den Kontonamen enthält.
// Er wird je Gerät einmal eingegeben oder über einen Link mit #pk.… übernommen und bleibt nur dort gespeichert.
const KEYAT = 'reise-mapbox';
if (/^#pk\.[\w.-]+$/.test(location.hash)) { try { localStorage.setItem(KEYAT, location.hash.slice(1)); } catch {} history.replaceState(null, '', '#karte'); }
let MAPBOX_KEY = ''; try { MAPBOX_KEY = localStorage.getItem(KEYAT) || ''; } catch {}
// Adresse des geschützten Server-Teils für den Chat (Ordner server/). Hier stehen keine Geheimnisse.
const CHAT_URL = '';
