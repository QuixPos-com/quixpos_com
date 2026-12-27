---
id: auftragssuche-und-bonhistorie
title: Auftragssuche, Bonhistorie und Nachdruck
description: Über Auftrag suchen rufen Sie Aufträge direkt vom gekoppelten Sync-Server ab, prüfen die Positionen in einer Vorschau und übernehmen sie mit einem Tipp als…
---

# Auftragssuche, Bonhistorie und Nachdruck

[badge:Android-App (QuixPOS):default] [badge:Eingebetteter Android-Server:default] [badge:Windows-Server (quixPosServer):default]

> [!NOTE]
> Über **Auftrag suchen** rufen Sie Aufträge direkt vom gekoppelten Sync-Server ab, prüfen die Positionen in einer Vorschau und übernehmen sie mit einem Tipp als neuen Kassenbon. Die lokale Bonhistorie erreichen Sie über **Letzter Beleg**, **Alle Belege** (inklusive periodenübergreifender Volltextsuche ab 3 Zeichen) sowie **Vorherige** für ältere Tagesabschlüsse mit Monats- und Jahressprüngen. Jeden abgeschlossenen oder stornierten Beleg können Sie über die Bonvorschau oder die Schaltfläche **Drucken** jederzeit nachdrucken und per 1,5 Sekunden langem Drücken auf seinen internen TSE-, S3- und Dashback-Sync-Status prüfen.

## Wo Sie die Funktion finden / Voraussetzungen

Alle Such- und Historienansichten öffnen Sie im linken Startbereich **Belege** (wenn kein aktiver Beleg geöffnet ist):

- **Auftrag suchen:** Benötigt einen gekoppelten Sync-Server oder den aktiven eingebetteten Android-Server (sonst ist die Kachel ausgegraut).
- **Letzter Beleg:** Aktiv, sobald mindestens ein bezahlter Beleg in der laufenden Periode (seit dem letzten Tagesabschluss) existiert.
- **Alle Belege:** Immer verfügbar; zeigt die aktuelle Periode und bietet Zugriff auf **Suchen** sowie **Vorherige**.

Beim Öffnen dieser Ansichten legt sich das Milchglas-Overlay über den Katalog rechts; ein Tipp in die freie abgedunkelte Fläche (oder auf **Schließen** links) geht Schritt für Schritt zurück.

## Aufträge vom Server suchen und als Bon öffnen (**Auftrag suchen**)

Mit **Auftrag suchen** kassieren Sie Vorbestellungen oder Aufträge aus [QuixPOS Mgmt](/docs/angebote-und-auftraege) direkt an der Kasse ab.

### Schritt 1: Aufträge suchen und Trefferliste prüfen

1. Tippen Sie auf **Auftrag suchen**.
2. Geben Sie in mindestens eines der beiden Felder einen Suchbegriff ein:
   - **Auftrag / Artikel:** Sucht nach Auftragsnummer, externer Auftragsnummer oder enthaltenen Artikeln.
   - **Kundennr.:** Filtert nach der Kundennummer.
3. Tippen Sie auf **Suchen** (mit **Zurücksetzen** leeren Sie das Suchergebnis).

![Geöffnete Auftragssuche mit den Eingabefeldern „Auftrag / Artikel“ und „Kundennr.“](/docs/images/kb/android/panel-order-search.avif)

![Trefferliste in „Auftrag suchen“ nach Suche nach „AU-2026“ mit Kundennummer, Empfänger und Betrag](/docs/images/kb/android/panel-order-search-results.avif)

### Schritt 2: Auftrag als neuen Beleg übernehmen oder Details prüfen

1. **Treffer auswählen:**
   - **Lokaler Beleg existiert bereits:** Erkennt QuixPOS anhand der (externen) Auftragsnummer, dass der Auftrag auf dieser Kasse bereits als Beleg angelegt wurde, zeigt die Zeile direkt Belegnummer, Kundennummer, Status und Summe an. Ein Tipp öffnet diesen bestehenden Beleg (offen → aktiv, geparkt → fortsetzen, bezahlt/storniert → Detailansicht).
   - **Noch kein lokaler Beleg:** Ein Tipp öffnet die Auftragsvorschau mit Auftragsnummer, Erstellungsdatum, Kundennummer, allen Positionen und **Gesamt**. Tippen Sie auf **Als neuen Beleg öffnen**, um einen neuen offenen Bon mit Referenz **`Auftrag <Nr.>`**, zugeordneter Kundennummer, allen regulären Auftragspositionen (Retourenzeilen im Auftrag werden ausgefiltert) und gestarteter TSE-Transaktion anzulegen.
2. **Auftrags- oder Artikeldetails (1,5 s Halten):** Halten Sie in der Trefferliste einen Auftrag ohne lokalen Beleg **1,5 Sekunden** lang gedrückt, öffnet sich **Auftragsdetails** (Auftrags-ID, Auftragsnr., externe Auftragsnr., Kundennummer, Empfänger, Erstellt, Währung, Positionen). In der Auftragsvorschau öffnet 1,5 s Halten auf eine Position die **Artikelinformationen**.

![Dialog „Auftragsdetails“ nach 1,5 s Halten auf einen Suchtreffer mit Auftragsdaten und allen Auftragspositionen](/docs/images/kb/android/dialog-order-info.avif)

## Bonhistorie: Letzter Beleg, Alle Belege und Vorherige Berichte

- **Letzter Beleg:** Zeigt unmittelbar den zuletzt bezahlten Beleg seit dem letzten Tagesabschluss samt Bonvorschau rechts — ideal für einen schnellen Kunden-Nachdruck direkt nach dem Kassieren.
- **Alle Belege (Ansicht „Aktuelle Belege“):**
  - Listet alle offenen, ausstehenden, bezahlten und stornierten Belege der aktuellen (noch nicht abgeschlossenen) Periode — neueste zuerst, mit automatischem Nachladen in 40er-Schritten beim Scrollen.
  - Jede Zeile zeigt Belegnummer, ggf. **`Kd-Nr. …`** und **`Auftrag …`**, Gesamtsumme, Zeitstempel, Status (**Bezahlt · Bar**, **Bezahlt · Karte**, **Rechnung**, **Ausstehend**, **Geparkt**, **Storniert**), Positionsanzahl sowie eventuelle Hinweise (**TSE-Fehler**, **Nicht offen**, **SumUp unbestätigt**, **Retoure**, **Retourniert**).
- **Periodenübergreifende Belegsuche (`Suchen`):**
  - Tippen Sie in **Aktuelle Belege** unten auf **Suchen** und geben Sie in **Belegnr. oder Artikel…** mindestens **3 Zeichen** ein.
  - Mehrere durch Leerzeichen getrennte Begriffe werden mit **UND** verknüpft und durchsuchen Belegnummern sowie Belegpositionen über alle gespeicherten Perioden hinweg (nicht nur die aktuelle Periode).
- **Ältere Tagesabschlüsse durchsuchen (`Vorherige`):**
  - Tippen Sie in **Aktuelle Belege** unten auf **Vorherige**, um **Vorherige Berichte** zu öffnen.
  - Für schnelle Zeitsprünge in weit zurückliegende Zeiträume tippen Sie oben rechts auf **`-1 Monat`** oder **`-1 Jahr`** (mehrfach tippbar für größere Rücksprünge; das Zurücksetzen-Symbol **Zeitraum zurücksetzen** springt wieder auf heute). Der gewählte Zeitfilter wirkt sowohl auf die Berichteliste als auch auf die Belegsuche.
  - Ein Tipp auf einen Tagesabschluss öffnet links dessen Belegliste (**Belege #<ID>**) und rechts die gerenderte Z-Bon-Vorschau.

![Ansicht „Letzter Beleg“ mit Belegdetails links und druckfertiger Bonvorschau rechts](/docs/images/kb/android/pos-last-receipt.avif)

![Ansicht „Aktuelle Belege“ unter „Alle Belege“ mit Statusübersicht sowie „Suchen“ und „Vorherige“](/docs/images/kb/android/pos-all-receipts.avif)

## Belegdetailansicht und Nachdruck

Ein Tipp auf einen bezahlten oder stornierten Beleg in der Historie öffnet links die Detailansicht und rechts über dem Milchglas die maßstabsgetreue **Bonvorschau** (nach Ihrer Vorlage unter [Bon-, Retouren- und Z-Bon-Vorlagen](/docs/bonvorlagen-und-vorschau) inklusive TSE-QR-Code):

- **Nachdrucken:** Tippen Sie entweder auf die Schaltfläche **Drucken** unten links oder direkt auf das **Bonbild** rechts im Overlay — QuixPOS sendet den Beleg an den konfigurierten Bondrucker und bestätigt mit **Beleg an Drucker gesendet**.
- **Weitere Aktionen am historischen Beleg:**
  - **Retoure** (bei bezahlten Belegen mit verbliebenen Mengen; 1 s halten → **Tippen für Retoure**).
  - **SumUp verknüpfen** (bei bezahlten Kartenbelegen mit Hinweis **SumUp unbestätigt**).
  - **TSE erneut** bzw. **TSE neu starten** (falls der TSE-Abschluss fehlgeschlagen ist — siehe [Offene TSE-Transaktionen und TSE-Neustart](/docs/tse-transaktionen-und-neustart)).
  - **Schließen** (kehrt zur Liste bzw. zur Startansicht zurück).

## Interne Belegdetails und Dashback-Sync erneut auslösen (1,5 s Halten)

Halten Sie in **Alle Belege**, in einem früheren Tagesabschluss oder bei einem lokal gefundenen Treffer in **Auftrag suchen** eine Belegzeile **1,5 Sekunden** lang gedrückt, öffnet sich **Belegdetails** (`Beleg <ID>`):

- **Status-Übersicht (Badges):** Zeigt auf einen Blick den Zustand für **Dashback** (`Synchronisiert`, `Ausstehend`, `Blockiert`, `–`), **S3** (`Gesichert`, `Ausstehend`) und **TSE** (`Signiert`, `Fehler`, `Ausstehend`, `Gestartet`, `Keine`).
- **Interner Status & TSE-Diagnose:** Zeigt Z-Berichts-Zuordnung (`#<ID>` oder `Aktuelle Periode (offen)`), SumUp-Status und Transaktionscode, Kunden- und Auftragsnummer, Erstellungs-/Abschlusszeit sowie sämtliche gespeicherten TSE-Felder (Transaktionsnummer, Seriennummer, Client-ID, Vorgangstyp, Start-/Endzeit, Start-/Abschluss-Signaturzähler, Algorithmus, Prozessdaten, Start-/Abschlusssignatur, Public-Key und die vollständigen **TSE-QR-Daten (V0)** bzw. konkrete Meldungen fehlender Felder). Alle Werte lassen sich markieren und kopieren.
- **Aktion „Dashback-Sync erneut aktivieren“:** Bei bezahlten Artikelbelegen, die bereits als **Synchronisiert** markiert sind, können Sie mit einem Tipp das Sync-Flag zurücksetzen. QuixPOS meldet **Dashback-Sync-Flag wieder aktiviert. Der Beleg wird erneut synchronisiert.** und stößt sofort eine erneute Übertragung an den Sync-Server an. (Bei unbestätigten SumUp-Zahlungen ist die Aktion gesperrt, bis eine bestätigte Transaktion verknüpft wurde; bei reinen Kassenbewegungen oder nicht bezahlten Belegen ist ein Dashback-Sync nicht vorgesehen.)

## Wichtige Regeln und typische Fehler

- **„Auftrag suchen“ ist deaktiviert / „Kein Sync-Server gekoppelt.“:** Koppeln Sie die Kasse unter **Einstellungen → Synchronisation** oder aktivieren Sie den internen Android-Server.
- **„Mindestens 3 Zeichen eingeben.“ bei der Belegsuche:** Sowohl die lokale Belegsuche in **Alle Belege** als auch die Katalogsuche starten erst ab mindestens 3 Zeichen.
- **„Drucker-IP in den Druckereinstellungen konfigurieren“ beim Nachdruck:** Richten Sie unter **Einstellungen → Drucker** zuerst einen aktiven Belegdrucker ein.
- **Beleg erscheint nicht in QuixPOS Mgmt:** Öffnen Sie über 1,5 s Halten auf dem Beleg die **Belegdetails** und prüfen Sie den **Dashback-Sync**-Status. Steht dort **Blockiert (SumUp unbestätigt)**, verknüpfen Sie zuerst die SumUp-Transaktion; steht dort **Synchronisiert**, können Sie über **Dashback-Sync erneut aktivieren** eine erneute Übertragung erzwingen.

## Verwandte Themen

- [Bon abbrechen, Storno und Retoure an der Kasse](/docs/storno-retoure-und-gutschrift) — Retouren direkt aus historischen Belegen starten
- [Kassensturz (Zählprotokoll) und Tagesabschluss (Z-Bon)](/docs/kassensturz-und-tagesabschluss) — Ältere Z-Berichte ansehen, drucken und per E-Mail versenden
- [Bon-, Retouren- und Z-Bon-Vorlagen sowie Vorschau](/docs/bonvorlagen-und-vorschau) — Drucklayout der Belegvorschau anpassen
- [SumUp-Störungen, verwaiste Transaktionen und manueller Rückfall](/docs/sumup-stoerungen-und-offene-transaktionen) — Unbestätigte SumUp-Belege nachträglich verknüpfen
- [Offene TSE-Transaktionen, eigene Signatur und TSE-Neustart](/docs/tse-transaktionen-und-neustart) — Fehlenden TSE-Abschluss an bezahlten Belegen nachholen
- [Angebote erstellen und in Aufträge/Bestellungen umwandeln](/docs/angebote-und-auftraege) — Aufträge in QuixPOS Mgmt anlegen, die in der Kasse gesucht werden können
