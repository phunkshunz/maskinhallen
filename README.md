# Phunkshunz AUDIO · MASKINHALLEN

Hemsida för Phunkshunz AUDIO och techno-serien MASKINHALLEN. Ligger på GitHub Pages: https://phunkshunz.github.io/maskinhallen

- `index.html` är hela sidan (en fil).
- `img/` har en bild per maskin (samma som Payhip-bilderna, mindre format) och `og.png`, bilden som syns när någon delar länken.
- `brand/` har loggan (märket och ordbilden), profilbild, Facebook-omslag och färdiga inlägg.
- `favicon.svg` är rattmärket. Färger: bakgrund #0e0f11, bärnsten #ffb23f, vit #f2f4f6. Typsnitt: Inter (900 för rubriker) och JetBrains Mono.
- `site.html` skickar bara vidare till `index.html`.
- `videos.html` är videosidan. Filerna ligger i `videos/` (en `.mp4` och en `.jpg` med samma namn per video).

## Ändra saker

- **Köplänkar:** längst ner i `index.html`, `const SHOP = { … }`. Klistra in Payhip-länken för varje maskin. Tom länk = knappen går till hela butiken.
- **Gratis-nedladdningar:** BETONG och GLAPP länkar direkt till senaste GitHub-releasen i sina repon.

- **Ny video:** lägg `namn.mp4` och `namn.jpg` i `videos/`, lägg sedan till en rad i `const VIDEOS = [ … ]` i `videos.html`. Länken blir `videos.html#namn`. Håll filerna små (under ~10 MB), GitHub gillar inte stora filer.

## Så publiceras sidan (one.com)

Sidan `phunkshunzaudio.se` ligger på one.com. Repot är källan.

- Lägg ändringar på `main`. Jobbet **Uppdatera phunkshunzaudio.se** bygger sidan, och one.com hämtar den själv. Det tar normalt 1–6 minuter.
- Blir jobbet rött ligger den gamla sidan kvar. Kör om det under Actions.
- Demofilerna ligger kvar här i `downloads/`. Länka som vanligt till `downloads/NAMN.zip`, adressen skrivs om vid bygget.
- Ändra inte `CNAME` eller "Custom domain" under Pages: de skickar gamla `phunkshunz.github.io/maskinhallen`-länkar till rätt sida.
- Gör inte repot privat och byt inte namn på det. Demolänkarna och one.com hämtar härifrån.
- Grenen `onecom` skapas automatiskt. Ändra den inte för hand.
- `.htaccess` och `uppdatera.php` på servern ändras bara för hand i one.com:s filhanterare. Källorna finns i `tools/onecom/`.
