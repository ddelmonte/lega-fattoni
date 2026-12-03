# Lega Fatt0ni

Sito della lega: squadre, rose, crediti, calciatori e cambi.

## File
- `dati/*.csv`: dati di partenza (3 dicembre 2026). Dopo una modifica: `node tools/genera-dati.js`.
- `logica.js`: regole dei cambi. `node test.js` le controlla.
- `config.js`: indirizzo dello script Google. Se vuoto il sito è in modalità prova.
- `google/Codice.gs`: generato, da incollare in Apps Script.

## Attivare i cambi condivisi
1. Creare un Foglio Google vuoto, poi Estensioni → Apps Script.
2. Incollare il contenuto di `google/Codice.gs` e salvare.
3. Esegui il deployment → Nuovo deployment → App web; esegui come "me", accesso "Chiunque".
4. Copiare l'indirizzo che finisce con `/exec` in `config.js`.

Se si rigenera `Codice.gs`, va reincollato e va pubblicata una nuova versione del deployment.
I dati di partenza non vanno cambiati dopo il primo cambio registrato senza ricontrollare il Foglio "Cambi".

## Limiti
La password di ogni squadra è il suo nome: protegge dagli errori, non da chi vuole fare i cambi di un altro.
