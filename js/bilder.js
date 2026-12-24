/* Alle Illustrationen der App als SVG-Funktionen. Aufruf überall: bild('name:argument'). */
const F = { tinte:'#1d0b11', creme:'#fff1e2', rot:'#ff5548', blau:'#63cdf6', blauT:'#2387b5', haut:'#e9a983', hautT:'#cf8763',
  haar:'#4a2418', haarH:'#8a4c30', metall:'#dfe6ea', metallT:'#93a3ad', leder:'#8e2433', flaeche:'#46202b' };

function zufall(seed){ let s = seed * 9301 + 49297; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
const svg = (w, h, inhalt, titel = '') => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${titel}">${inhalt}</svg>`;
const txt = (x, y, t, a = 'middle', g = 14, f = F.creme) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${g}" fill="${f}" class="bt">${t}</text>`;
const zeiger = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${F.creme}" stroke-width="1.6" fill="none"/><circle cx="${x2}" cy="${y2}" r="3" fill="${F.creme}"/>`;

/* ---------- Haarsträhnen je Haartyp ---------- */
const TYPEN = {
  '1A':{welle:0,   wl:90, d:1.5, name:'Sehr glatt, fein'},      '1B':{welle:1.6, wl:120, d:2.1, name:'Glatt mit Volumen'},
  '1C':{welle:3.2, wl:95, d:2.7, name:'Glatt, kräftig'},        '2A':{welle:5.5, wl:78, d:1.7, name:'Leicht wellig'},
  '2B':{welle:8.5, wl:56, d:2.1, name:'Deutliche S-Wellen'},    '2C':{welle:12,  wl:44, d:2.5, name:'Kräftige Wellen'},
  '3A':{r:12, gang:33, d:2.1, name:'Große, lockere Locken'},    '3B':{r:8.5, gang:20, d:2.1, name:'Springende Locken'},
  '3C':{r:6, gang:12.5, d:2, name:'Enge Korkenzieher'},         '4A':{r:4.2, gang:8, d:1.7, name:'Enge kleine Spiralen'},
  '4B':{zack:6, wl:9, d:1.8, name:'Zickzack-Muster'},           '4C':{zack:3.4, wl:4.6, d:1.6, kraus:1, name:'Sehr dichte Mini-Knicke'}
};
/* Punktfolge einer Strähne ab (x,y) in Richtung w (0 = nach unten) */
function straehne(x, y, laenge, typ, phase = 0, w = 0, mass = 1, rnd = null){
  const t = TYPEN[typ], c = Math.cos(w), s = Math.sin(w), p = [];
  const setz = (q, l) => p.push([(x + q * c - l * s), (y + q * s + l * c)]);
  if (t.r) { const r = t.r * mass, g = t.gang * mass, n = laenge / g;
    for (let a = 0; a <= n * 6.283; a += .42) setz(Math.sin(a + phase) * r * Math.min(1, a / 3), a / 6.283 * g - Math.cos(a + phase) * r * .8 * Math.min(1, a / 3));
  } else if (t.zack) { let k = 1; const wl = t.wl * mass;
    for (let l = 0; l <= laenge; l += wl / 2) { const j = t.kraus && rnd ? (rnd() - .5) * 5 * mass : 0; setz(k * t.zack * mass + j, l); k = -k; }
  } else for (let l = 0; l <= laenge; l += 4) setz(Math.sin(l / (t.wl * mass) * 6.283 + phase) * t.welle * mass * Math.min(1, l / 24), l);
  return 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L');
}
const TONE = ['#5b2c1c', '#7a3f27', '#99573a', '#6a3421', '#4d2417', '#b06c48'];
function haarprobe(typ){
  const r = zufall(typ.charCodeAt(0) * 7 + typ.charCodeAt(1)), t = TYPEN[typ]; let h = '';
  const n = t.kraus ? 26 : t.zack ? 17 : t.r ? 13 : 22, fest = t.kraus ? 130 : t.zack ? 145 : t.r ? 160 : 176;
  if (t.r) { const locken = Math.floor(168 / (t.r * 2 + 7)), breite = 160 / locken; // Locken als gebündelte Spiralen
    for (let k = 0; k < locken; k++) { const x = 20 + breite * (k + .5), ph = r() * 6, l = fest - r() * 18;
      for (let j = 0; j < 4; j++) h += `<path d="${straehne(x + (j - 1.5) * .9, 16 + (j - 1.5) * t.gang * .13, l, typ, ph)}" stroke="${TONE[[4, 1, 2, 5][j]]}" stroke-width="${t.d}" fill="none" stroke-linecap="round"/>`; } }
  else for (let i = 0; i < n; i++) { const x = 26 + i * (148 / (n - 1));
    const ph = Math.floor(i / 5) * .9 + r() * .3;
    h += `<path d="${straehne(x, 16, fest - r() * 16, typ, ph, 0, 1, r)}" stroke="${TONE[Math.floor(r() * 6)]}" stroke-width="${t.d + .5}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; }
  return svg(200, 200, `<rect width="200" height="200" rx="16" fill="#f3d9c0"/>${h}<rect width="200" height="22" fill="${F.blauT}"/><rect y="19" width="200" height="4" fill="${F.tinte}" opacity=".35"/>`, 'Haarprobe');
}

/* ---------- Köpfe ---------- */
const PROFIL = 'M92 236C93 200 88 180 78 160C60 138 54 116 59 90C66 50 100 30 138 32C174 35 194 60 195 90C195 100 197 106 201 114L212 134C214 139 208 142 203 142L205 151C206 155 203 158 200 159C204 163 203 167 199 170C201 183 194 191 181 191L160 189C154 197 152 206 154 236Z';
const OHR = '<path d="M116 116C112 102 134 96 137 112C139 124 130 132 128 142C124 150 114 144 116 134Z" fill="#dd9770" stroke="#b56f4c" stroke-width="2"/><path d="M122 116C122 109 131 109 131 116C131 122 125 124 125 130" fill="none" stroke="#b56f4c" stroke-width="2"/>';
const ANSATZ = 'C178 70 166 78 160 90C156 100 150 104 149 118L148 138L139 138L137 110C132 98 116 98 113 112C111 130 112 146 104 158C98 170 94 176 86 176C82 170 80 164 76 158';
const seiteBasis = (haar, extra = '') => svg(260, 250, `<defs><clipPath id="pr"><path d="${PROFIL}"/></clipPath></defs>
 <path d="M34 250C40 224 70 222 92 214L154 214C182 222 206 226 212 250Z" fill="${F.blauT}"/><path d="${PROFIL}" fill="${F.haut}"/>
 <path d="M154 236C152 206 154 197 160 189L150 176C130 186 106 178 96 160L92 236Z" fill="${F.hautT}" opacity=".5"/>
 <path d="M178 112q8 -4 14 0" stroke="${F.tinte}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M174 101q9 -6 17 -2" stroke="${F.haar}" stroke-width="4" fill="none" stroke-linecap="round"/>
 <path d="M190 165q6 1 9 -2" stroke="#9c4b3a" stroke-width="2.5" fill="none" stroke-linecap="round"/>${haar.hinter || ''}${OHR}${haar.vor || ''}${extra}`, haar.titel || 'Kopf von der Seite');
let gid = 0;
function verlauf(y1, y2, form, farbe = F.haar){ const id = 'v' + (++gid);
  return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y1}" y2="${y2}"><stop offset="0" stop-color="${farbe}" stop-opacity="0"/><stop offset=".5" stop-color="${farbe}" stop-opacity=".5"/><stop offset="1" stop-color="${farbe}"/></linearGradient></defs><path d="${form}" fill="url(#${id})"/>`; }
const HAUBE = `M190 70C186 44 164 28 138 28C98 26 62 48 55 90C51 116 60 142 76 160`;
const SCHALE = `M76 158C58 138 51 116 55 90C62 48 98 26 138 28C166 29 188 46 191 72${ANSATZ}Z`;
const OBEN = 'M58 84C62 50 88 18 136 14C176 11 202 30 200 62C197 72 190 73 186 72C176 70 168 76 160 88C130 80 92 78 58 84Z';
const glanz = d => `<path d="${d}" fill="none" stroke="${F.haarH}" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
const GL = glanz('M86 52C104 34 130 28 160 34') + glanz('M100 60C116 46 140 42 164 46');
const fade = (y1, y2, t) => ({ titel:t, hinter:verlauf(y1, y2, SCHALE), vor:`<path d="${OBEN}" fill="${F.haar}"/>${GL}` });
const LANG = (y, vorn) => `M192 72C186 40 164 24 136 24C92 22 56 48 50 92C46 124 50 ${y - 40} 54 ${y}L${vorn} ${y + 6}C${vorn + 6} 150 150 118 162 92C168 80 178 72 192 72Z`;
const SCHNITTE = {
  glatze:() => ({ titel:'Kopf ohne Haare' }),
  stumpf:() => ({ titel:'Stumpfer Schnitt', vor:`<path d="${LANG(222, 146)}" fill="${F.haar}"/>` + glanz('M66 90C62 130 66 170 68 214') + glanz('M88 70C80 120 86 170 90 214') + glanz('M118 66C110 120 116 170 120 218') }),
  bob:() => ({ titel:'Bob', vor:`<path d="M192 72C186 40 164 24 136 24C92 22 56 48 50 92C46 120 50 148 60 172L160 186C168 150 152 120 162 92C168 80 178 72 192 72Z" fill="${F.haar}"/>` + glanz('M66 92C62 124 68 146 74 166') + glanz('M92 68C84 110 92 146 98 170') + glanz('M124 62C114 106 122 146 128 174') }),
  stufen:() => ({ titel:'Stufenschnitt', vor:`<path d="M192 72C186 38 164 20 136 20C90 18 52 46 46 92C42 122 34 136 30 150C44 150 46 146 50 140C48 168 36 188 28 200C46 200 54 192 58 184C56 206 50 218 44 230C70 230 82 222 88 212L92 232C110 226 122 214 128 196L136 210C150 192 146 164 144 148L156 160C160 132 154 112 162 92C168 80 178 72 192 72Z" fill="${F.haar}"/>` + glanz('M66 88C62 118 64 140 58 160') + glanz('M94 64C86 110 92 150 84 190') + glanz('M124 60C114 106 122 146 116 190') }),
  pony:() => ({ titel:'Pony', vor:`<path d="M204 106C206 60 172 22 136 24C92 22 56 48 50 92C46 124 50 160 54 200L142 206C148 150 146 120 162 100Z" fill="${F.haar}"/>` + glanz('M66 90C62 130 66 160 68 194') + glanz('M160 44C178 56 190 76 194 100') + glanz('M144 48C162 62 174 78 176 98') + glanz('M100 66C92 120 98 160 100 196') }),
  pixie:() => ({ titel:'Pixie', hinter:`<path d="M76 162C54 140 46 112 52 86C60 44 98 20 140 22C176 24 200 44 202 88C194 84 186 80 178 86C168 92 160 104 156 130L146 134L138 112C130 98 114 100 112 116C110 138 104 152 98 172C90 176 82 172 76 162Z" fill="${F.haar}"/>`, vor:GL + glanz('M168 48C182 56 192 68 196 82') + glanz('M66 100C66 122 74 138 84 152') }),
  buzz:() => ({ titel:'Buzz Cut', hinter:`<path d="M76 158C60 138 54 116 58 90C65 50 99 30 138 31C166 32 186 48 189 72${ANSATZ}Z" fill="${F.haar}" opacity=".72"/>` }),
  taper:() => ({ titel:'Taper', hinter:`<path d="${SCHALE}" fill="${F.haar}" opacity=".0"/>` + verlauf(176, 138, SCHALE), vor:`<path d="${OBEN}" fill="${F.haar}"/>${GL}` }),
  low:() => fade(158, 112, 'Low Fade'), mid:() => fade(130, 90, 'Mid Fade'), high:() => fade(100, 74, 'High Fade'),
  skin:() => ({ ...fade(118, 88, 'Skin Fade') }),
  crop:() => ({ titel:'Crop', hinter:verlauf(134, 92, SCHALE), vor:`<path d="M58 88C60 50 90 24 136 24C172 24 196 40 198 82L192 78L188 86L182 78L177 88L170 80L162 92C130 82 92 82 58 88Z" fill="${F.haar}"/>${GL}` }),
  afro:() => { const r = zufall(5); let k = ''; for (let i = 0; i < 230; i++) { const a = r() * 6.28, d = Math.sqrt(r()), x = 116 + Math.cos(a) * d * 84, y = 82 + Math.sin(a) * d * 72; if (x > 150 && y > 84 || y > 96 && x > 108) continue; k += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="4.5" fill="none" stroke="${TONE[i % 6]}" stroke-width="2"/>`; }
    return { titel:'Afro', hinter:`<path d="M84 166C40 160 18 118 26 74C36 26 76 4 120 4C172 4 206 34 202 76C186 76 170 82 160 94L150 126L138 112C130 96 114 98 112 114C112 138 104 160 84 166Z" fill="${F.haar}"/>${k}` }; },
  schere:() => ({ titel:'Klassischer Scherenschnitt', hinter:`<path d="${SCHALE}" fill="${F.haar}"/>`, vor:`<path d="${OBEN}" fill="${F.haar}"/>${GL}` + glanz('M70 100C70 122 78 138 88 150') + glanz('M92 96C90 116 94 130 98 142') })
};
/* Fehlerbilder */
const FEHLER = {
  kante: () => seiteBasis({ titel:'Fade mit harter Kante', hinter:`<path d="${SCHALE}" fill="${F.haar}" opacity=".3"/>`, vor:`<path d="M55 104C52 50 90 14 136 14C176 11 202 30 200 62C197 72 190 73 186 72C176 70 168 76 160 88L156 102Q104 92 55 104Z" fill="${F.haar}"/>${GL}` }),
  loch:() => seiteBasis({ titel:'Buzz Cut mit Loch', hinter:`<path d="M76 158C60 138 54 116 58 90C65 50 99 30 138 31C166 32 186 48 189 72${ANSATZ}Z" fill="${F.haar}" opacity=".72"/><path d="M76 62l24 -8l8 26l-26 8Z" fill="${F.haut}" opacity=".8"/>` })
};

const HKOPF = 'M66 104C66 52 92 28 130 28C168 28 194 52 194 104C194 136 184 158 168 172L166 236L94 236L92 172C76 158 66 136 66 104Z';
function hinten(haar, extra = '', titel = 'Kopf von hinten'){
  return svg(260, 250, `<path d="M24 250C30 222 66 222 94 214L166 214C194 222 230 222 236 250Z" fill="${F.blauT}"/><path d="${HKOPF}" fill="${F.haut}"/><ellipse cx="62" cy="116" rx="9" ry="17" fill="${F.hautT}"/><ellipse cx="198" cy="116" rx="9" ry="17" fill="${F.hautT}"/>${haar}${extra}`, titel);
}
const HLANG = unten => `<path d="M58 130C52 60 86 18 130 18C174 18 208 60 202 130L204 ${unten[1]}L56 ${unten[0]}Z" fill="${F.haar}"/><path d="M130 20L130 ${(unten[0] + unten[1]) / 2}" stroke="${F.haut}" stroke-width="2"/>` + [78, 96, 113, 148, 166, 184].map((x, i) => glanz(`M${130 + (x - 130) * .35} 40C${x} 70 ${x} 130 ${x} ${190}`)).join('');
const NACKEN = `<path d="M66 118C60 58 88 24 130 24C172 24 200 58 194 118C192 140 184 156 172 168C150 176 110 176 88 168C76 156 68 140 66 118Z" fill="${F.haar}"/>`;
const pfeil = (x1, y1, x2, y2, f = F.blau, d = 5) => { const a = Math.atan2(y2 - y1, x2 - x1), k = b => `${(x2 - 13 * Math.cos(a + b)).toFixed(1)} ${(y2 - 13 * Math.sin(a + b)).toFixed(1)}`;
  return `<path d="M${x1} ${y1}L${x2} ${y2}M${k(.6)}L${x2} ${y2}L${k(-.6)}" stroke="${f}" stroke-width="${d}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; };

function oben(extra = '', wirbel = [[130, 158, 1]], titel = 'Kopf von oben'){
  const r = zufall(3); const hs = [];
  for (let i = 0; i < 560; i++) { const a = r() * 6.283, d = Math.sqrt(r()), x = 130 + Math.cos(a) * d * 76, y = 130 + Math.sin(a) * d * 94;
    let vx = 0, vy = 0; for (const [wx, wy, s] of wirbel) { const dx = x - wx, dy = y - wy, q = Math.hypot(dx, dy) + 6, g = 1 / (q * q), dreh = Math.max(.15, 2.4 - q / 28) * s; vx += (dx / q - dy / q * dreh) * g; vy += (dy / q + dx / q * dreh) * g; }
    const n = Math.hypot(vx, vy) || 1, nah = Math.min(...wirbel.map(q => Math.hypot(x - q[0], y - q[1]))); if (Math.hypot((x + vx / n * 15 - 130) / 82, (y + vy / n * 15 - 132) / 99) > 1) continue; hs.push([nah, `<path d="M${x.toFixed(1)} ${y.toFixed(1)}q${(vx / n * 7 - vy / n * 1.5).toFixed(1)} ${(vy / n * 7 + vx / n * 1.5).toFixed(1)} ${(vx / n * 15).toFixed(1)} ${(vy / n * 15).toFixed(1)}" stroke="${TONE[i % 6]}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`]); }
  const h = hs.sort((a, b) => b[0] - a[0]).map(q => q[1]).join('') + wirbel.map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="3.5" fill="${F.haut}"/>`).join('');
  return svg(260, 250, `<path d="M118 34L130 12L142 34Z" fill="${F.hautT}"/><ellipse cx="48" cy="132" rx="10" ry="18" fill="${F.hautT}"/><ellipse cx="212" cy="132" rx="10" ry="18" fill="${F.hautT}"/><ellipse cx="130" cy="130" rx="84" ry="102" fill="${F.haut}"/><ellipse cx="130" cy="132" rx="79" ry="96" fill="${F.haar}"/>${h}${extra}`, titel);
}

/* ---------- Porträt für Kundinnen und Kunden ---------- */
const GESICHT = {
  oval:'M84 104C84 70 104 54 130 54C156 54 176 70 176 104C176 146 156 178 130 178C104 178 84 146 84 104Z',
  rund:'M76 112C76 74 100 56 130 56C160 56 184 74 184 112C184 150 160 172 130 172C100 172 76 150 76 112Z',
  eckig:'M80 100C80 70 100 56 130 56C160 56 180 70 180 100L178 146C174 166 152 176 130 176C108 176 86 166 82 146Z',
  lang:'M88 100C88 64 106 48 130 48C154 48 172 64 172 100L170 146C166 176 146 192 130 192C114 192 94 176 90 146Z'
};
function portrait(arg){ // form,typ,laenge,hautton
  const [form, typ, lg, ton] = arg.split(','), h = { hell:['#f0b893', '#d99470'], mittel:['#c98a5f', '#a96d45'], dunkel:['#7d4a31', '#623622'] }[ton], r = zufall(typ.charCodeAt(1) + form.length * 3), L = +lg, t = TYPEN[typ];
  const farbe = ton === 'hell' ? TONE : ['#2b1410', '#3d1e17', '#52291d', '#331812', '#25110d', '#623224']; let hi = '', vo = ''; const kurz = t.zack || typ === '4A';
  const n = kurz ? 120 : 96;
  for (let i = 0; i < n; i++) { const a = -Math.PI * (i / (n - 1)), x = 130 + Math.cos(a) * 52, y = 100 + Math.sin(a) * 54;
    if (kurz) { const w = a - Math.PI / 2 + (r() - .5) * .5; hi += `<path d="${straehne(130 + Math.cos(a) * 38, 100 + Math.sin(a) * 44, 14 + L * .42 + r() * 6, typ, 0, w, .8, r)}" stroke="${farbe[i % 6]}" stroke-width="3.4" fill="none"/>`; }
    else { const seite = Math.cos(a); hi += `<path d="${straehne(130 + seite * (40 + r() * 28), 58 + (1 - Math.sqrt(1 - seite * seite)) * 34, L + 20 + r() * 8, typ, r() * (t.r ? 6 : 1.4), -seite * .1, .85, r)}" stroke="${farbe[i % 6]}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`; } }
  if (!kurz) for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, q = (i >> 1) / 16; vo += `<path d="M130 ${46 + q * 14}C${130 + s * (24 + q * 14)} ${44 + q * 12} ${130 + s * (46 + q * 4)} ${62 + q * 8} ${130 + s * (56 - q * 5)} ${104}" stroke="${farbe[i % 6]}" stroke-width="3.6" fill="none"/>`; }
  else for (let i = 0; i < 90; i++) { const a = -Math.PI * (.04 + r() * .92), d = 50 + r() * 14; vo += `<path d="${straehne(130 + Math.cos(a) * d, 102 + Math.sin(a) * d, 13, typ, 0, a - Math.PI / 2, .8, r)}" stroke="${farbe[i % 6]}" stroke-width="3.2" fill="none"/>`; }
  return svg(260, 250, `<rect width="260" height="250" fill="#5c1c29"/><circle cx="130" cy="110" r="104" fill="#74293a"/>${hi}<path d="M108 160L108 214L152 214L152 160Z" fill="${h[1]}"/><path d="M20 250C28 214 70 210 104 200Q130 222 156 200C190 210 232 214 240 250Z" fill="${F.blau}"/><path d="M60 250L74 209M100 250L98 204M200 250L186 209M160 250L162 204" stroke="${F.blauT}" stroke-width="5"/>
  <path d="${GESICHT[form]}" fill="${h[0]}"/><g fill="${F.tinte}"><ellipse cx="112" cy="112" rx="4.5" ry="5.5"/><ellipse cx="148" cy="112" rx="4.5" ry="5.5"/></g><path d="M102 100q10 -6 18 -1M140 99q8 -5 18 1" stroke="${farbe[0]}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M130 114l-5 18q5 4 9 1" stroke="${h[1]}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M116 148q14 11 28 0" stroke="#9c3b38" stroke-width="4" fill="none" stroke-linecap="round"/>${vo}`, 'Porträt');
}

/* ---------- Lehrgrafiken ---------- */
const B = {
  haar: haarprobe,
  schnitt: a => seiteBasis(SCHNITTE[a]()),
  fehler: a => FEHLER[a](),
  kunde: portrait,
  seite: () => seiteBasis({ hinter:`<path d="${SCHALE}" fill="${F.haar}" opacity=".8"/>` }),
  hinten: a => hinten(a === 'lang' ? HLANG([204, 204]) : a === 'schief' ? HLANG([190, 214]) : NACKEN),
  nacken: () => hinten(NACKEN, pfeil(112, 212, 124, 182) + pfeil(150, 212, 138, 182) + txt(130, 246, 'Wuchs nach oben', 'middle', 14)),
  oben: a => a === 'doppel' ? oben('', [[98, 156, 1], [162, 156, -1]], 'Kopf von oben mit zwei Wirbeln') : oben(),
  haaraufbau: a => { const l = a !== 'stumm'; let sch = ''; for (let i = 0; i < 9; i++) sch += `<path d="M${28 + i * 17} 60q14 -6 22 2l-3 98q-10 8 -20 2Z" fill="${i % 2 ? '#a85c39' : '#bd6d46'}" stroke="#7d3f25" stroke-width="1.5"/>`;
    let co = ''; for (let i = 0; i < 9; i++) co += `<path d="M176 ${74 + i * 9}H262" stroke="#8a4c30" stroke-width="2"/>`;
    return svg(340, 220, `<path d="M172 64H262C274 64 274 158 262 158H172Z" fill="#d99b6c"/>${co}<rect x="172" y="99" width="140" height="24" rx="12" fill="#f8dcae"/>${sch}<ellipse cx="184" cy="111" rx="13" ry="51" fill="#e2a878" stroke="#7d3f25" stroke-width="2"/><ellipse cx="184" cy="111" rx="5" ry="12" fill="#f8dcae"/>` + (l ? zeiger(80, 34, 80, 62) + txt(6, 26, 'Schuppenschicht (Cuticula)', 'start') + zeiger(232, 186, 232, 146) + txt(222, 206, 'Faserschicht (Cortex)') + zeiger(300, 54, 300, 104) + txt(334, 46, 'Mark (Medulla)', 'end') : zeiger(80, 34, 80, 62) + txt(80, 26, '1', 'middle', 20) + zeiger(232, 186, 232, 146) + txt(232, 208, '2', 'middle', 20) + zeiger(300, 74, 300, 104) + txt(300, 64, '3', 'middle', 20)), 'Aufbau eines Haares'); },
  follikel: a => { const l = a !== 'stumm'; return svg(340, 230, `<rect y="58" width="340" height="172" fill="#f0b893"/><rect y="58" width="340" height="20" fill="#d99470"/><rect y="182" width="340" height="48" fill="#f7d58c"/><path d="M146 62C150 120 134 160 132 186C130 208 178 208 176 186C174 160 170 120 172 62Z" fill="#c97f59"/><path d="M155 192C154 140 158 90 176 4L184 6C168 90 166 140 165 192Z" fill="${F.haar}"/><ellipse cx="156" cy="190" rx="15" ry="13" fill="#6a3421"/><path d="M148 200q8 -14 16 0Z" fill="${F.rot}"/><path d="M156 230V204" stroke="${F.rot}" stroke-width="4"/><path d="M172 92c22 -6 34 6 26 18c-8 10 -24 4 -28 -4Z" fill="#fbe3a2" stroke="#d9b45f" stroke-width="2"/><path d="M146 172C120 160 96 120 88 80" stroke="#b0483e" stroke-width="6" fill="none" stroke-linecap="round"/>` + (l ? txt(202, 34, 'Haarschaft', 'start') + zeiger(214, 106, 192, 104) + txt(218, 111, 'Talgdrüse', 'start', 14, F.tinte) + zeiger(222, 160, 166, 160) + txt(226, 165, 'Haarwurzel', 'start', 14, F.tinte) + zeiger(222, 196, 164, 196) + txt(226, 201, 'Papille', 'start', 14, F.tinte) + txt(12, 128, 'Haarmuskel', 'start', 14, F.tinte) : ''), 'Haar in der Kopfhaut'); },
  phasen: () => { const p = (x, tief, n, z, neu) => `<path d="M${x - 13} 74C${x - 10} 100 ${x - 12} ${tief - 16} ${x - 14} ${tief}C${x - 14} ${tief + 16} ${x + 14} ${tief + 16} ${x + 14} ${tief}C${x + 12} ${tief - 16} ${x + 10} 100 ${x + 13} 74Z" fill="#c97f59"/><path d="M${x} ${tief + (neu ? -24 : 2)}V14" stroke="${F.haar}" stroke-width="7" stroke-linecap="round"/><circle cx="${x}" cy="${tief + (neu ? -24 : 0)}" r="${neu ? 6 : 9}" fill="${F.haar}"/>${neu ? `<path d="M${x} ${tief + 4}v-14" stroke="${F.rot}" stroke-width="4" stroke-linecap="round"/>` : ''}` + txt(x, 208, n, 'middle', 15) + txt(x, 226, z, 'middle', 13);
    return svg(340, 236, `<rect y="74" width="340" height="116" fill="#f0b893"/><rect y="74" width="340" height="12" fill="#d99470"/>` + p(60, 164, 'Wachstum', '2–6 Jahre') + p(170, 140, 'Übergang', '2–3 Wochen') + p(280, 126, 'Ruhe', 'ca. 3 Monate', 1), 'Drei Phasen im Haarzyklus'); },
  dicke: () => svg(340, 170, [[60, 16, 'fein'], [165, 25, 'mittel'], [278, 36, 'dick']].map(([x, r, n]) => `<circle cx="${x}" cy="76" r="${r}" fill="#bd6d46" stroke="#7d3f25" stroke-width="4"/><circle cx="${x}" cy="76" r="${r * .22}" fill="#f8dcae"/>` + txt(x, 146, n, 'middle', 16)).join(''), 'Haardicke im Querschnitt'),
  dichte: a => { const feld = (x, n, name, w = 96) => { const r = zufall(n); let d = ''; for (let i = 0; i < n; i++) { const px = x + 7 + r() * (w - 14), py = 24 + r() * 92; d += `<path d="M${px.toFixed(0)} ${py.toFixed(0)}q3 -7 1 -12" stroke="${F.haar}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`; } return `<rect x="${x}" y="10" width="${w}" height="112" rx="12" fill="${F.haut}"/>${d}` + txt(x + w / 2, 146, name, 'middle', 16); };
    return a ? svg(160, 156, feld(12, { gering:16, hoch:130 }[a], '', 136), 'Kopfhaut vergrößert') : svg(340, 156, feld(10, 16, 'gering') + feld(122, 52, 'mittel') + feld(234, 130, 'hoch'), 'Haardichte: Haare pro Fläche'); },
  poros: a => { const s = (y, w, n) => { let p = ''; for (let i = 0; i < 9; i++) { const x = 20 + i * 22; p += `<path d="M${x} ${y}l26 ${-w}l2 7L${x + 4} ${y + 8}Z" fill="${i % 2 ? '#bd6d46' : '#a85c39'}" stroke="#7d3f25"/>`; } return p + `<rect x="18" y="${y + 6}" width="208" height="16" fill="#d99b6c"/>` + (n ? txt(240, y + 14, n, 'start', 15) : ''); };
    return a === 'hoch' ? svg(250, 90, s(46, 22, '')) : a === 'niedrig' ? svg(250, 90, s(46, 2, '')) : svg(340, 190, s(40, 1, 'niedrig') + s(100, 9, 'mittel') + s(166, 24, 'hoch'), 'Schuppenschicht bei drei Porositäten'); },
  schrumpf: () => { const r = zufall(8); let a = '', b = ''; for (let i = 0; i < 7; i++) { a += `<path d="M${52 + i * 9} 30V178" stroke="${TONE[i % 6]}" stroke-width="3.4"/>`; b += `<path d="${straehne(212 + i * 11, 30, 58, '4A', r() * 6)}" stroke="${TONE[i % 6]}" stroke-width="2.6" fill="none"/>`; }
    return svg(340, 210, `<rect x="40" y="20" width="76" height="10" fill="${F.haut}"/><rect x="200" y="20" width="92" height="10" fill="${F.haut}"/>${a}${b}<path d="M30 178H310" stroke="${F.rot}" stroke-width="2" stroke-dasharray="6 6"/>` + pfeil(306, 170, 306, 98, F.rot, 4) + txt(79, 202, 'nass, gestreckt') + txt(245, 202, 'trocken'), 'Schrumpfung'); },
  schere: a => { const l = a !== 'stumm'; return svg(340, 220, `<g stroke="${F.tinte}" stroke-width="2"><path d="M176 112L20 84L18 90L168 128Z" fill="${F.metall}"/><path d="M176 108L20 98L18 92L170 92Z" fill="${F.metallT}"/><path d="M168 92L236 118L262 138L252 148L228 132L166 124Z" fill="${F.metall}"/><path d="M168 128L236 92L262 74L252 62L226 80L166 98Z" fill="${F.metallT}"/><circle cx="276" cy="156" r="24" fill="none" stroke="${F.metall}" stroke-width="11"/><circle cx="274" cy="56" r="24" fill="none" stroke="${F.metallT}" stroke-width="11"/><path d="M294 38Q314 30 322 12" stroke="${F.metallT}" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="172" cy="110" r="9" fill="${F.rot}"/></g>` + (l ? zeiger(70, 56, 70, 92) + txt(70, 46, 'Schneide') + zeiger(172, 160, 172, 122) + txt(172, 178, 'Schraube') + txt(276, 212, 'Daumenauge') + txt(236, 24, 'Fingerauge') + zeiger(302, 118, 300, 128).slice(0, 0) + txt(318, 60, '', 'end') : txt(276, 162, 'A', 'middle', 18) + txt(274, 62, 'B', 'middle', 18) + txt(172, 160, 'C', 'middle', 18)), 'Haarschere'); },
  effilier: () => { let z = ''; for (let i = 0; i < 15; i++) z += `<path d="M${26 + i * 9} 98v-15h4v15Z" fill="${F.metall}"/>`; return svg(340, 220, `<path d="M176 112L20 104L18 112L168 128Z" fill="${F.metall}"/><path d="M176 108L20 106L18 98L170 92Z" fill="${F.metallT}"/>${z}<path d="M168 92L236 118L262 138L252 148L228 132L166 124Z" fill="${F.metall}"/><path d="M168 128L236 92L262 74L252 62L226 80L166 98Z" fill="${F.metallT}"/><circle cx="276" cy="156" r="24" fill="none" stroke="${F.metall}" stroke-width="11"/><circle cx="274" cy="56" r="24" fill="none" stroke="${F.metallT}" stroke-width="11"/><circle cx="172" cy="110" r="9" fill="${F.rot}"/>`, 'Schere mit Zähnen'); },
  maschine: a => { let z = ''; for (let i = 0; i < 12; i++) z += `<path d="M${127 + i * 7.4} 40v-14l2.4 -5l2.4 5v14Z" fill="${F.metall}"/>`; const l = a !== 'stumm'; return svg(340, 250, `<path d="M122 62L218 62L212 226Q170 244 128 226Z" fill="${F.leder}"/><path d="M122 62L148 62L146 234Q134 232 128 226Z" fill="#b53a48"/><rect x="118" y="40" width="104" height="26" rx="4" fill="${F.metallT}"/>${z}<rect x="222" y="60" width="14" height="66" rx="7" fill="${F.metall}" transform="rotate(-10 226 62)"/><rect x="158" y="120" width="24" height="44" rx="12" fill="${F.tinte}"/><circle cx="170" cy="133" r="8" fill="${F.blau}"/>` + (l ? zeiger(76, 32, 124, 32) + txt(70, 37, 'Schneidsatz', 'end', 13).replace('x="70"', 'x="74"') + zeiger(262, 100, 240, 100) + txt(266, 105, 'Hebel', 'start') : ''), 'Haarschneidemaschine'); },
  trimmer: () => { let z = ''; for (let i = 0; i < 12; i++) z += `<path d="M${123 + i * 8} 42v-9l2 -4l2 4v9Z" fill="${F.metall}"/>`; return svg(340, 250, `<path d="M148 72L192 72L188 226Q170 236 152 226Z" fill="${F.metall}"/><path d="M148 72L160 72L160 230L152 226Z" fill="#fff"/><path d="M116 42H224L196 74H144Z" fill="${F.metallT}"/>${z}<rect x="162" y="110" width="16" height="30" rx="8" fill="${F.rot}"/>`, 'Trimmer mit breiter T-Klinge'); },
  aufsatz: () => { const a = (x, h, n) => { let z = ''; for (let i = 0; i < 6; i++) z += `<path d="M${x + 6 + i * 11} 130V${118 - h}q4 -9 7 0V130Z" fill="${F.blau}"/>`; return z + `<rect x="${x}" y="122" width="74" height="30" rx="6" fill="${F.blauT}"/>` + txt(x + 37, 143, n, 'middle', 15); }; return svg(340, 170, a(14, 14, '3 mm') + a(133, 40, '10 mm') + a(252, 84, '25 mm'), 'Aufsätze verschiedener Länge'); },
  kamm: a => { let z = ''; const grob = a === 'grob'; for (let i = 0; i < (grob ? 15 : 48); i++) { const x = grob ? 34 + i * 19 : i < 18 ? 30 + i * 8 : 176 + (i - 18) * 4.6; z += `<rect x="${x}" y="96" width="${grob ? 8 : i < 18 ? 4 : 2.2}" height="${grob ? 66 : 46}" rx="1.5" fill="${F.creme}"/>`; } return svg(340, 200, `<path d="M24 72Q170 60 318 78V100H24Z" fill="${F.creme}"/>${z}` + (grob ? '' : a === 'stumm' ? '' : txt(100, 172, 'grobe Seite') + txt(246, 172, 'feine Seite')), 'Kamm'); },
  stielkamm: () => { let z = ''; for (let i = 0; i < 26; i++) z += `<rect x="${26 + i * 5.4}" y="98" width="2.6" height="42" fill="${F.creme}"/>`; return svg(340, 200, `<path d="M20 76H168V100H20Z" fill="${F.creme}"/><path d="M168 78L326 86Q330 88 326 90L168 98Z" fill="${F.metall}"/>${z}`, 'Kamm mit langem Stiel'); },
  glas: () => svg(340, 230, `<path d="M196 30L176 190" stroke="${F.metall}" stroke-width="8"/><path d="M146 24L164 190" stroke="${F.rot}" stroke-width="10"/><rect x="116" y="52" width="108" height="160" rx="16" fill="${F.blau}" opacity=".25"/><path d="M116 84H224V196Q224 212 208 212H132Q116 212 116 196Z" fill="${F.blau}" opacity=".82"/><path d="M130 98V186" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/><rect x="108" y="44" width="124" height="14" rx="6" fill="${F.metall}"/>`, 'Glas mit Desinfektionslösung'),
  hebel: () => { const m = (x, auf, n1, n2) => `<rect x="${x}" y="46" width="84" height="104" rx="10" fill="${F.leder}"/><rect x="${x - 4}" y="${auf ? 24 : 32}" width="92" height="24" fill="${F.metallT}"/><rect x="${x - 4}" y="${auf ? 42 : 34}" width="92" height="12" fill="${F.metall}"/><rect x="${x + 88}" y="${auf ? 72 : 40}" width="12" height="52" rx="6" fill="${F.rot}"/>` + txt(x + 42, 176, n1, 'middle', 15) + txt(x + 42, 196, n2, 'middle', 13); return svg(340, 206, m(36, 0, 'Hebel zu', 'kürzer') + m(200, 1, 'Hebel offen', 'etwas länger'), 'Hebelstellung'); },
  zonen: a => seiteBasis({ hinter:`<path d="${SCHALE}" fill="${F.haar}" opacity=".45"/>` }, a === 'stumm' ? '' : txt(136, 20, 'Oberkopf', 'middle', 13) + txt(2, 60, 'Wirbel', 'start', 13) + zeiger(42, 58, 72, 66) + txt(2, 150, 'Hinterkopf', 'start', 13) + zeiger(66, 146, 78, 138) + txt(12, 196, 'Nacken', 'start', 13) + zeiger(58, 190, 92, 174) + txt(208, 50, 'Schläfe', 'start', 13) + zeiger(206, 54, 162, 98)),
  winkel: a => { const leer = a === 'leer', w = leer ? 0 : +a, r = w * Math.PI / 180, ox = w === 180 ? 100 : 150, oy = w === 180 ? 50 : 112, L = w === 180 ? 38 : 84, ex = ox + Math.sin(r) * L, ey = oy + Math.cos(r) * L, nx = Math.cos(r), ny = -Math.sin(r); let h = '';
    if (!leer) for (let i = -4; i <= 4; i++) h += `<path d="M${ox + nx * i * 2.6 - (w === 180 ? 0 : 6)} ${oy + ny * i * 2.6}L${ex + nx * i * 2.2} ${ey + ny * i * 2.2}" stroke="${TONE[(i + 4) % 6]}" stroke-width="3.4" stroke-linecap="round"/>`;
    const finger = leer ? '' : `<g transform="translate(${ex} ${ey}) rotate(${-w})"><rect x="-26" y="-20" width="60" height="13" rx="6.5" fill="${F.haut}" stroke="${F.hautT}" stroke-width="2"/><path d="M-22 0H22" stroke="${F.rot}" stroke-width="4" stroke-dasharray="6 5"/></g>`;
    return svg(260, 250, `<path d="M34 250C40 224 60 214 74 206L128 206C146 214 160 224 166 250Z" fill="${F.blauT}"/><path d="M78 170H122V214H78Z" fill="${F.hautT}"/><ellipse cx="100" cy="112" rx="56" ry="66" fill="${F.haut}"/><path d="M44 116C40 74 64 44 100 44C136 44 160 74 156 116C154 144 142 158 132 166L68 166C56 156 46 140 44 116Z" fill="${F.haar}"/>${h}${finger}` + (leer ? '' : txt(200, 30, w + ' Grad', 'middle', 20)), leer ? 'Kopf von hinten' : `Strähne in ${w} Grad`); },
  abteilung: () => hinten(NACKEN, `<path d="M130 26V174M68 92Q130 80 192 92" stroke="${F.haut}" stroke-width="4" fill="none"/>` + [[98, 58], [162, 58], [98, 132], [162, 132]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="${F.haarH}"/><path d="M${x - 9} ${y}a9 9 0 1 1 9 9" stroke="${F.haar}" stroke-width="3" fill="none"/><rect x="${x - 18}" y="${y - 4}" width="36" height="8" rx="4" fill="${F.blau}"/>`).join(''), 'Hinterkopf mit abgeteilten Zonen'),
  griff: () => svg(340, 220, `<path d="M196 116L30 92L28 98L190 134Z" fill="${F.metall}"/><path d="M196 112L30 106L28 100L192 96Z" fill="${F.metallT}"/><path d="M190 98L250 78L262 62M190 130L246 142L262 160" stroke="${F.metall}" stroke-width="12" fill="none" stroke-linecap="round"/><g stroke="${F.hautT}" stroke-width="2" fill="${F.haut}"><rect x="190" y="26" width="120" height="25" rx="12" transform="rotate(12 250 38)"/><rect x="176" y="56" width="140" height="25" rx="12" transform="rotate(4 250 68)"/><rect x="212" y="150" width="112" height="29" rx="14" transform="rotate(-8 262 164)"/></g><circle cx="262" cy="67" r="17" fill="none" stroke="${F.metallT}" stroke-width="8"/><circle cx="262" cy="165" r="19" fill="none" stroke="${F.metall}" stroke-width="8"/><circle cx="194" cy="114" r="8" fill="${F.rot}"/>` + txt(160, 72, 'Ringfinger', 'end') + zeiger(168, 68, 240, 68) + txt(180, 194, 'Daumen: bewegt', 'end') + zeiger(186, 188, 238, 172), 'Scherenhaltung')
};
function bild(ruf){ const [n, a] = ruf.split(':'); return B[n](a); }

/* ---------- Maskottchen Zottel: Frisur wächst mit dem Rang (0–5) ---------- */
function zottel(laune = 'froh', stufe = 0){
  const f = '#e8703c', fd = '#b94a24', fh = '#ff9a62';
  const frisur = [
    `<path d="M44 74L22 62L42 54L24 34L52 40L50 14L72 32L86 6L96 30L122 8L122 34L148 18L142 44L168 38L152 58L174 66L152 76Z" fill="${f}"/><path d="M60 50L52 34M84 40L84 20M112 42L120 24M136 54L152 44" stroke="${fh}" stroke-width="4" stroke-linecap="round"/>`,
    `<path d="M38 92C32 36 64 18 98 18C134 18 164 38 158 92L142 78Q98 66 54 78Z" fill="${f}"/><path d="M60 46Q78 30 104 30M56 62Q76 46 98 46" stroke="${fh}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    `<path d="M50 70C44 42 60 34 74 34C72 14 120 4 146 18C160 26 158 40 150 46C152 56 150 64 146 70Q98 54 50 70Z" fill="${f}"/><path d="M80 36Q104 18 138 28M72 50Q104 34 142 42" stroke="${fh}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    `<path d="M44 78C38 30 74 10 112 14C152 16 172 48 160 92C150 74 132 62 108 58C92 66 66 68 44 78Z" fill="${f}"/><path d="M62 52Q84 28 120 28M108 44Q134 46 150 66" stroke="${fh}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    `<path d="M46 72C30 36 60 0 104 4C150 6 176 34 154 72Q130 56 98 58Q66 58 46 72Z" fill="${f}"/><path d="M62 48C58 22 96 14 128 22M80 52C80 34 112 30 142 42" stroke="${fh}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    `<path d="M70 66L62 30L80 40L84 2L100 26L118 -2L122 34L140 24L128 66Q98 54 70 66Z" fill="${F.rot}"/><path d="M84 54L90 24M106 50L112 20" stroke="${F.creme}" stroke-width="4" stroke-linecap="round"/>`][stufe];
  const auge = { froh:'<circle cx="80" cy="96" r="13" fill="#fff"/><circle cx="118" cy="96" r="13" fill="#fff"/><circle cx="83" cy="97" r="6.5" fill="#1d0b11"/><circle cx="115" cy="97" r="6.5" fill="#1d0b11"/><circle cx="85" cy="94" r="2.2" fill="#fff"/><circle cx="117" cy="94" r="2.2" fill="#fff"/>',
    jubel:'<path d="M68 98q12 -16 24 0M106 98q12 -16 24 0" stroke="#1d0b11" stroke-width="5" fill="none" stroke-linecap="round"/>',
    hoppla:'<circle cx="80" cy="96" r="14" fill="#fff"/><circle cx="118" cy="96" r="14" fill="#fff"/><circle cx="80" cy="100" r="4.5" fill="#1d0b11"/><circle cx="118" cy="100" r="4.5" fill="#1d0b11"/><path d="M64 78l18 -6M134 78l-18 -6" stroke="#b94a24" stroke-width="5" stroke-linecap="round"/>' }[laune];
  const mund = { froh:'<path d="M88 118q11 10 22 0" stroke="#1d0b11" stroke-width="4" fill="none" stroke-linecap="round"/>', jubel:'<path d="M84 114q15 24 30 0Z" fill="#7a1823"/><path d="M92 122q7 5 14 0" stroke="#ff8b80" stroke-width="4" fill="none"/>', hoppla:'<path d="M88 122q5 -6 11 0t11 0" stroke="#1d0b11" stroke-width="4" fill="none" stroke-linecap="round"/>' }[laune];
  const bart = stufe >= 4 ? `<path d="M99 111C88 104 74 110 66 120C80 124 92 122 99 115C106 122 118 124 132 120C124 110 110 104 99 111Z" fill="${fd}"/>` : '';
  return `<svg viewBox="0 -6 200 216" class="zottel ${laune}" role="img" aria-label="Zottel, das Maskottchen"><path d="M52 122C20 150 18 186 16 208H184C182 186 178 150 146 122Z" fill="${F.blau}"/><path d="M54 146L42 208M84 146L78 208M116 146L122 208M144 146L158 208" stroke="${F.creme}" stroke-width="9"/><path d="M146 122C178 150 182 186 184 208H160C160 176 152 150 134 132Z" fill="${F.blauT}" opacity=".6"/>
  <path d="M46 84C42 52 70 34 98 34C128 34 154 52 152 86L160 96L150 102L154 116L142 118C134 136 116 142 98 142C80 142 64 136 56 118L44 116L48 102L38 96Z" fill="${f}"/><path d="M152 86L160 96L150 102L154 116L142 118C134 136 116 142 98 142C120 132 136 112 136 74Z" fill="${fd}" opacity=".55"/><path d="M62 98C62 78 80 74 99 82C118 74 136 78 136 98C136 120 120 132 99 132C78 132 62 120 62 98Z" fill="#ffd7b0"/>${auge}<path d="M94 108q5 -4 10 0q-2 5 -5 5t-5 -5Z" fill="${fd}"/>${mund}${bart}${frisur}
  <g transform="rotate(28 150 44)" class="${stufe ? 'weg' : ''}"><rect x="140" y="30" width="38" height="8" rx="2" fill="${F.creme}"/><path d="M143 36v14M149 36v14M155 36v14M161 36v14M167 36v14M173 36v14" stroke="${F.creme}" stroke-width="3"/></g></svg>`;
}
/* Startszene im Salon */
function salon(laune, stufe){
  const z = zottel(laune, stufe).replace('<svg viewBox="0 -6 200 216"', '<svg x="118" y="42" width="164" height="177" viewBox="0 -6 200 216"');
  const lampen = [0, 1, 2, 3, 4].map(i => `<circle cx="${128 + i * 36}" cy="22" r="7" fill="#ffe9c4"/>`).join('');
  let pole = ''; for (let i = -1; i < 9; i++) pole += `<path d="M34 ${i * 26 + 40}L70 ${i * 26 + 18}V${i * 26 + 27}L34 ${i * 26 + 49}Z" fill="${F.rot}"/><path d="M34 ${i * 26 + 53}L70 ${i * 26 + 31}V${i * 26 + 40}L34 ${i * 26 + 62}Z" fill="${F.blauT}"/>`;
  return `<svg viewBox="0 -76 400 346" preserveAspectRatio="xMidYMax meet" class="salon" aria-hidden="true"><defs><clipPath id="po"><rect x="34" y="42" width="36" height="146"/></clipPath><linearGradient id="sp" x2="1" y2="1"><stop stop-color="#a5405a"/><stop offset="1" stop-color="#7a2440"/></linearGradient></defs>
  <rect x="-400" y="-140" width="1200" height="410" fill="#7a1f30"/><g fill="#8b293b">${[-4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map(y => [...Array(28)].map((_, x) => `<rect x="${-390 + x * 44 + Math.abs(y % 2) * 22}" y="${y * 34 + 3}" width="40" height="30" rx="3"/>`).join('')).join('')}</g><rect x="-400" y="206" width="1200" height="64" fill="#1f0d13"/>
  <rect x="106" y="6" width="188" height="176" rx="22" fill="#4d1420"/><rect x="116" y="36" width="168" height="138" rx="12" fill="url(#sp)"/><path d="M136 160L212 40H240L164 160Z" fill="#fff" opacity=".1"/>${lampen}
  <rect x="28" y="28" width="48" height="16" rx="6" fill="${F.metall}"/><rect x="28" y="186" width="48" height="16" rx="6" fill="${F.metallT}"/><rect x="34" y="42" width="36" height="146" fill="${F.creme}"/><g clip-path="url(#po)"><g class="pole">${pole}</g></g><rect x="60" y="42" width="10" height="146" fill="#1d0b11" opacity=".18"/><circle cx="52" cy="20" r="12" fill="${F.metall}"/>
  <rect x="312" y="150" width="70" height="10" rx="3" fill="#4d1420"/><rect x="322" y="100" width="24" height="50" rx="5" fill="${F.blau}" opacity=".9"/><path d="M330 100L326 76M338 100L343 72" stroke="${F.creme}" stroke-width="5" stroke-linecap="round"/><rect x="354" y="118" width="16" height="32" rx="4" fill="${F.creme}"/><rect x="358" y="108" width="8" height="10" fill="${F.rot}"/>
  <path d="M126 206C118 150 132 116 150 108H250C268 116 282 150 274 206Z" fill="#c22f3e"/><path d="M244 108C268 116 282 150 274 206H250C256 160 254 130 244 108Z" fill="#8a1d2c"/>${z}
  <rect x="92" y="188" width="40" height="18" rx="9" fill="${F.metall}"/><rect x="268" y="188" width="40" height="18" rx="9" fill="${F.metallT}"/><rect x="100" y="206" width="200" height="22" rx="10" fill="#c22f3e"/><rect x="100" y="218" width="200" height="10" rx="5" fill="#8a1d2c"/><rect x="186" y="228" width="28" height="24" fill="${F.metallT}"/><rect x="150" y="250" width="100" height="10" rx="5" fill="${F.metall}"/></svg>`;
}
