# Till den som ändrar i koden

Det här gäller Claude, ChatGPT, Gemini och människor.

- All text i spelet är på svenska. Kommentarerna i koden också.
- Spelet har inget byggsteg. `index.html` i roten är spelet, och GitHub visar grenen `main` som webbsida. Lägg inga nya filer i vägen för det.
- Grenen `chatgpt-original` är ChatGPT:s första version. Ändra aldrig i den. Vill du prova något, använd en gren som heter `prov`.
- Läs `experter/mobilexpert.md` innan du ändrar knappar, text eller layout.

## Filerna

| Fil | Vad den gör |
|---|---|
| `core.js` | Havet i sidovy, fartygstyperna, ubåtens tyngd och reglerna för ett möte med en konvoj |
| `resor.js` | Kartan, de fem resorna, styrkorna, vad som händer när man ber om understöd, och sekondens råd |
| `graphics.js` | Allt som ritas i sidovyn, också filmsnuttarna |
| `karta.js` | Kartan |
| `sound.js` | Ljudet |
| `game.js` | Skärmarna, knapparna och tummen |
| `tratt.js` | Anonym statistik till adminappen: hur långt ett besök kommer. Stegen måste finnas i Supabase (`spel_private.trattsteg`) |
| `betyg.js` | Stjärnbetyget under slutrapporten |
| `relationspiloten.js` | Rutan om Relationspiloten, sist i slutrapporten. Visas bara när uppdraget är löst utan förluster. Reglerna står överst i filen |
| `style.css` | Utseendet och layouten för stående, liggande och låga skärmar |

## Kör proven efter varje ändring

```
node test/regler.js
cd test
python3 fingrar.py 390 844 && python3 fingrar.py 375 553 && python3 fingrar.py 667 331
python3 mobilkoll.py 360 640 && python3 mobilkoll.py 667 331
```

Alla ska sluta med att allt gick bra, och `mobilkoll.py` med 0 fynd. De körs också av sig själva på GitHub.

## Det här ska vara kvar

- **Ubåten är tung.** Den tar fart långsamt, glider länge och svänger runt innan den går åt andra hållet. Prickarna visar vart den är på väg.
- **Hjälp kostar.** Vad som händer avgörs av alla fartyg i gruppen, också dem ingen har sett (`utfall` i `resor.js`). Sekonden ser bara det som är identifierat (`bedom`).
- **Förluster följer med** till nästa resa.
- **Ett försvarsslag i taget.** Varje resa lägger till ett nytt.
- **Kort resa.** En resa ska ta ungefär tre minuter, och spelaren ska styra inom tio sekunder från start.
- Tiden står stilla när kartan eller understödet är uppe.
