---
id: artikelbilder-und-hintergrundgenerierung
title: Artikelbilder, Bildupload und KI-Hintergrund-/Mosaik-Generierung
description: Dieses Dokument zeigt, wie Sie in QuixPOS Mgmt Produktfotos für Artikel und Kategorien hochladen, aus der Zwischenablage einfügen, per Websuche finden…
---

# Artikelbilder, Bildupload und KI-Hintergrund-/Mosaik-Generierung

[badge:QuixPOS Mgmt:default] [badge:Android-App (QuixPOS):default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument zeigt, wie Sie in QuixPOS Mgmt Produktfotos für Artikel und Kategorien hochladen, aus der Zwischenablage einfügen, per Websuche finden, umsortieren, freistellen (Hintergrund entfernen) und mit dem KI-Assistenten bearbeiten. Zudem erklärt es den **Matrix**-Dialog zur automatischen Mosaik- und KI-Hintergrund-Generierung inklusive Hintergrundfarbe (`matrixmodebackgroundcolor`) und Verhalten bei Inhaltsfilter-Ablehnungen (HTTP 422).

## Bilder-Dialog öffnen und Bilder hinzufügen

Klicken Sie in einer Artikel-Detailansicht auf die Foto-Kachel (oder beim Bearbeiten einer Kategorie auf das Kategoriebild), um den **Bilder-Dialog** zu öffnen. Artikel und Kategorien unterstützen **mehrere Bilder** (in der Android-Kasse wechseln mehrere Produktbilder auf einer Kachel sanft per Crossfading):

- **Bild hochladen:** Wählen Sie eine oder mehrere Bilddateien von Ihrem Computer bzw. Tablet. Die Bilder werden bereits im Browser platzsparend in das moderne **AVIF**-Format umgewandelt und zusätzlich mit einer kompakten Sofort-Vorschau (ThumbHash) versehen.
- **Bild einfügen (Zwischenablage):** Fügt ein kopiertes Bild direkt aus der Zwischenablage ein (auch beim Teilen eines Fotos aus einer anderen Android-App in den Lesezeichen-Browser von QuixPOS).
- **Reihenfolge ändern:** Ziehen Sie Bilder per Drag-and-Drop an die gewünschte Position; das erste Bild dient als Hauptbild in Listen, Kategorien und an der Kasse.
- **Bild löschen:** Entfernt die Bildverknüpfung von diesem Artikel (die eigentliche Bilddatei wird erst vom Server gelöscht, wenn kein anderer Artikel oder keine Kategorie mehr auf dieses Bild verweist).

![Bilder-Dialog am Artikel mit hochgeladenen Fotos (Sortieren, Hintergrund entfernen, Im Chat bearbeiten)](/docs/images/kb/mgmt/06-article-detail/dialog-article-photos-populated.avif)

### Integrierte Online-Bildsuche („Neues Suchen“)

Über **Neues Suchen** im Bilder-Dialog starten Sie die integrierte Bildsuche (über den konfigurierten Suchdienst) anhand des Artikelnamens, der Marke oder der EAN und übernehmen passende Treffer mit einem Klick direkt als Produktfoto. Heruntergeladene Bilder aus der Online-Bildsuche (ebenso wie über das KI-Werkzeug `search_images`) werden dabei serverseitig automatisch sauber zugeschnitten: **100 % transparenter Außenränder** und **90 % einfarbiger Außenränder** auf allen vier Seiten werden entfernt (unter Beibehaltung von 10 % proportionalem Randabstand), anschließend wird verhältnistreu auf **`width + height <= 2500`** skaliert und als AVIF gespeichert.

![Integrierte Online-Bildsuche direkt aus dem Bilder-Dialog eines Artikels](/docs/images/kb/mgmt/06-article-detail/dialog-article-image-search.avif)

## Hintergrund entfernen und im KI-Chat bearbeiten

Direkt an jedem Bild im Bilder-Dialog stehen zwei Bearbeitungsfunktionen bereit:

1. **Hintergrund entfernen:** Stellt das Produktmotiv automatisch frei (`modelslugremovebg`, Standard `recraft/remove-background`) und ersetzt das Bild durch den freigestellten Ausschnitt (transparent auf Schachbrett-Vorschau). Besitzt das Ausgangsbild bereits einen transparenten Hintergrund (Alpha-Kanal mit `> 0,5 %` Transparenz und sichtbarem Motiv), erkennt der Server dies automatisch und gibt das Bild **kostenlos lokal (`local/passthrough-alpha`, 0 Credits)** ohne OpenRouter-Aufruf durch.
2. **Im Chat bearbeiten & KI-Bildpipeline:** Übergibt genau dieses Bild (samt Artikelnummer und Bildnummer) an den [KI-Assistenten (Webchat)](/docs/ki-assistent-webchat-und-vfs), sodass Sie per Textanweisung Änderungen vornehmen lassen können (z. B. Licht anpassen, Hintergrund weiß oder schwarz setzen, Objekt zentrieren). Reine Format-, Zuschnitt-, Zentrierungs- und Hintergrund-Anpassungen (inkl. lokaler Entfernung einfarbiger Studio-Ränder via `removeSolidBorder` und automatischem Kontrastschutz dunkler Monochrom-Logos auf dunklem Grund via `protectDarkForeground`) führt der Assistent deterministisch und kostenlos über `optimizeImage` in der Codesandbox aus — ganz ohne das Motiv generativ neu zu zeichnen. Bei **Massenbearbeitungen** über mehrere Artikel-, Kategorie- oder Markenbilder greift automatisch der Standard-Skill **`bulk-image-edit`**: Der Assistent prüft vorab alle Bilder lokal kostenlos, nennt die exakte Anzahl wirklich kostenpflichtiger KI-Freistellungen und holt vor dem ersten kostenpflichtigen Aufruf eine Bestätigung ein. Darüber hinaus beherrscht der KI-Assistent eine vollständige vierstufige Bildpipeline aus **Online-Bildersuche (`search_images`)**, **Vision-Qualitätsprüfung (`analyze_image`, 1–9 Bilder bis `1536 px` inkl. Zoom-Raster und automatischer Schachbrett-Darstellung von Transparenz)**, **KI-Freistellung (`edit_image`, AVIF mit `width + height <= 2500`)** und direkter Vorschau im Chat sowie im VFS-Split-View. Der Assistent legt dabei standardmäßig eine Sicherungskopie im VFS-Ordner `images/` ab, bevor er das Bild aktualisiert.

![KI-Bildpipeline im Chat-Drawer: Online-Bildersuche, visuelle Qualitätsbewertung und freigestelltes 1024×1024-AVIF-Titelbild direkt als Inline-Vorschau](/docs/images/kb/promo/crops/crop-01-hero-photo-search.avif)

![VFS-Split-View neben dem KI-Chat: Direktvorschau des erzeugten Produktfotos images/led-pro-100-titelbild.avif](/docs/images/kb/promo/desktop-1920x1200/04-vfs-generated-image-split.avif)

## Matrix-Mosaik & KI-Hintergrundgenerierung (`Matrix`)

Die Schaltfläche **Matrix** im Bilder-Dialog erzeugt automatisch ein professionelles Übersichtsbild (Collage/Mosaik) aus zugehörigen Einzelbildern:

- **Verfügbar für:**
  - **Kategorien** — wählbare Bildquellen: **Unterkategorien**, **Vater- & Solo-Artikel** oder **Varianten- & Solo-Artikel**.
  - **Artikel** (Vaterartikel und Stücklisten) — wählbare Bildquellen: **Varianten** bzw. **Stücklisten-Komponenten**.

![Kategoriebilder-Dialog mit Matrix-Mosaik-Schaltfläche zum Erzeugen eines Übersichtsbilds](/docs/images/kb/mgmt/04-categories/dialog-category-photos.avif)

- **Layout-Optionen im Matrix-Dialog:**
  - **Kacheln pro kurzer Seite:** `1` bis `8`, **Anzahl der Bilder:** `1` bis `20` (Schnellauswahl `1, 2, 3, 4, 5, 6, 8`), maximale Rasterseite `64`.
  - **Seitenverhältnis:** Symmetrische Auswahl von Hochformat (`1:8`) über Quadrat (`1:1`) bis Querformat (`8:1`) — es werden nur exakt ganzzahlige Raster angeboten.
  - **Hintergrundfarbe (`backgroundColor`):** Wählen Sie eine Vorgabe, einen beliebigen Hex-Farbwert (`#RRGGBB` oder `#RGB`), **`transparent`** oder belassen Sie den Unternehmens-Standard.

![Matrix-Dialog für Kachelmosaike mit Bildquellen, Kachelanzahl, Seitenverhältnis und Hintergrundfarbe](/docs/images/kb/mgmt/06-article-detail/dialog-category-matrix.avif)

### Unternehmensweite Standard-Hintergrundfarbe & KI-Bildmodell
- Die Standardfarbe für Matrix-Mosaike wird unter **Einstellungen → Einstellungen** über den Schlüssel **`matrixmodebackgroundcolor`** festgelegt (Standard: **`#ffffff`** = Weiß; erlaubt sind `#RRGGBB`, `#RGB`, `transparent` oder leer für `#ffffff`).
- Wird im Matrix-Dialog eine feste Farbe (z. B. `#ffffff`) gewählt und ist ein OpenRouter-API-Schlüssel hinterlegt, generiert der Server das Mosaik mit harmonischem Hintergrund über das konfigurierte Bildmodell.
- **Automatischer Fallback & Inhaltsfilter (HTTP 422):** Lehnt das primäre Bildmodell eine Anfrage wegen seiner Inhaltsrichtlinien ab, versucht der Server **automatisch einmalig** das konfigurierte Fallback-Modell (`modelslugimagefallback`, Standard `qwen/qwen-image-2.1-turbo`). Schlägt auch dieser Versuch fehl, erscheint ein klarer Hinweis wegen einer Inhaltsrichtlinien-Verletzung (`CONTENT_POLICY_VIOLATION` / HTTP `422`) — Details zur Behebung siehe [Fehlerbehebung: KI-Chat, Bildgenerierung (422) und Telegram-Bot](/docs/ki-bildgenerierung-und-telegram-fehler).

## Verwandte Themen

- [Artikel anlegen, Stammdaten pflegen und Artikel löschen](/docs/artikel-anlegen-und-stammdaten) — Foto-Kachel in der Artikel-Detailansicht
- [Kategorien, Sortimentsbaum und POS-Kategorie-Freigabe](/docs/kategorien-und-sortimentsbaum) — Kategoriebilder pflegen und an die Kasse synchronisieren
- [KI-Assistent in der Praxis: Interaktionsbeispiele & Workflows](/docs/ki-praxisbeispiele-und-workflows) — Vollständiger Bildsuch- und Freistellungs-Workflow Schritt für Schritt
- [KI-Werkzeuge, Modelle, Kontext & technische Details](/docs/ki-werkzeuge-architektur-und-technik) — Details zu `search_images`, `analyze_image`, `edit_image` und Bildmodell-Schlüsseln
- [KI-Assistent (Webchat), Datei-Arbeitsbereich (VFS) und API-Guthaben](/docs/ki-assistent-webchat-und-vfs) — Voraussetzungen und API-Guthaben für KI-Bildbearbeitung
- [Einstellungen-Dialog: Alle 15 Tabs und Sichtbarkeitsregeln](/docs/einstellungen-dialog-und-rechte) — Wo `matrixmodebackgroundcolor` und KI-Schlüssel konfiguriert werden
- [Fehlerbehebung: KI-Chat, Bildgenerierung (422) und Telegram-Bot](/docs/ki-bildgenerierung-und-telegram-fehler) — Umgang mit Inhaltsfilter-Fehlern (422) und fehlendem Guthaben
