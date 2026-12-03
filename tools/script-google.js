// Parte del programma che gira su Google: legge e registra i cambi nel Foglio che lo ospita.
function foglio_() {
  const file = SpreadsheetApp.getActiveSpreadsheet();
  let f = file.getSheetByName('Cambi');
  if (!f) {
    f = file.insertSheet('Cambi');
    f.appendRow(['data', 'squadra', 'id_esce', 'esce', 'id_entra', 'entra', 'costo']);
  }
  return f;
}

function leggi_() {
  return foglio_().getDataRange().getValues().slice(1).filter(r => r[1]).map(r => ({
    data: new Date(r[0]).toISOString(), squadra: String(r[1]), esce: String(r[2]), entra: String(r[4]), costo: Number(r[6]),
  }));
}

function risposta_(oggetto) {
  return ContentService.createTextOutput(JSON.stringify(oggetto)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return risposta_({ operazioni: leggi_() });
}

function doPost(e) {
  const blocco = LockService.getScriptLock();
  blocco.waitLock(20000); // un cambio alla volta
  try {
    const r = JSON.parse(e.postData.contents);
    if (!passwordGiusta(r.squadra, r.password)) return risposta_({ errore: 'Password sbagliata.' });
    const op = { squadra: String(r.squadra), esce: String(r.esce), entra: String(r.entra), costo: r.costo };
    const operazioni = leggi_();
    const stato = applica(BASE, operazioni);
    const errore = controlla(stato, op);
    if (errore) return risposta_({ errore: errore });
    const nome = id => BASE.calciatori.find(c => c.id === id).calciatore;
    op.data = new Date().toISOString();
    foglio_().appendRow([op.data, op.squadra, op.esce, nome(op.esce), op.entra, nome(op.entra), op.costo]);
    return risposta_({ operazioni: operazioni.concat([op]) });
  } finally {
    blocco.releaseLock();
  }
}
