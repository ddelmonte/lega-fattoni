const assert = require('assert');
const { passwordGiusta, controlla, applica } = require('./logica.js');
global.window = {}; require('./dati.js');
const base = window.DATI;
const id = (n) => base.calciatori.find(c => c.calciatore === n).id;
const op = { squadra: 'Patapata', esce: base.rose.find(r => r.squadra === 'Patapata').id, entra: id('Ellertsson'), costo: 2 };
assert(passwordGiusta('Stella Rossa', ' stella rossa '));
assert(!passwordGiusta('Stella Rossa', 'Patapata'));
assert.strictEqual(controlla(base, op), '');
const dopo = applica(base, [op]);
assert.strictEqual(dopo.squadre.find(s => s.squadra === 'Patapata').crediti, 255);
assert(dopo.rose.some(r => r.id === op.entra && r.squadra === 'Patapata'));
assert(!dopo.rose.some(r => r.id === op.esce));
assert(controlla(dopo, op)); // lo stesso cambio non si ripete
assert(controlla(base, { ...op, costo: 999 }));
assert(controlla(base, { ...op, costo: -1 }));
assert(controlla(base, { ...op, costo: 1.5 }));
assert(controlla(base, { ...op, entra: base.rose.find(r => r.squadra === 'spiderpork').id }));
console.log('ok');
