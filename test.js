const assert = require('assert');
const { pubblicazione, controlla, risolvi, applica } = require('./logica.js');
global.window = {}; require('./dati.js');
const base = window.DATI;

// Calendario: primo giovedì alle 13 italiane.
assert.strictEqual(pubblicazione('2026-12-03T11:59:59Z'), '2026-12-03T12:00:00.000Z');
assert.strictEqual(pubblicazione('2026-12-03T12:00:00Z'), '2027-01-07T12:00:00.000Z');
assert.strictEqual(pubblicazione('2027-04-01T00:00:00Z'), '2027-04-01T11:00:00.000Z');
assert.strictEqual(pubblicazione('2027-10-20T00:00:00Z'), '2027-11-04T12:00:00.000Z');

const rosa = s => base.rose.filter(r => r.squadra === s).map(r => r.id);
const libero = base.calciatori.filter(c => !c.fuori_lista && !base.rose.some(r => r.id === c.id)).map(c => c.id);
let n = 0;
const R = (squadra, esce, entra, offerta) => ({ data: new Date(Date.UTC(2026, 11, 5, 0, n++)).toISOString(), squadra, esce, entra, offerta, pubblicazione: 'x' });
const pos = { Patapata: 8, spiderpork: 6, longobarda: 2, 'Stella Rossa': 4 };
const esiti = richieste => risolvi(base, richieste, pos).map(r => r.esito === 'ok');
const [pa, pa2] = rosa('Patapata'), sp = rosa('spiderpork')[0], [lo, lo2] = rosa('longobarda');

assert(controlla(base, R('Patapata', pa, libero[0], 999)));
assert(controlla(base, R('Patapata', pa, sp, 1)));
// vince l'offerta più alta
assert.deepStrictEqual(esiti([R('Patapata', pa, libero[0], 3), R('spiderpork', sp, libero[0], 5)]), [false, true]);
// a parità vince chi è più in basso, anche se ha inviato dopo
assert.deepStrictEqual(esiti([R('spiderpork', sp, libero[0], 5), R('Patapata', pa, libero[0], 5)]), [false, true]);
// alternative sullo stesso taglio: passa la prima che può vincere
assert.deepStrictEqual(esiti([R('Patapata', pa, libero[0], 2), R('Patapata', pa, libero[1], 2), R('Patapata', pa, libero[2], 2), R('spiderpork', sp, libero[0], 9)]), [false, true, false, true]);
// crediti: due offerte da più di metà del saldo, salta l'ultima inviata e il calciatore torna disputabile
const meta = Math.floor(Number(base.squadre.find(s => s.squadra === 'longobarda').crediti) / 2) + 1;
assert.deepStrictEqual(esiti([R('longobarda', lo, libero[0], meta), R('longobarda', lo2, libero[1], meta), R('Patapata', pa, libero[1], 1)]), [true, false, true]);
// stesso invio ripetuto con offerta nuova: vale l'ultimo
assert.deepStrictEqual(esiti([R('Patapata', pa, libero[0], 2), R('Patapata', pa, libero[0], 11)]), [false, true]);
// due tagli diversi per lo stesso calciatore: ne passa uno
assert.deepStrictEqual(esiti([R('Patapata', pa, libero[0], 2), R('Patapata', pa2, libero[0], 2)]), [true, false]);
const dopo = applica(base, risolvi(base, [R('Patapata', pa, libero[0], 2)], pos));
assert.strictEqual(dopo.squadre.find(s => s.squadra === 'Patapata').crediti, 260);
assert(dopo.rose.some(r => r.id === libero[0] && r.squadra === 'Patapata'));
console.log('ok');
