/* Oberfläche: Tabs, Lernpfad, Lektionsablauf, Karten, Blitz, Lexikon, Praxis, Profil */
const i24 = (p, extra = '') => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" ${extra}>${p}</svg>`;
const ICON = {
  haken:i24('<path d="M4 13l5 5L20 6"/>'), kreuz:i24('<path d="M5 5l14 14M19 5L5 19"/>'), griff:i24('<path d="M5 8h14M5 12h14M5 16h14"/>'),
  lernen:i24('<path d="M12 3c-5 3 5 6 0 9s5 6 0 9M6 4c-3 3 3 6 0 8s3 6 0 8M18 4c-3 3 3 6 0 8s3 6 0 8"/>'), ueben:i24('<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 16L18 3M16 16L6 3"/>'),
  lexikon:i24('<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1ZM12 6v14"/>'), praxis:i24('<path d="M4 8h4l2-3h4l2 3h4v12H4Z"/><circle cx="12" cy="13.5" r="3.5"/>'), profil:i24('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>'),
  schloss:i24('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'), start:i24('<path d="M8 5l11 7-11 7Z" fill="currentColor"/>'), krone:i24('<path d="M3 8l5 4 4-7 4 7 5-4-2 11H5Z" fill="currentColor"/>'),
  flamme:i24('<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 1-5 1-9Z" fill="currentColor" stroke="none"/>'), zurueck:i24('<path d="M15 5l-7 7 7 7"/>'), weiter:i24('<path d="M9 5l7 7-7 7"/>'), suche:i24('<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/>'),
  wdh:i24('<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>'), karten:i24('<rect x="3" y="7" width="13" height="14" rx="2"/><path d="M8 7V3h13v14h-5"/>'), blitz:i24('<path d="M13 2L5 14h6l-1 8 9-13h-6Z" fill="currentColor"/>'), kunden:i24('<path d="M4 5h16v11H10l-5 4v-4H4Z"/><path d="M8 9h8M8 12h5"/>'), stift:i24('<path d="M4 20l1-5L16 4l4 4L9 19Z"/>'), test:i24('<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>'), stern:i24('<path d="M12 3l2.7 6 6.3.6-4.8 4.2 1.4 6.4L12 17l-5.6 3.2 1.4-6.4L3 9.600l6.300-.6Z" fill="currentColor"/>'), achtung:i24('<path d="M12 3l10 18H2ZM12 10v5M12 18v.5"/>'), plus:i24('<path d="M12 4v16M4 12h16"/>')
};
const $ = q => document.querySelector(q), haupt = $('#haupt'), lauf = $('#lauf'), blatt = $('#blatt');
const mz = (n, e, m) => `${n} ${n === 1 ? e : m}`;
const TABS = [['lernen', 'Lernen'], ['ueben', 'Üben'], ['lexikon', 'Lexikon'], ['praxis', 'Praxis'], ['profil', 'Profil']];
let tab = 'lernen', lexTeil = 'begriffe', lexArt = '', lexSuche = '', praxTeil = 'aufgaben';
const zufallsSpruch = a => a[Math.floor(Math.random() * a.length)];

/* ---------- Blatt (Dialog von unten) ---------- */
function blattAuf(h, klasse = ''){ blatt.className = klasse; blatt.innerHTML = `<button class="zu" data-a="blattzu" aria-label="Schließen">${ICON.kreuz}</button>${h}`; if (!blatt.open) blatt.showModal(); blatt.scrollTop = 0; }
blatt.addEventListener('click', e => { if (e.target === blatt) blatt.close(); });
function meldung(t){ const m = $('#meldung'); m.textContent = t; m.classList.add('an'); clearTimeout(m.uhr); m.uhr = setTimeout(() => m.classList.remove('an'), 3200); }

/* ---------- Lernen ---------- */
function spruch(){ const s = streak(), h = heute(), f = faellig('ueb').length;
  if (!Object.keys(S.fertig).length && !Object.keys(S.uebersprungen).length) return 'Ich bin Zottel. Meine Frisur ist ein Hilferuf. Lern schnell, bitte!';
  if (h >= S.ziel) return zufallsSpruch(['Tagesziel geschafft! Ich würde klatschen, aber ich hab nur Fell.', 'Ziel erreicht. Du bist schärfer als jede Schere.']);
  if (!h && s) return `${mz(s, 'Tag', 'Tage')} in Folge! Heute eine Lektion, sonst weint mein Pony.`;
  if (f > 5) return `${f} Aufgaben warten auf Wiederholung. Schwächen sind wie Wirbel: hinschauen hilft.`;
  return zufallsSpruch(['Ohne Übung kein Übergang.', 'Warum war der Kamm traurig? Ihm fehlten ein paar Zähne.', 'Heute schon jemandem auf den Hinterkopf geschaut?', 'Ein Zentimeter ist schnell weg. Wissen bleibt.']); }
function pfad(k, i){
  const W = 340, H = 122, alle = [...k.lektionen, k.boss], pos = alle.map((_, n) => [n % 2 ? 278 : 62, 60 + n * H]);
  let s = ''; const t = TYPEN[k.strang];
  for (let n = 0; n < alle.length - 1; n++) { const [a, b] = [pos[n], pos[n + 1]], an = istOffen(alle[n + 1].id);
    for (let j = -3; j <= 3; j++) { let d = ''; for (let q = 0; q <= 1.0001; q += .012) { const e = 1 - q, x = e ** 3 * a[0] + 3 * e * e * q * a[0] + 3 * e * q * q * b[0] + q ** 3 * b[0], y = e ** 3 * a[1] + 3 * e * e * q * (a[1] + 75) + 3 * e * q * q * (b[1] - 75) + q ** 3 * b[1]; const w = t.r ? Math.sin(q * 46 + j * .16) * 9 : (t.welle || 0) * .7 * Math.sin(q * 20); d += `${d ? 'L' : 'M'}${(x + j * 2.4 + w * .5).toFixed(1)} ${(y + j * 1.6 + w).toFixed(1)}`; }
      s += `<path d="${d}" stroke="${an ? TONE[(j + 3) % 6] : ['#4a2430', '#57303c', '#4f2935'][(j + 3) % 3]}" stroke-width="2.6" fill="none"/>`; } }
  const nx = naechste();
  return `<div class="pfad" style="height:${alle.length * H + 6}px"><svg viewBox="0 0 ${W} ${alle.length * H + 6}" aria-hidden="true">${s}</svg>${alle.map((l, n) => { const fertig = istFertig(l.id), offen = istOffen(l.id), jetzt = l.id === nx, st = fertig ? 'fertig' : jetzt ? 'jetzt' : offen ? 'offen' : 'gesperrt';
    return `<button class="knoten ${st} ${l === k.boss ? 'boss' : ''} ${n % 2 ? 'r' : ''}" style="top:${pos[n][1] - 42}px" data-a="lektion:${l.id}"><i>${fertig ? ICON.haken : !offen ? ICON.schloss : l === k.boss ? ICON.krone : ICON.start}</i><span><b>${l === k.boss ? 'Boss: ' : ''}${l.titel}</b><small>${fertig ? (S.fertig[l.id].p >= 100 ? 'Fehlerfrei geschafft' : 'Geschafft') : jetzt ? 'Jetzt dran' : offen ? 'Offen' : 'Noch gesperrt'}</small></span></button>`; }).join('')}</div>`;
}
function lernen(){
  const s = streak(), h = heute(), nx = naechste(), l = nx && LEKTION[nx], anteil = Math.min(100, h / S.ziel * 100);
  return `<section class="held" data-a="kitzeln">${salon(h >= S.ziel ? 'jubel' : 'froh', rangNr())}
    <p class="blase">${spruch()}</p></section>
  <section class="start"><div class="werte"><button data-a="tab:profil"><i class="feuer ${h ? 'an' : ''}">${ICON.flamme}</i><b>${s}</b><small>${s === 1 ? 'Tag' : 'Tage'}</small></button><button data-a="tab:profil"><b>Level ${level()}</b><small>${RAENGE[rangNr()][0]}</small></button><button data-a="laden" aria-label="${kontostand()} Trinkgeld, zum Laden">${muenze}<b>${kontostand()}</b></button></div>
    <div class="ziel"><span>Tagesziel</span><b>${h} von ${S.ziel} XP</b><div class="stange"><i style="width:${anteil}%"></i></div></div>
    ${S.lauf ? `<button class="knopf" data-a="fortsetzen">Angefangene Runde fortsetzen</button>` : l ? `<button class="knopf" data-a="lektion:${nx}">${Object.keys(S.fertig).length ? 'Weiter' : 'Los geht’s'}: ${l.titel}</button>` : `<button class="knopf" data-a="wdh">Alles geschafft! Jetzt wiederholen</button>`}
    ${!Object.keys(S.fertig).length && !Object.keys(S.uebersprungen).length ? '<button class="knopf leise" data-a="test">Ich kann schon etwas: Einstufungstest</button>' : ''}</section>
  ${spieleBox()}${auftragBox()}
  ${KAPITEL.map((k, i) => { const n = [...k.lektionen, k.boss].filter(x => istFertig(x.id)).length; return `<section class="kapitel" id="${k.id}"><header><div><small>Kapitel ${i + 1}</small><h2>${k.titel}</h2><p>${S.uebersprungen[k.id] && n < 4 ? 'Per Test übersprungen, alles bleibt offen' : `${n} von 4 geschafft`}</p></div><figure>${bild(k.bild)}</figure></header>${pfad(k, i)}</section>`; }).join('')}
  <section class="bald"><h2>So geht es weiter</h2><p>Diese Kapitel sind geplant und noch nicht fertig. Du kannst aber schon reinschauen.</p>${VORSCHAU.map((v, i) => `<button data-a="vorschau:${i}"><b>${i + 1 + KAPITEL.length}</b><span><strong>${v[0]}</strong><small>${v[1]}</small></span>${ICON.weiter}</button>`).join('')}</section>`;
}

/* ---------- Üben ---------- */
function ueben(){
  const f = faellig('ueb').length, fk = faellig('karte').length, gelernt = Object.keys(S.srs).filter(u => UEBUNG[u]).length;
  const kachel = (a, ic, t, d, kl = '', z = '') => `<button class="kachel ${kl}" data-a="${a}">${ICON[ic]}<span><b>${t}</b><small>${d}</small></span>${z ? `<em>${z}</em>` : ''}</button>`;
  return `<header class="kopf"><h1>Üben</h1><p>Fehler kosten hier nichts. Sie kommen nur so lange wieder, bis sie sitzen.</p></header>
  <section class="uebgross"><div>${zottel(f ? 'froh' : 'jubel', rangNr())}</div><div><h2>${f ? `${f} ${f === 1 ? 'Aufgabe ist' : 'Aufgaben sind'} fällig` : gelernt ? 'Nichts fällig!' : 'Noch nichts zu wiederholen'}</h2><p>${f ? 'Genau jetzt wiederholen bringt am meisten.' : gelernt ? 'Du kannst trotzdem frei üben.' : 'Mach erst eine Lektion, dann sammle ich hier deine Aufgaben.'}</p><button class="knopf" data-a="${gelernt ? 'wdh' : 'lektion:' + naechste()}">${f ? 'Wiederholen' : gelernt ? 'Frei üben' : 'Zur ersten Lektion'}</button></div></section>
  <section class="simwerbung"><button data-a="simwahl"><figure>${bild('schnitt:mid')}</figure><span><b>Fade-Simulator</b><small>Schneide mit dem Finger. ${Object.values(S.sim).reduce((a, x) => a + x.s, 0)} von ${SIM_AUFTRAEGE.length * 3} Sternen</small></span></button></section>
  <section class="kacheln">${kachel('karriere', 'krone', 'Mein Salon', STUFEN_SALON[salonStufe()][0], 'rot')}${kachel('studio', 'stift', 'Eigener Schnitt', 'Frei schneiden und färben', 'rot')}${kachel('schnipp', 'ueben', 'Schnipp!', S.zahl.schnipp ? `Rekord: ${S.zahl.schnipp}` : 'Triff die Linie', 'rot')}${kachel('rush', 'kunden', 'Salon-Rush', S.zahl.rush ? `Rekord: ${S.zahl.rush}` : 'Alle bedienen, schnell!', 'rot')}${kachel('tricks', 'stern', 'Trickkiste', `${Object.keys(S.tricks).length} von ${TRICKS.length} Profi-Tricks`)}${kachel('karten', 'karten', 'Karteikarten', 'Begriffe aktiv abrufen', '', fk || '')}${kachel('blitz', 'blitz', 'Haartyp-Blitz', S.zahl.blitz ? `Rekord: ${S.zahl.blitz} in 45 Sekunden` : 'So viele wie möglich in 45 Sekunden')}${kachel('kunden', 'kunden', 'Kunden&shy;simulation', 'Zuhören, erkennen, empfehlen')}${kachel('auge', 'stift', 'Auge und Hand', 'Zeichnen, tippen, Aufsatz wählen')}${kachel('test', 'test', 'Einstufungstest', 'Kapitel überspringen, die du kannst')}</section>
  <section class="stark"><h2>Deine Stärken</h2>${KAPITEL.map((k, i) => { const w = S.koennen[k.id]; return `<div class="balken"><span>${k.titel}</span><b>${w === undefined ? 'noch offen' : Math.round(w * 100) + ' %'}</b><div class="stange blau"><i style="width:${w === undefined ? 0 : w * 100}%"></i></div></div>`; }).join('')}<p class="fein">Der Wert schätzt, wie sicher du gerade bist. Er steuert, wie schwer deine Lektionen sind.</p></section>`;
}

/* ---------- Lexikon ---------- */
const ARTEN_LEX = { '':'Alle', haar:'Haar', typ:'Haartypen', werkzeug:'Werkzeug', technik:'Technik', schnitt:'Schnitte', pflege:'Pflege und Farbe' };
const norm = s => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
function lexTreffer(){ const q = norm(lexSuche.trim()); return LEXIKON.filter(e => (!lexArt || e.art === lexArt) && (!q || norm(`${e.b} ${e.such} ${e.d}`).includes(q))).sort((a, b) => q ? (norm(b.b + ' ' + b.such).includes(q) - norm(a.b + ' ' + a.such).includes(q)) || a.b.localeCompare(b.b, 'de') : a.b.localeCompare(b.b, 'de')); }
function lexListe(){ const l = lexTreffer(); return l.length ? l.map(e => `<button class="eintrag" data-a="begriff:${e.id}"><i>${e.bild ? bild(e.bild) : `<b>${e.b[0]}</b>`}</i><span><b>${e.b}</b><small>${e.d.split('. ')[0].replace(/\.$/, '')}.</small></span></button>`).join('') : `<div class="leer">${zottel('hoppla', rangNr())}<p>Dazu finde ich nichts. Probier ein kürzeres Wort, zum Beispiel „Fade“ oder „Locke“.</p></div>`; }
function lexikon(){
  const zettel = KAPITEL.map((k, i) => `<h2>${i + 1}. ${k.titel}</h2>${k.lektionen.map(l => `<article class="zettel"><h3>${l.titel}</h3><p class="merk">${l.merksatz}</p><ul>${l.karte.map(p => `<li>${p}</li>`).join('')}</ul></article>`).join('')}`).join('');
  return `<header class="kopf"><h1>Lexikon</h1><div class="schalter"><button data-a="lexteil:begriffe" aria-pressed="${lexTeil === 'begriffe'}">Begriffe und Schnitte</button><button data-a="lexteil:zettel" aria-pressed="${lexTeil === 'zettel'}">Lernzettel</button></div></header>
  ${lexTeil === 'zettel' ? `<section class="zettelliste">${zettel}</section>` : `<label class="suchfeld">${ICON.suche}<input id="lexsuche" type="search" placeholder="Begriff oder Schnitt suchen" aria-label="Lexikon durchsuchen" value="${esc(lexSuche)}" autocomplete="off"></label><div class="filter">${Object.entries(ARTEN_LEX).map(([a, n]) => `<button data-a="lexart:${a}" aria-pressed="${lexArt === a}">${n}</button>`).join('')}</div><section id="lexliste">${lexListe()}</section>`}`;
}
function begriffAuf(id){ const e = LEXIKON.find(x => x.id === id), k = KAPITEL[e.k - 1];
  const reihe = { typ1:['1A', '1B', '1C'], typ2:['2A', '2B', '2C'], typ3:['3A', '3B', '3C'], typ4:['4A', '4B', '4C'] }[id];
  blattAuf(`<h2>${e.b}</h2>${reihe ? `<div class="drei">${reihe.map(t => `<figure>${bild('haar:' + t)}<figcaption><b>${t}</b> ${TYPEN[t].name}</figcaption></figure>`).join('')}</div>` : e.bild ? `<figure class="ubild">${bild(e.bild)}</figure>` : ''}<p class="gross">${e.d}</p>${e.such ? `<p class="fein">Auch bekannt oder verwandt: ${e.such.split(' ').join(', ')}</p>` : ''}<p class="fein">Gehört zu Kapitel ${e.k}: ${k ? k.titel : VORSCHAU[e.k - 1 - KAPITEL.length][0] + ' (in Arbeit)'}</p><button class="knopf" data-a="kartemerken:${id}">${S.srs['x:' + id] ? 'Ist in deinen Karteikarten' : 'Zu den Karteikarten legen'}</button>`); }

/* ---------- Praxis ---------- */
const KRITERIEN = ['Linie gerade und sauber', 'Beide Seiten gleich', 'Übergänge weich', 'Passt zu Haartyp und Wuchs', 'Sicher und hygienisch gearbeitet', 'Wunsch getroffen'];
const aufgaben = () => KAPITEL.flatMap(k => [...k.lektionen, k.boss].map(l => ({ ...l.praxis, l, k })));
function praxis(){
  const teil = praxTeil === 'aufgaben' ? KAPITEL.map(k => `<h2>${k.titel}</h2>${aufgaben().filter(a => a.k === k).map(a => { const f = S.praxis[a.id], o = istOffen(a.l.id); return `<button class="aufgabe ${f ? 'fertig' : ''}" data-a="aufgabe:${a.id}"><i>${f ? ICON.haken : o ? ICON.ueben : ICON.schloss}</i><span><b>${a.titel}</b><small>${f ? `Erledigt am ${datumText(f)}` : a.dauer}</small></span>${ICON.weiter}</button>`; }).join('')}`).join('') : buch();
  return `<header class="kopf"><h1>Praxis</h1><div class="schalter"><button data-a="praxteil:aufgaben" aria-pressed="${praxTeil === 'aufgaben'}">Aufgaben</button><button data-a="praxteil:buch" aria-pressed="${praxTeil === 'buch'}">Tagebuch</button></div></header><section class="praxis">${teil}</section>`;
}
const eintraege = () => Object.entries(S.tagebuch).filter(e => !e[1].weg).map(([id, e]) => ({ id, ...e })).sort((a, b) => b.tag.localeCompare(a.tag) || b.id.localeCompare(a.id));
const punkte = e => { const w = Object.values(e.werte || {}); return w.length ? Math.round(w.reduce((a, b) => a + b, 0) / (w.length * 2) * 100) : null; };
function buch(){ const l = eintraege(); return `<button class="knopf" data-a="neu">Neuer Eintrag</button>${l.length ? l.map(e => `<button class="tagebuch" data-a="eintrag:${esc(e.id)}"><span class="mini" data-foto="${esc(e.nachher || e.vorher || '')}">${ICON.praxis}</span><span><b>${esc(e.titel)}</b><small>${datumText(e.tag)}${punkte(e) === null ? '' : `, Selbstbewertung ${punkte(e)} %`}</small></span>${ICON.weiter}</button>`).join('') : `<div class="leer">${zottel('froh', rangNr())}<p>Dein Tagebuch ist noch leer. Halte deinen ersten Schnitt mit Vorher- und Nachher-Foto fest. In einem Jahr lachst du darüber, versprochen.</p></div>`}<p class="fein">Fotos bleiben auf diesem Gerät. Fotografiere andere Menschen nur mit ihrem Einverständnis.</p>`; }
async function fotosLaden(){ for (const n of document.querySelectorAll('[data-foto]')) { const id = n.dataset.foto; if (!id || n.dataset.da) continue; n.dataset.da = 1; try { const b = await FOTO.lesen(id); if (b) { const i = new Image(); i.alt = n.dataset.alt || ''; i.onload = () => URL.revokeObjectURL(i.src); i.src = URL.createObjectURL(b); n.replaceChildren(i); } else if (n.dataset.alt) n.textContent = 'Dieses Foto liegt auf einem anderen Gerät.'; } catch { if (n.dataset.alt) n.textContent = 'Foto konnte nicht geladen werden.'; } } }
function aufgabeAuf(id){ const a = aufgaben().find(x => x.id === id), o = istOffen(a.l.id), f = S.praxis[id];
  blattAuf(`<h2>${a.titel}</h2><p class="fein">Dauer: ${a.dauer}</p>${aufgabeText(a)}${o ? f ? `<p class="gross">Erledigt am ${datumText(f)}. Stark!</p>` : `<button class="knopf" data-a="erledigt:${id}">Erledigt, 15 XP holen</button>` : '<p class="gross">Tipp: Mach zuerst die Lektion dazu. Dann weißt du, worauf es ankommt.</p>'}<button class="knopf leise" data-a="neu:${id}">Im Tagebuch festhalten</button>`); }
const aufgabeText = a => `<ol class="schritte">${a.s.map(s => `<li>${s}</li>`).join('')}</ol>${a.warn ? `<p class="warnung">${ICON.achtung}<span>${a.warn}</span></p>` : ''}`;
let entwurfFotos = {};
function eintragFormular(e){ entwurfFotos = {}; S.entwurf = e; sichern(1);
  blattAuf(`<h2>${e.id ? 'Eintrag bearbeiten' : 'Neuer Eintrag'}</h2><form id="buchform"><label>Was hast du geübt?<input id="b-titel" maxlength="80" required value="${esc(e.titel)}" placeholder="Zum Beispiel: Grundlinie am Übungskopf"></label><label>Datum<input id="b-tag" type="date" required max="${tag()}" value="${e.tag}"></label>
  <div class="fotos">${['vorher', 'nachher'].map(a => `<label class="foto"><input type="file" accept="image/*" data-art="${a}"><span data-foto="${esc(e[a] || '')}">${ICON.praxis}</span><b>${a === 'vorher' ? 'Vorher' : 'Nachher'}</b></label>`).join('')}</div>
  <fieldset><legend>Wie gut ist es dir gelungen?</legend>${KRITERIEN.map((k, i) => `<div class="krit"><span>${k}</span><div role="radiogroup" aria-label="${k}">${['Nein', 'Teils', 'Ja'].map((t, w) => `<label><input type="radio" name="w${i}" value="${w}" ${e.werte?.[i] === w ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></div>`).join('')}</fieldset>
  <label>Was machst du nächstes Mal anders?<textarea id="b-notiz" rows="3" maxlength="1000">${esc(e.notiz)}</textarea></label><button class="knopf" type="submit">Speichern</button></form>`); fotosLaden(); }
function formularLesen(){ const e = S.entwurf; e.titel = $('#b-titel').value; e.tag = $('#b-tag').value || tag(); e.notiz = $('#b-notiz').value; e.werte = {}; KRITERIEN.forEach((_, i) => { const w = $(`[name=w${i}]:checked`); if (w) e.werte[i] = +w.value; }); return e; }
async function eintragSpeichern(){ const e = formularLesen(); if (!e.titel.trim()) return; const id = e.id || 'b' + Date.now().toString(36); const alt = S.tagebuch[id];
  try { for (const a in entwurfFotos) { const fid = `${id}-${a}-${Date.now()}`; await FOTO.setzen(fid, entwurfFotos[a]); if (e[a]) FOTO.weg(e[a]).catch(() => {}); e[a] = fid; } } catch { meldung('Fotos konnten hier nicht gespeichert werden. Der Text ist gesichert.'); }
  if (!alt && !Object.values(S.tagebuch).some(x => x.angelegt === tag())) xpGeben(10);
  S.tagebuch[id] = { titel:e.titel.trim(), tag:e.tag, notiz:e.notiz, werte:e.werte, vorher:e.vorher || '', nachher:e.nachher || '', angelegt:alt?.angelegt || tag(), z:Date.now() }; S.entwurf = null; sichern(); blatt.close(); praxTeil = 'buch'; zuTab('praxis'); neueAbzeichen(); }
function eintragAuf(id){ const e = S.tagebuch[id], p = punkte(e), zwei = e.vorher && e.nachher;
  blattAuf(`<h2>${esc(e.titel)}</h2><p class="fein">${datumText(e.tag)}${p === null ? '' : `, Selbstbewertung ${p} %`}</p>${zwei ? `<div class="vergleich" style="--x:50%"><div data-foto="${esc(e.nachher)}" data-alt="Nachher"></div><div class="vor" data-foto="${esc(e.vorher)}" data-alt="Vorher"></div><input type="range" min="0" max="100" value="50" aria-label="Vorher und Nachher vergleichen"><b>Vorher</b><b>Nachher</b></div>` : e.vorher || e.nachher ? `<div class="einzel" data-foto="${esc(e.vorher || e.nachher)}" data-alt="${e.vorher ? 'Vorher' : 'Nachher'}"></div>` : ''}<ul class="kritliste">${KRITERIEN.map((k, i) => e.werte?.[i] === undefined ? '' : `<li class="w${e.werte[i]}">${k}<b>${['Nein', 'Teils', 'Ja'][e.werte[i]]}</b></li>`).join('')}</ul>${e.notiz ? `<p class="gross notiz">${esc(e.notiz)}</p>` : ''}<button class="knopf leise" data-a="bearbeiten:${esc(id)}">Bearbeiten</button><button class="knopf weg" data-a="loeschen:${esc(id)}">Löschen</button>`); fotosLaden(); }

/* ---------- Profil ---------- */
function profil(){
  const l = level(), r = rangNr(), v = xpFuer(l), n = xpFuer(l + 1), woche = [...Array(7)].map((_, i) => tag(i - 6)), max = Math.max(S.ziel, ...woche.map(t => S.tage[t] || 0));
  return `<section class="profil"><div class="pz">${zottel('jubel', r)}</div><div><h1>${RAENGE[r][0]}</h1><p>${RAENGE[r][2]}</p></div></section>
  <section class="lv"><b>Level ${l}</b><span>noch ${n - S.xp} XP bis Level ${l + 1}</span><div class="stange"><i style="width:${(S.xp - v) / (n - v) * 100}%"></i></div></section>
  <section class="zahlen"><div><b>${S.xp}</b><small>XP gesamt</small></div><div><b>${streak()}</b><small>Tage Streak</small></div><div><b>${besteStreak()}</b><small>Bester Streak</small></div><div><b>${Object.keys(S.fertig).length}</b><small>Lektionen</small></div></section>
  <section><h2>Diese Woche</h2><div class="woche">${woche.map(t => { const x = S.tage[t] || 0, d = new Date(...t.split('-').map((q, i) => i === 1 ? q - 1 : +q)); return `<div><small>${x || ''}</small><i class="${x >= S.ziel ? 'voll' : ''}" style="height:${x ? Math.max(6, x / max * 100) : 2}px"></i><b>${['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][d.getDay()]}</b></div>`; }).join('')}</div></section>
  <section><h2>Tagesziel</h2><div class="schalter drei3">${[[20, 'Locker'], [40, 'Normal'], [60, 'Ehrgeizig']].map(([x, t]) => `<button data-a="ziel:${x}" aria-pressed="${S.ziel === x}">${t}<small>${x} XP</small></button>`).join('')}</div></section>
  <section><h2>Ränge</h2><div class="raenge">${RAENGE.map((q, i) => `<div class="${i <= r ? 'da' : ''}">${zottel('froh', i)}<b>${q[0]}</b><small>ab Level ${q[1]}</small></div>`).join('')}</div></section>
  <section><h2>Abzeichen</h2><div class="abz">${ABZEICHEN.map(a => `<div class="${S.abzeichen[a[0]] ? 'da' : ''}"><i>${S.abzeichen[a[0]] ? ICON.stern : ICON.schloss}</i><span><b>${a[1]}</b><small>${S.abzeichen[a[0]] ? `Geholt am ${datumText(S.abzeichen[a[0]])}` : a[2]}</small></span></div>`).join('')}</div></section>
  <section class="einst"><h2>Einstellungen</h2><button class="zeile" data-a="ton" role="switch" aria-checked="${S.ton}"><span>Töne</span><i class="kipp"></i></button><button class="zeile" data-a="sichern"><span>Fortschritt sichern oder übertragen</span>${ICON.weiter}</button><button class="zeile" data-a="zuruecksetzen"><span>Alles zurücksetzen</span>${ICON.weiter}</button>
  <p class="fein">${!speicherOk ? 'Achtung: Dieser Browser erlaubt kein dauerhaftes Speichern. Nutze die Sicherung.' : syncStatus === 'konto' ? 'Dein Fortschritt ist in deinem Konto gespeichert. Fotos bleiben auf diesem Gerät.' : syncStatus === 'fehler' ? 'Dein Fortschritt ist auf diesem Gerät gespeichert. Die Kontospeicherung klappt gerade nicht.' : 'Dein Fortschritt ist in diesem Browser gespeichert.'}</p><p class="fein">Kammpus ergänzt eine Ausbildung, ersetzt sie aber nicht. Für gewerbliches Haareschneiden gelten eigene Regeln. In Deutschland ist das Friseurhandwerk zulassungspflichtig. Die Ränge sind reine Spielränge.</p></section>`;
}

/* ---------- Rahmen ---------- */
const SEITEN = { lernen, ueben, lexikon, praxis, profil };
window.zeichnen = function(){ haupt.innerHTML = SEITEN[tab](); haupt.className = 'seite-' + tab; $('#nav').innerHTML = TABS.map(([id, n]) => `<button data-a="tab:${id}" ${id === tab ? 'aria-current="page"' : ''}>${ICON[id]}<span>${n}</span>${id === 'ueben' && faellig('ueb').length ? '<em></em>' : ''}</button>`).join(''); fotosLaden(); };
function zuTab(t, spring = true){ tab = t; zeichnen(); if (location.hash.slice(1) !== t) try { history.replaceState(null, '', '#' + t); } catch {} if (spring) haupt.scrollTop = 0; }
addEventListener('hashchange', () => { const t = location.hash.slice(1); if (SEITEN[t] && t !== tab) zuTab(t); });
function neueAbzeichen(){ const n = abzeichenPruefen(); if (n.length) { sichern(); meldung(`Neues Abzeichen: ${n.map(a => a[1]).join(', ')}`); } return n; }

/* ---------- Lektionsablauf ---------- */
/* S.lauf = {typ, ref, q:[uid], i, erst:n (Anzahl ohne Nachholer), gut, xp, falsch:[uid], phase, karte} – überlebt Neuladen */
function starten(typ, ref, q, phase = 'ueb'){ blatt.open && blatt.close(); S.lauf = { typ, ref, q, i:0, erst:q.length, gut:0, xp:0, falsch:[], phase, karte:0, z:Date.now() }; sichern(1); laufZeichnen(); }
function lektionStart(id){ const l = LEKTION[id]; starten(l.boss ? 'boss' : 'lektion', id, auswahl(l), 'intro'); }
function laufAuf(kopfzeile, inhalt, fuss){ lauf.hidden = false; $('#app').inert = true; lauf.innerHTML = `<div class="lkopf">${kopfzeile}</div><div class="linhalt">${inhalt}</div><div class="lfuss">${fuss}</div>`; }
function laufZu(){ lauf.hidden = true; lauf.innerHTML = ''; $('#app').inert = false; clearInterval(blitzUhr); spielStopp(); studioStopp(); ku = null; brummen(false); zeichnen(); }
const leiste = (a, titel = '') => `<button class="rund" data-a="abbruch" aria-label="Runde verlassen">${ICON.kreuz}</button><div class="stange" role="progressbar" aria-label="Fortschritt" aria-valuenow="${Math.round(a)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${a}%"></i></div>${titel}`;
function laufZeichnen(){
  const L = S.lauf; if (!L) return laufZu(); const l = LEKTION[L.ref];
  if (L.phase === 'intro') return intro(L, l);
  if (L.phase === 'ueb') return L.i < L.q.length ? uebungZeigen(L) : (L.phase = l && l.praxis ? 'praxis' : 'ende', sichern(1), laufZeichnen());
  if (L.phase === 'praxis') { laufAuf(leiste(100), `<div class="szene"><h1>Jetzt mit echtem Haar</h1><h2>${l.praxis.titel}</h2><p class="fein">Dauer: ${l.praxis.dauer}</p>${aufgabeText(l.praxis)}</div>`, `<button class="knopf" data-a="praxisweiter">${S.praxis[l.praxis.id] ? 'Weiter' : 'Später üben'}</button>${S.praxis[l.praxis.id] ? '' : `<button class="knopf leise" data-a="praxisjetzt:${l.praxis.id}">Schon gemacht, 15 XP</button>`}`); return; }
  ende(L, l);
}
function intro(L, l){
  if (l.boss) return laufAuf(leiste(0), `<div class="szene boss"><figure class="ubild">${bild(l.bild)}</figure><p class="bossname">${l.kunde}</p><h1>${l.titel}</h1><p class="gross">${l.intro}</p></div>`, '<button class="knopf rot" data-a="introweiter">Schnitt beginnen</button>');
  const n = L.karte, a = l.erklaerung[n - 1], ges = l.erklaerung.length + 1;
  laufAuf(leiste(0), n === 0 ? `<div class="szene merke"><div class="mz">${zottel('froh', rangNr())}</div><h1>${l.titel}</h1><p class="merk">${l.merksatz}</p></div>` : `<div class="szene">${a.b2 ? `<div class="vier n${a.b2.length}">${a.b2.map(b => `<figure>${bild(b)}${b.startsWith('haar:') ? `<figcaption>${b.slice(5)}</figcaption>` : ''}</figure>`).join('')}</div>` : `<figure class="ubild">${bild(a.b)}</figure>`}<h1>${a.t}</h1><p class="gross">${a.p}</p>${a.u ? `<p class="unsicher"><b>Nicht eindeutig</b>${a.u}</p>` : ''}</div>`,
    `${n ? '<button class="knopf leise schmal" data-a="introzurueck" aria-label="Zurück">' + ICON.zurueck + '</button>' : ''}<button class="knopf" data-a="introweiter">${n + 1 < ges ? 'Weiter' : 'Üben'}</button>`);
}
let pruefer = null;
function uebungZeigen(L){
  const u = UEBUNG[L.q[L.i]], nach = L.i >= L.erst, test = L.typ === 'test';
  laufAuf(leiste(L.i / L.q.length * 100), `<div class="uebung">${nach ? '<p class="nochmal">Zweite Chance</p>' : L.typ === 'boss' ? `<p class="nochmal">Schritt ${L.i + 1} von ${L.erst}</p>` : ''}${u.t === 'kunde' ? `<h1>Berate ${u.name}</h1>` : u.t === 'tf' ? `<h1>Stimmt das?</h1><p class="aussage">${u.f}</p>` : `<h1>${u.f}</h1>`}<div class="feld"></div></div>`, `<button class="knopf leise halb" data-a="weissnicht">Weiß ich nicht</button><button class="knopf" id="pruef" data-a="pruefen" disabled>Prüfen</button>`);
  pruefer = ARTEN[u.t](u, lauf.querySelector('.feld'), an => { const b = $('#pruef'); if (b) b.disabled = !an; });
}
const LOB = ['Sauberer Schnitt!', 'Sitzt!', 'Schnipp, richtig!', 'Haargenau!', 'Da steht kein Haar ab!', 'Mein Fell jubelt!', 'Lockerer als jede Locke!', 'Frisch wie ein Fade!', 'Kammtastisch!', 'Du bist ja gemeingefährlich gut!'], TROST = ['Noch nicht ganz.', 'Haarscharf daneben.', 'Verschnitten? Macht nichts.', 'Das wächst sich raus.', 'Ups, Pony ab!', 'So sah ich auch mal aus.', 'Mütze auf, weiter geht’s!'];
function pruefen(aufgeben){
  const L = S.lauf, u = UEBUNG[L.q[L.i]], nach = L.i >= L.erst, r = pruefer(); if (aufgeben) { r.ok = false; if (!r.text && u.t !== 'linie' && u.t !== 'punkt') r.text = ''; }
  merken(u.uid, r.ok, !nach); if (!nach) koennenNeu(u.kap, r.ok);
  if (r.ok) { if (!nach) L.gut++; if (L.typ !== 'test') L.xp += nach ? 1 : 2; if (L.typ === 'wdh') { S.zahl.wdh++; auftragZaehlen('wdh'); } if (u.t === 'kunde') auftragZaehlen('kunde'); auftragZaehlen('richtig'); if (L.typ !== 'test') { L.kombo = (L.kombo || 0) + 1; S.zahl.kombo = Math.max(S.zahl.kombo || 0, L.kombo); auftragZaehlen('kombo', L.kombo, true); if (L.kombo >= 3) L.xp++; } } else { L.kombo = 0; if (!nach) L.falsch.push(u.uid); if (L.typ !== 'test' && !nach) L.q.push(u.uid); }
  if (L.typ === 'test') { L.erg = L.erg || {}; L.erg[u.kap] = (L.erg[u.kap] || 0) + (r.ok ? 1 : 0); }
  L.i++; sichern(1); ton(r.ok ? 'gut' : 'schlecht'); if (!r.ok) navigator.vibrate?.(60);
  lauf.querySelector('.stange i').style.width = L.i / L.q.length * 100 + '%';
  const f = lauf.querySelector('.lfuss'); f.className = 'lfuss urteil ' + (r.ok ? 'gut' : 'schlecht');
  f.innerHTML = `<div role="status"><h2><i class="mini-z">${zottel(r.ok ? 'jubel' : 'hoppla', rangNr())}</i>${ICON[r.ok ? 'haken' : 'kreuz']}${zufallsSpruch(r.ok ? LOB : TROST)}${r.ok && L.kombo >= 3 ? `<em class="kombo">${L.kombo}er-Kombo, +1 XP</em>` : ''}</h2>${r.text ? `<p>${r.text}</p>` : ''}<p>${u.w}</p>${!r.ok && L.typ !== 'test' ? `<p class="klein">${nach ? 'Kommt im Wiederholungstraining wieder.' : 'Kommt am Ende noch einmal.'}</p>` : ''}</div><button class="knopf ${r.ok ? '' : 'rot'}" data-a="laufweiter">Weiter</button>`; f.querySelector('button').focus({ preventScroll:true }); if (r.ok) schnipsel(f, L.kombo >= 3 ? 26 : 12);
}
function ende(L, l){
  if (L.typ === 'test') return testEnde(L);
  const quote = L.erst ? Math.round(L.gut / L.erst * 100) : 100, perfekt = quote === 100, vorRang = rangNr(), vorLv = level(), vorZiel = heute() >= S.ziel;
  if (!L.gezaehlt) { L.bonus = (L.typ === 'boss' ? 25 : L.typ === 'lektion' ? 10 : 5) + (perfekt ? 5 : 0); if (l) { S.fertig[l.id] = { p:Math.max(quote, S.fertig[l.id]?.p || 0), z:Date.now() }; if (perfekt) S.zahl.perfekt++; } xpGeben(L.xp + L.bonus); L.gezaehlt = 1; }
  const neueTricks = L.typ === 'lektion' ? [trickZiehen()] : L.typ === 'boss' ? [trickZiehen(), trickZiehen()] : []; if (l) auftragZaehlen('lektion');
  const abz = abzeichenPruefen(), neuRang = rangNr() > vorRang, neuLv = level() > vorLv; ton('sieg'); const glas = l ? 12 + Math.floor(Math.random() * 14) + (perfekt ? 8 : 0) + (L.typ === 'boss' ? 25 : 0) + (Math.random() < .12 ? 30 : 0) : L.gut; S.geld += glas; S.lauf = null; sichern();
  laufAuf('', `<div class="szene fertig"><div class="regen" aria-hidden="true">${[...Array(18)].map((_, i) => `<i style="left:${i * 5.7}%;animation-delay:${(i * 7 % 11) / 10}s"></i>`).join('')}</div><div class="mz">${zottel('jubel', rangNr())}</div><h1>${L.typ === 'boss' ? 'Boss besiegt!' : perfekt ? 'Fehlerfrei!' : 'Geschafft!'}</h1>
    <div class="zahlen"><div><b>+${L.xp + L.bonus}</b><small>XP</small></div><div><b>${quote} %</b><small>auf Anhieb richtig</small></div><div><b>${streak()}</b><small>${streak() === 1 ? 'Tag' : 'Tage'} Streak</small></div></div>
    ${l ? glasBox(glas) : glas ? `<p class="fein">+${glas} Trinkgeld</p>` : ''}
    ${neuRang ? `<p class="neu">Neuer Rang: ${RAENGE[rangNr()][0]}! Und schau, meine neue Frisur!</p>` : neuLv ? `<p class="neu">Level ${level()} erreicht!</p>` : ''}${!vorZiel && heute() >= S.ziel ? '<p class="neu">Tagesziel geschafft!</p>' : ''}${abz.map(a => `<p class="neu">Abzeichen: ${a[1]}</p>`).join('')}
    ${neueTricks.filter(Boolean).map(t => `<button class="trickband neuer" data-a="trick:${t.id}"><i>${kartenRuecken()}</i><span><small>Neuer Trick, ${STUFEN[t.st]}</small><b>${t.t}</b></span>${ICON.weiter}</button>`).join('')}
    ${l?.karte ? `<article class="zettel"><h3>Deine Lernkarte: ${l.titel}</h3><p class="merk">${l.merksatz}</p><ul>${l.karte.map(p => `<li>${p}</li>`).join('')}</ul></article>` : ''}${l?.boss ? `<article class="zettel"><h3>Dieses Kapitel hast du drauf</h3><ul>${KAPITEL.find(k => k.id === l.kap).lektionen.map(q => `<li>${q.merksatz}</li>`).join('')}</ul></article>` : ''}</div>`, '<button class="knopf" data-a="fertig">Fertig</button>');
}

/* ---------- Weitere Übungsformen ---------- */
function wiederholen(){ let q = faellig('ueb').slice(0, 10); if (q.length < 6) q = [...q, ...mische(Object.keys(S.srs).filter(u => UEBUNG[u] && !q.includes(u))).slice(0, 8 - q.length)]; starten('wdh', null, q); }
function testStart(){ const q = KAPITEL.flatMap(k => mische(k.lektionen.flatMap(l => l.uebungen).filter(u => u.s >= 2 && u.t !== 'kunde')).slice(0, 4).map(u => u.uid)); starten('test', null, q); }
function testEnde(L){ let n = 0; for (const k of KAPITEL) { if ((L.erg?.[k.id] || 0) >= 3) { S.uebersprungen[k.id] = 1; n++; } else break; } if (!L.gezaehlt) xpGeben(10); S.lauf = null; sichern(); ton('sieg'); const nx = naechste();
  laufAuf('', `<div class="szene fertig"><div class="mz">${zottel(n ? 'jubel' : 'froh', rangNr())}</div><h1>${n ? `${mz(n, 'Kapitel', 'Kapitel')} übersprungen` : 'Wir starten vorn'}</h1><p class="gross">${n ? 'Du kannst schon einiges. Die Lektionen bleiben offen, falls du auffrischen willst.' : 'Perfekt, dann bauen wir ein Fundament ohne Löcher. Im Haar wie im Wissen.'}</p>${KAPITEL.map(k => `<div class="balken"><span>${k.titel}</span><b>${L.erg?.[k.id] || 0} von 4</b><div class="stange blau"><i style="width:${(L.erg?.[k.id] || 0) * 25}%"></i></div></div>`).join('')}<p class="fein">Ab 3 von 4 gilt ein Kapitel als gekonnt, solange auch die davor sitzen.</p></div>`, `${nx ? `<button class="knopf" data-a="lektion:${nx}">Weiter mit: ${LEKTION[nx].titel}</button>` : ''}<button class="knopf leise" data-a="fertig">Zum Lernpfad</button>`); }
let kd = null;
function kartenWahl(){ const f = faellig('karte').length; blattAuf(`<h2>Karteikarten</h2><p>Erst selbst überlegen, dann umdrehen. So bleibt es hängen.</p>${f ? `<button class="knopf" data-a="kartenstart:faellig">${mz(f, 'fällige Karte', 'fällige Karten')}</button>` : ''}<div class="kacheln eng">${Object.entries(ARTEN_LEX).map(([a, n]) => `<button class="kachel" data-a="kartenstart:${a}"><span><b>${n}</b><small>${LEXIKON.filter(e => !a || e.art === a).length} Karten</small></span></button>`).join('')}</div>`); }
function kartenStart(a){ blatt.close(); const l = a === 'faellig' ? faellig('karte').map(u => LEXIKON.find(e => 'x:' + e.id === u)).filter(Boolean) : mische(LEXIKON.filter(e => !a || e.art === a)); kd = { l:l.slice(0, 12), i:0, gut:0, auf:false }; karteZeigen(); }
function karteZeigen(){ const e = kd.l[kd.i]; if (!e) { const xp = kd.gut; xpGeben(xp); sichern(); ton('sieg'); laufAuf('', `<div class="szene fertig"><div class="mz">${zottel('jubel', rangNr())}</div><h1>Stapel durch!</h1><p class="gross">${kd.gut} von ${kd.l.length} gewusst. Der Rest kommt bald wieder.</p>${xp ? `<p class="neu">+${xp} XP</p>` : ''}</div>`, '<button class="knopf" data-a="fertig">Fertig</button>'); neueAbzeichen(); return; }
  laufAuf(leiste(kd.i / kd.l.length * 100), `<button class="kartei ${kd.auf ? 'auf' : ''}" data-a="drehen">${kd.auf ? `${e.bild ? `<figure>${bild(e.bild)}</figure>` : ''}<h2>${e.b}</h2><p>${e.d}</p>` : `<small>${ARTEN_LEX[e.art]}</small><h1>${e.b}</h1><p>Was bedeutet das? Sag es laut, dann tippe.</p>`}</button>`, kd.auf ? '<button class="knopf rot" data-a="karte:0">Noch unsicher</button><button class="knopf" data-a="karte:1">Gewusst</button>' : '<button class="knopf" data-a="drehen">Umdrehen</button>'); }
let blitzUhr = 0, bz = null;
function blitzStart(){ bz = { n:0, zeit:45 }; blitzFrage(); clearInterval(blitzUhr); blitzUhr = setInterval(() => { bz.zeit--; const z = $('#zeit'); if (z) { z.textContent = bz.zeit; lauf.querySelector('.stange i').style.width = bz.zeit / 45 * 100 + '%'; } if (bz.zeit <= 0) blitzEnde(); }, 1000); }
function blitzFrage(){ const alle = Object.keys(TYPEN), schwer = bz.n >= 6; bz.r = zufallsSpruch(alle.filter(t => t !== bz.r)); const o = mische([bz.r, ...mische(alle.filter(t => schwer ? t !== bz.r && Math.abs(alle.indexOf(t) - alle.indexOf(bz.r)) < 5 : t[0] !== bz.r[0])).slice(0, 3)]);
  laufAuf(leiste(bz.zeit / 45 * 100, `<b class="uhr" id="zeit">${bz.zeit}</b>`), `<div class="uebung blitz"><h1>Welcher Typ ist das?</h1><figure class="ubild">${bild('haar:' + bz.r)}</figure><div class="blitzwahl">${o.map(t => `<button class="wahl" data-a="bl:${t}">${t}</button>`).join('')}</div></div>`, `<p class="stand">${bz.n} richtig</p>`); }
function blitzEnde(){ clearInterval(blitzUhr); const neu = bz.n > S.zahl.blitz, xp = Math.min(15, bz.n); S.zahl.blitz = Math.max(S.zahl.blitz, bz.n); auftragZaehlen('blitz', bz.n, true); xpGeben(xp); sichern(); ton('sieg'); laufAuf('', `<div class="szene fertig"><div class="mz">${zottel(bz.n > 4 ? 'jubel' : 'hoppla', rangNr())}</div><h1>${bz.n} richtig</h1><p class="gross">${neu && bz.n ? 'Neuer Rekord! Deine Augen haben Lockenstäbe.' : `Dein Rekord: ${S.zahl.blitz}`}</p>${xp ? `<p class="neu">+${xp} XP</p>` : ''}</div>`, '<button class="knopf" data-a="blitz">Noch mal</button><button class="knopf leise" data-a="fertig">Fertig</button>'); neueAbzeichen(); }

/* ---------- Aktionen ---------- */
const AKTION = {
  schnipp:schnippStart, schnapp, rush:rushStart, gib, laden:ladenAuf, kaufen, kitzeln, glas:glasTipp,
  ...STUDIO_AKTION, ...KARRIERE_AKTION,
  tricks:tricksAuf, trick:id => { const t = TRICKS.find(x => x.id === id); blattAuf(trickKarte(t) + `${lauf.hidden ? '<button class="knopf" data-a="tricks">Zur Trickkiste</button>' : '<button class="knopf" data-a="blattzu">Verstanden</button>'}<p class="fein">Die Frage zum Trick kommt ab morgen im Wiederholungstraining.</p>`); },
  trickzu:st => meldung(`${STUFEN[st]}er Trick, noch geheim. Hol ihn dir mit Lektionen, Tagesaufträgen oder dem Trick des Tages.`),
  tagestrick:() => { if (S.tricktag === tag()) return tricksAuf(); S.tricktag = tag(); const t = trickZiehen(); if (!t) xpGeben(10); sichern(); ton('sieg'); zeichnen(); if (t) AKTION.trick(t.id); else { tricksAuf(); meldung('Du hast schon alle Tricks. Dafür gibt es 10 XP.'); } neueAbzeichen(); },
  auftrag:k => { const z = AUFTRAG_ZIEL[k]; if (z === 'weiter') { const n = naechste(); if (S.lauf) AKTION.fortsetzen(); else if (n) AKTION.lektion(n); else wiederholen(); } else if (z === 'wdhauf') wiederholen(); else AKTION[z](); },
  simwahl:() => { if (!lauf.hidden) laufZu(); simWahl(); }, simstart:simStart, simauf:x => { sim.auf = +x; simZeigen(); }, simhebel:() => { sim.offen = !sim.offen; simZeigen(); }, simziel:() => { sim.ziel = !sim.ziel; simZeigen(); }, simneu:() => { simNeu(sim.m); simZeigen(); }, simzurueck:() => { if (lauf.querySelector('.urteil')) return; const a = sim.alt.pop(); if (a) { sim.L = a; simMalen(); } else meldung('Es gibt nichts zurückzunehmen.'); }, simfertig:simFertig, simweiter:() => simZeigen(),
  tab:zuTab, blattzu:() => blatt.close(),
  lektion:id => { const l = LEKTION[id]; if (!istOffen(id)) { const vor = LEKTION[naechste()]; return blattAuf(`<div class="mz">${zottel('hoppla', rangNr())}</div><h2>Noch gesperrt</h2><p class="gross">Die Lektionen bauen aufeinander auf. Als Nächstes ist „${vor.titel}“ dran.</p><button class="knopf" data-a="lektion:${vor.id}">Dorthin</button><button class="knopf leise" data-a="test">Per Einstufungstest springen</button>`); }
    if (S.lauf) return blattAuf(`<h2>Du hast noch eine offene Runde</h2><button class="knopf" data-a="fortsetzen">Fortsetzen</button><button class="knopf leise" data-a="neustart:${id}">Verwerfen und „${l.titel}“ starten</button>`); lektionStart(id); },
  neustart:lektionStart, fortsetzen:() => { blatt.open && blatt.close(); laufZeichnen(); },
  vorschau:i => { const v = VORSCHAU[i], b = LEXIKON.filter(e => e.k === +i + 1 + KAPITEL.length); blattAuf(`<h2>Kapitel ${+i + 1 + KAPITEL.length}: ${v[0]}</h2><figure class="ubild">${bild(v[2])}</figure><p class="gross">${v[1]}</p><p class="fein">Die Lektionen dazu sind noch in Arbeit.${b.length ? ' Diese Begriffe kannst du schon nachlesen:' : ''}</p><div class="filter um">${b.map(e => `<button data-a="begriff:${e.id}">${e.b}</button>`).join('')}</div>`); },
  introweiter:() => { const L = S.lauf, l = LEKTION[L.ref]; if (l.boss || L.karte >= l.erklaerung.length) L.phase = 'ueb'; else L.karte++; sichern(1); laufZeichnen(); }, introzurueck:() => { S.lauf.karte--; laufZeichnen(); },
  pruefen:() => pruefen(false), weissnicht:() => pruefen(true), laufweiter:laufZeichnen,
  abbruch:() => { if (S.lauf) blattAuf(`<div class="mz">${zottel('hoppla', rangNr())}</div><h2>Schon gehen?</h2><p class="gross">Ich merke mir, wo du bist. Du kannst später weitermachen.</p><button class="knopf" data-a="blattzu">Weiterlernen</button><button class="knopf leise" data-a="pause">Pause machen</button>`); else laufZu(); },
  pause:() => { blatt.close(); laufZu(); }, fertig:laufZu,
  praxisweiter:() => { S.lauf.phase = 'ende'; laufZeichnen(); }, praxisjetzt:id => { S.praxis[id] = tag(); S.lauf.xp += 15; S.lauf.phase = 'ende'; laufZeichnen(); },
  wdh:wiederholen, test:testStart, karten:kartenWahl, kartenstart:kartenStart, blitz:blitzStart, drehen:() => { kd.auf = !kd.auf; ton('schnipp'); karteZeigen(); },
  karte:j => { const e = kd.l[kd.i]; merken('x:' + e.id, j === '1'); if (j === '1') kd.gut++; S.zahl.karten++; auftragZaehlen('karten'); kd.i++; kd.auf = false; sichern(); karteZeigen(); },
  bl:t => { const ok = t === bz.r; lauf.querySelectorAll('.blitzwahl button').forEach(b => { b.disabled = true; if (b.textContent === bz.r) b.classList.add('richtig'); else if (b.textContent === t) b.classList.add('falsch'); }); if (ok) bz.n++; ton(ok ? 'gut' : 'schlecht'); const lauft = bz; setTimeout(() => { if (bz === lauft && bz.zeit > 0 && !lauf.hidden) blitzFrage(); }, ok ? 260 : 1100); },
  kunden:() => starten('kunden', null, mische(Object.values(UEBUNG).filter(u => u.t === 'kunde')).slice(0, 3).map(u => u.uid)),
  auge:() => { const alle = Object.values(UEBUNG).filter(u => ['linie', 'punkt', 'aufsatz', 'bildwahl'].includes(u.t) && istOffen(LEKTION[u.uid.split('-')[0]].id)); starten('auge', null, mische(alle).slice(0, 7).map(u => u.uid)); },
  lexteil:t => { lexTeil = t; zeichnen(); haupt.scrollTop = 0; }, lexart:a => { lexArt = a; haupt.querySelectorAll('[data-a^="lexart:"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === 'lexart:' + a)); $('#lexliste').innerHTML = lexListe(); }, begriff:begriffAuf,
  kartemerken:id => { if (!S.srs['x:' + id]) { S.srs['x:' + id] = { f:0, d:tag(), z:Date.now() }; sichern(); } blatt.close(); meldung('Liegt in deinen Karteikarten unter „Üben“.'); },
  praxteil:t => { praxTeil = t; zeichnen(); haupt.scrollTop = 0; }, aufgabe:aufgabeAuf, erledigt:id => { if (!S.praxis[id]) { S.praxis[id] = tag(); xpGeben(15); sichern(); ton('sieg'); } blatt.close(); meldung('+15 XP. Echte Haare zählen doppelt, zumindest fürs Gefühl.'); zeichnen(); setTimeout(neueAbzeichen, 1800); },
  neu:id => { const a = id && aufgaben().find(x => x.id === id), alt = S.entwurf && !S.entwurf.id && !id ? S.entwurf : null; eintragFormular(alt || { titel:a ? a.titel : '', tag:tag(), notiz:'', werte:{} }); }, eintrag:eintragAuf, bearbeiten:id => eintragFormular({ id, ...structuredClone(S.tagebuch[id]) }),
  loeschen:id => blattAuf(`<h2>Eintrag löschen?</h2><p class="gross">„${esc(S.tagebuch[id].titel)}“ und die Fotos dazu sind dann endgültig weg.</p><button class="knopf rot" data-a="loeschenja:${esc(id)}">Endgültig löschen</button><button class="knopf leise" data-a="blattzu">Behalten</button>`),
  loeschenja:id => { const e = S.tagebuch[id]; for (const f of [e.vorher, e.nachher]) if (f) FOTO.weg(f).catch(() => {}); S.tagebuch[id] = { weg:1, z:Date.now() }; sichern(); blatt.close(); zeichnen(); },
  ziel:x => { S.ziel = +x; sichern(); zeichnen(); }, ton:() => { S.ton = !S.ton; sichern(); ton('gut'); zeichnen(); },
  sichern:() => blattAuf(`<h2>Fortschritt sichern</h2><p>Kopiere diesen Text und bewahre ihn auf. Auf einem anderen Gerät fügst du ihn hier ein. Fotos sind nicht enthalten.</p><textarea id="sicherung" rows="5" aria-label="Sicherungstext">${esc(JSON.stringify({ ...S, lauf:null, entwurf:null }))}</textarea><button class="knopf" data-a="kopieren">Text kopieren</button><button class="knopf leise" data-a="einlesen">Eingefügten Text laden</button><p class="fein">Beim Laden wird der jetzige Stand mit dem eingefügten zusammengeführt.</p>`),
  kopieren:async () => { const t = $('#sicherung'); try { await navigator.clipboard.writeText(t.value); meldung('Kopiert.'); } catch { t.focus(); t.select(); meldung('Text ist markiert. Bitte von Hand kopieren.'); } },
  einlesen:() => { try { const n = JSON.parse($('#sicherung').value); if (n.v !== 1 || typeof n.xp !== 'number' || typeof n.fertig !== 'object') throw 0; const sauber = LEER(); for (const k in sauber) if (n[k] !== undefined && n[k] !== null && typeof n[k] === typeof sauber[k]) sauber[k] = n[k]; sauber.gen = S.gen; sauber.stand = S.stand + 1; S = verschmelzen(S, sauber); sichern(); blatt.close(); zeichnen(); meldung('Fortschritt geladen.'); } catch { meldung('Das ist kein gültiger Sicherungstext.'); } },
  zuruecksetzen:() => blattAuf(`<div class="mz">${zottel('hoppla', rangNr())}</div><h2>Wirklich alles auf null?</h2><p class="gross">XP, Streak, Tagebuch und Fotos werden gelöscht. Das lässt sich nicht rückgängig machen.</p><button class="knopf rot" data-a="nullen">Alles löschen</button><button class="knopf leise" data-a="blattzu">Lieber nicht</button>`),
  nullen:() => { const g = S.gen + 1; S = { ...LEER(), gen:g }; FOTO.leeren().catch(() => {}); sichern(); blatt.close(); zuTab('lernen'); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [, n, arg] = b.dataset.a.match(/^([^:]+):?(.*)$/); AKTION[n](arg); });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'buchform') eintragSpeichern(); });
document.addEventListener('input', e => { const t = e.target; if (t.id === 'lexsuche') { lexSuche = t.value; $('#lexliste').innerHTML = lexListe(); } else if (t.type === 'range') t.parentNode.style.setProperty('--x', t.value + '%'); else if (t.closest('#buchform') && t.type !== 'file') { formularLesen(); sichern(1); } });
document.addEventListener('change', async e => { const t = e.target; if (t.type !== 'file' || !t.files[0]) return; const sp = t.nextElementSibling; try { const b = await FOTO.klein(t.files[0]); entwurfFotos[t.dataset.art] = b; const i = new Image(); i.alt = t.dataset.art; i.src = URL.createObjectURL(b); sp.replaceChildren(i); } catch { meldung('Dieses Bild kann ich nicht öffnen. Versuch es mit JPG oder PNG.'); } t.value = ''; });

inhalteLaden(); auftraege();
if (S.lauf && (S.lauf.q.some(u => !UEBUNG[u]) || Date.now() - S.lauf.z > 3 * 864e5)) S.lauf = null;
if (SEITEN[location.hash.slice(1)]) tab = location.hash.slice(1);
zeichnen(); syncStart();
