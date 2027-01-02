---
id: oberflaeche-themes-und-sprache
title: Oberfläche, Kachelgröße, eigenes Logo, Themes, Sprache und Töne
description: QuixPOS lässt sich optisch und sprachlich exakt an Ihr Ladengeschäft anpassen: Unter Einstellungen → Oberfläche wählen Sie zwischen vier Farbdesigns…
---

# Oberfläche, Kachelgröße, eigenes Logo, Themes, Sprache und Töne

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> QuixPOS lässt sich optisch und sprachlich exakt an Ihr Ladengeschäft anpassen: Unter **Einstellungen → Oberfläche** wählen Sie zwischen vier Farbdesigns (**Dunkel**, **Gruvbox**, **Hell** und **Eigen** samt integriertem Farbeditor und JSON-Vorlagen), vier Katalog-Kachelgrößen (**S**, **M**, **L**, **XL**) sowie individuell konfigurierbaren **Kachel-Hintergrundfarben** für Logo-, Kategorie-, Artikel- und **`+ Position`**-Kacheln. Unter **Einstellungen → Basisdaten** hinterlegen Sie Ihr eigenes Katalog-Logo und wählen zwischen **Deutsch**, **Englisch** oder einer individuell bearbeitbaren **Eigen**-Sprache. Akustische Kassensignale werden auf Android gezielt über den eingebauten Tablet-Lautsprecher ausgegeben, sodass Musik auf Bluetooth-Lautsprechern ungestört weiterläuft.

## Wo Sie die Funktion finden / Voraussetzungen

- **Design (Theme), Kachelgröße und Kachel-Hintergrundfarben:** **Einstellungen → Oberfläche**
- **Sprache, eigene Übersetzungen und eigenes Logo:** **Einstellungen → Basisdaten**
- Alle Auswahländerungen bei Design, Kachelgröße, Kachel-Hintergrundfarben, Sprache und Logo werden **sofort ohne zusätzlichen Speichern-Button** wirksam.

## Farbdesigns (Themes) und eigenes Design erstellen

Unter **Einstellungen → Oberfläche → Design** stehen vier Modi zur Auswahl:

| Design | Beschreibung |
| --- | --- |
| **Dunkel** | Dunkles Blaugrün-Design mit hohem Kontrast für gedimmte Umgebungen. |
| **Gruvbox** | Warme dunkle Gruvbox-Farbpalette. |
| **Hell** *(Standard)* | Helles, klares Design für helle Verkaufsräume und Tageslicht. |
| **Eigen** | Vollständig anpassbare eigene Farbpalette (über In-App-Farbeditor oder JSON-Datei). |

![Kassenoberfläche im Standard-Farbdesign „Hell“ für helle Verkaufsräume](/docs/images/kb/android/theme-light-pos-idle.avif)

![Kassenoberfläche im dunklen Farbdesign „Gruvbox“ mit warmer Farbpalette](/docs/images/kb/android/theme-gruvbox-pos-idle.avif)

**Eigenes Design schnell aus einer Vorlage erstellen:**

1. **Aus einem integrierten Design heraus:** Wählen Sie z. B. **Dunkel**, **Gruvbox** oder **Hell** und tippen Sie darunter auf **In Eigen laden**. QuixPOS kopiert die gesamte Farbpalette in **Eigen** und aktiviert sie sofort (*„<Name> in Eigen geladen“*).
2. **Direkt im Modus „Eigen“:** Im Bereich **Vorlage in Eigen laden** stehen die drei Knöpfe **Dunkel**, **Gruvbox** und **Hell** bereit, um jederzeit eine frische Ausgangsbasis zu laden.
3. **Farben in der App anpassen:** Tippen Sie im Modus **Eigen** auf **Bearbeiten**, um den Dialog **Eigenes Design bearbeiten** zu öffnen:
   - Die Liste zeigt alle Farbschlüssel der Palette inklusive der Schatten-/Erhöhungsebenen (`elevation.level0` bis `elevation.level5`) mit Farbvorschau und Hex-Code.
   - Tippen Sie auf eine Zeile, um den Farbwähler mit Farbfeld, Farbton-Regler, Schnellfarben aus den integrierten Paletten und **Hex**-Feld (`#RRGGBB`) zu öffnen.
   - Mit **Speichern** wird jede Farbänderung live übernommen; **Auf Vorlage zurücksetzen** stellt eine einzelne Farbe wieder her, **Alle zurücksetzen** setzt die gesamte Palette auf den Stand beim Öffnen des Editors zurück.
4. **Design per JSON-Datei sichern oder teilen:**
   - Bei einem integrierten Design lädt der Download-Button eine Startvorlage (z. B. `pos420-theme-light.json`) herunter.
   - Im Modus **Eigen** sichern Sie Ihre Palette über **Herunterladen** (`pos420-theme-custom.json`) oder spielen eine vorbereitete JSON-Datei über **Design hochladen** ein. Eine hochgeladene JSON-Palette muss mindestens die vier Grundfarben `primary`, `background`, `surface` und `onSurface` enthalten; fehlende Schlüssel fallen automatisch auf das helle Standard-Design zurück.
   - Außerdem lässt sich das eigene Design über [Einstellungen-QR](/docs/einstellungen-import-export-qr) (Gruppe **Eigenes Design**) auf andere Kassen übertragen.

![Einstellungen → Oberfläche im Design-Modus „Eigen“ mit Vorlagenauswahl sowie Schaltflächen für JSON-Download, Upload und den Farbeditor („Bearbeiten“)](/docs/images/kb/android/settings-custom-theme-editor.avif)

**Automatische Hell-/Dunkel-Erkennung:** Bei einem eigenen Design berechnet QuixPOS automatisch die Helligkeit der Hintergrundfarbe (`background` bzw. `surface`). Daraus leitet die App automatisch helle oder dunkle Rahmen, System-Navigationsleisten, Statusleisten-Symbole sowie den passenden Hintergrund des Standard-QuixPOS-Logos ab.

## Kachelgröße im Artikelkatalog

Unter **Einstellungen → Oberfläche → Kachelgröße** stellen Sie ein, wie viele Kacheln nebeneinander im Katalograster angezeigt werden:

| Einstellung | Spalten im Querformat | Spalten im Hochformat | Beschreibung |
| --- | --- | --- | --- |
| **S** | 10 Spalten | 5 Spalten | Kleine Kacheln — mehr Artikel und Kategorien pro Reihe. |
| **M** | 8 Spalten | 4 Spalten | Mittlere Kacheln — ausgewogene Dichte für mittlere Sortimente. |
| **L** *(Standard)* | 6 Spalten | 3 Spalten | Große Kacheln — gut treffbar auf Tablets. |
| **XL** | 4 Spalten | 2 Spalten | Extra große Kacheln — ideal für kleine Sortimente oder schnellen Touch-Betrieb. |

Artikel- und Kategoriebilder werden innerhalb der Kacheln vollständig und unbeschnitten dargestellt; bei Artikeln oder Kategorien mit mehreren Bildern überblendet QuixPOS passende Bilder sanft nacheinander.

![Einstellungen → Oberfläche mit Auswahl für Farbdesign, Katalog-Kachelgröße (S, M, L, XL) und Kachel-Hintergrundfarben](/docs/images/kb/android/settings-ui.avif)

## Kachel-Hintergrundfarben anpassen

Direkt unterhalb der Kachelgröße können Sie unter **Einstellungen → Oberfläche → Kachel-Hintergrundfarben** die Hintergrundfarbe jeder Kachelgruppe im Artikelkatalog gezielt festlegen – ohne dafür ein komplettes eigenes Farbdesign anlegen zu müssen:

| Kachelgruppe | Wirkung |
| --- | --- |
| **Logo-Kachel** | Hintergrund der obersten Firmenlogo-Kachel im Katalog sowie der Logo-Vorschau unter **Einstellungen → Basisdaten**. |
| **Kategorie-Kacheln** | Hintergrund aller Kategorie-Kacheln im Katalograster. |
| **Artikel-Kacheln** | Hintergrund aller Artikel-Kacheln im Katalograster. |
| **`+ Position`-Kachel** | Hintergrund der Kachel **+ Position** zum Erfassen freier Artikel. |

- **Sofortige Wirkung & Farbwähler:** Ein Tipp auf ein Farbfeld öffnet den bekannten Farbwähler (`ColorDialog`) mit Farbfeld, Farbton-Regler, Schnellfarben und **Hex**-Eingabe (`#RRGGBB`). Änderungen werden sofort im Katalog und in der Logo-Vorschau sichtbar.
- **Design-spezifische Standardwerte:** Jedes integrierte Design (**Hell**, **Dunkel**, **Gruvbox**) behält seine eigenen Standardfarben. Eine benutzerdefinierte Kachelfarbe überschreibt gezielt nur die gewählte Kachelgruppe.
- **Zurücksetzen:** Über das Zurücksetzen-Symbol neben einem Feld stellen Sie eine einzelne Kachelfarbe wieder her; über **Alle zurücksetzen** entfernen Sie alle eigenen Kachel-Hintergrundfarben auf einmal.

## Eigenes Logo in der Artikelansicht

Unter **Einstellungen → Basisdaten → Logo in der Artikelansicht** können Sie die oberste Logo-Kachel links im Katalog mit Ihrem eigenen Firmenlogo belegen:

1. Tippen Sie auf **Bild wählen** und wählen Sie eine Bilddatei (z. B. PNG mit transparentem Hintergrund oder JPEG).
2. QuixPOS verkleinert das Bild automatisch proportional auf maximal **512 Pixel** Kantenlänge und speichert es lokal in den Einstellungen.
3. Über **Zurücksetzen** stellen Sie das standardmäßige QuixPOS-Logo wieder her.

**Hinweis zur Hintergrundfarbe:** Das Standard-QuixPOS-Logo passt seinen Kachelhintergrund automatisch an das aktive Design an (Weiß in hellen Designs, dunkles Petrol in dunklen Designs). Ihr eigenes Logo verwendet stattdessen die reguläre Kachel-Hintergrundfarbe (`tileBackground`) des aktiven Designs – oder, sobald unter **Einstellungen → Oberfläche → Kachel-Hintergrundfarben** eine eigene Farbe für die **Logo-Kachel** hinterlegt ist, diese konfigurierte Hintergrundfarbe (inklusive direkter Vorschau unter **Einstellungen → Basisdaten**).

## Sprache und eigene Übersetzungen

Unter **Einstellungen → Basisdaten → Sprache** wechseln Sie jederzeit zwischen **Englisch**, **Deutsch** *(Standard)* und **Eigen**:

- **Vorlage herunterladen:** Wenn **Deutsch** oder **Englisch** aktiv ist, können Sie den vollständigen Sprachkatalog als JSON-Datei (`pos420-language-de.json` bzw. `pos420-language-en.json`) herunterladen.
- **Eigene Sprachdatei nutzen:** Schalten Sie auf **Eigen** um. Über **Sprache hochladen** importieren Sie eine angepasste JSON-Datei (aktiviert **Eigen** sofort), und über **Herunterladen** exportieren Sie Ihre gespeicherte Datei als `pos420-language-custom.json`.
- **Einzelne Texte direkt in der App ändern:** Tippen Sie im Modus **Eigen** auf **Bearbeiten**, um **Eigene Sprache bearbeiten** zu öffnen.
  - Die Liste enthält alle übersetzbaren Schlüssel der App (z. B. `common.save`). Bereits angepasste Einträge sind mit einem farbigen Punkt markiert.
  - Tippen Sie auf **Bearbeiten**, ändern Sie den **Text** (darunter steht der englische Ausgangstext als Orientierung) und bestätigen Sie mit **Speichern** – jede Änderung wird sofort wirksam.
  - Mit **Löschen** entfernen Sie eine einzelne Überschreibung wieder.
- Auch Ihre eigene Sprache kann per [Einstellungen-QR](/docs/einstellungen-import-export-qr) (Gruppe **Eigene Sprache**) auf weitere Geräte kopiert werden.

![Einstellungen → Basisdaten im Sprachmodus „Eigen“ (hier englische Oberfläche „Custom“) mit Schaltflächen zum Herunterladen, Hochladen und Bearbeiten eigener Texte](/docs/images/kb/android/settings-custom-language-editor.avif)

## Kassentöne und Lautsprecher-Routing (Android)

QuixPOS gibt im Kassenbetrieb akustische Hinweise aus – etwa ein Warnsignal, wenn per Barcodescanner ein nicht im Katalog hinterlegter Artikel ohne Preis als offene Position hinzugefügt wird.

Auf Android nutzt QuixPOS dafür eine spezielle Audio-Ausgabe:

- **Direkt auf dem eingebauten Gerätelautsprecher:** Kassentöne werden gezielt an den internen Lautsprecher des Tablets geleitet – **nicht** an verbundene Bluetooth-Lautsprecher.
- **Kein Unterbrechen von Hintergrundmusik:** Die App fordert keinen Android-Audio-Fokus an. Wenn im Laden Musik (z. B. über YouTube oder einen Musikdienst) über Bluetooth-Lautsprecher läuft, bleibt die Musik unterbrechungsfrei, während der Hinweiston sauber am Kassentablet ertönt.
- **Lautstärke über den Wecker-Kanal:** Der Hinweiston nutzt bevorzugt den Android-Wecker-Audiokanal, sodass er selbst im Stumm- oder Vibrationsmodus hörbar bleibt. Nur wenn die Wecker-Lautstärke in Android ausdrücklich auf `0` gestellt ist, weicht QuixPOS auf den Medien-Kanal (weiterhin am eingebauten Lautsprecher) aus.

## Wichtige Regeln und typische Fehler

- **Ungültiges JSON beim Hochladen (*„Ungültiges JSON“* / *„Ungültiges Dateiformat“*):** Achten Sie beim Bearbeiten einer heruntergeladenen Theme- oder Sprachdatei auf gültige JSON-Syntax (Anführungszeichen, keine überzähligen Kommas) und entfernen Sie bei Themes nicht die Pflichtschlüssel `primary`, `background`, `surface` und `onSurface`.
- **Farbe wird im Farbeditor abgelehnt (*„Gültige Farbe eingeben (z. B. #RRGGBB)“*):** Geben Sie Hex-Farbwerte immer mit führendem `#` und 6 Hex-Zeichen ein (z. B. `#00A070`).
- **Kassentöne sind nicht zu hören:** Prüfen Sie in den Android-Systemeinstellungen die **Wecker-Lautstärke** (und falls diese auf 0 steht, die **Medien-Lautstärke**) des Tablets.
- **Eigenes Logo fehlt nach QR-Übertragung:** Das eigene Katalog-Logo wird wegen der Datengröße nicht im [Einstellungen-QR](/docs/einstellungen-import-export-qr) mitübertragen; wählen Sie das Bild am Zielgerät erneut unter **Einstellungen → Basisdaten** aus oder nutzen Sie ein vollständiges Datenbank-Backup.

## Verwandte Themen

- [Einstellungen-Übersicht, Inline-Speichern und Stammdaten](/docs/einstellungen-uebersicht-und-stammdaten) — alle weiteren Felder im Bereich **Basisdaten**
- [Einstellungen per QR-Code oder Datei exportieren und importieren](/docs/einstellungen-import-export-qr) — **Eigene Sprache** und **Eigenes Design** per QR-Code auf andere Tablets übertragen
- [Katalog, Artikelsuche, Barcode-Scan und Varianten](/docs/katalog-suche-und-varianten) — wie Kachelgröße, Artikelbilder und Katalog-Logo im Tagesbetrieb wirken
- [Barcodescanner und UI-Steuerbarcodes](/docs/barcodescanner-und-steuerbarcodes) — Scan-Verhalten und Warnton bei unbekannten Barcodes
- [Kassenoberfläche, App-Leiste und Navigation](/docs/kassenoberflaeche-und-navigation) — Aufbau des Kassenbildschirms im Hoch- und Querformat
