# Consegna A — Registro dipendenze e SDK (15/12/2026, build `20261215-1200-ca1`)

| Componente | Versione | Origine verificata | Licenza | SHA-384 (SRI) | Dove si carica | Stato |
|---|---|---|---|---|---|---|
| firebase-app-compat | 10.13.0 | pacchetto npm `firebase@10.13.0` (integrity sha512-a8gm8c9C…QlQg==), file **byte-identico** (`cmp`) | Apache-2.0 | `1hBNr0agKHNFwbheHcAJzeLri4PPLTLbaXUH5d9CauwS3A/PrkIt2tzxBJK3bHjY` | `index.html` (classico) e `friends3/net.js` (stessa copia, `haveSdk()`) | LOCALE con SRI |
| firebase-database-compat | 10.13.0 | idem | Apache-2.0 | `fXPb0uemoXlFCqQMtM0MOAv7FM0LsMegbR6x22q7lfnohaCNmTQzgA8BTrR8WqGx` | idem | LOCALE con SRI |
| firebase-auth-compat | 10.13.0 | idem | Apache-2.0 | `QCZO5nLB2oUUv0yv01wZHylPt2CPzKdo0YnmSYCTIOo8XPPIlsIP3f1cikv2oiJ1` | idem | LOCALE con SRI |
| firebase-firestore-compat | 10.13.0 | NON incluso | — | — | solo ramo dormiente `friends3-js` (`ON=false`) | NON caricato; non servito |

Percorso unico: `friends3/vendor/firebase/10.13.0/` (nessuna seconda copia: peso invariato). Hash SHA-256 e dimensioni in `PROVENANCE.json` della stessa cartella.
Isolamento: l'app classica usa l'app Firebase predefinita (con `CLOUD_ENABLED=false`); Friends 3.0 usa un'app con nome `tva-friends3` sul progetto TEST. Condividono gli stessi file SDK (compatibili: stessa versione) ma non lo stato.
**Limite dichiarato:** la verifica di provenienza è contro il registro npm; non è stato possibile confrontare con `gstatic.com` (proxy 403 dalla sandbox). Nessun aggiornamento di versione. `package-lock.json` del kit regole invariato.
Altre dipendenze runtime esterne rimaste: Google Fonts (CSS/font), immagini TMDB (`img-src`), feed TVA Live (`posty2001.github.io`), Realtime Database/Auth (progetto TEST), gateway Miss Minutes. Nessuna nuova.
