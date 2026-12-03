// Regole dei cambi, usate sia dal sito sia dallo script di Google (vedi tools/genera-dati.js).
// base = { squadre, rose, calciatori }; operazione = { squadra, esce, entra, costo } (esce/entra = id).
function passwordGiusta(squadra, password) {
  return String(password).trim().toLowerCase() === String(squadra).trim().toLowerCase();
}

function controlla(stato, op) {
  const s = stato.squadre.find(x => x.squadra === op.squadra);
  if (!s || s.stato !== 'attiva') return 'Questa squadra non può fare cambi.';
  if (!stato.rose.some(r => r.squadra === op.squadra && r.id === op.esce)) return 'Il calciatore da tagliare non è nella rosa.';
  const c = stato.calciatori.find(x => x.id === op.entra);
  if (!c || c.fuori_lista) return 'Il calciatore da prendere non è disponibile.';
  if (stato.rose.some(r => r.id === op.entra)) return 'Il calciatore da prendere è già in una rosa.';
  if (!Number.isInteger(op.costo) || op.costo < 0) return 'Il costo deve essere un numero intero, zero o più.';
  if (op.costo > Number(s.crediti)) return 'Crediti insufficienti.';
  return '';
}

// Restituisce lo stato dopo i cambi, nell'ordine in cui sono stati registrati.
function applica(base, operazioni) {
  const stato = {
    squadre: base.squadre.map(s => Object.assign({}, s)),
    rose: base.rose.slice(),
    calciatori: base.calciatori,
  };
  operazioni.forEach(op => {
    if (controlla(stato, op)) return;
    const c = stato.calciatori.find(x => x.id === op.entra);
    const s = stato.squadre.find(x => x.squadra === op.squadra);
    const i = stato.rose.findIndex(r => r.squadra === op.squadra && r.id === op.esce);
    stato.rose[i] = { squadra: op.squadra, id: c.id, calciatore: c.calciatore, ruolo: c.ruolo, club: c.club, costo: op.costo };
    s.crediti = Number(s.crediti) - op.costo;
  });
  return stato;
}

if (typeof module !== 'undefined') module.exports = { passwordGiusta, controlla, applica };
