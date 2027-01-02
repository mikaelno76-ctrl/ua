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
| `rost.py` | Rösten på fem språk, ur `barn/texter.js` |
| `bas.py` | Ljusnätet på bottnen och bruset |

Behövs: `pip install numpy scipy scikit-image pillow fast-simplification playwright`, Chrome, och för rösten `sherpa-onnx` och `ffmpeg`.
