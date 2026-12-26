---
name: tva-game-audio
description: Definisce un sound design originale, facoltativo, locale e sincronizzato agli eventi.
---

# Sound design
Suono come feedback, non decorazione obbligatoria. Mantenere audio spento di default, controllo persistente esistente e possibilità di silenziare immediatamente. Nessun autoplay; attendere gesto utente, gestire AudioContext sospeso e iOS.
## Mappa eventi (indicazioni sonore originali)
- Navigazione/conferma: click morbido, 50–120 ms.
- Attacco: transiente compatto, massa e tono differenziati dal tipo.
- Difesa/scudo: risonanza attenuata; cura e carica: risalita breve.
- Controllo: texture sintetica discreta, non voce riconoscibile.
- Suprema: crescita breve seguita da impatto, mai melodia o campione riconoscibile.
- KO: discesa controllata; vittoria/sconfitta/pareggio: firma sintetica breve non melodica.
- Quiz: risposte, ultimo intervallo del timer, fine prova con feedback discreto; no suono che suggerisca soluzione prima della risposta.
## Implementazione
Conservare il flusso Web Audio già esistente; eventuali effetti originali sintetici o asset audio autorizzati, compressi, locali e opzionali. Nessuna musica protetta, voce imitata, campioni di film o riproduzioni di effetti distintivi di giochi esistenti. Non introdurre streaming, abbonamenti o API a pagamento. Limitare volume e sovrapposizioni; interrompere al cambio schermata o quando muted/hidden; ridurre effetti ripetuti.
## Test
Verificare codice e avvio dopo gesto; ascolto umano separato su Safari/iPad reali. Con audio spento nessuna richiesta superflua. Eventi simultanei non moltiplicano volume né modificano tempo del motore. Segnalare se ascolto reale non disponibile.
