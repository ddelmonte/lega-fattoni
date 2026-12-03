const BASE = window.DATI;
let operazioni = [];
let { squadre, rose, calciatori } = BASE;
let caricamento = '';
let programmaPronto = false; // vero solo se il programma Google è la versione con i tagli nascosti
const app = document.getElementById('app');
const RUOLI = { P: 'Portieri', D: 'Difensori', C: 'Centrocampisti', A: 'Attaccanti' };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rosaDi = nome => rose.filter(r => r.squadra === nome);
const ruolo = r => `<span class="ruolo ruolo-${esc(r)}">${esc(r)}</span>`;
const linkSquadra = n => `#/squadra/${encodeURIComponent(n)}`;

function scheda(s) {
  const rosa = rosaDi(s.squadra);
  const attiva = s.stato === 'attiva';
  const conta = Object.keys(RUOLI).map(r => `<li>${ruolo(r)} ${rosa.filter(x => x.ruolo === r).length}</li>`).join('');
  return `<a class="card squadra${attiva ? '' : ' ferma'}" href="${linkSquadra(s.squadra)}">
    <h3>${esc(s.squadra)}</h3><p class="muted">${esc(s.allenatore)}</p>
    ${attiva ? `<p class="crediti"><b>${esc(s.crediti)}</b> crediti</p><ul class="conta">${conta}</ul>` : '<p class="muted">Non partecipa quest’anno</p>'}
  </a>`;
}

const PREMI = [['🏆', 'Vincitore'], ['🥈', 'Secondo'], ['💩', 'Ultimo']];

// Letta da classifica.json, aggiornata a mano ogni settimana.
let classifica = null;
function tabellaClassifica() {
  if (!classifica) return '';
  const righe = classifica.righe.map(([nome, ...n], i) => `<tr><td>${i + 1}</td><td><a href="${linkSquadra(nome)}"><b>${esc(nome)}</b></a></td>${
    [n[0], n[1], n[2], n[3], n[4], n[5], n[6], n[7]].map((x, k) => `<td class="n${k === 6 ? ' punti' : ''}">${esc(x.toLocaleString('it-IT'))}</td>`).join('')}</tr>`).join('');
  return `<h1>Classifica attuale</h1><p class="sotto">Dopo la ${esc(classifica.giornata)}ª giornata di lega, aggiornata il ${new Date(classifica.aggiornata).toLocaleDateString('it-IT')}</p>
    <div class="card scorri"><table class="classifica"><tr><th>#</th><th>Squadra</th><th title="Giocate">G</th><th title="Vinte">V</th><th title="Pareggiate">N</th><th title="Perse">P</th><th title="Gol fatti">GF</th><th title="Gol subiti">GS</th><th title="Punti">Pt</th><th title="Fantapunti totali">FPt</th></tr>${righe}</table></div>`;
}

// Una riga per squadra presente nell'albo o nella lega, ordinata per vittorie, poi secondi posti, poi meno ultimi.
function bacheca() {
  const nomi = [...new Set([...squadre.map(s => s.squadra), ...window.ALBO.flatMap(r => r.slice(1))])];
  const righe = nomi.map(nome => ({ nome, anni: PREMI.map((_, i) => window.ALBO.filter(r => r[i + 1] === nome).map(r => r[0])) }))
    .sort((a, b) => b.anni[0].length - a.anni[0].length || b.anni[1].length - a.anni[1].length || a.anni[2].length - b.anni[2].length);
  return `<h2>Bacheca</h2><p class="sotto">Passa sopra un simbolo (o toccalo) per vedere l'anno. A = apertura, C = clausura</p>
    <div class="card bacheca">${righe.map(({ nome, anni }) => `<div class="riga">
      <b>${squadre.some(s => s.squadra === nome) ? `<a href="${linkSquadra(nome)}">${esc(nome)}</a>` : esc(nome)}</b>
      <div class="premi">${PREMI.map(([simbolo, titolo], i) => anni[i].length ? `<span class="gruppo">${anni[i].map(anno =>
        `<span class="premio" tabindex="0" role="img" aria-label="${titolo} ${esc(anno)}" data-anno="${esc(anno)}">${simbolo}</span>`).join('')}</span>` : '').join('') || '<span class="muted">Nessun piazzamento</span>'}</div>
    </div>`).join('')}</div>`;
}

function home() {
  app.innerHTML = tabellaClassifica() + bacheca();
}

function elencoSquadre() {
  const attive = squadre.filter(s => s.stato === 'attiva').sort((a, b) => b.crediti - a.crediti);
  const ferme = squadre.filter(s => s.stato !== 'attiva');
  app.innerHTML = `<h1>Le squadre</h1><p class="sotto">Ordinate per crediti disponibili</p>
    <div class="griglia">${attive.map(scheda).join('')}</div>
    <h2>Squadre storiche</h2><div class="griglia">${ferme.map(scheda).join('')}</div>`;
}

function squadra(nome) {
  const s = squadre.find(x => x.squadra === nome);
  if (!s) return elencoSquadre();
  const rosa = rosaDi(nome);
  const reparti = Object.entries(RUOLI).map(([r, titolo]) => {
    const g = rosa.filter(x => x.ruolo === r);
    return `<section><h3>${titolo} <span class="muted">${g.length}</span></h3><table>${g.map(x =>
      `<tr><td>${ruolo(r)}</td><td><b>${esc(x.calciatore)}</b></td><td class="muted">${esc(x.club)}</td></tr>`).join('')}</table></section>`;
  }).join('');
  app.innerHTML = `<p class="indietro"><a href="#/squadre">← Tutte le squadre</a></p><h1>${esc(nome)}</h1>
    <p class="sotto">${esc(s.allenatore)} · ${s.stato === 'attiva' ? `${esc(s.crediti)} crediti · ${rosa.length} calciatori` : 'non partecipa quest’anno'}</p>
    ${rosa.length ? `<div class="card rosa">${reparti}</div>` : '<p class="card">Rosa vuota.</p>'}`;
}

const filtri = { testo: '', ruolo: '', club: '', liberi: true };
const semplice = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

function elenco() {
  const clubs = [...new Set(calciatori.map(c => c.club))].sort();
  app.innerHTML = `<h1>Calciatori</h1><p class="sotto">Chi è libero e chi è già in una rosa</p>
    <form class="filtri card" onsubmit="return false">
      <input id="testo" type="search" placeholder="Cerca per nome" aria-label="Cerca per nome" value="${esc(filtri.testo)}">
      <select id="ruolo" aria-label="Ruolo"><option value="">Tutti i ruoli</option>${Object.entries(RUOLI).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
      <select id="club" aria-label="Club"><option value="">Tutti i club</option>${clubs.map(c => `<option>${esc(c)}</option>`).join('')}</select>
      <label><input id="liberi" type="checkbox"> Solo svincolati</label>
    </form><p id="quanti" class="sotto"></p><div class="card"><table id="lista"></table></div>`;
  const campo = id => document.getElementById(id);
  campo('ruolo').value = filtri.ruolo; campo('club').value = filtri.club; campo('liberi').checked = filtri.liberi;
  const aggiorna = () => {
    Object.assign(filtri, { testo: campo('testo').value, ruolo: campo('ruolo').value, club: campo('club').value, liberi: campo('liberi').checked });
    // Gli svincolati non comprendono chi è fuori lista.
    const trovati = calciatori.map(c => ({ ...c, squadra_lega: rose.find(r => r.id === c.id)?.squadra || '' })).filter(c => semplice(c.calciatore).includes(semplice(filtri.testo))
      && (!filtri.ruolo || c.ruolo === filtri.ruolo) && (!filtri.club || c.club === filtri.club)
      && (!filtri.liberi || (!c.squadra_lega && !c.fuori_lista)))
      .sort((a, b) => 'PDCA'.indexOf(a.ruolo) - 'PDCA'.indexOf(b.ruolo) || a.calciatore.localeCompare(b.calciatore, 'it'));
    campo('quanti').textContent = `${trovati.length} calciatori`;
    campo('lista').innerHTML = trovati.map(c => `<tr><td>${ruolo(c.ruolo)}</td><td><b>${esc(c.calciatore)}</b></td><td class="muted">${esc(c.club)}</td>
      <td class="dove">${c.squadra_lega ? `<a href="${linkSquadra(c.squadra_lega)}">${esc(c.squadra_lega)}</a>` : c.fuori_lista ? '<span class="muted">fuori lista</span>' : 'libero'}</td></tr>`).join('');
  };
  app.querySelector('.filtri').addEventListener('input', aggiorna);
  aggiorna();
}

// ---- Tagli ----
async function leggiTagli() {
  const r = await (await fetch(window.URL_CAMBI)).json();
  programmaPronto = r.versione === 2;
  if (!programmaPronto) return;
  operazioni = r.operazioni;
  ({ squadre, rose } = applica(BASE, operazioni));
}

let scelta = ''; // squadra selezionata nella pagina Tagli
const nomeDi = id => calciatori.find(c => c.id === id)?.calciatore || id;
const voce = c => `<option value="${esc(c.id)}">${esc(c.ruolo)} · ${esc(c.calciatore)} (${esc(c.club)})</option>`;
const perRuolo = (a, b) => 'PDCA'.indexOf(a.ruolo) - 'PDCA'.indexOf(b.ruolo) || a.calciatore.localeCompare(b.calciatore, 'it');
const giorno = d => new Date(d).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Rome' });

function tagli(messaggio = '') {
  const testa = `<h1>Tagli</h1><p class="sotto">Le richieste restano nascoste e valgono da <b>giovedì ${giorno(pubblicazione(new Date()))} alle 13</b></p>
    ${messaggio ? `<p class="card avviso" role="status">${esc(messaggio)}</p>` : ''}
    ${!caricamento && !programmaPronto ? '<p class="card avviso">I tagli non sono ancora attivi: il programma Google va aggiornato.</p>' : ''}`;
  const selettore = `<div class="card modulo scelta"><label>Squadra<select id="sq"><option value="">Scegli…</option>${squadre.filter(s => s.stato === 'attiva')
    .map(s => `<option${s.squadra === scelta ? ' selected' : ''}>${esc(s.squadra)}</option>`).join('')}</select></label></div>`;
  const regole = `<h2>Come si decide</h2><div class="card"><ol class="regole">
    <li>Se più squadre chiedono lo stesso calciatore, vince l'offerta più alta.</li>
    <li>A parità di offerta vince chi è più in basso in classifica.</li>
    <li>Chi perde non taglia e non paga.</li>
    <li>Più richieste per tagliare lo stesso calciatore sono alternative: passa la prima inviata che può vincere.</li>
    <li>Se le offerte vincenti superano i crediti, si scartano le ultime inviate.</li>
    <li>Rimandare la stessa coppia di calciatori sostituisce l'offerta precedente.</li></ol></div>`;
  let modulo = '';
  if (scelta && programmaPronto) {
    const s = squadre.find(x => x.squadra === scelta);
    const liberi = calciatori.filter(c => !c.fuori_lista && !rose.some(r => r.id === c.id)).sort(perRuolo);
    modulo = `<form class="card modulo" id="taglio">
      <h3>${esc(s.squadra)} · ${esc(s.crediti)} crediti</h3>
      <label>Chi tagli<select id="esce" required><option value="">Scegli…</option>${rosaDi(s.squadra).sort(perRuolo).map(voce).join('')}</select></label>
      <label>Chi prendi<input id="cerca" type="search" placeholder="Scrivi il nome o il club" autocomplete="off">
        <select id="entra" required aria-label="Calciatore da prendere"><option value="">Scegli…</option>${liberi.map(voce).join('')}</select></label>
      <label>Quanti crediti offri<input id="offerta" type="number" min="0" max="${esc(s.crediti)}" step="1" required></label>
      <button>Invia la richiesta</button></form>`;
  }
  app.innerHTML = testa + selettore + modulo + regole + '<section id="statistiche"></section>';
  statistiche();
  document.getElementById('sq').onchange = e => { scelta = e.target.value; tagli(); };
  const form = document.getElementById('taglio');
  if (!form) return;
  // La ricerca restringe l'elenco "Chi prendi"; se resta un solo nome lo seleziona.
  const cerca = document.getElementById('cerca'), entra = document.getElementById('entra');
  const svincolati = calciatori.filter(c => !c.fuori_lista && !rose.some(r => r.id === c.id)).sort(perRuolo);
  cerca.oninput = () => {
    const testo = semplice(cerca.value.trim()), prima = entra.value;
    const trovati = svincolati.filter(c => semplice(c.calciatore + ' ' + c.club).includes(testo));
    entra.innerHTML = `<option value="">${testo ? `${trovati.length} trovati: scegli…` : 'Scegli…'}</option>` + trovati.map(voce).join('');
    entra.value = testo && trovati.length === 1 ? trovati[0].id : trovati.some(c => c.id === prima) ? prima : '';
  };
  cerca.onkeydown = e => { if (e.key === 'Enter') e.preventDefault(); };
  form.onsubmit = async e => {
    e.preventDefault();
    const r = { squadra: scelta, esce: document.getElementById('esce').value, entra: document.getElementById('entra').value, offerta: Number(document.getElementById('offerta').value) };
    if (!confirm(`${r.squadra}: tagli ${nomeDi(r.esce)}, chiedi ${nomeDi(r.entra)} e offri ${r.offerta} crediti. Confermi?`)) return;
    form.querySelector('button').disabled = true;
    let esito;
    try {
      // text/plain evita il controllo preliminare del browser, che Apps Script non gestisce.
      const risposta = await (await fetch(window.URL_CAMBI, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(r) })).json();
      esito = risposta.errore || `Richiesta inviata. L'esito si vedrà giovedì ${giorno(risposta.pubblicazione)} alle 13.`;
    } catch { esito = 'Collegamento non riuscito: non è certo che la richiesta sia arrivata. Puoi rimandarla, un doppione non conta due volte.'; }
    tagli(esito);
  };
}

// ---- Statistiche per squadra ----
const filtroStat = { squadra: '', stagione: null };
// La stagione va da luglio a giugno: "2026/27".
const stagioneDi = (anno, mese) => { const a = mese >= 7 ? anno : anno - 1; return `${a}/${String(a + 1).slice(2)}`; };

// Tutti i tagli pubblicati: vecchio Foglio e richieste del sito.
function tagliPubblicati() {
  const vecchi = window.STORICO.filter(r => new Date(r[6]) <= new Date()).map(([data, squadra, esce, entra, offerta, note]) => {
    const [, mese, anno] = data.split('/').map(Number);
    return { data, ordine: data.split('/').reverse().join(''), stagione: stagioneDi(anno, mese), squadra, esce, entra, offerta: Number(offerta) || 0, note, valido: !/annullat/i.test(entra + note) };
  });
  const nuovi = operazioni.map(o => {
    const d = new Date(o.data);
    return { data: d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' }), ordine: o.data.slice(0, 10).replace(/-/g, ''),
      stagione: stagioneDi(d.getFullYear(), d.getMonth() + 1), squadra: o.squadra, esce: nomeDi(o.esce), entra: nomeDi(o.entra), offerta: o.offerta, note: o.motivo, valido: o.esito === 'ok' };
  });
  return [...vecchi, ...nuovi].sort((a, b) => b.ordine.localeCompare(a.ordine));
}

function statistiche() {
  const box = document.getElementById('statistiche');
  const tutti = tagliPubblicati();
  const stagioni = [...new Set(tutti.map(t => t.stagione))].sort().reverse();
  if (filtroStat.stagione === null) filtroStat.stagione = stagioni[0] || '';
  const periodo = tutti.filter(t => !filtroStat.stagione || t.stagione === filtroStat.stagione);
  const somma = righe => righe.filter(t => t.valido).reduce((n, t) => n + t.offerta, 0);
  const nomi = squadre.filter(s => s.stato === 'attiva').map(s => s.squadra);
  const riepilogo = nomi.map(n => {
    const riusciti = periodo.filter(t => t.squadra === n && t.valido);
    // A parità di offerta resta la più recente (l'elenco è dal più nuovo al più vecchio).
    const cara = riusciti.reduce((max, t) => (!max || t.offerta > max.offerta ? t : max), null);
    return { n, tagli: riusciti.length, spesi: somma(riusciti), cara };
  })
    .sort((a, b) => b.spesi - a.spesi);
  const sue = periodo.filter(t => t.squadra === filtroStat.squadra);
  const dettaglio = !filtroStat.squadra ? '' : `<div class="card scorri"><h3>${esc(filtroStat.squadra)}: ${somma(sue)} crediti spesi, ${sue.filter(t => t.valido).length} tagli</h3>
    ${sue.length ? `<table class="archivio"><tr><th>Data</th><th>Tagliato</th><th>Preso</th><th>Offerta</th><th>Note</th></tr>${sue.map(t =>
      `<tr${t.valido ? '' : ' class="annullata"'}><td>${esc(t.data)}</td><td>${esc(t.esce)}</td><td>${esc(t.entra)}</td><td>${t.offerta}</td><td>${esc(t.note)}</td></tr>`).join('')}</table>` : '<p>Nessun taglio in questo periodo.</p>'}</div>`;
  box.innerHTML = `<h2>Statistiche per squadra</h2>
    <div class="card filtri scelta">
      <select id="st-squadra" aria-label="Squadra"><option value="">Tutte le squadre</option>${nomi.map(n => `<option${n === filtroStat.squadra ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>
      <select id="st-stagione" aria-label="Stagione"><option value="">Tutte le stagioni</option>${stagioni.map(s => `<option value="${s}"${s === filtroStat.stagione ? ' selected' : ''}>Stagione ${s}</option>`).join('')}</select>
    </div>
    ${dettaglio || `<div class="card scorri"><table class="archivio"><tr><th>Squadra</th><th>Tagli</th><th>Crediti spesi</th><th>Offerta media</th><th>Offerta più costosa</th></tr>${riepilogo.map(r =>
      `<tr><td><b>${esc(r.n)}</b></td><td>${r.tagli}</td><td>${r.spesi}</td>
      <td>${r.tagli ? (r.spesi / r.tagli).toLocaleString('it-IT', { maximumFractionDigits: 1 }) : '–'}</td>
      <td>${r.cara ? `<b>${r.cara.offerta}</b> · ${esc(r.cara.entra)} · ${esc(r.cara.data)}` : '–'}</td></tr>`).join('')}</table></div>`}
    <p class="sotto">Contano solo i tagli pubblicati e non annullati.</p>`;
  document.getElementById('st-squadra').onchange = e => { filtroStat.squadra = e.target.value; statistiche(); };
  document.getElementById('st-stagione').onchange = e => { filtroStat.stagione = e.target.value; statistiche(); };
}

function archivio() {
  const tabella = righe => `<div class="card scorri"><table class="archivio"><tr><th>Data</th><th>Squadra</th><th>Tagliato</th><th>Preso</th><th>Offerta</th><th>Note</th></tr>${righe}</table></div>`;
  const riga = (c, annullata) => `<tr${annullata ? ' class="annullata"' : ''}>${c.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`;
  // L'ultimo gruppo pubblicato (dal sito o, finché non ce ne sono, dal vecchio Foglio) resta evidenziato.
  const passati = window.STORICO.filter(r => new Date(r[6]) <= new Date());
  const ultimo = [...operazioni.map(o => o.pubblicazione), ...passati.map(r => r[6])].sort().pop();
  const blocco = (g, righe) => `<h2>Tagli del ${giorno(g)} ${g === ultimo ? '<span class="nuovo">NUOVI</span>' : ''}</h2>
    <div class="${g === ultimo ? 'evidenza' : ''}">${tabella(righe)}</div>`;
  const rigaVecchia = r => riga(r.slice(0, 6), /annullat/i.test(r[3] + r[5]));
  const nuovi = [...new Set(operazioni.map(o => o.pubblicazione))].sort().reverse().map(g => blocco(g, operazioni.filter(o => o.pubblicazione === g)
    .sort((a, b) => a.squadra.localeCompare(b.squadra, 'it'))
    .map(o => riga([new Date(o.data).toLocaleDateString('it-IT'), o.squadra, nomeDi(o.esce), nomeDi(o.entra), o.offerta, o.motivo], o.esito !== 'ok')).join(''))).join('');
  const inEvidenza = passati.filter(r => r[6] === ultimo).reverse();
  app.innerHTML = `<h1>Archivio tagli</h1><p class="sotto">Le nuove richieste compaiono il primo giovedì del mese alle 13</p>${nuovi}
    ${inEvidenza.length ? blocco(ultimo, inEvidenza.map(rigaVecchia).join('')) : ''}
    <h2>Tagli precedenti</h2>${tabella(passati.filter(r => r[6] !== ultimo).reverse().map(rigaVecchia).join(''))}`;
}

function vai() {
  const [, pagina, arg] = location.hash.split('/');
  if (pagina === 'squadra') squadra(decodeURIComponent(arg || ''));
  else if (pagina === 'squadre') elencoSquadre();
  else if (pagina === 'calciatori') elenco();
  else if (pagina === 'tagli') tagli();
  else if (pagina === 'archivio') archivio();
  else home();
  if (caricamento) app.insertAdjacentHTML('afterbegin', `<p class="card avviso">${caricamento}</p>`);
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', vai);
fetch('classifica.json', { cache: 'no-cache' }).then(r => r.json()).then(c => { classifica = c; if (!location.hash.split('/')[1]) vai(); }).catch(() => {});
caricamento = 'Carico i tagli…';
vai();
leggiTagli().then(() => { caricamento = ''; }, () => { caricamento = 'Non riesco a leggere i tagli: rose e crediti potrebbero non essere aggiornati.'; }).then(vai);
