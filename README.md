# Språngskiktet – Öster om Gotland

Ett ubåtsspel i 2D för en kort resa. Du har sex torpeder, och de räcker inte till allt. Resten får hemvärnet, kustjägarna, Visbykorvetterna, helikoptern eller flygvapnet ta, och det är du som väljer vem. Väljer du fel är det de som betalar.

![Ubåten](hero.webp)

Första versionen gjordes av ChatGPT och finns kvar i grenen `chatgpt-original`. Kartan, konvojerna, understödet med konsekvenser, de fem resorna och den tyngre ubåten har Claude byggt ovanpå den.

## Så spelar man

1. **Kartan.** Varje resa börjar här. Välj tre öar åt hemvärnet och tryck på Kör. Tiden står stilla så länge du tittar på kartan.
2. **Styr med tummen.** Håll tummen i vattnet dit du vill åka. Ubåten är tung, och prickarna visar vart den är på väg.
3. **Se efter vad det är.** Okända fartyg är grå. Högt upp ser du bäst men syns själv. Under språngskiktet är du gömd men nästan blind.
4. **Skjut eller be om hjälp.** I den gula ringen är träffen säker, längre bort sjunker chansen. Understöd öppnar listan över dem som kan hjälpa till.
5. **Sekonden** säger vad han tror. Han ser bara det som är identifierat, och han är lite för ivrig.

På dator: WASD eller piltangenter styr, mellanslag skjuter, E ger understöd, K öppnar kartan, T byter mål och Esc pausar.

## För barn

Tryck på **Barn** överst på startsidan. Då byts stridsubåten mot en knubbig orange ubåt med kapten Mås i glaskupolen, och i stället för konvojer väntar fyra öar med sex djur var: Östersjön, Korallön, Arktis och Djuphavet. Håll fingret i vattnet för att åka, och tryck på den stora bubblan för att se vad djuren hittar på. Det finns inga vapen, inga poäng och inget man måste läsa, för kapten Mås berättar på svenska, engelska, franska, spanska och italienska.

![Kapten Mås vid korallön](barn/delning.jpg)

Kapten Mås är inläst med Googles Gemini (rösten Puck) i appen AI Voice Studio. Djuren, öarna, ljuden och musiken är gjorda för spelet.

## Resorna

| Resa | Nytt | Vad man lär sig |
|---|---|---|
| 1 | Hemvärnet | Rätt öar ger ögon och två pansarskott. Röjer de sig när något tungt finns kvar blir ön beskjuten. |
| 2 | Kustjägarna | En transport kan bordas och tas hel. Finns ett enda beväpnat fartyg kvar kommer stridsbåten aldrig fram. |
| 3 | Visby | Automatkanonen tar småbåtar. Mot en fregatt är det korvetten som sjunker. |
| 4 | Helikoptern | Den hinner ikapp robotbåtar, men efteråt söker fienden med allt. Luftvärn skjuter ner den. |
| 5 | Flygvapnet | JAS sänker nästan allt på avstånd. Vad det kostade i Norrland får man veta sist. |

Förluster följer med till nästa resa. Tre kronor får den som löser uppdraget, inte släpper igenom något och inte förlorar någon.

## Lägga ut spelet som webbsida

Spelet är vanliga filer utan byggsteg. På GitHub: **Settings → Pages → Branch: main, mapp / (root) → Save**. Efter någon minut finns spelet på `https://mikaelno76-ctrl.github.io/ua/`.

Vill du prova på egen dator: ladda ner mappen och öppna `index.html`.

## Proven

```
node test/regler.js                  reglerna, och att varje resa går att klara
cd test && python3 fingrar.py 390 844    spelar med riktiga fingertryck, också två samtidigt
cd test && python3 mobilkoll.py 360 640  mäter knappar och text
cd test && python3 barn.py 360 640       barnläget: alla hav, alla djur, boken
```

De tre sista behöver `pip install playwright pillow` och Chrome. Proven körs också av sig själva på GitHub när något ändras.

Inte provat: en riktig telefon i handen, ljudet och hur vibrationen känns.

## Filerna

Se [CLAUDE.md](CLAUDE.md). Typsnittens licenser finns i [typsnitt.txt](typsnitt.txt).
