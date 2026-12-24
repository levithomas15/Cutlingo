/* Spielstand, XP, Streak, Wiederholung (Spaced Repetition), Fotos und Sync */
const KAPITEL = [];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const mische = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const tag = (plus = 0, von = new Date()) => { const d = new Date(von.getFullYear(), von.getMonth(), von.getDate() + plus); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const datumText = t => { const [j, m, d] = t.split('-'); return `${+d}.${+m}.${j}`; };

const SCHLUESSEL = 'kammpus.v1';
const LEER = () => ({ v:1, gen:0, stand:0, xp:0, ziel:40, ton:true, start:false, fertig:{}, uebersprungen:{}, koennen:{}, tage:{}, srs:{}, praxis:{}, tagebuch:{}, abzeichen:{}, zahl:{ wdh:0, karten:0, kunden:0, blitz:0, perfekt:0 }, admin:null, geld:0, kauf:{}, look:{}, salon:{ n:0, st:0, sterne:0, voll:0, letzte:[], name:'' }, werke:{}, werktag:'', tricks:{}, tricktag:'', sim:{}, auftrag:{ d:'', w:{}, ok:{} }, lauf:null, entwurf:null });
let speicherOk = true;
let S = LEER();
try { const alt = JSON.parse(localStorage.getItem(SCHLUESSEL)); if (alt && alt.v) S = { ...LEER(), ...alt, zahl:{ ...LEER().zahl, ...alt.zahl } }; } catch { speicherOk = false; }
function sichern(leise){ S.stand = Date.now(); try { localStorage.setItem(SCHLUESSEL, JSON.stringify(S)); speicherOk = true; } catch { speicherOk = false; } if (!leise) syncBald(); }

/* ---- Zugriff auf Inhalte ---- */
const LEKTION = {}, UEBUNG = {}, FOLGE = [];
function inhalteLaden(){
  for (const k of KAPITEL) { for (const l of [...k.lektionen, { ...k.boss, boss:true }]) { l.kap = k.id; LEKTION[l.id] = l; FOLGE.push(l.id); for (const u of l.uebungen) { u.uid = l.id + '-' + u.id; u.kap = k.id; UEBUNG[u.uid] = u; } } }
  for (const t of TRICKS) { const [f, ja, ...nein] = t.q; UEBUNG[t.uid] = { uid:t.uid, t:'mc', s:2, trick:t.id, f, b:'', o:[[ja, ''], ...nein], w:t.w }; }
  for (const u of KUNDEN) { u.uid = 'kd-' + u.id; UEBUNG[u.uid] = u; }
}
const istFertig = id => !!S.fertig[id];
const kapFertig = k => S.uebersprungen[k.id] || k.lektionen.every(l => istFertig(l.id)) && istFertig(k.boss.id);
function istOffen(id){ const i = FOLGE.indexOf(id); return !!S.admin || i === 0 || istFertig(id) || !!S.uebersprungen[LEKTION[id].kap] || istFertig(FOLGE[i - 1]) || !!S.uebersprungen[LEKTION[FOLGE[i - 1]].kap]; }
const naechste = () => FOLGE.find(id => !istFertig(id) && !S.uebersprungen[LEKTION[id].kap]) || FOLGE.find(id => !istFertig(id)) || null;

/* ---- XP, Level, Rang, Streak ---- */
const RAENGE = [['Azubi', 1, 'Alle haben mal mit einem schiefen Pony angefangen.'], ['Geselle', 4, 'Die Schere zittert nur noch bei Vollmond.'], ['Barber', 8, 'Deine Übergänge sind weicher als meine Bauchhaare.'], ['Stylist', 13, 'Menschen fragen dich ungefragt um Rat.'], ['Meister', 19, 'Selbst Wirbel hören auf dein Kommando.'], ['Legende', 26, 'Kämme verneigen sich vor dir.']];
const xpFuer = l => 30 * l * (l - 1);
const level = (xp = S.xp) => Math.floor((1 + Math.sqrt(1 + xp * 4 / 30)) / 2);
const rangNr = (l = level()) => RAENGE.reduce((a, r, i) => l >= r[1] ? i : a, 0);
const heute = () => S.tage[tag()] || 0;
function streak(){ let n = 0, i = heute() ? 0 : -1; while (S.tage[tag(i)]) { n++; i--; } return n; }
function besteStreak(){ let best = 0, n = 0, vor = ''; for (const t of Object.keys(S.tage).sort()) { const [j, m, d] = t.split('-').map(Number); n = vor && tag(-1, new Date(j, m - 1, d)) === vor ? n + 1 : 1; vor = t; best = Math.max(best, n); } return best; }
function xpGeben(n){ if (n <= 0) return; S.xp += n; S.tage[tag()] = heute() + n; }

/* ---- Spaced Repetition: Fach 0–6 mit wachsenden Abständen ---- */
const ABSTAND = [0, 1, 3, 7, 14, 30, 60];
function merken(uid, ok, fest){ const e = S.srs[uid] || { f: ok && fest ? 1 : 0 }; e.f = ok ? Math.min(6, e.f + 1) : 0; e.d = tag(ABSTAND[e.f]); e.z = Date.now(); if (!ok) e.x = (e.x || 0) + 1; S.srs[uid] = e; }
const faellig = art => Object.entries(S.srs).filter(([u, e]) => e.d <= tag() && (art === 'karte' ? u.startsWith('x:') : UEBUNG[u])).sort((a, b) => a[1].f - b[1].f || (b[1].x || 0) - (a[1].x || 0)).map(e => e[0]);
function koennenNeu(kap, ok){ if (kap) S.koennen[kap] = (S.koennen[kap] ?? .7) * .88 + (ok ? .12 : 0); }
/* Schwierigkeit anpassen: Wer viel richtig hat, überspringt Leichtes. Wer kämpft, beginnt leicht und lässt das Schwerste weg. */
function auswahl(l){ if (l.boss) return l.uebungen.map(u => u.uid); const k = S.koennen[l.kap] ?? .7; let u = [...l.uebungen];
  if (k >= .84) { const weg = mische(u.filter(x => x.s === 1)).slice(0, 2); u = u.filter(x => !weg.includes(x)); }
  else if (k < .55) { const weg = u.filter(x => x.s === 3)[0]; u = u.filter(x => x !== weg).sort((a, b) => a.s - b.s); }
  else { const weg = mische(u)[0]; u = u.filter(x => x !== weg); }
  return u.map(x => x.uid); }

/* ---- Abzeichen ---- */
const ABZEICHEN = [
  ['erst', 'Erster Schnipp', 'Schließe deine erste Lektion ab.', () => Object.keys(S.fertig).length > 0],
  ['perfekt', 'Ohne Zacken', 'Schließe eine Lektion ohne Fehler ab.', () => S.zahl.perfekt > 0],
  ['boss1', 'Uwes Liebling', 'Besiege den Boss in Kapitel 1.', () => istFertig('k1b')],
  ['boss2', 'Lockenleser', 'Besiege den Boss in Kapitel 2.', () => istFertig('k2b')],
  ['boss3', 'Buzz-Boss', 'Besiege den Boss in Kapitel 3.', () => istFertig('k3b')],
  ['tag3', 'Drei am Stück', 'Lerne 3 Tage in Folge.', () => besteStreak() >= 3],
  ['tag7', 'Wochenwelle', 'Lerne 7 Tage in Folge.', () => besteStreak() >= 7],
  ['tag30', 'Monatsmähne', 'Lerne 30 Tage in Folge.', () => besteStreak() >= 30],
  ['wdh', 'Fehlerflüsterer', 'Löse 25 Aufgaben im Wiederholungstraining richtig.', () => S.zahl.wdh >= 25],
  ['karten', 'Kartenhai', 'Drehe 50 Karteikarten um.', () => S.zahl.karten >= 50],
  ['kunden', 'Guter Zuhörer', 'Berate 5 Kunden richtig.', () => S.zahl.kunden >= 5],
  ['blitz', 'Blitzblick', 'Erkenne im Blitz 15 Haartypen in 45 Sekunden.', () => S.zahl.blitz >= 15],
  ['praxis', 'Echte Haare', 'Erledige 3 Praxisaufgaben.', () => Object.keys(S.praxis).length >= 3],
  ['boss4', 'Winkelwunder', 'Besiege den Boss in Kapitel 4.', () => istFertig('k4b')],
  ['fade', 'Fade-Flüsterer', 'Hol 3 Sterne für einen Schnitt im Simulator.', () => Object.values(S.sim).some(x => x.s === 3)],
  ['fadeall', 'Fünf-Sterne-Salon', 'Hol je mindestens 2 Sterne für alle 5 Schnitte im Simulator.', () => SIM_AUFTRAEGE.every(m => (S.sim[m.id]?.s || 0) >= 2)],
  ['tricks', 'Trickser', 'Sammle 10 Tricks.', () => Object.keys(S.tricks).length >= 10],
  ['kombo', 'Kombo-König', 'Schaffe eine 8er-Kombo.', () => (S.zahl.kombo || 0) >= 8],
  ['schnipp', 'Scherenhände', 'Hol 30 Punkte in „Schnipp!“.', () => (S.zahl.schnipp || 0) >= 30],
  ['rush', 'Voller Laden', 'Hol 20 Punkte im Salon-Rush.', () => (S.zahl.rush || 0) >= 20],
  ['salon1', 'Fünf Sterne!', 'Hol in deinem Salon eine 5-Sterne-Bewertung.', () => S.salon.voll > 0],
  ['salon25', 'Stammlokal', 'Bediene 25 Leute in deinem Salon.', () => S.salon.n >= 25],
  ['palast', 'Vom Hinterhof zum Palast', 'Bring deinen Salon auf die höchste Stufe.', () => S.salon.st >= 5],
  ['werk', 'Haar-Kunst', 'Hänge 3 eigene Schnitte in die Galerie.', () => Object.values(S.werke).filter(w => !w.weg).length >= 3],
  ['stil', 'Stil-Ikone', 'Kaufe Zottel 3 neue Sachen.', () => Object.keys(S.kauf).length >= 3],
  ['buch', 'Chronist', 'Schreibe deinen ersten Tagebucheintrag.', () => Object.values(S.tagebuch).some(e => !e.weg)]];
function abzeichenPruefen(){ const neu = ABZEICHEN.filter(a => !S.abzeichen[a[0]] && a[3]()); for (const a of neu) S.abzeichen[a[0]] = tag(); return neu; }

/* ---- Fotos bleiben auf diesem Gerät (IndexedDB) ---- */
const FOTO = { db:null,
  offen(){ return this.db ||= new Promise((ja, nein) => { const r = indexedDB.open('kammpus-fotos', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ja(r.result); r.onerror = () => nein(r.error); }); },
  async tun(art, f){ const d = await this.offen(); return new Promise((ja, nein) => { const t = d.transaction('f', art), r = f(t.objectStore('f')); t.oncomplete = () => ja(r.result); t.onerror = t.onabort = () => nein(t.error); }); },
  lesen(id){ return this.tun('readonly', s => s.get(id)); }, setzen(id, b){ return this.tun('readwrite', s => s.put(b, id)); }, weg(id){ return this.tun('readwrite', s => s.delete(id)); }, leeren(){ return this.tun('readwrite', s => s.clear()); },
  async klein(datei){ const url = URL.createObjectURL(datei); try { const img = new Image(); img.src = url; await img.decode(); const m = Math.min(1, 1100 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * m); c.height = Math.round(img.height * m); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return await new Promise((ja, nein) => c.toBlob(b => b ? ja(b) : nein(new Error('Bild leer')), 'image/jpeg', .82)); } finally { URL.revokeObjectURL(url); } } };

/* ---- Sync über das Claude-Konto, falls die App als Artifact läuft ---- */
let wolke = null, syncUhr = 0, syncLaeuft = false, syncStatus = 'lokal';
const juenger = (a, b, k) => { const r = { ...a }; for (const i in b) if (!r[i] || (b[i][k] || 0) > (r[i][k] || 0)) r[i] = b[i]; return r; };
const groesser = (a, b) => { const r = { ...a }; for (const i in b) r[i] = Math.max(r[i] || 0, b[i]); return r; };
function verschmelzen(a, b){ // a = lokal, b = Wolke
  if ((b.gen || 0) !== (a.gen || 0)) return (b.gen || 0) > (a.gen || 0) ? { ...LEER(), ...b, lauf:null, entwurf:null } : a;
  const neu = (b.stand || 0) > (a.stand || 0) ? b : a;
  return { ...a, xp:Math.max(a.xp, b.xp || 0), ziel:neu.ziel, ton:neu.ton, start:a.start || b.start, fertig:juenger(a.fertig, b.fertig, 'z'), uebersprungen:{ ...b.uebersprungen, ...a.uebersprungen }, koennen:{ ...a.koennen, ...neu.koennen }, tage:groesser(a.tage, b.tage), srs:juenger(a.srs, b.srs, 'z'), praxis:{ ...b.praxis, ...a.praxis }, tagebuch:juenger(a.tagebuch, b.tagebuch, 'z'), abzeichen:{ ...b.abzeichen, ...a.abzeichen }, zahl:groesser(a.zahl, b.zahl), admin:a.admin || b.admin || null, geld:Math.max(a.geld, b.geld || 0), kauf:{ ...b.kauf, ...a.kauf }, look:neu.look || a.look, salon:{ ...((b.salon?.n || 0) > a.salon.n ? b.salon : a.salon), name:(neu.salon || a.salon).name }, werke:juenger(a.werke, b.werke || {}, 'z'), werktag:[a.werktag, b.werktag || ''].sort()[1], tricks:{ ...b.tricks, ...a.tricks }, tricktag:[a.tricktag, b.tricktag || ''].sort()[1], sim:juenger(a.sim, b.sim, 'p'), auftrag:(b.auftrag?.d || '') > a.auftrag.d ? b.auftrag : a.auftrag };
}
async function syncStart(){
  if (!window.claude?.use) return;
  try { const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); const id = db && user && await user.id(); if (!id) return;
    const doc = db.doc(`data/users/${id}/stand`), snap = await doc.get(); if (snap.metadata?.fromCache) return;
    if (snap.exists) { const fern = JSON.parse(snap.data().json); S = verschmelzen(S, fern); }
    wolke = doc; syncStatus = 'konto'; sichern(); if (!S.lauf && !document.querySelector('dialog[open]') && !document.activeElement?.matches('input,textarea,select')) window.zeichnen?.();
  } catch (e) { syncStatus = 'lokal'; }
}
function syncBald(){ if (!wolke) return; clearTimeout(syncUhr); syncUhr = setTimeout(syncJetzt, 2500); }
async function syncJetzt(){ if (!wolke) return; if (syncLaeuft) return syncBald(); syncLaeuft = true; try { await wolke.set({ json:JSON.stringify({ ...S, lauf:null, entwurf:null }) }); syncStatus = 'konto'; } catch { syncStatus = 'fehler'; } syncLaeuft = false; }
addEventListener('visibilitychange', () => { if (document.hidden && wolke) { clearTimeout(syncUhr); syncJetzt(); } });

/* ---- Ton ---- */
let ak = null;
function ton(art){ if (!S.ton) return; try { ak ||= new (window.AudioContext || window.webkitAudioContext)(); const t = ak.currentTime, g = ak.createGain(); g.connect(ak.destination);
  if (art === 'schnipp') { for (const v of [0, .09]) { const n = ak.createBuffer(1, 1600, ak.sampleRate), d = n.getChannelData(0); for (let i = 0; i < 1600; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / 1600) ** 3; const q = ak.createBufferSource(), f = ak.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3800; q.buffer = n; q.connect(f).connect(g); q.start(t + v); } g.gain.value = .35; }
  else (art === 'gut' ? [660, 880] : art === 'sieg' ? [523, 659, 784, 1046] : [240, 200]).forEach((hz, i) => { const o = ak.createOscillator(), h = ak.createGain(); o.type = art === 'schlecht' ? 'triangle' : 'sine'; o.frequency.value = hz; h.gain.setValueAtTime(.0001, t + i * .09); h.gain.exponentialRampToValueAtTime(.16, t + i * .09 + .02); h.gain.exponentialRampToValueAtTime(.0001, t + i * .09 + .26); o.connect(h).connect(g); o.start(t + i * .09); o.stop(t + i * .09 + .3); });
  } catch { /* Ton ist Kür */ } }
