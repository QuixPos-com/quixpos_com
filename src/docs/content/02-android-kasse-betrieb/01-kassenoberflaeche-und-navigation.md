---
id: kassenoberflaeche-und-navigation
title: Kassenoberfläche, App-Leiste und Navigation
description: Die Kassenoberfläche von QuixPOS teilt sich im Querformat in den linken Beleg- und Navigationsbereich sowie den rechten Artikelkatalog und passt sich auf…
---

# Kassenoberfläche, App-Leiste und Navigation

[badge:Android-App (QuixPOS):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Die Kassenoberfläche von QuixPOS teilt sich im Querformat in den linken Beleg- und Navigationsbereich sowie den rechten Artikelkatalog und passt sich auf schmalen Hochformat-Bildschirmen automatisch einspaltig an. Über die obere App-Leiste überwachen Sie jederzeit den Status von TSE, Drucker, S3-Sicherungen, Kundendisplay, Tagesabschluss, SumUp, Synchronisation, Admin-Modus und Website-Lesezeichen. Einheitliche Sicherheits- und Infogesten wie Halten-zum-Scharfschalten (1 Sekunde) und Detaildialoge per langem Drücken (1,5 Sekunden) schützen vor Fehlbedienungen und liefern schnellen Einblick in alle Stammdaten und Belege.

## Wo Sie die Funktion finden / Voraussetzungen

Nach dem Start der QuixPOS-App landen Sie direkt auf dem Kassenbildschirm (sofern das Gerät nicht im passiven [Kundendisplay-Modus](/docs/kundendisplay-showroom-und-matrix) gesperrt ist). Die Darstellung passt sich automatisch an Bildschirmgröße und Ausrichtung an:

- **Querformat (Tablets und breite Displays):** Zweispaltige Ansicht mit dem Beleg- und Aktionsbereich links (ca. ein Drittel der Breite) und dem Katalogbereich rechts (ca. zwei Drittel der Breite).
- **Schmales Hochformat (Smartphones und schmale Tablets ≤ 750 dp Breite):** Einspaltige, durchgängig scrollbare Ansicht mit kompakter Navigationsleiste bzw. Beleg oben und dem Katalog oder der Belegvorschau darunter.

![Zweispaltige Kassenoberfläche im Tablet-Querformat mit App-Leiste oben, Belegaktionen links und Produktkatalog rechts](/docs/images/kb/android/pos-idle.avif)

## Die obere App-Leiste (Status- und Funktionssymbole)

Die App-Leiste bleibt am oberen Bildschirmrand dauerhaft sichtbar, solange kein Website-Lesezeichen-Overlay geöffnet ist.

- **Links:** Das Zahnrad-Symbol öffnet die [Einstellungen](/docs/einstellungen-uebersicht-und-stammdaten) (ist unter **Einstellungen → Admin** der Schutz für **Einstellungen** aktiv, erscheint zuvor die Admin-PIN-Abfrage). Daneben wird der unter **Einstellungen → Basisdaten** eingetragene **Standortname** angezeigt.
- **Rechts (von links nach rechts):**

| Symbol / Bereich | Funktion beim Antippen | Bedeutung der Farben |
| --- | --- | --- |
| **TSE** (Schild) | Öffnet den TSE-Statusdialog (Seriennummer, Signaturen, offene Transaktionen, Zeitsynchronisation) | **Grün (Primärfarbe):** TSE aktiv und erreichbar · **Gelb:** Epson-Drucker-TSE erkannt, Einrichtung erforderlich · **Rot:** Fehler oder nicht verbunden |
| **Drucker** | Öffnet den Drucker-Statusdialog (Bondrucker, Papier, Abdeckung, Kassenschublade, ZPL-Etikettendrucker, Direktaktionen **Schnitt**, **Kassenlade**, **Schnitt & Kassenlade**) | **Grün:** Drucker online und bereit · **Gelb:** Papier fast leer oder ZPL-Drucker verbindet · **Rot:** Offline, Fehler, Abdeckung offen oder Papier leer · **Grau:** Nicht konfiguriert |
| **Sicherungen** (S3) | Öffnet den Dialog **Sicherungen** mit Status und ausstehender Upload-Warteschlange | **Grün:** S3-Sicherung aktiv, Warteschlange leer · **Rot:** Ausstehende oder fehlgeschlagene Uploads vorhanden · **Grau:** Nicht konfiguriert / inaktiv |
| **Kundendisplay** | Öffnet die Steuerung für **Beleg auf Kundendisplay anzeigen**, Ziel-Display-Auswahl und Fern-Beenden | Zeigt an, ob die Live-Ausgabe an das Kundendisplay aktiv ist |
| **Tagesabschluss** (Waage) | Öffnet den Dialog **Tagesabschluss** mit Live-Kennzahlen, **Einlage** / **Entnahme**, letztem Bericht und **Tagesabschluss ausführen** | **Grün:** Kein überfälliger Abschluss · **Rot:** Ältester nicht abgeschlossener Beleg ist 24 Stunden oder älter |
| **SumUp** (Karte) | Öffnet den SumUp-Statusdialog (Händler, gekoppeltes Terminal, Akku/Verbindung, MQTT/IoT-Status) | Zeigt Verbindungs- und Bereitschaftsstatus des Kartenterminals |
| **Synchronisation** (Wolke) | Öffnet den Dialog **Synchronisation** (Server, Protokoll, Zähler, Live-Stream, **Jetzt synchronisieren**, **Leeren**) | **Ausgefüllte Wolke:** [Eingebetteter Android-Server](/docs/eingebetteter-android-server) läuft · **Umriss-Wolke:** Externer Sync-Server · **Durchgestrichen:** Nicht konfiguriert · **Grün:** Verbunden / aktuell · **Gelb:** Ausstehende Bilder oder Sync pausiert · **Rot:** Fehler |
| **Admin** | Öffnet den Dialog **Administrator** zur PIN-Eingabe (virtueller Ziffernblock) oder zum 1-Klick-Wechsel **Zu Benutzer wechseln** | Zeigt an, ob **Admin-Modus**, **Benutzer-Modus** oder **Admin (ohne PIN)** aktiv ist |
| **Website-Lesezeichen** | Öffnet die konfigurierten Webseiten (einschließlich integriertem **QuixPOS Mgmt**-Tab) als dauerhafte Tabs über dem Kassenbildschirm | Eigene Favicons der gespeicherten Lesezeichen; ein Tipp auf **Zurück** (oder die Android-Zurück-Taste) kehrt zur Kasse zurück, ohne die Tabs zu entladen |

## Startansicht im linken Bereich (**Belege**)

Wenn aktuell kein Beleg geöffnet ist, zeigt die linke Spalte die Überschrift **Belege**, das aktuelle lokale Datum mit Uhrzeit (automatisch alle 15 Sekunden aktualisiert) sowie sechs Aktionskacheln:

1. **Beleg starten:** Eröffnet einen neuen offenen Beleg (oder öffnet einen bereits vorhandenen offenen Beleg).
2. **Geparkten öffnen** bzw. **Geparkten öffnen (N):** Öffnet die Liste der geparkten und zahlungsausstehenden Belege. Die Kachel ist deaktiviert, wenn keine geparkten Belege vorliegen.
3. **Letzter Beleg:** Öffnet den zuletzt bezahlten Beleg der laufenden Periode (seit dem letzten Tagesabschluss) inklusive Bonvorschau und Nachdruck. Deaktiviert, solange kein bezahlter Beleg existiert.
4. **Alle Belege:** Zeigt alle Belege seit dem letzten Tagesabschluss samt lokaler Suche und Zugriff auf **Vorherige** (ältere Tagesabschlüsse).
5. **Auftrag suchen:** Durchsucht Aufträge auf dem gekoppelten Sync-Server (siehe [Auftragssuche, Bonhistorie und Nachdruck](/docs/auftragssuche-und-bonhistorie)). Deaktiviert, wenn kein Sync-Server verbunden ist.
6. **Dynamische Status-/Info-Kachel (6. Kachel):** Meldet automatisch den wichtigsten Systemzustand in fester Prioritätsreihenfolge:
   - **TSE-Fehler** (rot) → öffnet den TSE-Statusdialog.
   - **Sync-Fehler** (hervorgehoben) → öffnet den Synchronisationsdialog.
   - **Abschluss fällig** (Ausrufezeichen) → öffnet den Dialog **Tagesabschluss**.
   - **Update verfügbar** (hervorgehoben, nur Android) → öffnet den Dialog **Info** mit direktem APK-Download, Fortschrittsbalken und Änderungsübersicht (Changelog).
   - **Info** (Häkchen-Symbol, Normalzustand) → öffnet den Dialog **Info** mit den Live-Kennzahlen der aktuellen offenen Periode (**Bruttogesamt**, **BAR**, **KARTE**, **Einlagen**, **Entnahmen**, **Kassenbestand**).

![Dialog „Info“ mit Live-Kennzahlen der aktuellen offenen Periode (Bruttogesamt, BAR, KARTE, Einlagen, Entnahmen, Kassenbestand)](/docs/images/kb/android/dialog-status-info.avif)

## Milchglas-Overlay über dem Katalog

Sobald Sie links eine Liste oder Historie öffnen (**Alle Belege**, **Geparkten öffnen**, **Letzter Beleg**, **Auftrag suchen**, **Vorherige Berichte**), legt sich ein weichgezeichneter Milchglas-Hintergrund über die rechte Katalogspalte. Bei bezahlten oder stornierten Belegen sowie bei Z-Berichten erscheint darüber die druckfertige Vorschau:

- **Tippen auf die Bon- oder Z-Bon-Vorschau:** Löst direkt den Ausdruck auf dem konfigurierten Bondrucker aus (die Schaltfläche **Drucken** links leuchtet dabei als Rückmeldung mit auf).
- **Tippen in die leere abgedunkelte Fläche:** Geht eine Ebene zurück bzw. schließt die Ansicht (identisch zur roten Schaltfläche **Schließen** links).

![Ansicht „Geparkte Belege“ links mit weichgezeichnetem Milchglas-Overlay über dem Produktkatalog rechts](/docs/images/kb/android/panel-parked-receipts.avif)

## Einheitliche Bedien- und Sicherheitsgesten

QuixPOS nutzt konsistente Touch-Gesten über alle Kassenansichten hinweg:

- **Halten zum Scharfschalten (Sicherheitskacheln):** Kritische Aktionen wie **Storno**, **Retoure**, **Ausliefern auf Rechnung**, **Tagesabschluss ausführen** und **TSE neu starten** werden nicht durch einen versehentlichen Einzeltipp ausgelöst. Halten Sie die Kachel **1 Sekunde** lang gedrückt (Fortschrittsbalken am oberen Kachelrand, Beschriftung **Halten…**). Danach färbt sich die Kachel rot und bleibt **5 Sekunden** lang scharfgeschaltet (ablaufender Balken oben, z. B. **Tippen für Storno**). Erst ein zweiter Tipp innerhalb dieser 5 Sekunden führt die Aktion aus. Lassen Sie zu früh los, erscheint 2 Sekunden lang der Hinweis **Halten…**.
- **Langes Drücken (1,5 Sekunden) für Detaildialoge:** Durch 1,5 Sekunden langes Gedrückthalten (mit animierter Fortschrittsleiste am oberen Rand) öffnen Sie überall schreibgeschützte Detailansichten:
  - Artikelkacheln, Suchtreffer, Varianten und Optionen → **Artikelinformationen**
  - Kategoriekacheln → **Kategorieinformationen**
  - Belegpositionen (offener oder abgeschlossener Beleg, Auftragsvorschau) → **Artikelinformationen** inkl. Abschnitt **Belegposition**
  - Kunden in **Kunde zuweisen** → **Kundendetails**
  - Treffer in **Auftrag suchen** → **Auftragsdetails** (oder **Belegdetails**, falls bereits ein lokaler Beleg existiert)
  - Einträge in **Alle Belege** / Z-Bon-Belegen → **Belegdetails** (interner Status für Dashback-Sync, S3, TSE und Aktion **Dashback-Sync erneut aktivieren**)
  - Einträge in **Vorherige Berichte** → **Berichtsdetails**
  - Einträge in der S3-Warteschlange → **Sicherungsdetails**; offene TSE-Transaktionen → **TSE-Transaktionsdetails**
- **Sonder-Langdruck auf SumUp:** 3 Sekunden Halten auf **SumUp** öffnet den manuellen SumUp-Dialog; 10 Sekunden Halten während einer laufenden Kartenzahlung bricht eine blockierte Transaktion hart ab (**Halten zum Abbrechen…**).
- **Schließen per Steuerbarcode:** Das Scannen eines konfigurierten [UI-Steuerbarcodes](/docs/barcodescanner-und-steuerbarcodes) (Standard `X8844`, `X8845`, `X8846`) schließt geöffnete Dialoge, Panel-Overlays oder die bezahlte Belegansicht sauber, ohne dass Sie zum Bildschirm greifen müssen.

## Wichtige Regeln und typische Fehler

- **Einstellungen öffnen nicht direkt:** Wenn unter **Einstellungen → Admin** die Option **Einstellungen** geschützt ist, müssen Sie sich zuerst per Admin-PIN freigeben (siehe [Admin-Schutz und PIN-Sperre](/docs/admin-schutz-und-pin)).
- **Kachel „Auftrag suchen“ ist ausgegraut:** Die Auftragssuche benötigt einen gekoppelten Sync-Server oder aktiven eingebetteten Android-Server. Prüfen Sie das Wolken-Symbol in der App-Leiste oder **Einstellungen → Synchronisation**.
- **Rote Kachel „TSE-Fehler“ oder rotes Waage-Symbol:** Ein roter TSE-Status verhindert das Öffnen neuer Belege; ein rotes Waage-Symbol erinnert daran, dass der letzte Tagesabschluss überfällig ist (≥ 24 Stunden seit dem ältesten offenen Beleg). Tippen Sie direkt auf die jeweilige Kachel oder das App-Leisten-Symbol, um die Ursache zu prüfen.
- **Kassentöne trotz Bluetooth-Musik:** Auf Android gibt QuixPOS POS- und Barcode-Signaltöne direkt über den Gerätelautsprecher aus, ohne Bluetooth-Hintergrundmusik zu unterbrechen.

## Verwandte Themen

- [Katalog, Artikelsuche, Barcode-Scan und Varianten](/docs/katalog-suche-und-varianten) — Bedienung der rechten Katalogspalte, Suche, Scanner-Eingaben und Kacheldetails
- [Bon erstellen, Positionen bearbeiten und freie Artikel](/docs/bon-erstellen-und-bearbeiten) — Arbeiten mit offenen und geparkten Belegen in der linken Spalte
- [Oberfläche, Kachelgröße, eigenes Logo, Themes, Sprache und Töne](/docs/oberflaeche-themes-und-sprache) — Anpassung von Design, Spaltenanzahl und eigenem Katalog-Logo
- [Website-Lesezeichen und integriertes QuixPOS Mgmt](/docs/website-lesezeichen-und-quixpos-mgmt) — Einrichten und Nutzen der Webseiten-Tabs in der App-Leiste
- [Admin-Schutz und PIN-Sperre](/docs/admin-schutz-und-pin) — Verwaltung von Admin-Modus, Benutzer-Modus und geschützten Aktionen
- [Barcodescanner und UI-Steuerbarcodes](/docs/barcodescanner-und-steuerbarcodes) — Einrichtung und Nutzung der Code-128-Steuerbarcodes im Kassenbetrieb
