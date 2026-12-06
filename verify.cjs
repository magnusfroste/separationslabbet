/* verify.cjs – kontrollerar Separationslabbets faktaunderlag, svarslogik och rösttäckning.
   Kör: node verify.cjs */
const fs = require('fs');
const path = require('path');
require('./public/data.js');
const D = globalThis.LF;
const fel = [];

/* handskrivet facit, oberoende av data.js: det rätta svaret först i varje rad */
const FACIT = [
  ['Filtrering', 'Destillation', 'Magnet'],
  ['Magnet', 'Siktning', 'Filtrering'],
  ['Siktning', 'Destillation', 'Fällning'],
  ['Indunstning', 'Filtrering', 'Magnet'],
  ['Dekantering', 'Filtrering', 'Fällning'],
  ['Den stannar i filtret', 'Den löses upp', 'Den blir vatten'],
  ['Det blir ånga och kondenserar igen', 'Det fryser till is', 'Det blir salt'],
  ['Järn dras till magneten, sand gör det inte', 'Sanden är magnetisk', 'Magneten löser upp järnet'],
  ['Salt', 'Vatten', 'Sand'],
  ['Så att bottensatsen inte rörs upp', 'Så att vattnet fryser', 'Så att glaset blir varmt'],
  ['En vit fällning', 'Ingenting alls', 'En gul låga'],
  ['Den gör kalkvatten grumligt', 'Den brinner med låga', 'Den blir blå i lackmus'],
  ['Kromatografi', 'Filtrering', 'Destillation'],
  ['Hur surt eller basiskt något är', 'Hur varmt något är', 'Hur tungt något är'],
  ['För att få bort partiklar', 'För att ta bort allt salt', 'För att göra vattnet sött']
];

const alla = [];
D.nivaer.forEach((nv, ni) => {
  if (nv.uppgifter.length !== 5) fel.push(`nivå ${ni + 1}: ${nv.uppgifter.length} uppgifter, väntat 5`);
  nv.uppgifter.forEach((u, ui) => {
    alla.push(u);
    const i = ni * 5 + ui;
    if (u.svar.length !== 3) fel.push(`uppgift ${i + 1}: ${u.svar.length} svar`);
    if (new Set(u.svar).size !== u.svar.length) fel.push(`uppgift ${i + 1}: dubbelt svar`);
    if (!FACIT[i]) { fel.push(`uppgift ${i + 1}: saknar facit`); return; }
    if (u.svar[u.ratt] !== FACIT[i][0]) fel.push(`uppgift ${i + 1}: rätt svar är inte facits första (${FACIT[i][0]})`);
    if (!u.svar.includes(FACIT[i][0])) fel.push(`uppgift ${i + 1}: facits svar finns inte bland korten`);
    const ratt = u.svar[u.ratt];
    const q = u.q.toLowerCase();
    if (q.includes(ratt.toLowerCase())) fel.push(`uppgift ${i + 1}: svaret står i frågan`);
    if (!u.bra || u.bra.length < 25) fel.push(`uppgift ${i + 1}: förklaringen för kort`);
    if (!u.fel2 || u.fel2.length < 20) fel.push(`uppgift ${i + 1}: fel-förklaringen för kort`);
    if (!/^[A-ZÅÄÖ]/.test(u.q) || !u.q.trim().endsWith('?')) fel.push(`uppgift ${i + 1}: frågan är inte en fråga`);
  });
});
if (alla.length !== 15) fel.push(`antal uppgifter ${alla.length}, väntat 15`);

/* fakta som appen påstår, kontrollerade mot kända värden */
const text = alla.map((u) => u.bra + ' ' + u.fel2 + ' ' + u.svar.join(' ')).join(' ');
if (!/silverklorid/.test(text)) fel.push('silverklorid som vit fällning saknas');
if (!/kalkvatten grumligt/.test(text)) fel.push('koldioxidprovet med kalkvatten saknas');
if (!/kromatografi/i.test(text)) fel.push('kromatografi saknas');
if (!/ånga/.test(text) || !/kondenserar/.test(text)) fel.push('destillationens ånga och kondensering saknas');
if (!/avdunstar/.test(text)) fel.push('indunstningens avdunstning saknas');
if (!/olöst/.test(text)) fel.push('att sanden är olöst saknas');
if (!/löst salt|Lösta salter|lösta salter/i.test(text)) fel.push('att lösta salter passerar filtret saknas');

/* rösttäckning: varje mening appen säger ska ha en mp3-fil */
const stemmer = JSON.parse(fs.readFileSync(path.join(__dirname, 'stemmer.json'), 'utf8'));
const lines = fs.readFileSync(path.join(__dirname, 'public/ljud/lines.js'), 'utf8');
const ROST = JSON.parse(lines.replace(/^window\.__ROST = /, '').replace(/;\s*$/, ''));
const sag = new Set(Object.values(D.FRASER));
D.nivaer.forEach((nv) => {
  sag.add(nv.intro); sag.add(nv.fel1);
  nv.uppgifter.forEach((u) => { sag.add(u.q); sag.add(u.bra); sag.add(u.fel2); });
});
sag.forEach((t) => { if (!ROST[t]) fel.push(`saknar mp3: ${t.slice(0, 60)}`); });
Object.keys(ROST).forEach((t) => { if (!sag.has(t)) fel.push(`mp3 utan mening: ${t.slice(0, 60)}`); });
if (stemmer.length !== Object.keys(ROST).length) fel.push('stemmer.json och lines.js är olika stora');
const mp3 = fs.readdirSync(path.join(__dirname, 'public/ljud')).filter((f) => f.endsWith('.mp3'));
Object.values(ROST).forEach((id) => { if (!mp3.includes(id + '.mp3')) fel.push(`fil saknas: ${id}.mp3`); });

/* ingen talsyntes någonstans i koden */
['public/app.js', 'public/index.html', 'public/data.js'].forEach((f) => {
  const txt = fs.readFileSync(path.join(__dirname, f), 'utf8');
  if (txt.includes('speechSynthesis')) fel.push(`${f} innehåller speechSynthesis`);
});

/* Lgr22-citatet ordagrant i index.html */
const html = fs.readFileSync(path.join(__dirname, 'public/index.html'), 'utf8');
const citat = 'Separations- och analysmetoder, till exempel filtrering, fällning, pH-mätning och identifikation av ämnen.';
if (!html.includes(citat)) fel.push('Lgr22-citatet står inte ordagrant i index.html');
if (!html.includes('KE.7-9.1.2')) fel.push('Lgr22-koden saknas i index.html');
if (!html.includes('kotten.js')) fel.push('kotten.js saknas');

console.log(fel.length ? 'FEL:\n' + fel.join('\n') : `0 fel – ${alla.length} uppgifter, ${Object.keys(ROST).length} röster`);
process.exit(fel.length ? 1 : 0);
