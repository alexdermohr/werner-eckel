# ECKEL · Designstudie

[Direkter Vergleich](https://alexdermohr.github.io/werner-eckel/vergleich/) · [Version 1](https://alexdermohr.github.io/werner-eckel/) · [Version 2](https://alexdermohr.github.io/werner-eckel/v2/)

Unverbindliche, unabhängige Layoutstudie. Deutsch und Englisch, Startseite und DFM-Beispielseite. Keine offizielle Herstellerseite. Geräteillustrationen sind schematisch. Daten und Dateien dienen dem Vergleich. Die Textvorlage für Anfragen bleibt lokal.

GitHub Pages veröffentlicht nur `docs/` im Zweig `gh-pages`. Keine WordPress-Anbindung, externen Bibliotheken im Browser, Kontaktübermittlung oder Analyseaufrufe. Das Kartenmaterial basiert auf [Natural Earth 1:110m](https://www.naturalearthdata.com/about/terms-of-use/) (gemeinfrei). Markierungen sind illustrativ.

## Pflege

- `node build.cjs` erzeugt die HTML-Dateien und technischen Zeichnungen. Basisstyles und gemeinsame Bedienelemente stehen unter `docs/assets/`.
- `node sheet.cjs` erzeugt die beiden Musterblätter bei Änderungen am PDF.
- `node test.cjs` prüft die Seiten lokal unter demselben Pfad wie auf GitHub Pages. `node test.cjs --navigation` prüft Interaktionen und Downloads. Beide Tests akzeptieren zusätzlich `--live` für die veröffentlichte Fassung.
- Für PDF und Tests werden das lokale Modul `@playwright/test` und Chrome über `CHROME_BIN` oder der zugehörige Chromium-Browser verwendet.

Nur die fertig erzeugten statischen Seiten werden ausgeliefert. Änderungen an der getrennten WordPress-Vorschau lösen keine Veröffentlichung aus.
