const BASE = window.DATI;
let operazioni = [];
let { squadre, rose, calciatori } = BASE;
let caricamento = '';
const inProva = !window.URL_CAMBI;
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

// Una riga per squadra presente nell'albo o nella lega, ordinata per vittorie, poi secondi posti, poi meno ultimi.
function bacheca() {
  const nomi = [...new Set([...squadre.map(s => s.squadra), ...window.ALBO.flatMap(r => r.slice(1))])];
  const righe = nomi.map(nome => ({ nome, anni: PREMI.map((_, i) => window.ALBO.filter(r => r[i + 1] === nome).map(r => r[0])) }))
    .sort((a, b) => b.anni[0].length - a.anni[0].length || b.anni[1].length - a.anni[1].length || a.anni[2].length - b.anni[2].length);
  return `<h1>Bacheca</h1><p class="sotto">Passa sopra un simbolo (o toccalo) per vedere l'anno. A = apertura, C = clausura</p>
    <div class="card bacheca">${righe.map(({ nome, anni }) => `<div class="riga">
      <b>${squadre.some(s => s.squadra === nome) ? `<a href="${linkSquadra(nome)}">${esc(nome)}</a>` : esc(nome)}</b>
      <div class="premi">${PREMI.map(([simbolo, titolo], i) => anni[i].length ? `<span class="gruppo">${anni[i].map(anno =>
        `<span class="premio" tabindex="0" role="img" aria-label="${titolo} ${esc(anno)}" data-anno="${esc(anno)}">${simbolo}</span>`).join('')}</span>` : '').join('') || '<span class="muted">Nessun piazzamento</span>'}</div>
    </div>`).join('')}</div>`;
}

function home() {
  const attive = squadre.filter(s => s.stato === 'attiva').sort((a, b) => b.crediti - a.crediti);
  const ferme = squadre.filter(s => s.stato !== 'attiva');
  app.innerHTML = `${bacheca()}<h2>Le squadre</h2><p class="sotto">Ordinate per crediti disponibili</p>
    <div class="griglia">${attive.map(scheda).join('')}</div>
    <h2>Squadre storiche</h2><div class="griglia">${ferme.map(scheda).join('')}</div>`;
}

function squadra(nome) {
  const s = squadre.find(x => x.squadra === nome);
  if (!s) return home();
  const rosa = rosaDi(nome);
  const reparti = Object.entries(RUOLI).map(([r, titolo]) => {
    const g = rosa.filter(x => x.ruolo === r);
    return `<section><h3>${titolo} <span class="muted">${g.length}</span></h3><table>${g.map(x =>
      `<tr><td>${ruolo(r)}</td><td><b>${esc(x.calciatore)}</b></td><td class="muted">${esc(x.club)}</td></tr>`).join('')}</table></section>`;
  }).join('');
  app.innerHTML = `<p class="indietro"><a href="#/">← Tutte le squadre</a></p><h1>${esc(nome)}</h1>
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

// ---- Cambi ----
function aggiornaStato(nuove) {
  operazioni = nuove;
  ({ squadre, rose } = applica(BASE, operazioni));
}

async function leggiCambi() {
  if (inProva) return aggiornaStato(JSON.parse(localStorage.getItem('cambi') || '[]'));
  const r = await fetch(window.URL_CAMBI);
  aggiornaStato((await r.json()).operazioni);
}

// Registra il cambio; restituisce il messaggio di errore, o '' se è andato a buon fine.
async function registra(richiesta) {
  const { password, ...op } = richiesta;
  if (inProva) {
    await leggiCambi();
    const errore = passwordGiusta(op.squadra, password) ? controlla({ squadre, rose, calciatori }, op) : 'Password sbagliata.';
    if (errore) return errore;
    const nuove = [...operazioni, { ...op, data: new Date().toISOString() }];
    localStorage.setItem('cambi', JSON.stringify(nuove));
    aggiornaStato(nuove);
    return '';
  }
  // text/plain evita il controllo preliminare del browser, che Apps Script non gestisce.
  const r = await (await fetch(window.URL_CAMBI, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(richiesta) })).json();
  if (r.errore) return r.errore;
  aggiornaStato(r.operazioni);
  return '';
}

let accesso = null; // { squadra, password }, solo finché la pagina resta aperta
const nomeDi = id => calciatori.find(c => c.id === id)?.calciatore || id;
const voce = c => `<option value="${esc(c.id)}">${esc(c.ruolo)} · ${esc(c.calciatore)} (${esc(c.club)})</option>`;
const perRuolo = (a, b) => 'PDCA'.indexOf(a.ruolo) - 'PDCA'.indexOf(b.ruolo) || a.calciatore.localeCompare(b.calciatore, 'it');

function storico() {
  const righe = [...operazioni].reverse().map(o => `<tr><td class="muted">${new Date(o.data).toLocaleDateString('it-IT')}</td>
    <td><b>${esc(o.squadra)}</b><br>taglia ${esc(nomeDi(o.esce))}, prende ${esc(nomeDi(o.entra))}</td><td class="dove">${esc(o.costo)} cr.</td></tr>`).join('');
  return `<h2>Cambi registrati</h2><div class="card">${righe ? `<table class="storico">${righe}</table>` : 'Ancora nessun cambio.'}</div>`;
}

function cambi(messaggio = '') {
  const testa = `<h1>Cambi</h1><p class="sotto">Taglia un calciatore e prendine uno svincolato</p>
    ${inProva ? '<p class="card avviso"><b>Modalità prova:</b> i cambi restano solo in questo browser. <button type="button" id="azzera">Cancella le prove</button></p>' : ''}
    ${messaggio ? `<p class="card avviso" role="status">${esc(messaggio)}</p>` : ''}`;
  if (!accesso) {
    app.innerHTML = testa + `<form class="card modulo" id="entrata">
      <label>Squadra<select id="sq">${squadre.filter(s => s.stato === 'attiva').map(s => `<option>${esc(s.squadra)}</option>`).join('')}</select></label>
      <label>Password<input id="pw" type="password" required autocomplete="off"></label>
      <button>Entra</button></form>` + storico();
    document.getElementById('entrata').onsubmit = e => {
      e.preventDefault();
      const squadra = document.getElementById('sq').value, password = document.getElementById('pw').value;
      if (!passwordGiusta(squadra, password)) return cambi('Password sbagliata.');
      accesso = { squadra, password };
      cambi();
    };
  } else {
    const s = squadre.find(x => x.squadra === accesso.squadra);
    const mia = rosaDi(s.squadra).sort(perRuolo);
    const liberi = calciatori.filter(c => !c.fuori_lista && !rose.some(r => r.id === c.id)).sort(perRuolo);
    app.innerHTML = testa + `<form class="card modulo" id="cambio">
      <h3>${esc(s.squadra)} · ${esc(s.crediti)} crediti</h3>
      <label>Chi tagli<select id="esce" required><option value="">Scegli…</option>${mia.map(voce).join('')}</select></label>
      <label>Chi prendi<select id="entra" required><option value="">Scegli…</option>${liberi.map(voce).join('')}</select></label>
      <label>Quanti crediti paghi<input id="costo" type="number" min="0" max="${esc(s.crediti)}" step="1" required></label>
      <button>Conferma il cambio</button> <button type="button" id="esci" class="secondario">Esci</button></form>` + storico();
    document.getElementById('esci').onclick = () => { accesso = null; cambi(); };
    const modulo = document.getElementById('cambio');
    modulo.onsubmit = async e => {
      e.preventDefault();
      const op = { ...accesso, esce: document.getElementById('esce').value, entra: document.getElementById('entra').value, costo: Number(document.getElementById('costo').value) };
      if (!confirm(`${op.squadra}: tagli ${nomeDi(op.esce)}, prendi ${nomeDi(op.entra)} e paghi ${op.costo} crediti. Confermi?`)) return;
      modulo.querySelector('button').disabled = true;
      let errore;
      try { errore = await registra(op); } catch { errore = 'Collegamento non riuscito. Controlla qui sotto se il cambio risulta prima di riprovare.'; }
      cambi(errore || 'Cambio registrato.');
    };
  }
  const azzera = document.getElementById('azzera');
  if (azzera) azzera.onclick = () => { localStorage.removeItem('cambi'); aggiornaStato([]); cambi('Prove cancellate.'); };
}

function vai() {
  const [, pagina, arg] = location.hash.split('/');
  if (pagina === 'squadra') squadra(decodeURIComponent(arg || ''));
  else if (pagina === 'calciatori') elenco();
  else if (pagina === 'cambi') cambi();
  else home();
  if (caricamento) app.insertAdjacentHTML('afterbegin', `<p class="card avviso">${caricamento}</p>`);
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', vai);
caricamento = 'Carico i cambi…';
vai();
leggiCambi().then(() => { caricamento = ''; }, () => { caricamento = 'Non riesco a leggere i cambi: rose e crediti potrebbero non essere aggiornati.'; }).then(vai);
