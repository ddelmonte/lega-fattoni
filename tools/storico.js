// Rigenera storico.js dal CSV completo del Foglio "TAGLI". Uso: node tools/storico.js file.csv
const fs = require('fs'), path = require('path');
const { pubblicazione } = require('../logica.js');
const testo = fs.readFileSync(process.argv[2], 'utf8');
const righe = [[]];
let campo = '', virgolette = false;
for (let i = 0; i < testo.length; i++) {
  const c = testo[i];
  if (virgolette) { if (c !== '"') campo += c; else if (testo[i + 1] === '"') { campo += '"'; i++; } else virgolette = false; }
  else if (c === '"') virgolette = true;
  else if (c === ',') { righe.at(-1).push(campo); campo = ''; }
  else if (c === '\n') { righe.at(-1).push(campo); campo = ''; righe.push([]); }
  else if (c !== '\r') campo += c;
}
righe.at(-1).push(campo);
const squadre = ['CUBA LIBRE', 'longobarda', 'Guinness team', 'Stella Rossa', 'Stokazzo FC', 'spiderpork', 'SuperPippo Team', 'Patapata'];
const storico = [];
righe.forEach(r => {
  const m = (r[0] || '').match(/^(\d\d)\/(\d\d)\/(\d{4}) (\d+)\.(\d\d)/);
  if (!m) return;
  const [, g, me, a, h, mi] = m;
  const [, squadra, esce, entra, offerta, note] = r.map(x => x.trim().replace(/\s+/g, ' '));
  // L'ora del modulo è italiana: un'ora di scarto basta per assegnare il gruppo di pubblicazione.
  const quando = new Date(Date.UTC(a, me - 1, g, h - 1, mi));
  storico.push([`${g}/${me}/${a}`, squadre.find(s => s.toLowerCase() === squadra.toLowerCase()) || squadra, esce, entra, offerta, note, pubblicazione(quando)]);
});
fs.writeFileSync(path.join(__dirname, '..', 'storico.js'),
  '// Tagli dal Foglio "TAGLI": data, squadra, tagliato, preso, offerta, note, pubblicazione.\nwindow.STORICO = [\n' + storico.map(r => JSON.stringify(r)).join(',\n') + '\n];\n');
console.log(storico.length, 'tagli, dal', storico[0][0], 'al', storico.at(-1)[0]);
