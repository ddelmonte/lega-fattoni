# Lega Fatt0ni

Sito della lega: squadre, rose, crediti, calciatori e cambi.

## File
- `dati/*.csv`: dati di partenza (3 dicembre 2026). Dopo una modifica: `node tools/genera-dati.js`.
- `logica.js`: regole dei tagli. `node test.js` le controlla.
- `storico.js`: tagli precedenti al sito, solo da consultare (`node tools/storico.js file.csv`, CSV completo del Foglio TAGLI).
- `config.js`: indirizzo dello script Google.
- `google/Codice.gs`: generato, da incollare in Apps Script.

## Tagli
Le richieste si possono inviare sempre e restano nel Foglio (scheda "Tagli"). Il primo giovedì del mese alle 13
(ora italiana) alla prima apertura del sito vengono decise e rese visibili. Per le offerte in parità il programma
legge `classifica.json` dal sito. Per ritirare una richiesta in attesa si cancella la sua riga.

## Classifica
`classifica.json` si aggiorna ogni settimana copiando la classifica di Leghe Fantacalcio.

## Aggiornare il programma Google
Incollare `google/Codice.gs` in Apps Script, salvare, poi Esegui il deployment → Gestisci deployment →
matita → Versione: Nuova versione → Esegui il deployment (l'indirizzo resta lo stesso).
I dati di partenza non vanno cambiati dopo la prima pubblicazione senza ricontrollare la scheda "Tagli".

## Limiti
Non ci sono password: chiunque apra il sito può inviare richieste per qualsiasi squadra (scelta della lega).
Chi ha accesso al Foglio può leggere le richieste prima della pubblicazione.
