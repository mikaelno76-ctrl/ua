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
| `ovning.js` | Övningen: sex små steg första gången man startar, utan klocka och utan fara. En tumme i vattnet visar vad man ska göra |
| `tratt.js` | Anonym statistik till adminappen: hur långt ett besök kommer. Stegen måste finnas i Supabase (`spel_private.trattsteg`) |
| `sprak.js` | Språkmotorn: väljer språk, flaggorna på startskärmen och `Txt('svensk text {0}', värde)` |
| `sprak_texter.js` | All text på svenska, engelska, franska, spanska och italienska, en rad per text |
| `betyg.js` | Stjärnbetyget under slutrapporten |
| `relationspiloten.js` | Rutan om Relationspiloten, sist i slutrapporten. Visas bara när uppdraget är löst utan förluster. Reglerna står överst i filen |
| `style.css` | Utseendet och layouten för stående, liggande och låga skärmar |
| `barn/` | Barnläget, ett eget litet spel med egen motor. Se nedan |
| `verktyg/barn/` | Programmen som gjorde djuren, öarna, bilderna och rösten till barnläget |

## Kör proven efter varje ändring

```
node test/regler.js
node test/sprak.js
cd test
python3 fingrar.py 390 844 && python3 fingrar.py 375 553 && python3 fingrar.py 667 331
python3 ovning.py 360 640 && python3 ovning.py 667 331
python3 mobilkoll.py 360 640 && python3 mobilkoll.py 667 331
python3 barn.py 360 640 && python3 barn.py 667 331        # barnläget, några minuter styck
SPRAK=fr-FR python3 mobilkoll.py 360 640   # franskan är längst; ta den när text ändrats
```

Alla ska sluta med att allt gick bra, och `mobilkoll.py` med 0 fynd. De körs också av sig själva på GitHub.

## Det här ska vara kvar

- **Ubåten är tung.** Den tar fart långsamt, glider länge och svänger runt innan den går åt andra hållet. Prickarna visar vart den är på väg.
- **Hjälp kostar.** Vad som händer avgörs av alla fartyg i gruppen, också dem ingen har sett (`utfall` i `resor.js`). Sekonden ser bara det som är identifierat (`bedom`).
- **Förluster följer med** till nästa resa.
- **Ett försvarsslag i taget.** Varje resa lägger till ett nytt.
- **Övningen ska gå att klara genom att bara följa tummen.** Det är vad `ovning.py` prövar. Lägg inte till ett steg utan att ta bort ett. Den kommer av sig själv första gången (`ua.ovat`) och går alltid att hoppa över.
- **Kort resa.** En resa ska ta ungefär tre minuter, och spelaren ska styra inom tio sekunder från start.
- Tiden står stilla när kartan eller understödet är uppe.

## Barnläget

Överst på startsidan väljer man Vuxen eller Barn. Barn leder till `barn/`, där en knubbig orange ubåt med kapten Mås i glaskupolen åker runt fyra öar: Östersjön, Korallön, Arktis och Djuphavet, med sex djur i varje. Idén kom från ett barn i taxin.

| Fil i `barn/` | Vad den gör |
|---|---|
| `spel.js` | Ubåten, kameran, bubblorna, upptäckterna, rutorna |
| `djur.js` | Hur varje djur simmar (`upp`), ritas (`rita`) och svarar på en bubbla (`reag`) |
| `varldar.js` | Vattnets färg, bottnens form och var allt står |
| `motor.js` | Grafiken i WebGL 2, utan bibliotek. Djuren böjs i skuggningsprogrammet |
| `ljud.js` | Ljud och musik räknas fram. Bubbelknappen spelar Blinka lilla stjärna, en ton per tryck |
| `texter.js` | Alla ord på fem språk, och det som rösten läser |

Det här ska vara kvar:

- **Inga vapen, ingen som jagar eller äter någon, inget att förlora.** Inga poäng och ingen tid.
- **Ett barn som inte kan läsa ska kunna leka själv.** Allt viktigt är en bild, och allt som står sägs också av kapten Mås.
- **Det stora trycket gör alltid något.** Varje djur svarar på bubblan på sitt eget sätt.
- **Inga annonser, inget betyg, ingen statistik och inga länkar ut** i barnläget. Djurboken sparas bara i telefonen (`ua_barn_v1`).
- **Faktan ska vara sann.** Ändras en mening måste rösten göras om, annars säger den något annat än det som står. Så här: `verktyg/barn/LAS.md`, sista stycket.

## Språken

Spelet finns på svenska, engelska, franska, spanska och italienska. Svenskan står kvar i koden och är nyckeln: skriv `Txt('Resa {0}', nr)`, aldrig bara `'Resa '+nr`, och lägg en rad med alla fem språken i `sprak_texter.js`. Ändras en svensk text måste raden i tabellen ändras likadant. `node test/sprak.js` säger till om något saknas. Spelaren väljer med flaggorna på startskärmen; första gången följer spelet telefonens språk. `?lang=fr` i adressen tvingar fram ett språk. Valet sparas som `spel_sprak` och delas med Paraguay 1864 och Brickan på Grand, som har samma `sprak.js`.
