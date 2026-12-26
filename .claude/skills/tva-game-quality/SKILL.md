---
name: tva-game-quality
description: Definisce la verifica finale di Arcade senza espandere o rifare le suite esistenti.
---

# Quality gate
Usare controlli esistenti come guardie, aggiungere test mirati soltanto per cambiamenti effettivi. Screenshot non equivalgono a collaudo reale. Non modificare attese o asserzioni per nascondere difetti.
## Matrice minima
iPhone emulato 320/390/430, iPad verticale/orizzontale, desktop 1440 e 2560; verifica temi effettivamente supportati, prefers-reduced-motion, zoom, focus/tastiera e safe area dinamica. Safari reale, due account e audio reale restano prove dichiarate non eseguite se indisponibili.
## Draft
- Scontro libero 1v1/3v3; reclutamento Draft e ripresa al proprio turno; Coppa tre incontri con rotazione e RID; Simulatore senza statistiche.
- Verificare tornare/refresh in fasi diverse, nessun doppio esito, integrità mpClear e copie, archivi precedenti invariati; usare storage di fixture isolato.
- Con identica seed/scelte, risultati e log equivalenti prima/dopo. Non alterare gameplay, bilanciamento, roster, salvataggi o statistiche pregresse.
## Quiz
- Sessione reale di prova delle modalità esistenti: risposta corretta/errata, timer scaduto, boss, risultato, ripresa dove prevista. Nessun rallentamento del timer o doppio premio.
- Verificare storico, domande, progressione e premi invariati e nessun percorso Who Am I? pubblico o missione irraggiungibile.
## Prestazioni
Raccogliere baseline vs nuova versione, stessa macchina/dati. Misurare scorrimento/reclutamento, frame lunghi durante effetti, click→feedback, ripresa, caricamento e peso pacchetto. Non promettere fps fissi. Evitare regressioni significative riproducibili; motivare limiti. CSP invariata, niente dipendenze remote.
## Criterio di consegna
Una build TEST, report con risultati misurati, test falliti o non eseguiti, diff dei file, screenshot reali catturati da browser nei principali stati e checklist Apple. Guardie T0, Draft, Quiz, Arcade, CSP, packaging e backup pertinenti. Nessuna approvazione automatica né deploy. R-001 rimane aperta fino a verifica e via libera esplicito.
