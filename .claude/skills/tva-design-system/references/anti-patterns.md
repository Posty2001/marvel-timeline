# Divieti — look «template AI» e incoerenze
- Gradienti viola/blu generici, glassmorphism a caso, card tutte uguali con ombra morbida, hero con headline gigante e tre feature, emoji decorative, illustrazioni stock.
- Font non approvati (Inter/Roboto/Space Grotesk ecc.) o palette nuove non registrate.
- Mescolare mondo carta e mondo scuro nella stessa vista.
- Nuove sezioni, menu laterali generali, popup, avvisi ridondanti non richiesti.
- Valori illustrativi (XP, %, progressi finti) nel runtime; contatori «inventati».
- Ricolorare la stessa cornice/sfondo per fingere varietà (ogni elemento mantiene la propria identità).
- Elementi sotto barra fissa, hamburger o launcher Miss Minutes; scroll orizzontale involontario.
- Animazioni continue inutili, lampeggi, effetti che coprono la lettura.
- Modificare catalogo congelato, regole XP/ranghi/rarità, chiavi di salvataggio, aree CONGELATE (Miss Minutes, Atlas a70, Database Expansion db9, Tessera dopo approvazione).
- Dichiarare «verificato su Safari/iPad» senza dispositivo reale; dichiarare «completata» senza approvazione.

- **Accenti freddi nell'interfaccia (E3/E4):** niente blu/viola/ciano nei controlli, tag, bordi e testi; ammessi solo dentro illustrazioni e Ruota. Verificare con `tests/e3_palette_test.py`.
- **Barra fissa che copre le scelte (E4):** ogni barra azione fissa (`.actbar`) deve lasciare visibili e colpibili le opzioni; misurare con `elementFromPoint`.

