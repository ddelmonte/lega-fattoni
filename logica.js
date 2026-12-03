// Regole dei tagli, usate sia dal sito sia dallo script di Google (vedi tools/genera-dati.js).
// base = { squadre, rose, calciatori }; richiesta = { data, squadra, esce, entra, offerta } (esce/entra = id).

// Primo giovedì del mese alle 13 ora italiana. Da aprile a ottobre, in quei giorni, vige sempre l'ora legale.
function giorniPubblicazione(anno, mese) {
  const primo = new Date(Date.UTC(anno, mese, 1)).getUTCDay();
  const giorno = 1 + (4 - primo + 7) % 7;
  const m = new Date(Date.UTC(anno, mese, 1)).getUTCMonth();
  return new Date(Date.UTC(anno, mese, giorno, m >= 3 && m <= 9 ? 11 : 12));
}

// La prima pubblicazione successiva all'invio (alle 13 in punto si va al mese dopo).
function pubblicazione(data) {
  const d = new Date(data);
  const questo = giorniPubblicazione(d.getUTCFullYear(), d.getUTCMonth());
  return (d < questo ? questo : giorniPubblicazione(d.getUTCFullYear(), d.getUTCMonth() + 1)).toISOString();
}

function controlla(stato, r) {
  const s = stato.squadre.find(x => x.squadra === r.squadra);
  if (!s || s.stato !== 'attiva') return 'Questa squadra non può fare tagli.';
  if (!stato.rose.some(x => x.squadra === r.squadra && x.id === r.esce)) return 'Il calciatore da tagliare non è nella rosa.';
  const c = stato.calciatori.find(x => x.id === r.entra);
  if (!c || c.fuori_lista) return 'Il calciatore da prendere non è disponibile.';
  if (stato.rose.some(x => x.id === r.entra)) return 'Il calciatore da prendere è già in una rosa.';
  if (!Number.isInteger(r.offerta) || r.offerta < 0) return "L'offerta deve essere un numero intero, zero o più.";
  if (r.offerta > Number(s.crediti)) return 'Crediti insufficienti.';
  return '';
}

// Decide un gruppo di richieste pubblicate insieme. posizioni = { squadra: posizione in classifica }.
// Restituisce le stesse richieste, in ordine di invio, con esito ('ok' o 'annullata') e motivo.
function risolvi(stato, richieste, posizioni) {
  const tutte = richieste.slice().sort((a, b) => new Date(a.data) - new Date(b.data));
  const scartate = new Map(); // richiesta -> motivo, definitivo
  tutte.forEach((r, i) => {
    const errore = controlla(stato, r);
    if (errore) scartate.set(r, errore);
    else if (tutte.slice(i + 1).some(x => x.squadra === r.squadra && x.esce === r.esce && x.entra === r.entra && !controlla(stato, x))) {
      scartate.set(r, 'Sostituita da un invio successivo.');
    }
  });
  const chiave = r => r.squadra + '|' + r.esce;
  const posizione = r => posizioni[r.squadra] || 0;
  let persi, scelte;
  for (;;) {
    persi = new Map();
    for (;;) {
      // Per ogni calciatore da tagliare conta la prima alternativa ancora valida.
      const viste = new Set();
      scelte = tutte.filter(r => !scartate.has(r) && !persi.has(r) && !viste.has(chiave(r)) && viste.add(chiave(r)));
      let cambiato = false;
      scelte.forEach(r => {
        const rivali = scelte.filter(x => x.entra === r.entra)
          // offerta più alta, poi chi è più in basso in classifica, poi chi ha inviato prima
          .sort((a, b) => b.offerta - a.offerta || posizione(b) - posizione(a) || new Date(a.data) - new Date(b.data));
        if (rivali[0] !== r) {
          persi.set(r, rivali[0].squadra === r.squadra ? 'Calciatore già chiesto in un’altra richiesta.' : 'Preso da ' + rivali[0].squadra + '.');
          cambiato = true;
        }
      });
      if (!cambiato) break;
    }
    // Se le richieste vincenti superano i crediti, si scarta l'ultima inviata e si ricalcola.
    const troppa = stato.squadre.map(s => {
      const sue = scelte.filter(r => r.squadra === s.squadra);
      return sue.reduce((t, r) => t + r.offerta, 0) > Number(s.crediti) ? sue[sue.length - 1] : null;
    }).find(Boolean);
    if (!troppa) break;
    scartate.set(troppa, 'Crediti insufficienti.');
  }
  return tutte.map(r => {
    const ok = scelte.includes(r);
    const motivo = ok ? '' : scartate.get(r) || persi.get(r) || 'È passata un’alternativa inviata prima.';
    return Object.assign({}, r, { esito: ok ? 'ok' : 'annullata', motivo: motivo });
  });
}

// Restituisce rose e crediti dopo le richieste accettate (esito 'ok').
function applica(base, operazioni) {
  const stato = {
    squadre: base.squadre.map(s => Object.assign({}, s)),
    rose: base.rose.slice(),
    calciatori: base.calciatori,
  };
  operazioni.filter(o => o.esito === 'ok')
    .slice().sort((a, b) => new Date(a.pubblicazione) - new Date(b.pubblicazione))
    .forEach(o => {
      const c = stato.calciatori.find(x => x.id === o.entra);
      const s = stato.squadre.find(x => x.squadra === o.squadra);
      const i = stato.rose.findIndex(r => r.squadra === o.squadra && r.id === o.esce);
      if (!c || !s || i < 0) return;
      stato.rose[i] = { squadra: o.squadra, id: c.id, calciatore: c.calciatore, ruolo: c.ruolo, club: c.club, costo: o.offerta };
      s.crediti = Number(s.crediti) - o.offerta;
    });
  return stato;
}

if (typeof module !== 'undefined') module.exports = { pubblicazione, controlla, risolvi, applica };
