# ECKEL · Designstudie

[Direkter Vergleich](https://alexdermohr.github.io/werner-eckel/vergleich/) · [Version 1](https://alexdermohr.github.io/werner-eckel/) · [Version 2](https://alexdermohr.github.io/werner-eckel/v2/)

Unverbindliche, unabhängige Layoutstudie. Deutsch und Englisch, Startseite und DFM-Beispielseite. Keine offizielle Herstellerseite. Geräteillustrationen sind schematisch. Daten und Dateien dienen dem Vergleich. Die Textvorlage für Anfragen bleibt lokal.

GitHub Pages veröffentlicht nur `docs/` im Zweig `gh-pages`. Erst „WordPress ausprobieren“ startet die eigenständige Testkopie auf playground.wordpress.net. Nur Demodaten verwenden. Schließen und erneutes Öffnen startet eine frische Kopie. Die Seitenvorschau bleibt unverändert. Das Kartenmaterial basiert auf [Natural Earth 1:110m](https://www.naturalearthdata.com/about/terms-of-use/) (gemeinfrei). Markierungen sind illustrativ.

## Pflege

- `node build.cjs` erzeugt die HTML-Dateien und technischen Zeichnungen. Basisstyles und gemeinsame Bedienelemente stehen unter `docs/assets/`.
- `node sheet.cjs` erzeugt die beiden Musterblätter bei Änderungen am PDF.
- `node test.cjs` prüft die Seiten lokal unter demselben Pfad wie auf GitHub Pages. `node test.cjs --navigation` prüft Interaktionen und Downloads. Beide Tests akzeptieren zusätzlich `--live` für die veröffentlichte Fassung.
- Für PDF und Tests werden das lokale Modul `@playwright/test` und Chrome über `CHROME_BIN` oder der zugehörige Chromium-Browser verwendet.

Nur die fertig erzeugten statischen Seiten werden ausgeliefert. Änderungen an der getrennten WordPress-Vorschau lösen keine Veröffentlichung aus.

## Testkopie

Nach der Seitenerzeugung die Zeichnungen mit `node playground/render.cjs` für die Mediathek rendern. Dann erstellt `python3 playground/build.py` aus den acht Demoseiten, den Bildern und den zwei Muster-PDFs das Paket `docs/redaktion.zip`. Es enthält das Demo-Theme und einen Blueprint mit eigener Redaktionsrolle. Die PDF-Verweise und Bild-IDs werden beim Start neu angelegt. Die Sprachdateien lädt Playground.

`node test-playground.cjs` öffnet den öffentlichen Link, prüft die Blöcke und speichert Teständerungen in beiden Varianten innerhalb einer temporären Browserinstanz.
