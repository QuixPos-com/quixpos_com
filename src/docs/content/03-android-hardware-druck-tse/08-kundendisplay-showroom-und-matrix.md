---
id: kundendisplay-showroom-und-matrix
title: Kundendisplay, Showroom-Modus und Kategorie-Matrix
description: Mit dem passiven Kundendisplay-Modus verwandeln Sie ein zweites Android-Tablet in eine zum Kunden gerichtete Anzeige, die über den gemeinsamen Sync-Server…
---

# Kundendisplay, Showroom-Modus und Kategorie-Matrix

[badge:Android-App (QuixPOS):default] [badge:Eingebetteter Android-Server:default] [badge:Windows-Server (quixPosServer):default]

> [!NOTE]
> Mit dem passiven Kundendisplay-Modus verwandeln Sie ein zweites Android-Tablet in eine zum Kunden gerichtete Anzeige, die über den gemeinsamen Sync-Server live den aktuellen Beleg, interaktive SumUp-Aufrundungs- und Druckoptionen, ein Produktlaufband mit Uhrzeit oder die dedizierte Preisübersicht „Kategorie-Matrix“ darstellt. Von der Hauptkasse steuern Sie Ausgabe, Ziel-Display und Fernbeendigung über das Kundendisplay-Symbol in der App-Leiste; im 3D-Showroom-Modus laufen Kasse, Kundendisplay und virtuelle Hardware direkt vorkonfiguriert zusammen.

## Wo Sie die Funktion finden / Voraussetzungen

- **Auf dem Kundendisplay-Gerät:** Öffnen Sie **Einstellungen → Kundendisplay** (**Kundendisplay (Passiver Modus)**).
- **Auf der Hauptkasse:** Tippen Sie auf das Monitor-Symbol (**Kundendisplay**) in der oberen Kassen-App-Leiste.
- **Zwei zwingende Voraussetzungen** für das Kundendisplay-Gerät (werden unter **Einstellungen → Kundendisplay** direkt geprüft und verlinkt):
  1. **Sync-Voraussetzung:** Das Gerät muss mit demselben Sync-Server gekoppelt sein wie die Hauptkasse ([Synchronisation und Kopplung](/docs/synchronisation-und-kopplung) bzw. [POS-Terminals verwalten](/docs/pos-terminals-verwalten)).
  2. **Admin-PIN-Voraussetzung:** Auf dem Kundendisplay-Gerät muss eine **Admin-PIN** eingerichtet sein ([Admin-Schutz und PIN-Sperre](/docs/admin-schutz-und-pin)). Sie schützt sowohl das Aktivieren als auch das spätere Entsperren am Kundengerät.
- **Deaktivierte Kassenmodule im passiven Modus:** Sobald der passive Kundendisplay-Modus aktiv ist, schaltet QuixPOS **TSE, Bondrucker, ZPL-Drucker, Druckerfreigabe, SumUp und S3-Sicherungen** auf diesem Gerät automatisch ab. Es laufen ausschließlich Katalog-Synchronisation und Live-Stream (SSE).

## Kundendisplay aktivieren (Kundengerät)

1. Öffnen Sie auf dem zweiten Tablet **Einstellungen → Kundendisplay**.
2. Prüfen Sie, dass **Sync-Voraussetzung** und **Admin-PIN-Voraussetzung** grün als bereit angezeigt werden.
3. Wählen Sie unter **Anzeigemodus** den gewünschten Startmodus:
   - **Uhr & Produktlaufband** *(Standard)*
   - **Kategorie-Matrix**
4. Tippen Sie im Bereich **In Kundendisplay-Modus wechseln** auf **In Kundendisplay-Modus wechseln**.
5. Geben Sie im Bestätigungsfeld (**Gerät als Kundendisplay sperren?**) Ihre **Admin-PIN** ein und tippen Sie auf **Jetzt aktivieren**.
6. Über die gesamte App legt sich ein bildschirmfüllendes Vollbild-Overlay ohne Navigationsleiste; die Android-Zurück-Taste ist gesperrt.

![Einstellungen → Kundendisplay bei noch fehlender Admin-PIN: rote Voraussetzungsprüfung mit Direktlink zu den Admin-Einstellungen](/docs/images/kb/android/settings-customerdisplay.avif)

![Einstellungen → Kundendisplay im bereiten Zustand: Sync- und Admin-PIN-Voraussetzung grün, Modusauswahl und aktive Schaltfläche „In Kundendisplay-Modus wechseln“](/docs/images/kb/android/settings-customerdisplay-ready.avif)

## Kundendisplay von der Hauptkasse steuern

Auf der Hauptkasse öffnen Sie über das Monitor-Symbol in der App-Leiste den Dialog **Kundendisplay**:

| Bereich / Option | Funktion & Standardverhalten |
| --- | --- |
| **Beleg auf Kundendisplay anzeigen** | Hauptschalter der Kasse. **Standardmäßig AUS** (Ausnahme: im 3D-Showroom standardmäßig EIN). **EIN:** Überträgt laufende Belege, Zahlungsvorgänge und bezahlte Bons in Echtzeit (50-ms-Bündelung). **AUS:** Das Kundendisplay bleibt dauerhaft im Ruhemodus (Uhr & Produktlaufband). |
| **Uplink & Sync** | Zeigt den verbundenen Sync-Server (`Host:Port`), den Zeitpunkt **Zuletzt gesendet** und eventuelle Übertragungsfehler. |
| **Ziel-Display** | Wählen Sie **Alle Kundendisplays** (sendet an alle angemeldeten Displays im Shop) oder gezielt ein einzelnes Terminal aus der Liste (zeigt Online-/Offline-Punkt sowie das Rollen-Badge **Display** oder **Kasse**). Über das Aktualisieren-Symbol laden Sie die Liste neu. |
| **Fernsteuerung** | Mit **Kundendisplay-Modus auf Gerät beenden** (nach Sicherheitsabfrage **Beenden-Befehl senden**) entsperren Sie das gewählte Kundendisplay aus der Ferne und schalten es zurück in den normalen Kassenmodus. |

**Symbolfarbe in der App-Leiste der Hauptkasse:** Grau/gedimmt = Sync nicht konfiguriert oder Ausgabe ausgeschaltet (**AUS**); Primärfarbe = Ausgabe aktiv (**EIN**) und Uplink OK; Rot = Uplink-Fehler beim Senden an den Sync-Server.

![Kundendisplay-Dialog auf der Hauptkasse mit Hauptschalter „Beleg auf Kundendisplay anzeigen“, Uplink-Status, Ziel-Display-Auswahl und Fernsteuerung](/docs/images/kb/android/dialog-customer-display.avif)

## Die beiden Anzeigemodi: Uhr & Produktlaufband vs. Kategorie-Matrix

Das Kundendisplay unterstützt zwei Vollbild-Anzeigemodi, zwischen denen Sie bereits beim Aktivieren oder jederzeit im laufenden Betrieb wechseln können:

![Anzeigemodus „Uhr & Produktlaufband“ im Ruhemodus mit Uhrzeit, Datum und laufender Produktgalerie](/docs/images/kb/android/customer-display-clock.avif)

![Anzeigemodus „Kategorie-Matrix“ als übersichtliche Varianten-Preistafel nach Kategorie](/docs/images/kb/android/customer-display-matrix.avif)

### Anzeigemodus 1: Uhr & Produktlaufband (Interaktive Kundenansicht)

Im Standardmodus **Uhr & Produktlaufband** wechselt das Kundendisplay je nach Kassenstatus automatisch zwischen vier Ansichten:

1. **Ruhemodus (Leerlauf oder Ausgabe AUS):** Zeigt Begrüßung (**Herzlich willkommen** / **Entdecken Sie unser Sortiment**), aktuelle Uhrzeit/Datum und ein endlos laufendes Produktlaufband mit lokal zwischengespeicherten Artikelbildern.
2. **Offener Beleg:** Zeigt Standortname, Belegnummer, optional zugewiesenen Kunden/Kundengruppe, alle Positionen mit Artikelbildern, kurzem Aufblinken (420 ms) bei neuen oder geänderten Positionen, MwSt.-Aufschlüsselung, Gesamtsumme und — bei geöffnetem Barzahlungsdialog an der Kasse — eine **Barzahlung**-Karte.
3. **Kartenzahlung (SumUp-Overlay):** Während einer SumUp-Kartenzahlung erscheinen das SumUp-Logo, der Gesamtbetrag und der Hinweis **Bitte Karte ans Terminal halten…**. Solange der Betrag vor Übergabe noch anpassbar ist, kann der Kunde direkt am Kundendisplay freiwillig aufrunden oder Trinkgeld hinzufügen (**Summe glätten**):
   - **Auf vollen € aufrunden**
   - Schnell-Münzbuttons: **`+0,50 €`**, **`+1,00 €`**, **`+2,00 €`**
   - **Zurücksetzen** (entfernt die Rundung/Zugabe wieder)
   Die Eingabe wird sofort live an den Beleg der Hauptkasse übertragen.
4. **Bezahlter Beleg:** Nach Abschluss erscheint die fertige Bonvorschau mit zwei kundenfreundlichen Schaltflächen:
   - **Drucken** (oder direktes Antippen des Bons): Löst den Bondruck auf der Hauptkasse aus (wechselt auf **Beleg wird gedruckt…** → **Gedruckt**).
   - **Schließen (`15`)**: Ein **15-Sekunden-Countdown** mit Fortschrittsbalken schließt die Bonvorschau automatisch wieder (während des Druckens pausiert der Countdown). Das Schließen gilt ausschließlich lokal für das Kundendisplay und schließt nicht den Beleg auf der Hauptkasse.

### Anzeigemodus 2: Kategorie-Matrix (Preistafel)

Der Modus **Kategorie-Matrix** verwandelt das Kundendisplay in eine dauerhafte, übersichtliche Preistafel — unabhängig von laufenden Belegen oder Zahlungsvorgängen an der Kasse:

- **Struktur:** Angezeigt wird jeweils eine Kategorie pro Ansicht.
  - **Zeilen:** Alle **Vaterartikel** (Produkte mit Varianten) dieser Kategorie — automatisch **vom günstigsten zum teuersten Preis** von oben nach unten sortiert.
  - **Spalten:** Alle eindeutigen **Variantennamen** (z. B. Größen, Mengen oder Gewichte) der Kategorie — automatisch **vom günstigsten zum teuersten Preis** von links nach rechts sortiert (bei einheitlichem Variantenattribut wird dessen Name als Badge neben der Spalte **Produkt** eingeblendet).
  - **Sichtbare Kategorien:** Es erscheinen ausschließlich Kategorien, die mindestens einen Vaterartikel mit Kindvarianten enthalten (siehe [Artikeltypen: Einzelartikel, Varianten, Stückliste und Optionsliste](/docs/artikeltypen-varianten-stueckliste-optionen)). Gibt es keine solchen Kategorien, zeigt die Ansicht `Keine Produktkategorien mit Varianten vorhanden.`.
- **Bedienung am Display:** Zwischen Kategorien wechseln Kunden oder Personal per **Kategorie-Tabs**, durch **horizontales Wischen (Swipe)**, über die Pfeil-Schaltflächen (**Vorherige Kategorie** / **Nächste Kategorie**) oder (im Browser) mit den Pfeiltasten `Links`/`Rechts`.

## Modus wechseln oder Kundendisplay lokal verlassen (Admin-PIN-Menü)

Da das Kundendisplay im Vollbild gesperrt ist, erfolgt der lokale Zugriff ausschließlich über den kleinen **Sync-Statuspunkt** in der oberen Ecke (Primärfarbe = Live-Stream verbunden, Gelb = getrennt):

1. Tippen Sie auf den **Sync-Statuspunkt**.
2. Geben Sie im eingeblendeten **Admin-PIN**-Dialog über den virtuellen Ziffernblock Ihre Admin-PIN ein und bestätigen Sie. *(Bleibt das PIN-Fenster 30 Sekunden unbenutzt, schließt es sich automatisch wieder, damit Kunden es nicht geöffnet sehen.)*
3. Nach erfolgreicher Freigabe öffnet sich das **Kundendisplay-Menü** mit zwei Möglichkeiten:
   - **Anzeigemodus sofort wechseln:** Schalten Sie direkt zwischen **Uhr & Produktlaufband** und **Kategorie-Matrix** um, ohne den Kundendisplay-Modus zu verlassen.
   - **Kundendisplay-Modus beenden:** Kehrt sofort in den regulären Kassenmodus zurück und startet TSE, Bondrucker, ZPL-Drucker, Druckerfreigabe, SumUp und S3-Sicherungen automatisch wieder.

![Admin-PIN-Abfrage über den virtuellen Ziffernblock nach Tipp auf den Sync-Statuspunkt im Vollbild-Kundendisplay](/docs/images/kb/android/customer-display-exit-prompt.avif)

## 3D-Showroom-Modus (`/3d`)

Im interaktiven **3D-Showroom** (Web-Demo-Umgebung) laufen Hauptkasse und Kundendisplay als eingebettete virtuelle Tablets zusammen mit einer simulierten Ladentheke:

- **Vorkonfigurierte virtuelle Hardware:** Bondrucker (`Epson TM-m30III (3D Showroom)`), virtuelle Kassenschublade mit Live-Offen/Geschlossen-Meldung, virtueller Barcodescanner, automatische Terminal-Kopplung sowie virtuelles SumUp Solo ([Demomodus und Beispieldaten](/docs/demomodus-und-beispieldaten)).
- **Abweichender Standardwert:** Innerhalb der 3D-Showroom-Szene ist die Kundendisplay-Ausgabe auf der Kasse (**Beleg auf Kundendisplay anzeigen**) **standardmäßig eingeschaltet**, sofern sie nicht manuell deaktiviert wurde — auf normalen Tablets und außerhalb des Showrooms ist sie standardmäßig ausgeschaltet.
- **Stabiles Showroom-Display:** Das virtuelle Kundendisplay im 3D-Showroom verbleibt auch bei Mandanten- oder PIN-Wechseln stabil im passiven Anzeigemodus.

## Wichtige Regeln und typische Fehler

- **Automatisches Verlassen bei Server-Entkopplung (HTTP 401):** Wird ein reguläres Kundendisplay-Terminal am Server entkoppelt, verlässt es den passiven Modus automatisch und kehrt zur normalen App-Oberfläche zurück, damit Sie es neu koppeln können.
- **`Die Synchronisation muss konfiguriert und gekoppelt sein, bevor der Kundendisplay-Modus aktiviert werden kann.`:** Koppeln Sie das Gerät zuerst unter **Einstellungen → Synchronisation** als eigenes POS-Terminal.
- **`Bitte zuerst eine Admin-PIN festlegen.`:** Richten Sie unter **Einstellungen → Admin** eine Admin-PIN ein, bevor Sie **In Kundendisplay-Modus wechseln** nutzen.
- **Kundendisplay zeigt trotz offenem Beleg nur die Uhr/Laufband:** Prüfen Sie auf der Hauptkasse im **Kundendisplay**-Dialog, ob der Schalter **Beleg auf Kundendisplay anzeigen** auf **EIN** steht, ob das richtige **Ziel-Display** (oder **Alle Kundendisplays**) gewählt ist und ob der Statuspunkt am Kundendisplay in Primärfarbe (Live-Stream verbunden) leuchtet.
- **Kundendisplay zeigt `Warte auf Katalog-Sync…` oder keine Kategorie-Matrix:** Warten Sie den initialen Katalog- und Bild-Sync ab bzw. prüfen Sie in QuixPOS Mgmt, ob Kategorien mit Vaterartikeln und Varianten für dieses Terminal freigegeben sind.

## Verwandte Themen

- [Admin-Schutz und PIN-Sperre](/docs/admin-schutz-und-pin) — erforderliche Admin-PIN für Aktivierung, Moduswechsel und Entsperrung einrichten
- [Synchronisation mit dem Server, PIN-Kopplung und mDNS](/docs/synchronisation-und-kopplung) — Hauptkasse und Kundendisplay mit demselben Server koppeln
- [POS-Terminals anlegen, koppeln, Kategorien freigeben und entkoppeln](/docs/pos-terminals-verwalten) — eigenes Terminal für das Kundendisplay in QuixPOS Mgmt anlegen
- [Artikeltypen: Einzelartikel, Varianten (Vater/Kind), Stückliste und Optionsliste](/docs/artikeltypen-varianten-stueckliste-optionen) — Variantenstruktur als Grundlage für die Kategorie-Matrix
- [Kartenzahlung mit SumUp durchführen und abbrechen](/docs/sumup-kartenzahlung-ablauf) — Zusammenspiel von SumUp-Checkout und Kunden-Aufrundung am Display
- [Demomodus und Beispieldaten](/docs/demomodus-und-beispieldaten) — Überblick über Demo-Umgebung und 3D-Showroom
