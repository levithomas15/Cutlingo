/* Aufruf: node tests/pruefen.js [ordner-für-screenshots]
   1. prüft alle Inhalte, 2. spielt im echten Browser jede Übung richtig und falsch durch und bedient alle Bereiche. */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
/* Ohne TEIL starten fünf unabhängige Prozesse gleichzeitig: drei Übungsblöcke der Gesamtablauf und die Kontospeicherung. */
const TEIL = process.env.TEIL;
if (!TEIL) { const { spawn } = require('child_process'); Promise.all(['0', '1', '2', 'ablauf', 'sync'].map(t => new Promise(j => spawn(process.execPath, [__filename, ...process.argv.slice(2)], { env:{ ...process.env, TEIL:t }, stdio:'inherit' }).on('close', j)))).then(c => process.exit(c.some(Boolean) ? 1 : 0)); return; }
const wurzel = path.join(__dirname, '..'), aus = process.argv[2]; let fehler = 0, ok = 0;
const soll = (b, t) => { if (b) ok++; else { fehler++; console.log('FEHLER:', t); } };
const typ = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css' };
const server = http.createServer((q, r) => { const p = path.join(wurzel, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(p, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type':typ[path.extname(p)] || 'text/plain' }); r.end(d); }); });
(async () => {
  await new Promise(j => server.listen(0, j)); const url = `http://localhost:${server.address().port}/`;
  const b = await chromium.launch(), ctx = await b.newContext({ viewport:{ width:390, height:844 }, hasTouch:true, reducedMotion:'reduce' }), p = await ctx.newPage(); const js = [];
  p.on('pageerror', e => js.push(e.message)); p.on('console', m => m.type() === 'error' && !/fonts|ERR_|Failed to load/.test(m.text()) && js.push(m.text()));
  let n = 0; const bildschirm = async t => aus && p.screenshot({ path:path.join(aus, `${TEIL}-${String(++n).padStart(2, '0')}-${t}.png`) });
  const breit = async t => soll(await p.evaluate(() => [document.documentElement, haupt, lauf.querySelector('.linhalt'), blatt].every(e => !e || e.scrollWidth <= e.clientWidth + 1)), 'zu breit: ' + t);
  const klick = s => p.locator(s).first().click();
  await p.goto(url); await p.evaluate(() => document.fonts.ready); await bildschirm('start'); await breit('start');

  /* --- Inhalte --- */
  const inhalt = await p.evaluate(() => { const f = []; const bi = (b, w) => { try { if (!bild(b).startsWith('<svg') || /undefined|NaN/.test(bild(b))) f.push(`Bild ${b} (${w})`); } catch (e) { f.push(`Bild ${b} (${w}): ${e.message}`); } };
    for (const l of Object.values(LEKTION)) { if (l.uebungen.length < 7) f.push(l.id + ' zu kurz'); if (!l.praxis) f.push(l.id + ' ohne Praxis'); if (!l.boss) { if (!l.merksatz || !l.karte?.length) f.push(l.id + ' unvollständig'); l.erklaerung.forEach(e => (e.b2 || [e.b]).forEach(b => bi(b, l.id))); if (new Set(l.uebungen.map(u => u.t)).size < 4) f.push(l.id + ' zu wenig Abwechslung'); } else bi(l.bild, l.id); }
    for (const u of Object.values(UEBUNG)) { if (!ARTEN[u.t]) f.push(u.uid + ' Art'); if (!u.w) f.push(u.uid + ' ohne Begründung'); if (u.b) bi(u.b, u.uid); if (u.t === 'bildwahl') u.o.forEach(o => bi(o[0], u.uid)); for (const o of u.t === 'mc' || u.t === 'bildwahl' ? u.o.slice(1) : []) if (!o[1]) f.push(u.uid + ' Option ohne Grund'); if (u.q) for (const q of u.q) for (const o of q.o.slice(1)) if (!o[1]) f.push(u.uid + ' Option ohne Grund'); if (u.t === 'luecke' && u.satz.split('___').length - 1 !== u.o.length) f.push(u.uid + ' Lücken'); if (u.t === 'aufsatz' && !AUFSAETZE.some(a => a[0] === u.r)) f.push(u.uid + ' Aufsatz'); }
    LEXIKON.forEach(e => e.bild && bi(e.bild, e.id)); if (new Set(LEXIKON.map(e => e.id)).size !== LEXIKON.length) f.push('Lexikon-ID doppelt'); VORSCHAU.forEach(v => bi(v[2], v[0]));
    const t = JSON.stringify([KAPITEL, LEXIKON, KUNDEN]).match(/lorem|todo|platzhalter|undefined/i); if (t) f.push('Platzhalter: ' + t[0]); return { f, u:Object.keys(UEBUNG).length, l:LEXIKON.length }; });
  inhalt.f.forEach(t => soll(false, t)); console.log(`${inhalt.u} Übungen, ${inhalt.l} Lexikoneinträge geprüft`);

  /* --- Eine Übung mit echten Klicks und Gesten beantworten --- */
  async function antworte(richtig){
    const u = await p.evaluate(() => { const u = UEBUNG[S.lauf.q[S.lauf.i]]; return JSON.parse(JSON.stringify(u)); }), feld = p.locator('#lauf .feld');
    const wahl = (r, t) => r.locator('.wahl', { has:p.locator(`span:text-is(${JSON.stringify(t)})`) }).first();
    const xy = async (x, y) => p.evaluate(([x, y]) => { const s = lauf.querySelector('.feld svg'); s.scrollIntoView({ block:'center' }); const q = new DOMPoint(x, y).matrixTransform(s.getScreenCTM()); return [q.x, q.y]; }, [x, y]);
    if (u.t === 'mc') await wahl(feld, u.o[richtig ? 0 : 1][0]).click();
    else if (u.t === 'bildwahl') { const i = await p.evaluate(([o, r]) => [...lauf.querySelectorAll('.wahl')].findIndex(b => b.querySelector('svg').outerHTML.length === el$(bild(o[r ? 0 : 1][0])).outerHTML.length), [u.o, richtig]); await feld.locator('.wahl').nth(i).click(); }
    else if (u.t === 'tf') await feld.locator('.wahl').nth(u.r === richtig ? 0 : 1).click();
    else if (u.t === 'mehr') for (const t of richtig ? u.ja : [u.nein[0][0]]) await wahl(feld, t).click();
    else if (u.t === 'paare') { if (!richtig) for (let k = 0; k < 2; k++) { await feld.locator('.paare>div:first-child [data-i="0"]').click(); await feld.locator('.paare>div:last-child [data-i="1"]').click(); await p.waitForTimeout(20); } for (let i = 0; i < u.p.length; i++) { await feld.locator(`.paare>div:first-child [data-i="${i}"]`).click(); await feld.locator(`.paare>div:last-child [data-i="${i}"]`).click(); } }
    else if (u.t === 'luecke') for (const t of richtig ? u.o : [...u.x, ...u.o].slice(0, u.o.length)) await feld.locator('.wort', { hasText:t }).filter({ hasText:new RegExp('^' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }).click();
    else if (u.t === 'folge') { const N = u.o.length; const soll2 = [...Array(N).keys()]; if (!richtig) soll2.reverse(); for (let ziel = 0; ziel < N; ziel++) for (let v = 0; v < N; v++) { const an = await p.evaluate(i => [...lauf.querySelectorAll('.folge li')].findIndex(l => +l.dataset.i === i), soll2[ziel]); if (an <= ziel) break; const li = feld.locator('.folge li'); await li.nth(ziel).scrollIntoViewIfNeeded(); await li.nth(an).scrollIntoViewIfNeeded(); const a = await li.nth(an).boundingBox(), z = await li.nth(ziel).boundingBox(); await p.mouse.move(a.x + 60, a.y + a.height / 2); await p.mouse.down(); await p.mouse.move(a.x + 60, z.y + z.height / 2 - 4, { steps:14 }); await p.mouse.up(); } }
    else if (u.t === 'punkt') { const q = richtig ? u.z[0] : u.falsch[0]; await p.mouse.click(...await xy(q[0], q[1])); }
    else if (u.t === 'linie') { const [a, c, d, e] = richtig ? u.z : [u.z[2], u.z[3], u.z[0] + 60, u.z[1] - 60]; const A = await xy(a, c), B2 = await xy(d, e); await p.mouse.move(...A); await p.mouse.down(); await p.mouse.move(...B2, { steps:8 }); await p.mouse.up(); }
    else if (u.t === 'aufsatz') await feld.locator(`[data-mm="${richtig ? u.r : 25}"]`).click();
    else if (u.t === 'kunde') for (let i = 0; i < u.q.length; i++) { await wahl(feld, u.q[i].o[richtig ? 0 : 1][0]).click(); if (i < u.q.length - 1) await feld.getByText('Nächste Frage').click(); }
    await breit(u.uid); if (aus && !gesehen.has(u.t)) { gesehen.add(u.t); await bildschirm('ueb-' + u.t); }
    await klick('#pruef'); const erg = await p.locator('.urteil').getAttribute('class'); soll(erg.includes(richtig ? 'gut' : 'schlecht'), `${u.uid} (${u.t}) wertet ${richtig ? 'richtig' : 'falsch'} nicht als ${richtig ? 'richtig' : 'falsch'}`); await breit(u.uid + ' Urteil');
    return u; }
  const gesehen = new Set();
  if (TEIL === 'sync') { // zwei Geräte teilen sich eine nachgebaute Konto-Datenbank
    let wolke = null; const geraet = async () => { const c = await b.newContext(), s = await c.newPage(); s.on('pageerror', e => js.push(e.message)); await s.exposeFunction('wLesen', () => wolke); await s.exposeFunction('wSchreiben', x => { wolke = x; });
      await s.addInitScript(() => { window.claude = { use:async n => n === 'user' ? { id:async () => 'u1' } : { doc:() => ({ get:async () => { const w = await wLesen(); return { exists:!!w, metadata:{ fromCache:false }, data:() => w }; }, set:x => wSchreiben(x) }) } }; }); await s.goto(url); await s.waitForFunction(() => syncStatus === 'konto'); return s; };
    const g1 = await geraet(); await g1.evaluate(async () => { S.fertig.k1l1 = { p:90, z:5 }; xpGeben(33); sichern(1); await syncJetzt(); });
    const g2 = await geraet(); soll(await g2.evaluate(() => S.xp === 33 && istFertig('k1l1')), 'Zweites Gerät bekommt Fortschritt'); await g2.evaluate(async () => { AKTION.nullen(); await syncJetzt(); });
    const g3 = await geraet(); soll(await g3.evaluate(() => S.xp === 0 && S.gen === 1), 'Zurücksetzen gilt überall'); await g1.reload(); await g1.waitForFunction(() => syncStatus === 'konto'); soll(await g1.evaluate(() => S.xp === 0), 'Altes Gerät belebt Gelöschtes nicht wieder');
  } else if (TEIL !== 'ablauf') {
  /* jede Übung einmal richtig, einmal falsch */
  for (const uid of (await p.evaluate(() => Object.keys(UEBUNG))).filter((_, i) => i % 3 === +TEIL)) for (const r of [true, false]) { try { await p.evaluate(x => { S = LEER(); S.ton = false; starten('wdh', null, [x]); }, uid); await antworte(r); } catch (e) { soll(false, `${uid} ${r}: ${e.message.split('\n')[0]}`); } }

  } else {
  /* --- Echter Ablauf ab null --- */
  await p.evaluate(() => { localStorage.clear(); S = LEER(); S.ton = false; sichern(1); laufZu(); });
  await klick('.start .knopf'); await bildschirm('intro'); await klick('[data-a=introweiter]'); await bildschirm('erklaerung'); while (await p.evaluate(() => S.lauf.phase === 'intro')) await klick('[data-a=introweiter]');
  let ersterFehler = true; while (await p.evaluate(() => S.lauf.phase === 'ueb' && S.lauf.i < S.lauf.q.length)) { await antworte(!ersterFehler); if (ersterFehler) await bildschirm('urteil-falsch'); ersterFehler = false; await klick('[data-a=laufweiter]'); if (await p.evaluate(() => S.lauf.i === 3)) { await p.reload(); await klick('[data-a=fortsetzen]'); soll(await p.evaluate(() => S.lauf.i === 3), 'Lauf überlebt Neuladen'); } }
  await bildschirm('praxis'); await klick('[data-a=praxisweiter]'); await bildschirm('ende'); const nach = await p.evaluate(() => ({ xp:S.xp, st:streak(), f:istFertig('k1l1'), o:istOffen('k1l2'), z:istOffen('k1l3') })); soll(nach.xp > 15 && nach.st === 1 && nach.f && nach.o && !nach.z, 'Lektionsabschluss ' + JSON.stringify(nach));
  await klick('[data-a=fertig]'); await p.reload(); soll(await p.evaluate(x => S.xp === x, nach.xp), 'XP gespeichert');
  /* Gesperrt, Vorschau */
  await klick('[data-a="lektion:k2l1"]'); soll(await p.locator('#blatt').innerText().then(t => t.includes('gesperrt')), 'Sperrhinweis'); await klick('#blatt .zu'); await klick('[data-a="vorschau:2"]'); await bildschirm('vorschau'); await breit('vorschau'); await klick('#blatt .zu');
  await p.evaluate(() => haupt.scrollTop = 330); await bildschirm('pfad');
  /* Boss komplett */
  await p.evaluate(() => { S.fertig = { k1l1:{ p:100, z:1 }, k1l2:{ p:100, z:1 }, k1l3:{ p:100, z:1 } }; zeichnen(); }); await klick('[data-a="lektion:k1b"]'); await bildschirm('boss'); await klick('[data-a=introweiter]'); while (await p.evaluate(() => S.lauf.i < S.lauf.q.length)) { await antworte(true); await klick('[data-a=laufweiter]'); } await klick('[data-a^=praxisjetzt]'); await bildschirm('boss-ende'); soll(await p.evaluate(() => istFertig('k1b') && !!S.abzeichen.boss1 && istOffen('k2l1')), 'Boss schaltet Kapitel 2 frei'); await klick('[data-a=fertig]');
  /* Einstufung */
  await klick('[data-a="tab:ueben"]'); await bildschirm('ueben'); await breit('ueben'); await klick('.kachel[data-a=test]'); while (await p.evaluate(() => S.lauf && S.lauf.i < S.lauf.q.length)) { await antworte(true); await klick('[data-a=laufweiter]'); } await bildschirm('test-ende'); soll(await p.evaluate(() => Object.keys(S.uebersprungen).length === 3), 'Einstufung'); await klick('[data-a=fertig]');
  /* Karten, Blitz, Kunden, Auge */
  await klick('[data-a=karten]'); await klick('[data-a="kartenstart:schnitt"]'); await bildschirm('karte'); for (let i = 0; i < 12; i++) { await klick('.lfuss [data-a=drehen]'); if (i === 1) await bildschirm('karte-auf'); await breit('karte'); await klick(`[data-a="karte:${i % 2}"]`); } await klick('[data-a=fertig]');
  await klick('[data-a=blitz]'); for (let i = 0; i < 4; i++) { const r = await p.evaluate(() => bz.r); if (!i) await bildschirm('blitz'); await klick(`[data-a="bl:${r}"]`); await p.waitForTimeout(330); } soll(await p.evaluate(() => bz.n === 4), 'Blitz zählt'); await p.evaluate(() => { bz.zeit = 1; }); await p.waitForTimeout(1200); soll(await p.evaluate(() => S.zahl.blitz === 4), 'Blitzrekord'); await klick('[data-a=fertig]');
  for (const a of ['kunden', 'auge', 'wdh']) { await klick(`.seite-ueben [data-a=${a}]`); await antworte(true); await klick('[data-a=laufweiter]'); await klick('[data-a=abbruch]'); if (a === 'auge') await bildschirm('abbruch'); await klick('[data-a=pause]'); await p.evaluate(() => { S.lauf = null; zeichnen(); }); }
  /* Lexikon */
  await klick('[data-a="tab:lexikon"]'); await bildschirm('lexikon'); await breit('lexikon'); await p.fill('#lexsuche', 'porös'); soll(await p.locator('.eintrag').count() > 0, 'Suche porös'); await p.fill('#lexsuche', 'fade'); soll(await p.locator('.eintrag').count() >= 4, 'Suche Fade'); await p.fill('#lexsuche', '<img src=x>'); soll(await p.locator('.leer').count() === 1, 'Suche leer'); await p.fill('#lexsuche', ''); for (const f of ['typ', 'werkzeug', 'schnitt', '']) await klick(`[data-a="lexart:${f}"]`); await klick('[data-a="begriff:typ4"]'); await bildschirm('begriff'); await breit('begriff'); await klick('[data-a^=kartemerken]'); await klick('[data-a="lexteil:zettel"]'); await bildschirm('zettel'); await breit('zettel');
  /* Praxis und Tagebuch */
  await klick('[data-a="tab:praxis"]'); await bildschirm('aufgaben'); await klick('[data-a="aufgabe:p11"]'); await bildschirm('aufgabe'); await klick('[data-a^=erledigt]'); await klick('[data-a="praxteil:buch"]'); await klick('[data-a=neu]'); await p.fill('#b-titel', '<b>Test</b> Bob'); const png = await p.locator('body').screenshot(); for (const a of ['vorher', 'nachher']) { await p.setInputFiles(`[data-art=${a}]`, { name:a + '.png', mimeType:'image/png', buffer:png }); await p.waitForSelector(`[data-art=${a}]+span img`); } await p.locator('[name=w0][value="2"]').check({ force:true }); await p.fill('#b-notiz', 'Mehr Zug'); await bildschirm('formular'); await breit('formular'); await klick('#buchform .knopf'); await p.waitForSelector('.tagebuch img'); soll(await p.locator('.tagebuch b').innerText() === '<b>Test</b> Bob', 'HTML wird als Text gezeigt'); await p.reload(); await klick('[data-a="praxteil:buch"]'); await klick('.tagebuch'); await p.waitForSelector('.vergleich .vor img'); await bildschirm('vergleich'); await klick('[data-a^=bearbeiten]'); await p.fill('#b-titel', 'Bob 2'); await klick('#buchform .knopf'); await p.waitForSelector('.tagebuch b:text("Bob 2")'); await klick('.tagebuch'); await klick('[data-a^=loeschen]'); await klick('[data-a^=loeschenja]'); soll(await p.locator('.tagebuch').count() === 0, 'Eintrag gelöscht');
  /* Profil */
  await klick('[data-a="tab:profil"]'); await bildschirm('profil'); await breit('profil'); await klick('[data-a="ziel:60"]'); await klick('[data-a=ton]'); await klick('[data-a=ton]'); await klick('[data-a=sichern]'); const text = await p.inputValue('#sicherung'); await klick('#blatt .zu'); await klick('[data-a=zuruecksetzen]'); await klick('[data-a=nullen]'); soll(await p.evaluate(() => S.xp === 0), 'Zurücksetzen'); await klick('[data-a="tab:profil"]'); await klick('[data-a=sichern]'); await p.fill('#sicherung', 'Quatsch'); await klick('[data-a=einlesen]'); await p.fill('#sicherung', text); await klick('[data-a=einlesen]'); soll(await p.evaluate(() => S.xp > 50 && S.ziel === 60), 'Sicherung laden');
  /* Logik */
  const lg = await p.evaluate(() => { const r = []; S = LEER(); S.tage = { [tag(-1)]:5, [tag(-2)]:5, [tag(-4)]:5 }; r.push(streak() === 2, besteStreak() === 2); S.tage[tag()] = 3; r.push(streak() === 3); merken('k1l1-a', true, true); r.push(S.srs['k1l1-a'].d === tag(3)); merken('k1l1-a', false); r.push(S.srs['k1l1-a'].d === tag() && faellig('ueb').length === 1); r.push(level(0) === 1, level(59) === 1, level(60) === 2, level(360) === 4, level(359) === 3); S.koennen.k1 = .95; const hoch = auswahl(LEKTION.k1l1); S.koennen.k1 = .3; const tief = auswahl(LEKTION.k1l1); r.push(hoch.length === 6, tief.every(u => UEBUNG[u].s < 3)); const a = LEER(), c = LEER(); a.xp = 50; a.tage = { x:5 }; c.xp = 30; c.tage = { y:3 }; c.fertig = { k1l1:{ p:90, z:1 } }; const m = verschmelzen(a, c); r.push(m.xp === 50 && m.tage.x === 5 && m.tage.y === 3 && !!m.fertig.k1l1); c.gen = 1; r.push(verschmelzen(a, c).xp === 30); return r; }); lg.forEach((x, i) => soll(x, 'Logik ' + i));
  /* Breiten 320 und 700 */
  for (const w of [320, 700]) { await p.setViewportSize({ width:w, height:720 }); for (const t of ['lernen', 'ueben', 'lexikon', 'praxis', 'profil']) { await p.evaluate(x => zuTab(x), t); await breit(`${t} ${w}`); if (t === 'lernen') await bildschirm('breite' + w); } }
  /* tote Knöpfe */
  soll(await p.evaluate(() => { let gut = true; for (const t of Object.keys(SEITEN)) { zuTab(t); gut &&= [...document.querySelectorAll('[data-a]')].every(b => AKTION[b.dataset.a.split(':')[0]]) && [...haupt.querySelectorAll('button')].every(b => b.dataset.a); } return gut; }), 'Knopf ohne Funktion');
  }
  js.forEach(e => soll(false, 'JS: ' + e)); console.log(`Teil ${TEIL}: ${ok} Prüfungen bestanden, ${fehler} Fehler`); await b.close(); server.close(); process.exit(fehler ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
