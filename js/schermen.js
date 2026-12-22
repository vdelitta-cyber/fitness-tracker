// Alle schermen. Elke functie geeft HTML terug, zonder zelf iets te wijzigen.
// S is wat je bewaart, U is waar je bent in de app.
import { OEFENING, SPIER, SPLIT, TEKEN, VOORKANT, ACHTERKANT, BLOK, DELOAD_WEKEN, TEMPO, VOEDING } from './gegevens.js';
import * as R from './regels.js';

export const h = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
export const nl = (n, d) => Number(n).toLocaleString('nl-NL', { minimumFractionDigits: d || 0, maximumFractionDigits: d === undefined ? 2 : d });
const MND = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
const MAAND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const DAG = ['Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag', 'Zondag'];
export const kort = (d) => +d.slice(8) + ' ' + MND[+d.slice(5, 7) - 1];
export const lang = (d) => DAG[R.weekdag(d)] + ' ' + +d.slice(8) + ' ' + MAAND[+d.slice(5, 7) - 1];
const setsT = (n) => nl(n, n % 1 ? 1 : 0) + (n <= 1 && n > 0 ? ' set' : ' sets');
const rirT = (r) => (r >= 5 ? '5+' : String(r));

// ---------- gedeelde gegevens ----------
export function oef(S, id) {
  const o = OEFENING[id] || S.eigen[id] || { id, n: id.replace(/^[a-z]+_/, '').replace(/_/g, ' '), m: '', h: [], teken: 5, rust: 75, stap: 2.5, tag: 'Overig' };
  const { m, ...eigen } = S.inst[id] || {}; // m is hier het tijdstip van wijzigen, niet de spier
  return { ...o, ...eigen };
}
export const splitVan = (S, d) => {
  const gelogd = S.sets.find((s) => s.d === d && s.s);
  return d in S.dag ? S.dag[d] : gelogd ? gelogd.s : S.week[R.weekdag(d)];
};
export function itemVan(S, split, e) {
  const p = split && S.programma[split].find((x) => x.e === e);
  if (p) return p;
  const o = oef(S, e);
  return { e, n: 3, lo: o.lo || (o.rust >= 150 ? 8 : 12), hi: o.hi || (o.rust >= 150 ? 12 : 15) };
}
// De lijst voor een dag: programma, zelf toegevoegd, en alles wat al gelogd is.
export function lijstVan(S, d) {
  const split = splitVan(S, d);
  return [...new Set([...(split ? S.programma[split].map((x) => x.e) : []), ...(S.extra[d] || []), ...S.sets.filter((s) => s.d === d).map((s) => s.e)])];
}
export function kijk(S, d, e) {
  const split = splitVan(S, d), item = itemVan(S, split, e), o = oef(S, e), week = R.blokWeek(S.blok.start, d);
  const alle = R.sessies(S.sets, e, S.blok.start), vorige = R.vorigeKeer(alle, split || '', d);
  const log = S.sets.filter((s) => s.d === d && s.e === e).sort((a, b) => String(a.t).localeCompare(String(b.t)));
  const werk = R.werksets(log);
  return { split, item, o, week, alle, vorige, log, werk, warm: log.filter((s) => s.w), doel: R.doelVandaag(vorige, item, o.stap, week), rir: R.rirDoel(week, e) };
}
// Wat staat er klaar in het invoerscherm
export function concept(S, U) {
  const k = kijk(S, U.datum, U.ex), last = k.werk[k.werk.length - 1], j = Math.min(k.werk.length, k.doel.reps.length - 1);
  const basis = { kg: last ? last.kg : k.doel.kg, r: k.doel.soort === 'eerste' && last ? last.r : k.doel.reps[j], rir: k.rir.van === k.rir.tot ? k.rir.van : 2, w: false };
  return { ...basis, ...(U.draft || {}) };
}

// ---------- bouwstenen ----------
const knop = (t, a, v = '', k = '', x = '') => `<button class="knop ${k}" data-a="${a}" data-v="${h(v)}" ${x}>${t}</button>`;
const keuze = (l, a, nu, k = '') => l.map(([v, t]) => knop(h(t), a, v, (v === nu ? 'aan ' : '') + k, `aria-pressed="${v === nu}"`)).join('');
const stap = (label, id, waarde, x = '') => `<label class="stap"><span>${label}</span><div><button data-a="stap" data-v="${id}|-1" aria-label="${label} omlaag">−</button><input data-i="${id}" value="${waarde === null || waarde === undefined ? '' : h(nl(waarde).replace(/\./g, ''))}" inputmode="decimal" autocomplete="off" enterkeyhint="done" aria-label="${label}" ${x}><button data-a="stap" data-v="${id}|1" aria-label="${label} omhoog">+</button></div></label>`;
const teller = (naam, a, v, waarde) => `<span class="rij" style="gap:0"><button class="pm" data-a="${a}" data-v="${h(v)}|-1" aria-label="${h(naam)} minder">−</button><b style="width:34px;text-align:center;font-size:19px">${waarde}</b><button class="pm" data-a="${a}" data-v="${h(v)}|1" aria-label="${h(naam)} meer">+</button></span>`;
export const teken = (i, hoog) => { const t = TEKEN[i] || TEKEN[5], l = (d, w) => (d ? `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` : '');
  return `<svg class="t" viewBox="0 0 165 128" width="100%" height="${hoog}" aria-hidden="true">${l(t[0], t[1])}${l(t[2], t[3])}${l(t[4], t[5])}${t[6] ? `<path d="${t[6]}" fill="currentColor"/>` : ''}</svg>`; };
// 3D beeld van de oefening. Je eigen oefeningen hebben er geen, die houden de lijntekening.
const beeld = (o, hoog) => (OEFENING[o.id] ? `<img class="f" src="beeld/${o.id}.webp" alt="" width="660" height="440" decoding="sync" data-t="${o.teken}">` : teken(o.teken, hoog));
const blad = (titel, inhoud, terug = 'dicht') => `<div class="vak top"><div class="rij"><h1>${titel}</h1>${knop('Terug', terug)}</div>${inhoud}</div>`;
const seg = (l, a, nu, k = '') => `<div class="seg ${k}">${l.map(([v, t]) => `<button data-a="${a}" data-v="${v}" class="${v === nu ? 'aan' : ''}" aria-pressed="${v === nu}">${t}</button>`).join('')}</div>`;
const anders = (U) => (U.datum === R.vandaag() ? '' : `<div class="strook rij"><span>Je logt voor ${lang(U.datum).toLowerCase()}</span>${knop('Naar vandaag', 'vandaag')}</div>`);
const rirRij = (nu, doel) => `<div class="rir">${[0, 1, 2, 3, 4, 5].map((n) => `<button data-a="rir" data-v="${n}" class="${n === nu ? 'aan' : doel && n >= doel.van && n <= doel.tot ? 'doel' : ''}" aria-pressed="${n === nu}" aria-label="${n === 5 ? '5 of meer' : n} reps over, RPE ${n === 5 ? '5 of minder' : 10 - n}"><b>${rirT(n)}</b>${n === 5 ? '≤5' : 10 - n}</button>`).join('')}</div>`;
const kgR = (s) => (s.kg > 0 ? nl(s.kg) + ' kg × ' + s.r : s.r + ' reps');
const kgRkort = (s) => (s.kg > 0 ? nl(s.kg) + ' × ' + s.r : s.r + ' reps');
const RIR_TEKST = ['Tot falen, er kon geen rep meer bij.', 'Heel zwaar, nog 1 rep over.', 'Zwaar, nog 2 reps over.', 'Pittig, nog 3 reps over.', 'Licht, nog 4 reps over.', 'Veel te licht, telt niet mee voor je groeizone.'];
const cijfers = (l) => `<div class="g${l.length} cijfer">${l.map(([v, t]) => `<div><b>${v}</b><span class="klein">${t}</span></div>`).join('')}</div>`;
const recordT = (r) => `<div class="rij"><strong>${h(r.naam)}</strong><span class="keer"><strong>${kgR(r)}</strong> <span class="dim">${r.soort === 'reps' ? 'was ' + r.was + ' reps' : 'was ' + nl(r.was) + ' kg'}</span></span></div>`;

// ---------- vandaag ----------
export function vandaagS(S, U, P) {
  const nu = R.vandaag(), d = U.datum, week = R.blokWeek(S.blok.start, d), split = splitVan(S, d);
  const ma = R.maandag(nu), dagen = [0, 1, 2, 3, 4, 5, 6].map((i) => R.plusDagen(ma, i));
  const getraind = new Set(S.sets.map((s) => s.d)), kies = U.kies || d;
  const kg = S.gewicht[d] && S.gewicht[d].kg, weken = R.weekGemiddelden(S.gewicht), wg = weken.find((w) => w.ma === R.maandag(d));
  const sets = R.werksets(S.sets), dezeWeek = sets.filter((s) => s.d >= ma && s.d <= nu);
  const oud = S.meta.oud && S.meta.oud.sets && !S.meta.oudGezien, isLeeg = !S.sets.length && !weken.length;
  return `<header class="kop"><div class="rij"><span>${lang(d)}</span><button class="v" data-a="open" data-v="basis" aria-label="Instellingen">V</button></div>
    <h1 class="groot">BULK</h1>
    <div class="streep" aria-hidden="true">${BLOK.map((_, i) => `<i class="${week.n > i ? 'a' : DELOAD_WEKEN.includes(i + 1) ? 'd' : ''}"></i>`).join('')}</div>
    <div class="rij" style="margin-top:8px;font-weight:700"><span>${week.in ? 'Week ' + week.n + ' van 12' : week.n < 1 ? 'Begint ' + kort(R.maandag(S.blok.start)) : 'Blok klaar'}</span><span>Doel RIR ${R.rirTekst(week)}</span></div><p>${week.opdracht}</p></header>
  <div class="vak" style="gap:16px">
    ${oud ? `<div class="kaart"><h2>Je oude logs staan erin</h2><p>${setsT(S.meta.oud.sets)} en ${S.meta.oud.gewicht} ${S.meta.oud.gewicht === 1 ? 'meting' : 'metingen'} van je lichaamsgewicht zijn overgenomen.</p>${knop('Mooi', 'gezien', 'oudGezien')}</div>` : ''}
    ${isLeeg ? `<div class="kaart"><h2>Heb je al logs?</h2><p>Zet dan eerst je back-up terug. Anders begin je gewoon met vandaag.</p>${knop('Naar back-up', 'open', 'basis')}</div>` : ''}
    ${P.ios && !P.thuis && !isLeeg && !S.meta.thuisGezien ? `<div class="kaart"><h2>Zet de app op je beginscherm</h2><p>Safari kan je gegevens wissen als je de app 7 dagen niet opent. Vanaf je beginscherm gebeurt dat niet.</p><div class="g2">${knop('Zo doe je dat', 'open', 'basis', 'blauw')}${knop('Later', 'gezien', 'thuisGezien')}</div></div>` : ''}
    ${kg && !U.weeg ? `<div class="kaart"><div class="rij"><div><h2>${d === nu ? '' : DAG[R.weekdag(d)] + ': '}${nl(kg, 1)} kg</h2><span class="dim">Gemiddeld deze week ${nl(wg.kg, 1)} kg</span></div>${knop('Aanpassen', 'weeg')}</div></div>`
    : `<div class="kaart"><h2>${d === nu ? 'Wat weeg je vanochtend?' : 'Wat woog je ' + DAG[R.weekdag(d)].toLowerCase() + '?'}</h2><div style="display:grid;grid-template-columns:1fr 96px;gap:8px;align-items:end">${stap('Gewicht in kg', 'weeg', U.weegKg ?? kg ?? (weken.length ? laatste(S) : null), 'placeholder="Tik je gewicht"')}${knop(kg ? 'Bewaar' : 'Klopt', 'weegOk', '', 'blauw')}</div></div>`}
    ${etenKaart(S, U, d, nu)}
    <div class="week">${dagen.map((x, i) => { const s = splitVan(S, x);
    return `<button data-a="dag" data-v="${x}" aria-pressed="${x === kies}" class="${getraind.has(x) ? 'gedaan' : x === nu && s ? 'nu' : s ? '' : 'rust'} ${x === kies ? 'kies' : ''}"><b>${DAG[i].slice(0, 2)}</b>${s ? SPLIT[s] : 'Rust'}</button>`; }).join('')}</div>
    ${kies === nu ? '' : `<div class="rij" style="background:var(--tile);padding:8px 8px 8px 16px;margin-top:-8px"><strong style="font-weight:600">${kies < nu ? 'Je logt voor' : 'Je bekijkt'} ${lang(kies).toLowerCase()}</strong>${knop('Naar vandaag', 'vandaag', '', '', 'style="flex:none"')}</div>`}
    ${dagKaart(S, U, kies, nu, split)}
    ${cijfers([[`${new Set(dezeWeek.map((s) => s.d)).size} van ${S.week.filter(Boolean).length}`, 'trainingen'], [dezeWeek.length, 'sets deze week'], [wg ? nl(wg.kg, 1) : '0', 'kg gemiddeld']])}
    ${knop('Weekprogramma aanpassen', 'open', 'programma')}</div>`;
}
export const etenVan = (S, d) => { const x = S.voeding[d]; return x && (x.kcal !== null || x.eiwit !== null) ? x : null; };
function etenKaart(S, U, d, nu) {
  const x = etenVan(S, d), doel = { kcal: splitVan(S, d) ? VOEDING.train : VOEDING.rust, eiwit: VOEDING.eiwit }, g = R.gemiddeldEten(S.voeding, nu);
  const plak = knop('Plak uit BEVEL', 'plak', '', x ? '' : 'blauw'), dag = d === nu ? 'vandaag' : DAG[R.weekdag(d)].toLowerCase();
  if (U.plakveld) return `<div class="kaart"><h2>Plak hier je tekst uit BEVEL</h2><p class="dim">Je iPhone gaf de tekst niet vanzelf door. Houd het vak ingedrukt en kies Plak.</p><textarea class="veld" data-i="plaktekst" rows="3" aria-label="Tekst uit BEVEL" style="padding:12px"></textarea>${knop('Laat maar', 'eetDicht')}</div>`;
  if (U.eet) return `<div class="kaart"><h2>Wat at je ${dag}?</h2><div class="g2 eten">${stap('Kcal', 'kcal', U.eet.kcal, 'inputmode="numeric" placeholder="kcal"')}${stap('Eiwit in gram', 'eiwit', U.eet.eiwit, 'inputmode="numeric" placeholder="gram"')}</div>
    <div class="${x ? 'g3' : 'g2'}">${knop('Bewaar', 'eetOk', '', 'blauw')}${x ? knop('Wis', 'eetWeg') : ''}${knop('Laat maar', 'eetDicht')}</div></div>`;
  const balk = (naam, n, tot, e) => `<div><div class="rij"><strong>${naam}</strong><span class="keer">${n === null ? 'niet ingevuld' : `<strong>${nl(n)}</strong> van ${nl(tot)}${e}`}</span></div><div class="balk" aria-hidden="true"><i style="width:${Math.min(100, ((n || 0) / tot) * 100)}%"></i></div></div>`;
  const over = x && x.kcal !== null ? doel.kcal - x.kcal : null;
  return `<div class="kaart">${x ? `<h2>${over === null ? 'Je eten' : over > 0 ? 'Nog ' + nl(over) + ' kcal' + (d === nu ? ' te gaan' : ' onder je doel') : over < 0 ? nl(-over) + ' kcal boven je doel' : 'Precies op je doel'}</h2>${balk('Kcal', x.kcal, doel.kcal, '')}${balk('Eiwit', x.eiwit, doel.eiwit, ' g')}`
    : `<h2>Wat at je ${dag}?</h2><p>Doel: ${nl(doel.kcal)} kcal en ${doel.eiwit} g eiwit.</p>`}
    <div class="g2">${plak}${knop(x ? 'Aanpassen' : 'Zelf invullen', 'eet')}</div>
    ${g.kcal.n || g.eiwit.n ? `<p class="dim klein">Laatste 7 dagen gemiddeld: ${[g.kcal.n ? nl(g.kcal.gem) + ' kcal' : '', g.eiwit.n ? g.eiwit.gem + ' g eiwit' : ''].filter(Boolean).join(' en ')}. ${Math.max(g.kcal.n, g.eiwit.n)} van 7 dagen gelogd, vandaag telt nog niet mee.</p>` : ''}</div>`;
}
const laatste = (S) => { const l = Object.keys(S.gewicht).filter((d) => S.gewicht[d].kg).sort(); return S.gewicht[l[l.length - 1]].kg; };
function dagKaart(S, U, kies, nu) {
  const s = splitVan(S, kies), titel = (kies === nu ? 'Vandaag' : DAG[R.weekdag(kies)]) + ': ' + (s ? SPLIT[s].toLowerCase() : 'rust');
  if (!s) return `<div class="kol"><h2>${titel}</h2><p>${kies <= nu ? 'Rustdag. Toch trainen? Kies hieronder een training.' : 'Rustdag.'}</p>${kies <= nu ? `<div class="g3">${Object.entries(SPLIT).map(([k, t]) => knop(t, 'kiesSplit', k)).join('')}</div>` : ''}</div>`;
  const week = R.blokWeek(S.blok.start, kies), l = lijstVan(S, kies);
  const n = l.reduce((a, e) => a + R.geplandeSets(itemVan(S, s, e), week), 0), gedaan = R.werksets(S.sets).filter((x) => x.d === kies).length;
  const kanRuil = kies > nu && !S.sets.some((x) => x.d === nu);
  return `<div class="kol"><h2>${titel}</h2><p>${l.length} oefeningen, ${n} sets, ongeveer ${Math.max(5, Math.round(n * 3.4 / 5) * 5)} min</p>
    ${kies > nu ? `<p class="dim">${l.map((e) => h(oef(S, e).n)).join(', ')}.</p>` : ''}
    ${kies <= nu ? knop(S.klaar[kies] && gedaan ? 'Bekijk je training' : gedaan ? 'Verder met ' + SPLIT[s].toLowerCase() : 'Start ' + SPLIT[s].toLowerCase(), 'tab', 'training', 'blauw vol') : ''}
    ${kanRuil ? knop('Vandaag deze training doen', 'ruil', kies) : ''}
    ${kies <= nu && !gedaan ? `<button class="link" data-a="andere">${U.andere ? 'Laat maar' : 'Andere training kiezen'}</button>${U.andere ? `<div class="g3">${Object.entries(SPLIT).filter(([k]) => k !== s).map(([k, t]) => knop(t, 'kiesSplit', k)).join('')}${knop('Rust', 'kiesSplit', '')}</div>` : ''}` : ''}</div>`;
}

// ---------- training ----------
export function trainingS(S, U) {
  const d = U.datum, split = splitVan(S, d), l = lijstVan(S, d), ks = l.map((e) => kijk(S, d, e));
  const werk = R.werksets(S.sets).filter((s) => s.d === d), n = ks.reduce((a, k) => a + Math.max(k.doel.sets, k.werk.length), 0);
  const rirs = werk.filter((s) => s.rir !== null).map((s) => s.rir), week = R.blokWeek(S.blok.start, d);
  const bezig = werk.length ? werk.slice().sort((a, b) => String(a.t).localeCompare(String(b.t))).pop().e : '';
  return `<header class="kop"><div class="rij" style="min-height:32px"><span>${lang(d)}</span><span>${week.in ? 'Week ' + week.n : ''}</span></div><h1 class="groot">${split ? SPLIT[split].toUpperCase() : 'RUST'}</h1>
    <div class="streep" aria-hidden="true">${Array.from({ length: Math.max(n, 1) }, (_, i) => `<i class="${i < werk.length ? 'a' : ''}"></i>`).join('')}</div>
    <div class="rij" style="margin-top:8px;font-weight:700"><span>${werk.length} van ${n} sets</span><span>${rirs.length ? 'Gemiddeld RPE ' + nl(10 - rirs.reduce((a, b) => a + b, 0) / rirs.length, 1) : 'Doel RIR ' + R.rirTekst(week)}</span></div></header>
  ${anders(U)}${week.deload && l.length ? '<div class="strook">Deloadweek: halve sets en 10% lichter.</div>' : ''}
  <div class="vak">${l.length ? `<div class="oefs">${ks.map((k, i) => oefKaart(l[i], k, bezig)).join('')}</div>` : '<p>Rustdag. Wil je toch iets doen, voeg dan een oefening toe of kies een training op Vandaag.</p>'}
    <div class="${werk.length ? 'g2' : 'kol'}">${knop('Oefening toevoegen', 'zoek', 'vandaag')}${werk.length ? knop(werk.length >= n ? 'Klaar' : 'Training afronden', 'afronden', '', 'blauw') : ''}</div></div>`;
}
function oefKaart(e, k, bezig) {
  const klaar = k.werk.length >= k.doel.sets, nu = !klaar && e === bezig, last = k.werk[k.werk.length - 1], kg = last ? last.kg : k.doel.kg;
  const [tag, tk] = klaar ? ['Klaar', 'k'] : nu ? ['Nu bezig', ''] : k.doel.soort === 'zwaarder' ? ['Zwaarder', 'b'] : k.item.x && k.week.extra ? ['Extra set', 'b'] : k.doel.soort === 'eerste' ? ['Eerste keer', ''] : [k.o.tag, ''];
  return `<button class="oef" data-a="oef" data-v="${h(e)}"><span class="beeld ${nu ? 'nu' : ''}">${beeld(k.o, 113)}<span class="tag ${tk}">${h(tag)}</span></span><span class="naam"><span>${h(k.o.n)}</span><span>${kg ? nl(kg) + ' kg' : ''}</span></span>
    <span class="maten">${Array.from({ length: Math.max(k.doel.sets, k.werk.length) }, (_, j) => { const s = k.werk[j]; return `<i class="${s ? 'd' : nu && j === k.werk.length ? 'n' : ''}">${s ? s.r : k.doel.soort === 'eerste' ? '' : k.doel.reps[j]}</i>`; }).join('')}</span></button>`;
}

// ---------- oefening ----------
export function volgendeOef(S, d, e) {
  const l = lijstVan(S, d), i = l.indexOf(e);
  return l.slice(i + 1).concat(l.slice(0, i)).find((x) => { const k = kijk(S, d, x); return k.werk.length < k.doel.sets; }) || '';
}
export function oefeningS(S, U) {
  const k = kijk(S, U.datum, U.ex), c = concept(S, U), { o, item, doel, werk, warm, vorige, week } = k;
  const last = werk[werk.length - 1], vol = werk.length >= doel.sets, volg = volgendeOef(S, U.datum, U.ex);
  let t = '', neem = null;
  if (last && vol) {
    const v = R.volgendGewicht(werk, item, o.stap);
    t = 'Klaar. ' + (week.deload ? 'Na je deload ga je weer verder op je oude gewicht.' : v.soort === 'zwaarder' ? 'Volgende keer ' + nl(v.kg) + ' kg.' : v.soort === 'lichter' ? 'Volgende keer ' + nl(v.kg) + ' kg, dit was te zwaar voor ' + item.lo + ' reps.' : 'Volgende keer ' + (v.kg > 0 ? nl(v.kg) + ' kg, ' : '') + '1 rep erbij.');
  } else if (last) {
    const a = R.advies(last, k.rir, o.stap);
    t = { goed: last.kg > 0 ? 'Goed gemikt. Hou ' + nl(last.kg) + ' kg aan.' : 'Goed gemikt. Ga zo door.', zwaar: 'Zwaarder dan bedoeld. Mik nu op ' + a.r + ' reps.', falen: 'Je zat op falen. Mik nu op ' + a.r + ' reps.', licht: 'Te licht. Pak ' + nl(a.kg) + ' kg voor je volgende set.', geen: '' }[a.soort];
    if (a.r && a.r !== c.r) neem = 'r|' + a.r;
    if (a.soort === 'licht' && a.kg !== c.kg) neem = 'kg|' + a.kg;
  } else if (doel.soort === 'eerste') t = 'Eerste keer. Kies een gewicht waarmee je ' + item.lo + ' tot ' + item.hi + ' reps haalt en ' + R.rirTekst(k.rir) + ' overhoudt.';
  else if (doel.soort === 'zwaarder') t = 'Vorige keer haalde je alles. Vandaag een stap zwaarder: ' + nl(doel.kg) + ' kg.';
  else if (doel.soort === 'lichter') t = 'Vorige keer kwam je niet aan ' + item.lo + ' reps. Vandaag ' + nl(doel.kg) + ' kg.';
  return `${anders(U)}<div class="vak top" style="gap:11px"><div class="rij">${knop('Terug', 'dicht')}${knop('Instellen', 'open', 'instel')}</div>
    <div style="display:flex;gap:10px"><div style="flex:1;min-width:0"><h1 style="font-size:23px">${h(o.n)}</h1>
      <p class="dim klein" style="margin-top:4px">${[o.stand, o.greep, 'rust ' + klok(o.rust)].filter(Boolean).map(h).join(', ')}</p>
      <p class="dim klein">${vorige ? 'Vorige keer ' + setLijst(vorige.sets) : 'Nog niet eerder gelogd'}</p>${o.notitie ? `<p class="klein" style="margin-top:4px">${h(o.notitie)}</p>` : ''}</div><div class="zij">${beeld(o, 88)}</div></div>
    ${warm.length ? `<div class="sets">${warm.map((s) => `<button class="w" data-a="zet" data-v="${h(s.id)}"><b>${kgRkort(s)}</b>opwarmen</button>`).join('')}</div>` : ''}
    <div class="sets">${Array.from({ length: Math.max(doel.sets, werk.length) }, (_, j) => { const s = werk[j];
    return s ? `<button class="d" data-a="zet" data-v="${h(s.id)}" aria-label="Set ${j + 1} aanpassen"><b>${kgRkort(s)}</b>${s.rir === null ? 'geen RIR' : 'RIR ' + rirT(s.rir)}</button>` : `<div class="${j === werk.length ? 'n' : ''}"><b>Set ${j + 1}</b>${doel.soort === 'eerste' ? item.lo + ' tot ' + item.hi : 'doel ' + doel.reps[j]}</div>`; }).join('')}</div>
    <div class="g2">${keuze([['', 'Werkset'], ['1', 'Opwarmset']], 'warm', c.w ? '1' : '')}</div>
    <div class="g2">${stap('Gewicht in kg', 'kg', c.kg, 'placeholder="kg"')}${stap('Reps', 'r', c.r, 'inputmode="numeric"')}</div>
    ${c.w ? '<p class="dim klein">Een opwarmset telt niet mee voor je doelen en records.</p>' : `<div class="kol" style="gap:6px"><div class="rij"><strong>RIR, met RPE eronder</strong><strong style="color:var(--bluetext)">Doel ${R.rirTekst(k.rir)}</strong></div>${rirRij(c.rir, k.rir)}<p class="dim klein" id="rirtekst">${RIR_TEKST[c.rir]}</p></div>`}
    ${knop(c.w ? 'Opwarmset loggen' : vol ? 'Extra set loggen' : 'Set ' + (werk.length + 1) + ' loggen', 'log', '', 'blauw vol')}
    ${t ? `<div class="kaart rij" style="flex-direction:row;padding:10px 14px"><strong style="font-weight:600">${t}</strong>${neem && !c.w ? knop('Neem over', 'neem', neem, 'blauw') : ''}</div>` : ''}
    ${werk.length ? knop(volg ? 'Naar ' + h(oef(S, volg).n.toLowerCase()) : 'Training afronden', volg ? 'oef' : 'afronden', volg, vol ? 'blauw' : '') : ''}</div>`;
}
const setLijst = (l) => { const kg = [...new Set(l.map((s) => s.kg))]; return kg.length === 1 ? (kg[0] > 0 ? nl(kg[0]) + ' kg: ' : 'reps: ') + l.map((s) => s.r).join(', ') : l.map((s) => nl(s.kg) + ' × ' + s.r).join(', '); };
export const klok = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

export function zetS(S, U) {
  const s = S.sets.find((x) => x.id === U.zet), c = { ...s, ...(U.draft || {}) };
  return blad('Set aanpassen', `<p><strong>${h(oef(S, s.e).n)}</strong>, ${lang(s.d).toLowerCase()}</p><div class="g2">${keuze([['', 'Werkset'], ['1', 'Opwarmset']], 'warm', c.w ? '1' : '')}</div>
    <div class="g2">${stap('Gewicht in kg', 'kg', c.kg)}${stap('Reps', 'r', c.r, 'inputmode="numeric"')}</div>${c.w ? '' : `<div class="kol"><strong>RIR, met RPE eronder</strong>${rirRij(c.rir)}</div>`}${s.n ? `<p class="dim">${h(s.n)}</p>` : ''}
    ${knop('Bewaar', 'zetOk', '', 'blauw vol')}${knop('Verwijder deze set', 'zetWeg')}`, 'zetTerug');
}
export function instelS(S, U) {
  const o = oef(S, U.ex), g = ['Neutraal', 'Bovenhands', 'Onderhands', 'Touw'];
  return blad(h(o.n), `<p class="dim">Dit onthoudt de app voor deze oefening.</p>
    <div class="rij"><strong>Rusttijd</strong><span class="rij" style="gap:0"><button class="pm" data-a="inst" data-v="rust|-15" aria-label="Rusttijd omlaag">−</button><b style="width:70px;text-align:center;font-size:19px">${o.rust ? klok(o.rust) : 'uit'}</b><button class="pm" data-a="inst" data-v="rust|15" aria-label="Rusttijd omhoog">+</button></span></div>
    <div class="kol"><strong>Gewichtsstap in kg</strong><div class="g4">${keuze([0.5, 1, 1.25, 2, 2.5, 5, 10, 20].map((x) => [String(x), nl(x)]), 'instStap', String(o.stap))}</div></div>
    <label class="kol">Stand van het toestel<input class="veld" data-i="stand" maxlength="40" value="${h(o.stand)}" placeholder="Bijvoorbeeld stoel 4" enterkeyhint="done"></label>
    <div class="kol"><strong>Greep</strong><div class="g2">${keuze(g.map((x) => [x, x]), 'greep', o.greep || '')}</div></div>
    <label class="kol">Notitie<input class="veld" data-i="notitie" maxlength="300" value="${h(o.notitie)}" placeholder="Bijvoorbeeld ellebogen laag" enterkeyhint="done"></label>${knop('Klaar', 'terugOef', '', 'blauw vol')}`, 'terugOef');
}
export function zoekLijst(S, U) {
  const q = (U.zoekt || '').toLowerCase().trim().split(/\s+/).filter(Boolean), tel = {};
  S.sets.forEach((s) => { tel[s.e] = (tel[s.e] || 0) + 1; });
  const heeft = new Set(U.doel === 'vandaag' ? lijstVan(S, U.datum) : S.programma[U.split].map((x) => x.e));
  const l = [...Object.values(S.eigen), ...Object.values(OEFENING)].filter((o) => !heeft.has(o.id) && q.every((w) => (o.n + ' ' + o.tag).toLowerCase().includes(w))).sort((a, b) => (tel[b.id] || 0) - (tel[a.id] || 0) || a.n.localeCompare(b.n));
  return (l.length ? l.slice(0, 40).map((o) => `<button data-a="kiesOef" data-v="${h(o.id)}" class="rij foto"><span class="mini">${beeld(o, 52)}</span><strong>${h(o.n)}</strong><span class="dim keer">${h(o.tag)}</span></button>`).join('') : '<p class="dim" style="border:0">Niks gevonden. Maak hem hieronder zelf aan.</p>');
}
export function zoekS(S, U) {
  return blad('Oefening toevoegen', `<label class="kol">Zoek op naam of spier<input class="veld" type="search" data-i="zoekt" value="${h(U.zoekt)}" placeholder="Bijvoorbeeld curl of buik" autocomplete="off"></label>${knop('Eigen oefening maken', 'open', 'nieuw')}<div class="lijst" id="gevonden">${zoekLijst(S, U)}</div>`, 'zoekTerug');
}
export function nieuwS(S, U) {
  const n = U.nieuw;
  return blad('Eigen oefening', `<label class="kol">Naam<input class="veld" data-i="nnaam" maxlength="60" value="${h(n.n)}" placeholder="Bijvoorbeeld ab wheel" enterkeyhint="done"></label>
    <div class="kol"><strong>Welke spier?</strong><div class="g3">${keuze(Object.entries(SPIER), 'nspier', n.m, 'smal')}</div></div><div class="g2">${stap('Reps vanaf', 'nlo', n.lo, 'inputmode="numeric"')}${stap('Reps tot', 'nhi', n.hi, 'inputmode="numeric"')}</div>
    <div class="kol"><strong>Gewichtsstap in kg</strong><div class="g4">${keuze([1, 1.25, 2.5, 5].map((x) => [String(x), nl(x)]), 'nstap', String(n.stap))}</div></div>${knop('Bewaar en voeg toe', 'nieuwOk', '', 'blauw vol')}`, 'nieuwTerug');
}
export function klaarS(S, U, P) {
  const d = U.datum, werk = R.werksets(S.sets).filter((s) => s.d === d), split = splitVan(S, d), rirs = werk.filter((s) => s.rir !== null).map((s) => s.rir);
  const t = werk.map((s) => Date.parse(s.t)).filter((x) => x > 0), min = t.length > 1 ? Math.round((Math.max(...t) - Math.min(...t)) / 6e4) : 0;
  const rec = R.records(S.sets).filter((r) => r.d === d).map((r) => ({ ...r, naam: oef(S, r.e).n }));
  const volg = [...new Set(werk.map((s) => s.e))].map((e) => { const k = kijk(S, d, e); return [k.o.n, R.volgendGewicht(k.werk, k.item, k.o.stap), k.week.deload]; }).filter((x) => x[1].soort === 'zwaarder' && !x[2]);
  return blad('Lekker, het zit erop', `<p class="dim">${split ? SPLIT[split] + ', ' : ''}${lang(d).toLowerCase()}. ${nl(Math.round(werk.reduce((a, s) => a + s.kg * s.r, 0)))} kg verplaatst.</p>
    <div style="background:var(--blue);color:#fff;padding:14px 16px">${cijfers([[werk.length, 'sets'], [min, 'minuten'], [rirs.length ? nl(10 - rirs.reduce((a, b) => a + b, 0) / rirs.length, 1) : '0', 'gem. RPE'], [rec.length, rec.length === 1 ? 'record' : 'records']])}</div>
    ${rec.length ? `<div class="kol">${rec.map(recordT).join('')}</div>` : ''}
    ${volg.length ? `<div class="kol"><h2>Volgende keer zwaarder</h2>${volg.map((v) => `<div class="rij"><span>${h(v[0])}</span><strong class="keer">${nl(v[1].kg)} kg</strong></div>`).join('')}</div>` : ''}
    <div class="kaart"><h2>Back-up</h2><p>Op dit toestel staat al een automatische kopie. Raak je je telefoon kwijt, dan heb je alleen iets aan een kopie daarbuiten.</p><p class="dim">${buiten(S)}</p>
    <div class="g2">${knop('Bewaar bestand', 'bestand')}${knop(P.google ? 'Naar Google Sheet' : 'Verbind Google', 'sheet', '', '', U.bezig ? 'disabled' : '')}</div></div>${knop('Terug naar vandaag', 'tab', 'vandaag', 'blauw vol')}`);
}
const buiten = (S) => { const l = [S.meta.bestand, S.meta.sheet].filter(R.isDatum).sort().pop(), n = l ? R.dagenTussen(l, R.vandaag()) : -1; return n < 0 ? 'Nog nooit buiten dit toestel bewaard.' : 'Laatst buiten dit toestel bewaard: ' + (n === 0 ? 'vandaag' : n === 1 ? 'gisteren' : n + ' dagen geleden') + '.'; };

// ---------- lichaam ----------
export const lichaamS = (S, U) => seg([['Gewicht', 'Gewicht'], ['Spieren', 'Spieren']], 'seg', U.seg.lichaam) + `<div class="vak">${U.seg.lichaam === 'Gewicht' ? gewichtS(S) : spierenS(S, U)}</div>`;
function gewichtS(S) {
  const w = R.weekGemiddelden(S.gewicht), start = R.maandag(S.blok.start);
  if (!w.length) return `<h1>Nog geen gewicht</h1><p>Vul elke ochtend je gewicht in op Vandaag. Na 3 weken zie je hier of je op schema ligt.</p>${knop('Vul je gewicht in', 'tab', 'vandaag', 'blauw vol')}`;
  const nu = w[w.length - 1], vor = w[w.length - 2], dif = vor ? Math.round((nu.kg - vor.kg) * 100) / 100 : 0, inBlok = w.filter((x) => x.ma >= start), t = R.tempo(inBlok);
  const van = [w.slice(-16)[0].ma, start].sort()[0] < R.plusDagen(start, -56) ? R.plusDagen(start, -56) : [w.slice(-16)[0].ma, start].sort()[0], tot = [R.plusDagen(start, 77), nu.ma].sort()[1];
  const punten = w.filter((x) => x.ma >= van), basis = (inBlok[0] || nu), a = Math.round(R.dagenTussen(basis.ma, R.plusDagen(start, 77)) / 7);
  const toon = a > 0, eind = toon ? TEMPO.map((x) => basis.kg + x * a) : [basis.kg], alle = punten.map((p) => p.kg).concat(eind), lo = Math.floor(Math.min(...alle) - 0.4), hi = Math.ceil(Math.max(...alle) + 0.4);
  const X = (d) => 12 + (R.dagenTussen(van, d) / Math.max(7, R.dagenTussen(van, tot))) * 80, Y = (k) => 92 - ((k - lo) / (hi - lo)) * 82, stapKg = Math.max(1, Math.ceil((hi - lo) / 4));
  const lijnen = []; for (let k = lo; k <= hi; k += stapKg) lijnen.push(k);
  const rond = R.plusDagen(start, 77);
  return `<h1>${nl(nu.kg, 1)} kg gemiddeld</h1><p>${vor ? 'Deze week ' + (dif > 0 ? '+' : '') + nl(dif, 1) + ' kg. ' : ''}Doel: 0,1 tot 0,2 kg erbij per week.</p>
    <div class="grafiek" role="img" aria-label="Weekgemiddelden van je gewicht"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${toon ? `<polygon points="${X(basis.ma)},${Y(basis.kg)} ${X(rond)},${Y(eind[1])} ${X(rond)},${Y(eind[0])}" fill="var(--blue)" fill-opacity=".5"/>` : ''}<polyline points="${punten.map((p) => X(p.ma) + ',' + Y(p.kg)).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>
      ${lijnen.map((k) => `<span style="left:8px;top:${Y(k)}%;transform:translateY(-50%)">${k}</span>`).join('')}${punten.map((p) => `<i class="pt ${p.ma < start ? 'oud' : ''}" style="position:absolute;left:${X(p.ma)}%;top:${Y(p.kg)}%"></i>`).join('')}</div>
    <div class="rij klein dim" style="margin-top:-8px"><span>${kort(van)}</span><span>${kort(R.plusDagen(tot, 6))}</span></div>
    ${toon ? '<div class="legenda" style="justify-content:flex-start"><span><i style="background:var(--blue);opacity:.6"></i>Je doel. De lijn is je weekgemiddelde.</span></div>' : ''}
    <div class="kaart"><strong style="font-weight:600">${t === null ? 'Je tempo telt vanaf 3 weken met metingen. Je zit nu op ' + inBlok.length + '. De eerste stijging is vooral water.' : 'Je gaat ' + nl(Math.abs(t)) + ' kg per week ' + (t < 0 ? 'omlaag' : 'omhoog') + '. ' + (t > TEMPO[1] ? 'Dat is sneller dan je doel. Blijft dat volgende week zo, eet dan 100 tot 150 kcal per dag minder.' : t < TEMPO[0] ? 'Dat is langzamer dan je doel. Eet 100 tot 150 kcal per dag meer.' : 'Dat ligt op schema, niks veranderen.')}</strong></div>
    <h2>Metingen</h2><div class="lijst" style="margin-top:-8px">${Object.keys(S.gewicht).filter((d) => S.gewicht[d].kg).sort().reverse().slice(0, 21).map((d) => `<div class="rij"><span>${lang(d)}</span><span class="rij"><strong>${nl(S.gewicht[d].kg, 1)} kg</strong>${knop('Wis', 'gewichtWeg', d, '', `aria-label="Wis meting van ${lang(d)}"`)}</span></div>`).join('')}</div>`;
}
function spierenS(S, U) {
  const plan = U.kaart === 'plan', d = R.vandaag(), week = R.blokWeek(S.blok.start, d);
  const sets = plan ? S.week.filter(Boolean).flatMap((s) => S.programma[s].flatMap((p) => Array.from({ length: R.geplandeSets(p, week) }, () => ({ e: p.e, d, rir: 2 })))) : S.sets;
  const t = R.setsPerSpier(sets, (e) => oef(S, e), d), keys = Object.keys(SPIER), inZ = keys.filter((k) => t[k].n >= 10).length, q = t[U.spier];
  const kleur = (k) => (k === U.spier ? 'var(--inv)' : t[k].n >= 10 ? 'var(--zin)' : t[k].n >= 7.5 ? 'var(--znear)' : 'var(--zlow)');
  const helft = (l) => l.map(([m, p]) => `<path d="${p}" fill="${m ? kleur(m) : 'var(--znone)'}" ${m ? `data-a="spier" data-v="${m}"` : ''}/>`).join('');
  const pop = (x, l) => `<g transform="translate(${x} 6) scale(1.08)"><ellipse cx="0" cy="24" rx="16" ry="21" fill="var(--znone)"/><g>${helft(l)}</g><g transform="scale(-1 1)">${helft(l)}</g></g>`;
  return `<h1 style="font-size:22px">${inZ} van de 12 spieren ${inZ === 1 ? 'zit' : 'zitten'} in je groeizone</h1><div class="g2" style="gap:0">${keuze([['gedaan', 'Laatste 7 dagen'], ['plan', 'Je hele weekplan']], 'kaart', U.kaart)}</div>
    <svg viewBox="20 0 350 450" width="100%" height="300" role="img" aria-label="Voor- en achterkant van je lichaam. Kies hieronder een spier voor details." style="cursor:pointer">${pop(103, VOORKANT)}${pop(287, ACHTERKANT)}</svg>
    <div class="legenda">${[['zin', 'Groeizone'], ['znear', 'Bijna'], ['zlow', 'Tekort'], ['inv', 'Gekozen']].map(([c, n]) => `<span><i style="background:var(--${c})"></i>${n}</span>`).join('')}</div>
    <div class="paneel"><div class="rij"><span style="font-weight:900;font-stretch:125%;font-size:20px">${SPIER[U.spier]}</span><strong>${setsT(q.n)}</strong></div>
      <div class="zone"><i></i><b style="left:${Math.min(100, q.n * 4)}%"></b></div><div class="schaal"><span style="left:0;transform:none">0</span><span style="left:40%">10</span><span style="left:80%">20</span></div>
      <p>${q.heel} hele en ${q.half} halve. ${q.n > 20 ? 'Boven je groeizone, meer hoeft niet.' : q.n >= 10 ? 'Zit in je groeizone.' : 'Nog ' + setsT(10 - q.n) + ' tot je groeizone.'}</p></div>
    ${plan ? knop('Weekprogramma aanpassen', 'open', 'programma') : ''}<div class="g3">${keys.slice().sort((a, b) => t[a].n - t[b].n).map((k) => knop(SPIER[k] + ' ' + nl(t[k].n, t[k].n % 1 ? 1 : 0), 'spier', k, 'smal ' + (k === U.spier ? 'aan' : t[k].n >= 10 ? 'blauw' : ''))).join('')}</div>`;
}

// ---------- progressie ----------
export const progressieS = (S, U) => seg([['Oefening', 'Oefening'], ['Records', 'Records'], ['Historie', 'Historie']], 'seg', U.seg.progressie) + `<div class="vak">${{ Oefening: grafiekS, Records: recordsS, Historie: historieS }[U.seg.progressie](S, U)}</div>`;
const leegS = (t) => `<h1>${t}</h1><p>Log je eerste training, dan vult dit zich vanzelf.</p>${knop('Naar je training', 'tab', 'training', 'blauw vol')}`;
function grafiekS(S, U) {
  const laatst = {}; R.werksets(S.sets).forEach((s) => { if (!laatst[s.e] || s.d > laatst[s.e]) laatst[s.e] = s.d; });
  const ids = Object.keys(laatst).sort((a, b) => laatst[b].localeCompare(laatst[a]) || oef(S, a).n.localeCompare(oef(S, b).n));
  if (!ids.length) return leegS('Nog geen progressie');
  const oord = Object.fromEntries(ids.map((e) => [e, R.stilstand(R.sessies(S.sets, e, S.blok.start))])), recent = R.plusDagen(R.vandaag(), -28);
  const stil = ids.filter((e) => oord[e].oordeel === 'stil' && laatst[e] >= recent);
  const e = ids.includes(U.pEx) ? U.pEx : stil[0] || ids[0], alle = R.sessies(S.sets, e, S.blok.start), split = alle[alle.length - 1].s, l = alle.filter((x) => x.s === split).slice(-6);
  const p = l.map((x) => { const kg = Math.max(...x.sets.map((s) => s.kg)), rr = x.sets.filter((s) => s.rir !== null).map((s) => s.rir); return { d: x.d, kg, r: x.sets.reduce((a, s) => a + s.r, 0), n: x.sets.length, rir: rr.length ? rr.reduce((a, b) => a + b, 0) / rr.length : null, deload: x.deload }; });
  const i = Math.min(U.pPt ?? 99, p.length - 1), q = p[i], lo = Math.min(...p.map((x) => x.kg)), hi = Math.max(...p.map((x) => x.kg)), X = (j) => (p.length === 1 ? 50 : 10 + j * (80 / (p.length - 1))), Y = (k) => (hi === lo ? 48 : 74 - ((k - lo) / (hi - lo)) * 52);
  const o = oord[e], dk = Math.round((p[p.length - 1].kg - p[0].kg) * 100) / 100;
  return `${stil.length ? `<div class="kaart"><strong>${stil.length === 1 ? '1 oefening staat' : stil.length + ' oefeningen staan'} stil</strong><p>${stil.map((x) => h(oef(S, x).n)).join(', ')}. Al 3 trainingen geen kg, rep of RIR beter.</p></div>` : ''}
    <h1 style="font-size:24px">${h(oef(S, e).n)}${p.length > 1 ? ': ' + (dk > 0 ? nl(dk) + ' kg erbij' : dk < 0 ? nl(-dk) + ' kg eraf' : 'zelfde gewicht') : ''}</h1>
    <div class="grafiek" style="height:180px"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${p.map((x, j) => X(j) + ',' + Y(x.kg)).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>
      ${p.map((x, j) => `<button data-a="punt" data-v="${j}" class="${j === i ? 'aan' : ''}" aria-label="${kort(x.d)}, ${nl(x.kg)} kg, ${x.r} reps" style="left:${X(j)}%;top:${Y(x.kg)}%"><i></i><b>${nl(x.kg)}</b></button><span style="left:${X(j)}%;bottom:5px;transform:translateX(-50%);white-space:nowrap">${kort(x.d)}</span>`).join('')}</div>
    ${cijfers([[nl(q.kg), 'kg'], [q.r, 'reps in ' + setsT(q.n)], [q.rir === null ? 'geen' : nl(q.rir, 1), 'RIR'], [q.rir === null ? 'geen' : nl(10 - q.rir, 1), 'RPE']])}${q.deload ? '<p class="dim">Dit was een deload.</p>' : ''}
    <div class="kaart"><p><strong>${o.oordeel === 'stil' ? 'Stilstand.' : o.oordeel === 'weinig' ? 'Nog te vroeg.' : 'Op koers.'}</strong> ${{ stil: 'Al 3 trainingen geen kg, rep of RIR beter. Check in deze volgorde: slaap, eten, techniek, vermoeidheid.', weinig: 'Na 3 trainingen op dezelfde dag krijg je een oordeel. Je zit op ' + o.n + '.', reps: 'Zelfde gewicht, maar ' + o.reps + (o.reps === 1 ? ' rep' : ' reps') + ' erbij in 3 trainingen.', goed: 'Je gaat vooruit in gewicht, reps of RIR.' }[o.oordeel]}</p></div>
    <div class="g2">${ids.slice(0, U.meer ? 200 : 10).map((x) => knop(h(oef(S, x).n), 'pEx', x, (x === e ? 'blauw' : ''), `aria-pressed="${x === e}"`)).join('')}</div>${ids.length > 10 && !U.meer ? knop('Toon alle ' + ids.length + ' oefeningen', 'meer') : ''}`;
}
function recordsS(S) {
  if (!S.sets.length) return leegS('Nog geen records');
  const r = R.records(S.sets), nu = R.vandaag(), blok = r.filter((x) => x.d >= R.maandag(S.blok.start)).length;
  const top = {}; R.werksets(S.sets).forEach((s) => { const t = top[s.e]; if (!t || s.kg > t.kg || (s.kg === t.kg && s.r > t.r)) top[s.e] = s; });
  return `<h1>${blok} ${blok === 1 ? 'record' : 'records'} in dit blok</h1><p class="dim">Meer reps met hetzelfde gewicht telt ook. De eerste keer dat je een oefening doet niet.</p>
    <div class="kol" style="gap:6px">${r.slice(0, 15).map((x) => `<div class="rec ${x.d === nu ? 'nu' : ''}"><div class="rij"><strong>${h(oef(S, x.e).n)}</strong><strong class="keer">${kgR(x)}</strong></div><div class="rij dim klein"><span>${x.soort === 'reps' ? 'was ' + x.was + ' reps' : 'was ' + nl(x.was) + ' kg'}</span><span>${kort(x.d)}</span></div></div>`).join('')}</div>
    <h2>Zwaarste per oefening</h2><div class="lijst" style="margin-top:-8px">${Object.values(top).sort((a, b) => oef(S, a.e).n.localeCompare(oef(S, b.e).n)).map((s) => `<div class="rij"><span>${h(oef(S, s.e).n)}</span><strong class="keer">${kgR(s)}</strong></div>`).join('')}</div>`;
}
function historieS(S, U) {
  const per = {}; S.sets.forEach((s) => { (per[s.d] = per[s.d] || []).push(s); });
  const ds = Object.keys(per).sort().reverse();
  if (!ds.length) return leegS('Nog geen historie');
  return `<h1>${ds.length} ${ds.length === 1 ? 'training' : 'trainingen'}</h1><p class="dim">Tik op een training en daarna op een set om hem aan te passen.</p><div class="lijst">${ds.slice(0, U.meer ? 2000 : 30).map((d) => { const l = per[d].slice().sort((a, b) => String(a.t).localeCompare(String(b.t))), open = U.dagOpen === d, s = splitVan(S, d);
    return `<button class="rij" data-a="dagOpen" data-v="${d}" aria-expanded="${open}"><span><strong style="display:block">${lang(d)}${d.slice(0, 4) === R.vandaag().slice(0, 4) ? '' : ' ' + d.slice(0, 4)}</strong><span class="dim">${s ? SPLIT[s] + ', ' : ''}${setsT(R.werksets(l).length)}</span></span><span style="color:var(--bluetext);font-weight:700">${open ? 'Dicht' : 'Open'}</span></button>${open ? `<div class="kol" style="padding:12px 0">${[...new Set(l.map((x) => x.e))].map((e) => `<strong>${h(oef(S, e).n)}</strong><div class="sets vul">${l.filter((x) => x.e === e).map((x) => `<button class="${x.w ? 'w' : 'd'}" data-a="zet" data-v="${h(x.id)}"><b>${kgRkort(x)}</b>${x.w ? 'opwarmen' : x.rir === null ? 'geen RIR' : 'RIR ' + rirT(x.rir)}</button>`).join('')}</div>`).join('')}</div>` : ''}`; }).join('')}</div>${ds.length > 30 && !U.meer ? knop('Toon alles', 'meer') : ''}`;
}

// ---------- programma en basis ----------
export function programmaS(S, U) {
  const l = S.programma[U.split], week = R.blokWeek(S.blok.start, R.vandaag());
  return blad('Je weekprogramma', `${seg(Object.entries(SPLIT), 'split', U.split, 'los')}<div class="rij"><h2>${SPLIT[U.split]}: ${setsT(l.reduce((a, x) => a + x.n, 0))}</h2><span class="dim">Tik op een naam</span></div>
    ${l.map((p, i) => { const o = oef(S, p.e), open = U.pOpen === p.e; return `<div class="kol"><div class="rij"><button class="oef" style="flex:1;gap:0;min-height:44px;justify-content:center" data-a="pOpen" data-v="${h(p.e)}" aria-expanded="${open}"><strong>${h(o.n)}</strong><span class="dim klein">${p.lo} tot ${p.hi} reps, ${h(o.tag.toLowerCase())}</span></button>${teller('Sets ' + o.n, 'pSets', p.e, p.n)}</div>
      ${open ? `<div class="kaart"><div class="rij"><span>Reps vanaf</span>${teller('Reps vanaf', 'pLo', p.e, p.lo)}</div><div class="rij"><span>Reps tot</span>${teller('Reps tot', 'pHi', p.e, p.hi)}</div>${p.x ? `<p class="dim klein">Krijgt in de zware weken 1 set extra${week.extra ? ', dus ook deze week' : ''}.</p>` : ''}<div class="g3">${knop('Omhoog', 'pSchuif', p.e + '|-1', '', i ? '' : 'disabled')}${knop('Omlaag', 'pSchuif', p.e + '|1', '', i < l.length - 1 ? '' : 'disabled')}${knop('Haal weg', 'pWeg', p.e)}</div></div>` : ''}</div>`; }).join('')}
    ${knop('Oefening toevoegen', 'zoek', 'programma', 'blauw')}<h2>Je weekschema</h2><div class="g2">${S.week.map((s, i) => `<label class="kol">${DAG[i]}<select class="veld" data-i="week${i}">${[['', 'Rust'], ...Object.entries(SPLIT)].map(([k, t]) => `<option value="${k}" ${(s || '') === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`).join('')}</div>`);
}
export function basisS(S, U, P) {
  return blad('Basis', `<div class="kol"><h2>Weergave</h2><div class="g2">${keuze([['donker', 'Donker'], ['licht', 'Licht']], 'thema', S.thema)}</div></div>
    <div class="kol"><h2>Back-up</h2><p>${buiten(S)}</p><div class="g2">${knop('Bewaar bestand', 'bestand', '', 'blauw')}<label class="knop" style="display:grid;place-items:center;font-weight:700;cursor:pointer">Zet terug<input type="file" data-i="terug" accept=".json,application/json" style="position:absolute;opacity:0;width:1px;height:1px"></label></div>
      <p class="dim klein">Terugzetten voegt samen, je raakt niks kwijt. Back-ups uit je oude app werken ook.</p>
      ${U.kopieen && U.kopieen.length ? `<div class="lijst">${U.kopieen.slice(0, 5).map((k) => `<div class="rij"><span><strong style="display:block">${lang(k.d)}</strong><span class="dim">Automatisch, ${setsT(k.sets)}</span></span>${knop('Herstel', 'herstel', k.d)}</div>`).join('')}</div>` : '<p class="dim klein">De automatische kopie verschijnt hier na je eerste set.</p>'}</div>
    <div class="kol"><h2>Google Sheet</h2><p>${P.google ? 'Verbonden. ' : ''}De app bewaart alles in je sheet en leest het daar ook uit terug, bijvoorbeeld op een nieuwe telefoon.</p>${knop(U.bezig ? 'Bezig' : P.google ? 'Werk nu bij' : 'Verbind met Google', 'sheet', '', P.google ? '' : 'blauw', U.bezig ? 'disabled' : '')}
      ${P.sheet ? `<a href="${h(P.sheet)}" target="_blank" rel="noopener" style="color:var(--bluetext);font-weight:700;padding:12px 0">Open je sheet</a>` : ''}${P.google ? knop('Verbreek', 'verbreek') : '<p class="dim klein">Google houdt je maximaal 1 uur verbonden. Daarna tik je één keer op verbinden.</p>'}</div>
    <div class="kol"><h2>App op je beginscherm</h2>${P.thuis ? '<p>Staat goed. De app werkt ook zonder internet.</p>' : `<p>1. Bewaar hierboven eerst een bestand als je al logs hebt. Op een iPhone krijgt de app op je beginscherm een eigen, lege opslag.</p><p>2. Tik in Safari op Deel en kies Zet op beginscherm.</p><p>3. Open de app vanaf je beginscherm, ga naar deze pagina en zet je bestand terug.</p>`}</div>
    <div class="kol"><h2>Je blok van 12 weken</h2><label class="kol">Week 1 begint op maandag<input class="veld" type="date" data-i="blok" value="${R.maandag(S.blok.start)}"></label><p class="dim klein">Deload in week 6 en 12. Een nieuw blok begin je door hier een nieuwe datum te kiezen.</p></div>
    ${knop('Weekprogramma aanpassen', 'open', 'programma')}<p class="dim klein">Versie ${h(P.versie)}</p>`);
}
