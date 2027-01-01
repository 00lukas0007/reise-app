// Beispieldaten für den Entwurf. Alles spielt im Januar 2027; "Heute" ist fest Dienstag, der 5. Januar, 15:00 Uhr.
const TODAY = 5, NOW = 15, LAST = 20;

const CITY = {
  bkk: { n: 'Bangkok', ll: [100.5018, 13.7563] },
  cnx: { n: 'Chiang Mai', ll: [98.9870, 18.7885] },
  pai: { n: 'Pai', ll: [98.4420, 19.3585] },
  rep: { n: 'Siem Reap', ll: [103.8560, 13.3620] },
  tao: { n: 'Koh Tao', ll: [99.8330, 10.0850] },
};

// Wetter gibt es nur für die nächsten Tage, danach fällt die Karte weg.
const WX = {
  5: { i: 'sun', t: 29, lo: 16, s: 'Sonnig', h: [[15, 'sun', 29], [17, 'sun', 27], [19, 'moon-star', 23], [21, 'moon-star', 20], [23, 'moon-star', 18]] },
  6: { i: 'cloud-rain', t: 25, lo: 18, s: 'Regen ab Mittag', rain: 1, h: [[9, 'cloud-sun', 21], [12, 'cloud-rain', 25], [15, 'cloud-rain', 24], [18, 'cloud-rain', 22], [21, 'cloud', 20]] },
  7: { i: 'cloud-sun', t: 27, lo: 15, s: 'Leicht bewölkt', h: [[9, 'sun', 19], [12, 'cloud-sun', 26], [15, 'cloud-sun', 27], [18, 'sun', 24], [21, 'moon-star', 19]] },
};

const RUB = [
  { id: 'essen', n: 'Essen', i: 'utensils', c: 'orange' },
  { id: 'tempel', n: 'Tempel und Kultur', i: 'landmark', c: 'indigo' },
  { id: 'natur', n: 'Natur und Aussicht', i: 'mountain', c: 'green' },
  { id: 'abend', n: 'Ausgehen', i: 'music', c: 'pink' },
  { id: 'markt', n: 'Märkte', i: 'shopping-bag', c: 'teal' },
];

// h: Öffnung [von, bis] in Stunden, null = immer offen. wd: nur an diesen Wochentagen (0 = So). off: geschlossen an. busy: Stoßzeiten 0–10 von 8 bis 23 Uhr.
const ACT = [
  { id: 'khaosoi', c: 'cnx', r: 'essen', i: 'soup', n: 'Khao Soi Khun Yai', ll: [98.9838, 18.7955], vibe: 'Einfach und echt',
    mood: 'Kleiner offener Hof mit Plastikstühlen. Man kommt, isst und macht Platz für die Nächsten.', crowd: 'Mittags viele Leute aus der Nachbarschaft, dazu Reisende mit Essenstipps in der Hand.',
    dur: '30–45 Min.', best: 'Gegen 10:30', at: 11, price: '2 €', p: 2, h: [10, 14], off: [0], busy: [0,0,3,6,10,9,4,0,0,0,0,0,0,0,0,0], tip: 'Vor 11 Uhr da sein, mittags ist oft ausverkauft.', warn: 'Häufigste Kritik: lange Schlange und kleine Portionen.', loud: 'Normal', rain: 1, rainT: 'Überdacht, der Weg dorthin nicht.', bring: ['Kleine Scheine', 'Taschentücher'] },
  { id: 'kochen', c: 'cnx', r: 'essen', i: 'chef-hat', n: 'Thai-Kochkurs', ll: [98.9912, 18.7898], vibe: 'Gesellig, entspannt',
    mood: 'Erst zusammen über den Markt, dann kocht jeder am eigenen Platz. Am Ende sitzen alle an einem Tisch.', crowd: 'Meist Paare und Alleinreisende zwischen 20 und 35, man kommt schnell ins Gespräch.',
    dur: '4 Std.', best: 'Abendkurs ab 17:00', at: 17, price: '30 €', p: 30, h: [9, 21], busy: [0,8,8,6,3,2,2,3,5,9,8,6,4,0,0,0], tip: 'Mittags wenig essen, du kochst fünf Gerichte.', warn: 'Häufigste Kritik: Gruppen mit mehr als zehn Leuten. Vorher nach der Größe fragen.', loud: 'Normal', rain: 1, rainT: 'Findet überdacht statt.', res: 'Reservierung nötig, am besten einen Tag vorher.', solo: 'Besonders gut allein: Man lernt sofort Leute kennen.', bring: ['Hunger', 'Haargummi', 'Kleidung, die Flecken verträgt'] },
  { id: 'singh', c: 'cnx', r: 'tempel', i: 'landmark', n: 'Wat Phra Singh', ll: [98.9818, 18.7886], vibe: 'Ruhig, würdevoll',
    mood: 'Goldene Chedi, viel Platz und morgens leises Beten. Hier wird man von allein langsamer.', crowd: 'Morgens Gläubige, ab zehn Uhr Reisegruppen.',
    dur: '45–60 Min.', best: 'Vor 9:00', at: 8, price: '1–2 €', p: 2, dress: 'Schultern und Knie bedeckt', h: [6, 20], busy: [3,5,8,9,7,6,6,7,6,4,2,1,0,0,0,0], tip: 'Die kleine Halle hinten links hat die schönsten Wandbilder.', warn: 'Bekannte Masche: Jemand sagt, der Tempel sei heute zu, und bietet eine Tuk-Tuk-Tour an.', loud: 'Leise', rain: 1, rainT: 'Die Hallen sind trocken, der Hof nicht.', bring: ['Tuch für die Schultern', 'Schuhe, die schnell ausgehen', 'Wasser'] },
  { id: 'chedi', c: 'cnx', r: 'tempel', i: 'landmark', n: 'Wat Chedi Luang', ll: [98.9868, 18.7869], vibe: 'Mächtig, still',
    mood: 'Eine riesige alte Ruine mitten in der Altstadt. Im Abendlicht am eindrucksvollsten.', crowd: 'Gemischt, am Abend deutlich leerer.',
    dur: '45 Min.', best: 'Ab 17:30', at: 17.5, price: '1–2 €', p: 2, dress: 'Schultern und Knie bedeckt', h: [6, 22], busy: [2,4,7,8,7,6,6,7,7,6,4,3,2,1,0,0], tip: 'Tagsüber kann man sich hier oft mit Mönchen unterhalten.', warn: 'Häufigste Kritik: Einige Bereiche dürfen nur Männer betreten.', loud: 'Leise', rain: 0, rainT: 'Fast alles ist draußen.', bring: ['Tuch für die Schultern', 'Mückenschutz am Abend'] },
  { id: 'suthep', c: 'cnx', r: 'natur', i: 'mountain', n: 'Doi Suthep', ll: [98.9217, 18.8049], vibe: 'Weit, feierlich',
    mood: 'Bergtempel mit Blick über die ganze Stadt. Oben weht meistens ein kühler Wind.', crowd: 'Zum Sonnenaufgang wenige, ab neun Uhr voll mit Tagesgruppen.',
    dur: '3 Std. mit Weg', best: 'Vor 8:00', at: 7, price: '3–6 €', p: 5, dress: 'Schultern und Knie bedeckt', h: [6, 20], busy: [4,8,10,10,8,7,7,8,8,6,3,1,0,0,0,0], tip: 'Mit dem Sammeltaxi hoch und über den alten Mönchsweg hinunter laufen.', warn: 'Bekannte Masche: Fahrer verlangen den Preis für das ganze Auto. Vorher pro Person klären.', loud: 'Leise', rain: 0, rainT: 'Bei Regen sieht man oben nur Wolken.', bring: ['Leichte Jacke', 'Wasser', 'Tuch für die Schultern', 'Feste Schuhe'] },
  { id: 'phalat', c: 'cnx', r: 'natur', i: 'footprints', n: 'Mönchsweg zum Wat Pha Lat', ll: [98.9324, 18.8025], vibe: 'Waldig, friedlich',
    mood: 'Schmaler Waldweg zu einem versteckten Tempel am Bach.', crowd: 'Läufer und Reisende, die es gern ruhig haben.',
    dur: '2 Std.', best: 'Gegen 8:00', at: 8, price: 'Kostenlos', p: 0, dress: 'Schultern und Knie bedeckt', h: [6, 18], busy: [5,6,6,5,3,2,2,3,4,3,0,0,0,0,0,0], tip: 'Die orangenen Stoffbänder an den Bäumen zeigen den Weg.', warn: 'Häufigste Kritik: nach Regen sehr rutschig.', loud: 'Leise', rain: 0, rainT: 'Nach Regen rutschig.', bring: ['Feste Schuhe', 'Wasser', 'Mückenschutz'] },
  { id: 'jazz', c: 'cnx', r: 'abend', i: 'music', n: 'North Gate Jazz', ll: [98.9871, 18.7953], vibe: 'Locker, mitreißend',
    mood: 'Winzige Bar, die Band spielt fast auf der Straße. Halb drinnen, halb auf dem Gehweg.', crowd: 'Bunt gemischt: Musiker, Hängengebliebene und Reisende. Kaum jemand ist zurechtgemacht.',
    dur: '2–3 Std.', best: 'Gegen 20:30', at: 20.5, price: '5–8 €', p: 7, h: [19, 24], busy: [0,0,0,0,0,0,0,0,0,0,0,4,7,10,10,8], tip: 'Dienstags ist offene Bühne, dann spielen auch Gäste mit.', warn: 'Häufigste Kritik: nach 21 Uhr nur noch Stehplätze.', loud: 'Laut', rain: 1, rainT: 'Drinnen trocken, aber eng.', solo: 'Gut allein: Man steht ohnehin mitten unter Leuten.', bring: ['Kleine Scheine für die Band'] },
  { id: 'zoe', c: 'cnx', r: 'abend', i: 'flame', n: 'Zoe in Yellow', ll: [98.9904, 18.7908], vibe: 'Wild, feierwütig',
    mood: 'Ein Hof voller Bars mit lauter Musik und billigen Eimern zum Trinken.', crowd: 'Fast nur Backpacker Anfang 20.',
    dur: '2–4 Std.', best: 'Ab 22:00', at: 22, price: '6–12 €', p: 9, h: [18, 24], busy: [0,0,0,0,0,0,0,0,0,0,2,3,4,6,9,10], tip: 'Um Mitternacht ist Schluss, danach ziehen alle gemeinsam weiter.', warn: 'Häufigste Kritik: Taschendiebe im Gedränge und starke Mischgetränke.', loud: 'Sehr laut', rain: 0, rainT: 'Der Hof ist offen.', solo: 'Macht zu mehreren deutlich mehr Spaß.', bring: ['Nur etwas Bargeld', 'Keine Wertsachen'] },
  { id: 'sonntag', c: 'cnx', r: 'markt', i: 'shopping-bag', n: 'Sonntagsmarkt', ll: [98.9885, 18.7881], vibe: 'Trubelig, bunt',
    mood: 'Die Hauptstraße der Altstadt wird zur Marktstraße, dazwischen Musik und Essen in den Tempelhöfen.', crowd: 'Einheimische Familien und Reisende, es schiebt sich langsam voran.',
    dur: '2 Std.', best: 'Gegen 17:30', at: 17.5, price: '5–10 €', p: 8, h: [17, 22], wd: [0], busy: [0,0,0,0,0,0,0,0,0,6,9,10,9,6,3,0], tip: 'Zum Essen in die Tempelhöfe abbiegen, dort gibt es Sitzplätze.', warn: 'Häufigste Kritik: ab 19 Uhr kaum noch ein Durchkommen.', loud: 'Lebhaft', rain: 0, rainT: 'Offener Straßenmarkt.', bring: ['Kleine Scheine', 'Stoffbeutel'] },
  { id: 'warorot', c: 'cnx', r: 'markt', i: 'shopping-bag', n: 'Warorot-Markt', ll: [99.0007, 18.7906], vibe: 'Alltäglich, wuselig',
    mood: 'Mehrstöckige Markthalle, in der die Stadt wirklich einkauft. Es riecht nach Tee, Chili und Blumen.', crowd: 'Überwiegend Einheimische.',
    dur: '1 Std.', best: 'Gegen 9:00', at: 9, price: '3–6 €', p: 5, h: [7, 18], busy: [7,8,8,7,6,5,4,4,4,2,0,0,0,0,0,0], tip: 'Im Untergeschoss gibt es Kräuterwürste zum Probieren.', warn: 'Häufigste Kritik: eng und heiß am Mittag.', loud: 'Lebhaft', rain: 1, rainT: 'Komplett überdacht.', bring: ['Kleine Scheine', 'Stoffbeutel'] },
  { id: 'canyon', c: 'pai', r: 'natur', i: 'mountain', n: 'Pai Canyon', ll: [98.4529, 19.3061], vibe: 'Abenteuerlich',
    mood: 'Schmale rote Grate mit steilen Seiten, abends leuchtet alles orange.', crowd: 'Junge Reisende mit Rollern, zum Sonnenuntergang viele.',
    dur: '1,5 Std.', best: 'Gegen 17:00', at: 17, price: 'Kostenlos', p: 0, h: null, busy: [2,2,2,2,1,1,2,4,7,10,8,1,0,0,0,0], tip: 'Ein paar Minuten weitergehen, hinter der ersten Kuppe wird es leer.', warn: 'Häufigste Kritik: ungesicherte Wege, jedes Jahr Unfälle.', loud: 'Normal', rain: 0, rainT: 'Bei Nässe gefährlich rutschig.', bring: ['Feste Schuhe', 'Wasser', 'Stirnlampe für den Rückweg'] },
  { id: 'springs', c: 'pai', r: 'natur', i: 'waves', n: 'Heiße Quellen Tha Pai', ll: [98.4741, 19.3088], vibe: 'Warm, verträumt',
    mood: 'Natürliche Becken im Wald, morgens steigt Dampf auf.', crowd: 'Paare und Familien, morgens fast niemand.',
    dur: '2 Std.', best: 'Gegen 8:00', at: 8, price: '8 €', p: 8, h: [7, 18], busy: [2,3,5,6,7,7,6,6,5,3,0,0,0,0,0,0], tip: 'Die oberen Becken sind heißer, unten ist es angenehmer.', warn: 'Häufigste Kritik: hoher Eintritt für Ausländer.', loud: 'Leise', rain: 1, rainT: 'Im warmen Wasser stört Regen kaum.', bring: ['Badesachen', 'Handtuch', 'Badeschuhe'] },
  { id: 'paiwalk', c: 'pai', r: 'markt', i: 'shopping-bag', n: 'Walking Street Pai', ll: [98.4410, 19.3592], vibe: 'Hippie, gemütlich',
    mood: 'Jeden Abend Straßenessen, Straßenmusik und handgemachte Kleinigkeiten.', crowd: 'Backpacker und Langzeitreisende.',
    dur: '1–2 Std.', best: 'Gegen 18:30', at: 18.5, price: '4–8 €', p: 6, h: [17, 22], busy: [0,0,0,0,0,0,0,0,0,4,8,10,9,6,2,0], tip: 'Erst einmal ganz durchlaufen, dann essen.', warn: 'Häufigste Kritik: sehr auf Reisende ausgerichtet.', loud: 'Lebhaft', rain: 0, rainT: 'Offener Straßenmarkt.', bring: ['Kleine Scheine'] },
  { id: 'angkor', c: 'rep', r: 'tempel', i: 'landmark', n: 'Angkor Wat', ll: [103.8670, 13.4125], vibe: 'Überwältigend',
    mood: 'Zum Sonnenaufgang spiegeln sich die Türme im Wasser. Danach kann man sich stundenlang verlieren.', crowd: 'Zum Sonnenaufgang Hunderte am linken Teich, danach verteilt es sich.',
    dur: '3–4 Std.', best: 'Ab 5:30', at: 5.5, price: 'ca. 35 €', p: 35, dress: 'Schultern und Knie bedeckt', h: [5, 17.5], busy: [9,10,9,7,5,4,4,5,5,3,0,0,0,0,0,0], tip: 'Nach dem Sonnenaufgang sofort hinein, dann frühstücken die Gruppen.', warn: 'Bekannte Masche: Tickets auf der Straße. Nur am offiziellen Schalter kaufen.', loud: 'Normal', rain: 0, rainT: 'Vieles ist draußen.', bring: ['Taschenlampe', 'Viel Wasser', 'Sonnenschutz', 'Tuch für die Schultern'] },
  { id: 'phare', c: 'rep', r: 'abend', i: 'star', n: 'Phare Zirkus', ll: [103.8392, 13.3539], vibe: 'Energiegeladen',
    mood: 'Akrobatik und Livemusik ohne Tiere, erzählt von jungen Künstlern.', crowd: 'Alle Altersgruppen, meist Reisende.',
    dur: '1,5 Std.', best: 'Vorstellung 20:00', at: 20, price: 'ca. 17 €', p: 17, h: [18, 21.5], busy: [0,0,0,0,0,0,0,0,0,0,3,7,10,9,0,0], tip: 'Die mittleren Plätze reichen völlig aus.', warn: 'Häufigste Kritik: harte Bänke.', loud: 'Laut', rain: 1, rainT: 'Im Zelt.', res: 'Besser vorher reservieren, oft ausverkauft.', bring: ['Dünne Jacke zum Draufsitzen'] },
  { id: 'shark', c: 'tao', r: 'natur', i: 'waves', n: 'Schnorcheln in der Shark Bay', ll: [99.8337, 10.0612], vibe: 'Aufregend, klar',
    mood: 'Flaches türkises Wasser, in dem morgens Schildkröten und kleine Riffhaie vorbeiziehen.', crowd: 'Schnorchler, mittags kommen Ausflugsboote.',
    dur: '2 Std.', best: 'Gegen 8:00', at: 8, price: '3–5 €', p: 4, h: [7, 18], busy: [3,4,7,9,10,9,8,6,4,2,0,0,0,0,0,0], tip: 'Links am Rand ins Wasser, rechts sitzen die Seeigel.', warn: 'Häufigste Kritik: Der Zugang kostet und wirkt inoffiziell.', loud: 'Leise', rain: 0, rainT: 'Nach Regen trübes Wasser.', bring: ['Schnorchel', 'Lange Badekleidung statt Sonnencreme', 'Wasser'] },
  { id: 'suwan', c: 'tao', r: 'natur', i: 'mountain', n: 'John-Suwan-Aussicht', ll: [99.8295, 10.0602], vibe: 'Postkartenblick',
    mood: 'Kurzer, steiler Aufstieg, oben liegen zwei Buchten zu beiden Seiten.', crowd: 'Junge Paare und Tauchschüler.',
    dur: '1 Std.', best: 'Gegen 16:30', at: 16.5, price: '2 €', p: 2, h: [7, 18], busy: [3,4,5,6,5,5,6,8,9,6,0,0,0,0,0,0], tip: 'Danach direkt am Freedom Beach baden.', warn: 'Häufigste Kritik: steil und rutschig in Flipflops.', loud: 'Leise', rain: 0, rainT: 'Felsen werden rutschig.', bring: ['Feste Schuhe', 'Wasser'] },
];

// Ideen, die die nachgestellte KI auf Nachfrage vorschlägt
const POOL = {
  kaffee: { n: 'Kaffee', i: 'coffee', c: 'brown', k: /kaffee|café|cafe|arbeit|laptop/i, a: [
    { id: 'ristr', c: 'cnx', i: 'coffee', n: 'Ristr8to', ll: [98.9672, 18.7991], vibe: 'Konzentriert, hip', mood: 'Kaffee wird hier sehr ernst genommen, die Musik ist gut.', crowd: 'Kreative, Studierende und Kaffeefans.', dur: '45 Min.', best: 'Gegen 10:00', at: 10, price: '3–4 €', p: 4, h: [8, 18], busy: [4,7,9,8,7,7,8,7,5,3,0,0,0,0,0,0], tip: 'An der Theke sitzen und zuschauen.', warn: 'Häufigste Kritik: wenig Platz.', loud: 'Normal', rain: 1, rainT: 'Drinnen.', bring: ['Nichts Besonderes'] },
    { id: 'graph', c: 'cnx', i: 'coffee', n: 'Graph Cafe', ll: [98.9916, 18.7917], vibe: 'Winzig, still', mood: 'Kleiner dunkler Raum mit ungewöhnlichen Kaffeemischungen.', crowd: 'Ruhige Leute, oft allein.', dur: '30–45 Min.', best: 'Am Nachmittag', at: 15, price: '3–4 €', p: 4, h: [9, 17], busy: [0,4,6,7,7,8,8,7,4,0,0,0,0,0,0,0], tip: 'Die Kaffee-Cola-Mischung probieren.', warn: 'Häufigste Kritik: nur wenige Sitzplätze.', loud: 'Leise', rain: 1, rainT: 'Drinnen.', bring: ['Ein Buch'] },
  ] },
  ruhe: { n: 'Entspannen', i: 'leaf', c: 'mint', k: /massage|spa|entspann|ruhe|wellness|regen/i, a: [
    { id: 'massage', c: 'cnx', i: 'leaf', n: 'Massage in der Altstadt', ll: [98.9889, 18.7862], vibe: 'Tief entspannt', mood: 'Gedämpftes Licht, Kräutertee und eine Stunde lang nichts tun.', crowd: 'Alle Altersgruppen, wenig Gespräche.', dur: '1–2 Std.', best: 'Am späten Nachmittag', at: 16, price: '8–12 €', p: 10, h: [10, 22], busy: [0,0,3,4,5,5,6,8,9,9,8,7,5,3,0,0], tip: 'Nach leichtem Druck fragen, wenn es die erste ist.', warn: 'Häufigste Kritik: große Unterschiede je nach Masseurin oder Masseur.', loud: 'Leise', rain: 1, rainT: 'Ideal bei Regen.', bring: ['Bequeme Kleidung'] },
    { id: 'yoga', c: 'cnx', i: 'heart', n: 'Yoga im Park', ll: [98.9789, 18.7817], vibe: 'Sanft, offen', mood: 'Morgens auf der Wiese, jeder macht mit, so gut es geht.', crowd: 'Langzeitreisende und Einheimische.', dur: '1 Std.', best: 'Gegen 9:00', at: 9, price: 'Spende', p: 2, h: [8, 11], busy: [5,9,6,0,0,0,0,0,0,0,0,0,0,0,0,0], tip: 'Früh kommen und einen Platz im Schatten nehmen.', warn: 'Häufigste Kritik: fällt manchmal kurzfristig aus.', loud: 'Leise', rain: 0, rainT: 'Findet draußen statt.', bring: ['Matte oder Tuch', 'Wasser'] },
  ] },
};

// Planung. v: nur in dieser Variante. ty: stay | move. opt.p: Gesamtpreis in Euro. min: Reisezeit in Minuten.
const PTS = [
  { id: 'u-bkk', ty: 'stay', n: 'Unterkunft Bangkok', c: 'bkk', d: 1, e: 3, pre: 0, opt: [{ n: 'Riverside Hostel', k: 'Hostel', p: 32, ll: [100.4935, 13.7610], t: 'Ruhige Gasse am Fluss' }] },
  { id: 't-cnx', ty: 'move', n: 'Bangkok nach Chiang Mai', c: 'bkk', d: 3, h: 18.67, pre: 0, opt: [{ n: 'Nachtzug', k: 'Zug', i: 'train-front', p: 31, min: 755, ll: [100.5452, 13.7974], t: 'Liegewagen, unteres Bett', dep: '18:40', arr: '07:15' }] },
  { id: 'u-cnx', ty: 'stay', n: 'Unterkunft Chiang Mai', c: 'cnx', d: 4, e: 8, pre: 0, opt: [{ n: 'Altstadt Hostel', k: 'Hostel', p: 52, ll: [98.9893, 18.7925], t: 'Mitten in der Altstadt' }] },
  { id: 't-pai', ty: 'move', n: 'Chiang Mai nach Pai', c: 'cnx', d: 8, h: 9.5, opt: [
    { n: 'Minibus', k: 'Bus', i: 'bus', p: 6, min: 180, ll: [99.0172, 18.8007], t: 'Günstig und fährt stündlich', g: 'Abfahrt am Busbahnhof Arcade', b: '762 Kurven, bei Übelkeit vorn sitzen', dep: '09:30', arr: '12:30', s: 'redbus.com' },
    { n: 'Roller', k: 'Roller', i: 'bike', p: 24, min: 240, ll: [98.9934, 18.7878], t: 'Schönste Strecke, volle Freiheit', g: 'Anhalten, wo du willst', b: 'Nur mit internationalem Führerschein versichert', dep: '09:00', arr: '13:00', s: 'google.com' },
    { n: 'Privates Taxi', k: 'Auto', i: 'car', p: 68, min: 165, ll: [98.9893, 18.7925], t: 'Bequem von Tür zu Tür', g: 'Abholung an der Unterkunft', b: 'Allein recht teuer', dep: '10:00', arr: '12:45', s: 'grab.com' } ] },
  { id: 'u-pai', ty: 'stay', n: 'Unterkunft Pai', c: 'pai', d: 8, e: 10, opt: [
    { n: 'Bambushütte', k: 'Airbnb', p: 46, ll: [98.4478, 19.3560], t: 'Hängematte mit Blick ins Tal', g: 'Ganze Hütte für dich', b: '15 Min. zu Fuß ins Zentrum', f: 'Kostenlos stornierbar bis 7. Januar', s: 'airbnb.de' },
    { n: 'Fluss Hostel', k: 'Hostel', p: 18, ll: [98.4435, 19.3598], t: 'Gesellig, direkt am Fluss', g: 'Abends Lagerfeuer', b: 'Bis Mitternacht oft laut', f: 'Kostenlos stornierbar bis 6. Januar', s: 'hostelworld.com' },
    { n: 'Garten Hostel', k: 'Hostel', p: 22, ll: [98.4389, 19.3571], t: 'Ruhig, mit Frühstück', g: 'Frühstück inklusive', b: 'Kleine Zimmer', f: 'Nicht stornierbar', s: 'booking.com' } ] },
  { id: 't-back', ty: 'move', n: 'Pai nach Chiang Mai', c: 'pai', d: 10, h: 11, opt: [
    { n: 'Minibus', k: 'Bus', i: 'bus', p: 6, min: 180, ll: [98.4408, 19.3598], t: 'Günstig und fährt stündlich', g: 'Abfahrt im Zentrum', b: 'Am Wochenende früh voll', dep: '11:00', arr: '14:00', s: 'redbus.com' },
    { n: 'Privates Taxi', k: 'Auto', i: 'car', p: 68, min: 165, ll: [98.4420, 19.3585], t: 'Bequem von Tür zu Tür', g: 'Abholung an der Unterkunft', b: 'Allein recht teuer', dep: '11:00', arr: '13:45', s: 'grab.com' } ] },
  { id: 'u-cnx2', ty: 'stay', n: 'Unterkunft Chiang Mai', c: 'cnx', d: 10, e: 12, opt: [
    { n: 'Altstadt Hostel', k: 'Hostel', p: 26, ll: [98.9893, 18.7925], t: 'Kennst du schon', g: 'Großes Gepäck kann während Pai dort bleiben', b: 'Mehrbettzimmer', f: 'Kostenlos stornierbar bis 9. Januar', s: 'hostelworld.com' },
    { n: 'Studio in Nimman', k: 'Airbnb', p: 58, ll: [98.9688, 18.7982], t: 'Eigenes Zimmer mit Pool', g: 'Nah am Flughafen', b: '25 Min. bis zur Altstadt', f: 'Kostenlos stornierbar bis 8. Januar', s: 'airbnb.de' } ] },

  { id: 't-rep', v: 'rep', ty: 'move', n: 'Chiang Mai nach Siem Reap', c: 'cnx', d: 12, h: 9, opt: [
    { n: 'Flug über Bangkok', k: 'Flug', i: 'plane', p: 165, min: 330, ll: [98.9682, 18.7694], t: 'Ein Umstieg, ein Ticket', g: 'Gepäck wird durchgecheckt', b: 'Visum für Kambodscha vorher online beantragen', dep: '09:00', arr: '14:30', s: 'google.com/travel/flights' },
    { n: 'Zwei Einzelflüge', k: 'Flug', i: 'plane', p: 118, min: 480, ll: [98.9682, 18.7694], t: 'Günstiger, dafür länger', g: 'Spart fast 50 €', b: 'Bei Verspätung haftet niemand für den Anschluss', dep: '07:30', arr: '15:30', s: 'google.com/travel/flights' } ] },
  { id: 'u-rep', v: 'rep', ty: 'stay', n: 'Unterkunft Siem Reap', c: 'rep', d: 12, e: 18, opt: [
    { n: 'Pool Hostel', k: 'Hostel', p: 54, ll: [103.8571, 13.3561], t: 'Nah an der Pub Street', g: 'Tempeltouren direkt buchbar', b: 'Lebhaft', f: 'Kostenlos stornierbar bis 10. Januar', s: 'hostelworld.com' },
    { n: 'Gästehaus am Fluss', k: 'Pension', p: 96, ll: [103.8602, 13.3602], t: 'Ruhig, eigenes Zimmer', g: 'Fahrräder inklusive', b: '10 Min. bis ins Zentrum', f: 'Kostenlos stornierbar bis 11. Januar', s: 'booking.com' } ] },
  { id: 't-rep2', v: 'rep', ty: 'move', n: 'Siem Reap nach Bangkok', c: 'rep', d: 18, h: 13, opt: [
    { n: 'Direktflug', k: 'Flug', i: 'plane', p: 92, min: 75, t: 'Schnell und einfach', g: 'Nur gut eine Stunde', b: 'Flughafen liegt weit außerhalb', dep: '13:00', arr: '14:15', s: 'google.com/travel/flights' } ] },

  { id: 't-tao', v: 'tao', ty: 'move', n: 'Chiang Mai nach Koh Tao', c: 'cnx', d: 12, h: 8, opt: [
    { n: 'Flug und Fähre', k: 'Flug + Fähre', i: 'plane', p: 112, min: 540, ll: [98.9682, 18.7694], t: 'An einem Tag da', g: 'Kombiticket mit Bus zum Hafen', b: 'Langer Tag, Fähre kann schaukeln', dep: '08:00', arr: '17:00', s: 'google.com/travel/flights' },
    { n: 'Nachtzug und Fähre', k: 'Zug + Fähre', i: 'train-front', p: 64, min: 1500, ll: [99.0168, 18.7836], t: 'Günstig, spart eine Nacht', g: 'Kein Flug nötig', b: 'Gut 25 Stunden unterwegs', dep: '08:50', arr: '09:50', s: '12go.asia' } ] },
  { id: 'u-tao', v: 'tao', ty: 'stay', n: 'Unterkunft Koh Tao', c: 'tao', d: 12, e: 18, opt: [
    { n: 'Taucher Hostel', k: 'Hostel', p: 72, ll: [99.8283, 10.0971], t: 'Direkt am Sairee Beach', g: 'Rabatt auf Tauchkurse', b: 'Party bis spät', f: 'Kostenlos stornierbar bis 9. Januar', s: 'hostelworld.com' },
    { n: 'Bungalow in der Bucht', k: 'Airbnb', p: 168, ll: [99.8389, 10.0728], t: 'Meerblick, sehr ruhig', g: 'Strand vor der Tür', b: 'Ohne Roller abgelegen', f: 'Kostenlos stornierbar bis 5. Januar', s: 'airbnb.de' } ] },
  { id: 't-tao2', v: 'tao', ty: 'move', n: 'Koh Tao nach Bangkok', c: 'tao', d: 18, h: 10.25, opt: [
    { n: 'Fähre und Bus', k: 'Fähre + Bus', i: 'ship', p: 34, min: 600, ll: [99.8242, 10.0839], t: 'Ein Ticket bis Bangkok', g: 'Einfachste Lösung', b: 'Kommt erst abends an', dep: '10:15', arr: '20:15', s: '12go.asia' } ] },

  { id: 'u-bkk2', ty: 'stay', n: 'Unterkunft Bangkok', c: 'bkk', d: 18, e: 20, after: 1, opt: [
    { n: 'Riverside Hostel', k: 'Hostel', p: 32, ll: [100.4935, 13.7610], t: 'Kennst du schon', g: 'Nah an Booten und Altstadt', b: 'Weit zum Flughafen', f: 'Kostenlos stornierbar bis 16. Januar', s: 'hostelworld.com' },
    { n: 'Zimmer in Ari', k: 'Airbnb', p: 64, ll: [100.5440, 13.7797], t: 'Ruhiges Viertel mit Cafés', g: 'Nah an der Bahn', b: 'Wenig Sehenswürdigkeiten', f: 'Kostenlos stornierbar bis 13. Januar', s: 'airbnb.de' } ] },
  { id: 't-home', ty: 'move', n: 'Heimflug', c: 'bkk', d: 20, h: 23.5, pre: 0, after: 1, opt: [{ n: 'Bangkok nach Frankfurt', k: 'Flug', i: 'plane', p: 428, min: 720, t: 'Fenster, 23 kg Gepäck', dep: '23:30', arr: '05:30' }] },
];

// Bestätigte Aktivitäten zum Start
const EV0 = [{ a: 'kochen', d: 5, h: 17 }, { a: 'suthep', d: 7, h: 7.5 }];
const PLACES = [ // Bahnhöfe und Haltepunkte für die Karte
  { n: 'Hauptbahnhof Chiang Mai', i: 'train-front', ll: [99.0168, 18.7836] }, { n: 'Busbahnhof Arcade', i: 'bus', ll: [99.0172, 18.8007] }, { n: 'Flughafen Chiang Mai', i: 'plane', ll: [98.9682, 18.7694] },
  { n: 'Busbahnhof Pai', i: 'bus', ll: [98.4408, 19.3598] }, { n: 'Hauptbahnhof Bangkok', i: 'train-front', ll: [100.5452, 13.7974] }, { n: 'Hafen Mae Haad', i: 'ship', ll: [99.8242, 10.0839] },
];
