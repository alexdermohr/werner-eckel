# Eckel · private WordPress-Vorschau

Der Prototyp zeigt eine Startseite und die gemeinsame Seite für DFM 1 und DFM 2 in DE und EN. Als Muster dienen eigene Geräteskizzen, eine neu gezeichnete Wortmarke und zwei ausdrücklich gekennzeichnete PDF-Testdateien. Die Kartenkonturen basieren auf [Natural Earth 1:110m Land](https://www.naturalearthdata.com/about/terms-of-use/) (Public Domain). Die Linien veranschaulichen das Kartenmotiv. Sie belegen keine Kundenstandorte.

## Bestandteile

- `theme/` ist das klassische Theme mit nativen Gutenberg-Inhalten. In der Vorschau liegt es unter `wp-content/themes/eckel`. Texte, Titel, Produktbild, Alternativtext und PDF werden in WordPress gepflegt. Das Kartenmotiv, die Navigation, die feste Produktkachel und der Seitenrahmen liegen im Theme.
- `private/preview.php` ist ein ausschließlich für die private Demo vorgesehenes Must-use-Plugin. Es begrenzt die Redaktion und verhindert ausgehende WordPress-Mails. Die vorgeschaltete HTTP-Zugriffskontrolle für sämtliche Pfade einschließlich statischer Dateien ist unverzichtbar. Niemals auf einem öffentlichen Host installieren.
- `private/seed.php` richtet die Seiten und die Rolle auf einem leeren Testsystem ein. Der CLI-Schritt setzt die lokale WordPress-Konfiguration, den Host und die Demo-Dateien unter /tmp voraus. `private/populate.cjs` befüllt die leeren Seiten über eine authentisierte Browserseite mit den zurückgegebenen Seiten- und Medien-IDs. Keine erneute Initialisierung eines bestehenden Bestands.
- Datenbank, WP-Konfiguration, Zugangsschutz, Laufzeitdaten, Originaldokumente, Kontaktdaten und Sicherungen bleiben außerhalb von Git.

## Testumgebung

WordPress 7.2, PHP 8.3, MariaDB 11.4. Eigener rootless Podman-Pod, Datenbank nur im Pod, Webserver an Loopback, Tailscale Serve ohne Funnel. Der Proxy muss die Identität setzen und eingehende fremde Identitätsheader verwerfen. Der Webserver muss Host und Konto prüfen. Bei einem anderen Betriebsmodell den Vorschauzugang entfernen. Der private Zielhost steht bewusst außerhalb des Repositories.

## Browserprüfung

Für die Skripte Node.js und das vorhandene @playwright/test verwenden. ECKEL_BASE enthält die private HTTPS-Adresse ohne abschließenden Schrägstrich, CHROME_BIN bei Bedarf das Chrome-Programm.

- `node tests/acceptance.cjs` prüft vier Seiten bei 390, 768 und 1440 Pixeln, Links, Sprachen, Fokusziele, Bilder, echte Downloads und externe Requests.
- `node tests/redaktion.cjs` ist ein schreibender Test nur für den vereinbarten Demo-Ausgangsstand. Vorher sichern und keine gleichzeitige Bearbeitung zulassen. Er benötigt ECKEL_EDIT_TEST=private-fixture und ECKEL_FIXTURES mit den beiden PDF-Testdateien. Er prüft Autosave, getrennte Sitzungen, Speichern und Rücknahme. Bei Abbruch Ausgangsstand überprüfen.

Am 30.12.2026 bestanden die zwölf Ansichten und der Redaktionsdurchlauf in Chrome. Die PDF-Inhalte wurden bytegenau über ihre Prüfsummen verglichen. Anonyme und fremde Anfragen an den lokalen Webserver wurden für Seiten, Backend, REST, Bild und PDF abgewiesen. Die restriktive Rolle erhält bei einzelnen zusätzlichen WordPress-API-Abfragen 403. Die getesteten Redaktionsfunktionen waren nutzbar.

Die fachliche Freigabe, Nutzungsrechte, vollständige Migration und Kundenabnahme stehen aus. Keine Produktivinstallation.

## Zweite Fassung

V1 bleibt am bisherigen Ort. Die Variante unter /v2/ mit /v2/dfm-1-dfm-2/, /v2/en/ und /v2/en/dfm-1-dfm-2/ verwendet vier eigene Seiten. Über die obere Leiste wechselt man zur jeweiligen V1. Das gemeinsame Theme wählt v2.php und v2.css nur für die in eckel_v2_pages hinterlegten Seiten-IDs (de, dfm, en, flux). Die neue Karte verwendet dieselben gemeinfreien Landdaten in einer gebogenen Projektion ohne Standortangaben.

V2 verwendet echte Gutenberg-Blöcke für Fotos, Titel, Texte, Vergleichstabelle und Musterdownload. Ihre Layoutposition ist über die jeweilige CSS-Klasse slot-* bestimmt. Text und Medien direkt im Block ersetzen und die Positionsklassen beibehalten. Weitere freie Blöcke erscheinen am Seitenende. Die Musterdatei und die Spulenillustration sind gemeinsame Ausgangsmedien beider Varianten. Für Änderungen in einer einzelnen Fassung ein neues Medium auswählen. Alle Gerätedaten und Bildrechte vor externer Verwendung bestätigen lassen.

WordPress-Daten und Produktmedien sind nur in der geschützten Installation und deren privater Sicherung enthalten. Ein reiner Git-Checkout liefert die Darstellung, keine Kundendaten. Die Initialisierung von V1 erzeugt keine V2-Inhalte. Für eine Wiederherstellung beide Teile derselben privaten Sicherung verwenden. Vorher aktuellen Stand sichern.

Prüfung mit denselben Umgebungsvariablen wie oben. ECKEL_VERSION=2 node tests/acceptance.cjs prüft zusätzlich die zweite Fassung in sechs Breiten. Ohne diese Variable bleibt der Test auf V1 beschränkt. Der schreibende V1-Test ist kein V2-Test.
