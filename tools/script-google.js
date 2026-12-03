// Parte del programma che gira su Google. Le richieste restano nel Foglio e non escono prima della pubblicazione.
// Colonne di "Tagli": data, squadra, id_esce, esce, id_entra, entra, offerta, pubblicazione, esito, motivo.
function scheda_(nome, righeIniziali) {
  const file = SpreadsheetApp.getActiveSpreadsheet();
  let f = file.getSheetByName(nome);
  if (!f) {
    f = file.insertSheet(nome);
    righeIniziali.forEach(r => f.appendRow(r));
  }
  return f;
}

function tagli_() {
  return scheda_('Tagli', [['data', 'squadra', 'id_esce', 'esce', 'id_entra', 'entra', 'offerta', 'pubblicazione', 'esito', 'motivo']]);
}

// Classifica pubblicata sul sito: serve per le offerte in parità. { squadra: posizione }
const URL_CLASSIFICA = 'https://ddelmonte.github.io/lega-fattoni/classifica.json';
function posizioni_() {
  const righe = JSON.parse(UrlFetchApp.fetch(URL_CLASSIFICA + '?t=' + Date.now()).getContentText()).righe;
  const p = {};
  righe.forEach((r, i) => { p[r[0]] = i + 1; });
  return p;
}

// Da eseguire una volta dall'editor per autorizzare la lettura della classifica.
function autorizza() {
  Logger.log(posizioni_());
}

function leggi_() {
  return tagli_().getDataRange().getValues().slice(1).map((r, i) => ({
    riga: i + 2, squadra: String(r[1]), esce: String(r[2]), entra: String(r[4]), offerta: Number(r[6]),
    data: r[0] ? new Date(r[0]).toISOString() : '', esito: String(r[8]), motivo: String(r[9]),
  })).filter(o => o.squadra && o.data).map(o => Object.assign(o, { pubblicazione: pubblicazione(o.data) }));
}

// Decide i gruppi la cui ora di pubblicazione è passata e scrive l'esito, che poi non cambia più.
function pubblica_() {
  let tutte = leggi_();
  const scadute = tutte.filter(o => !o.esito && new Date(o.pubblicazione) <= new Date());
  if (!scadute.length) return tutte;
  let posizioni; // se non si legge, non si decide nulla e si riprova alla visita successiva
  try { posizioni = posizioni_(); } catch (e) { return tutte; }
  const gruppi = scadute.map(o => o.pubblicazione).filter((g, i, a) => a.indexOf(g) === i).sort();
  gruppi.forEach(g => {
    const stato = applica(BASE, tutte);
    risolvi(stato, scadute.filter(o => o.pubblicazione === g), posizioni).forEach(r => {
      tagli_().getRange(r.riga, 9, 1, 2).setValues([[r.esito, r.motivo]]);
      tutte = tutte.map(o => (o.riga === r.riga ? r : o));
    });
  });
  return tutte;
}

function pubblicate_(tutte) {
  return tutte.filter(o => o.esito).map(o => ({
    data: o.data, squadra: o.squadra, esce: o.esce, entra: o.entra, offerta: o.offerta,
    pubblicazione: o.pubblicazione, esito: o.esito, motivo: o.motivo,
  }));
}

function risposta_(oggetto) {
  return ContentService.createTextOutput(JSON.stringify(Object.assign({ versione: 2 }, oggetto))).setMimeType(ContentService.MimeType.JSON);
}

function conBlocco_(azione) {
  const blocco = LockService.getScriptLock();
  blocco.waitLock(20000); // una richiesta alla volta
  try { return azione(); } finally { blocco.releaseLock(); }
}

function doGet() {
  return conBlocco_(() => risposta_({ operazioni: pubblicate_(pubblica_()) }));
}

function doPost(e) {
  return conBlocco_(() => {
    const r = JSON.parse(e.postData.contents);
    const richiesta = { squadra: String(r.squadra), esce: String(r.esce), entra: String(r.entra), offerta: r.offerta };
    const errore = controlla(applica(BASE, pubblica_()), richiesta);
    if (errore) return risposta_({ errore: errore });
    const nome = id => BASE.calciatori.find(c => c.id === id).calciatore;
    const data = new Date().toISOString();
    const quando = pubblicazione(data);
    tagli_().appendRow([data, richiesta.squadra, richiesta.esce, nome(richiesta.esce), richiesta.entra, nome(richiesta.entra), richiesta.offerta, quando, '', '']);
    return risposta_({ inviato: true, pubblicazione: quando });
  });
}
