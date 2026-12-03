// Trasforma i CSV in dati/ nel file dati.js letto dal sito. Uso: node tools/genera-dati.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
function csv(file) {
  const righe = fs.readFileSync(path.join(root, 'dati', file), 'utf8').trim().split(/\r?\n/)
    .map(l => [...l.matchAll(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)].map(m => m[1].replace(/^"|"$/g, '').replace(/""/g, '"')));
  const [testa, ...corpo] = righe;
  return corpo.map(r => Object.fromEntries(testa.map((k, i) => [k, r[i] ?? ''])));
}
const dati = {
  squadre: csv('squadre.csv'),
  rose: csv('rose.csv').filter(r => r.calciatore),
  calciatori: csv('calciatori.csv'),
};
fs.writeFileSync(path.join(root, 'dati.js'), 'window.DATI = ' + JSON.stringify(dati) + ';\n');
console.log(dati.squadre.length, 'squadre,', dati.rose.length, 'in rosa,', dati.calciatori.length, 'calciatori');

// Un unico file da incollare nell'editor di Apps Script.
const leggi = f => fs.readFileSync(path.join(root, f), 'utf8');
fs.mkdirSync(path.join(root, 'google'), { recursive: true });
fs.writeFileSync(path.join(root, 'google', 'Codice.gs'), [
  '// File generato da tools/genera-dati.js: non modificare a mano.',
  'const BASE = ' + JSON.stringify(dati) + ';',
  // Classifica di partenza (11ª giornata), copiata nella scheda "Classifica".
  'const CLASSIFICA = ["CUBA LIBRE","longobarda","Guinness team","Stella Rossa","Stokazzo FC","spiderpork","SuperPippo Team","Patapata"];',
  leggi('logica.js').replace(/^if \(typeof module.*$/m, ''),
  leggi('tools/script-google.js'),
].join('\n'));
