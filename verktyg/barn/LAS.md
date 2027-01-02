# Verktygen bakom barnläget

Allt i `barn/` går att göra om härifrån. Spelet behöver inget av det här för att köras.

| Fil | Vad den gör |
|---|---|
| `hav.py` | Modellverkstaden: former, fenor, ögon och färg blir en modell som ubåtens motor kan böja |
| `ost.py`, `trop.py`, `ark.py`, `djup.py` | De 24 djuren, sex i varje hav |
| `bat.py` | Ubåten Knubbis, glaskupolen och kapten Mås |
| `miljo.py` | Öarna, vraket, korallerna, isbergen, tången |
| `gor.py` | `python3 gor.py ost trop ark djup bat` skriver om `barn/*.bin` |
| `prov.py` | `python3 prov.py trop manta,blackfisk trop` visar djur ur tre vinklar i spelets egen motor |
| `reag.py` | `python3 reag.py ark` visar vad varje djur gör när en bubbla träffar |
| `bilder.py`, `obilder.py` | Klistermärkena, kapten Mås, de runda bilderna av öarna och delningsbilden |
| `bas.py` | Ljusnätet på bottnen och bruset |

Behövs: `pip install numpy scipy scikit-image pillow fast-simplification playwright`, Chrome.

## Rösten

Kapten Mås är inläst med Gemini (rösten Puck) i appen AI Voice Studio. Verktygen ligger i repot `pm`, för bilderboken där är inläst på samma sätt.

1. `python3 pm/verktyg/rost/studio_manus.py mapp ua barn_sv_d_torsk` skriver ett manus med bara de repliker som ska göras om (utan sista ordet: allt).
2. Importera `mapp/rostmanus.md` i appen, kör och packa upp ZIP-filen i `mapp/in/`.
3. `python3 pm/verktyg/rost/inspelat.py hor mapp`, sedan `kolla mapp` och `barn mapp ua`. Det sista ger alla filer samma styrka (−16 LUFS).

Medan Mås talar sänks havet och musiken (`NIVA` och `UNDER` i `barn/ljud.js`).
