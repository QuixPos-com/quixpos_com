---
id: kassensturz-und-tagesabschluss
title: Kassensturz (Zählprotokoll) und Tagesabschluss (Z-Bon)
description: Der Tagesabschluss (Z-Bon) fasst alle bezahlten und stornierten Belege seit dem letzten Abschluss zusammen, weist Umsätze nach Steuersätzen und…
---

# Kassensturz (Zählprotokoll) und Tagesabschluss (Z-Bon)

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> Der **Tagesabschluss** (Z-Bon) fasst alle bezahlten und stornierten Belege seit dem letzten Abschluss zusammen, weist Umsätze nach Steuersätzen und Zahlungsarten sowie den neuen Bargeldbestand aus und stößt bei entsprechender Konfiguration automatisch den E-Mail-Versand (PNG, CSV, TXT), die Datenbanksicherung samt TSE-TAR-Export sowie das S3-Backup an. Unmittelbar vor der Ausführung prüft der Kassensturz-Dialog **Kassenbestand bestätigen** den realen Euro-Bestand in Scheinen und Münzen gegen den Soll-Bestand und bietet bei Abweichungen direkt eine vorausgefüllte **Einlage** oder **Entnahme** an. Ist der älteste noch nicht abgeschlossene Beleg 24 Stunden oder älter, erinnert QuixPOS automatisch mit rotem Waage-Symbol und der Kachel **Abschluss fällig**.

## Wo Sie die Funktion finden / Voraussetzungen

- **Öffnen:** Tippen Sie in der oberen App-Leiste auf das **Waage-Symbol** (**Tagesabschluss**) — oder, falls ein Abschluss überfällig ist, auf die Kachel **Abschluss fällig** im linken Startbereich.
- **24-Stunden-Fälligkeitsanzeige:** Sobald der älteste noch nicht abgeschlossene Beleg **24 Stunden oder älter** ist, wechselt das Waage-Symbol in der App-Leiste von Grün auf Rot und die 6. Navigationskachel zeigt **Abschluss fällig**.
- **Zwingende Voraussetzung:** Alle **offenen**, **geparkten** und **zahlungsausstehenden** Belege müssen vor dem Tagesabschluss abgeschlossen oder storniert sein. Solange noch solche Belege vorliegen, meldet der Dialog **`X offene / geparkte / ausstehende Belege blockieren den Abschluss.`** samt Direktlink **Geparkte Belege öffnen** und die Schaltfläche **Tagesabschluss ausführen** bleibt deaktiviert.

## Überblick im Dialog „Tagesabschluss“

Der Dialog zeigt Ihnen alle Live-Daten der offenen Periode auf einen Blick:

- **Statusbereich:** Anzahl der abschließbaren Belege (**Belege für Abschluss**), Zeitstempel des ältesten offenen Belegs (**Ältester offener**) und ggf. blockierende Belege.
- **Aktueller Zeitraum (Live-Kennzahlen):** **Verkäufe (N)**, **Retouren (N)**, **Bruttogesamt**, **BAR**, **KARTE**, **Kassenbestand(alt)**, **Einlagen (N)**, **Entnahmen (N)** sowie der aktuelle Soll-**Kassenbestand**.
- **Direktaktionen:**
  - **Letzter Bericht: #<ID>:** Öffnet sofort die druckfertige Vorschau des letzten Z-Bons.
  - **Entnahme** / **Einlage:** Startet eine [Kassenbewegung](/docs/bareinlage-und-barentnahme) außerhalb des Kassensturzes.
  - **Tagesabschluss ausführen (Sicherheitskachel):** Halten Sie die Kachel **1 Sekunde** gedrückt (**Halten…**) und tippen Sie innerhalb von 5 Sekunden erneut (**Nochmal tippen**), um zum Kassensturz weiterzugehen.

![Dialog „Tagesabschluss“ mit Live-Kennzahlen, Einlage/Entnahme und Sperrhinweis bei offenen oder geparkten Belegen](/docs/images/kb/android/dialog-reconciliation.avif)

![Scharfgeschaltete Sicherheitskachel („Nochmal tippen“) nach 1 Sekunde gedrückt Halten auf „Tagesabschluss ausführen“](/docs/images/kb/android/armed-hold-tile-reconcile.avif)

## Kassensturz durchführen (**Kassenbestand bestätigen**)

Vor der eigentlichen Ausführung des Z-Bons öffnet sich immer der Dialog **Kassenbestand bestätigen**. Auf Tablets im Querformat und breiten Bildschirmen (ab 820 dp Breite; ab 960 × 600 dp ohne jedes Scrollen) erscheinen übersichtlich **drei Spalten**: **Scheine** | **Münzen** | **Ziffernblock & Status** (auf kleinen Smartphones wechselt der Dialog automatisch in den Vollbildmodus).

### Schritt 1: Kassenlade öffnen und Euro-Stückelungen zählen

1. **Kassenlade öffnen:** Tippen Sie in der oberen Zusammenfassungsleiste bei Bedarf auf **Kassenlade öffnen** (aktiv bei konfiguriertem Drucker). Daneben stehen live **Soll-Bestand**, **Gezählt**, **Differenz** sowie **Zurücksetzen**.
2. **Euro-Scheine und -Münzen erfassen:**
   - **Scheine:** `500 €`, `200 €`, `100 €`, `50 €`, `20 €`, `10 €`, `5 €`.
   - **Münzen:** `2 €`, `1 €`, `50 ct`, `20 ct`, `10 ct`, `5 ct`, `2 ct`, `1 ct`.
   - Jede Zeile besitzt zwei automatisch synchronisierte Felder: **Anzahl** (`×`) und **Wert** (`€`). Tippen Sie entweder direkt den Schein-/Münz-Badge an (zählt sofort `+1` hoch) oder wählen Sie ein Feld aus und tippen über den **virtuellen Ziffernblock** rechts ein.
   - Über den Umschalter oberhalb des Ziffernblocks wechseln Sie zwischen **Anzahl** und **Wert** (im Wert-Modus stehen zusätzlich Dezimalkomma und `00` bereit). Mit der Taste **`↓`** springen Sie direkt zur nächsten Stückelung.
   - **Validierung:** Tragen Sie unter **Wert** einen Betrag ein, der kein glattes Vielfaches des Nennwerts ist (z. B. `15,00 €` bei `10 €`-Scheinen), meldet QuixPOS **Betrag muss ein Vielfaches des jeweiligen Nennwerts sein.** und blockiert den Abschluss bis zur Korrektur.

![Kassensturz-Dialog „Kassenbestand bestätigen“ im 3-Spalten-Layout (Scheine, Münzen, Ziffernblock) mit Soll/Ist-Differenz und Ausgleichs-Button](/docs/images/kb/android/dialog-cash-count.avif)

### Schritt 2: Abgleich mit dem Soll-Bestand und Differenzbuchung

- **Übereinstimmung (`Differenz = 0,00 €`):** Es erscheint das Bestätigungsbanner **Kassenbestand stimmt überein** und die Schaltfläche **Tagesabschluss ausführen** wird aktiv. Tippen Sie darauf, um den Z-Bon verbindlich zu erstellen.
- **Überschuss (`Gezählt > Soll-Bestand`):** Die untere Aktionsschaltfläche zeigt rot **`Einlage (<Differenz>)`**. Ein Tipp darauf schließt den Dialog vorübergehend (Ihre erfassten Zählwerte bleiben vollständig erhalten!) und eröffnet einen vorausgefüllten [Einlage-Beleg](/docs/bareinlage-und-barentnahme) über exakt den Differenzbetrag.
- **Fehlbetrag (`Gezählt < Soll-Bestand`):** Die Aktionsschaltfläche zeigt rot **`Entnahme (<Differenz>)`** und eröffnet entsprechend einen vorausgefüllten [Entnahme-Beleg](/docs/bareinlage-und-barentnahme) (Zählwerte bleiben ebenfalls gespeichert).
- Nachdem Sie die Ausgleichsbuchung bar abgeschlossen haben, öffnen Sie erneut **Tagesabschluss → Tagesabschluss ausführen** — Ihre gezählten Stückelungen stehen noch im Dialog, die Differenz ist jetzt `0,00 €` und Sie können den Tagesabschluss ausführen.

![Vorausgefüllter Einlage-Beleg zum Ausgleich eines Bargeld-Überschusses beim Kassensturz](/docs/images/kb/android/dialog-cash-deposit.avif)

![Vorausgefüllter Entnahme-Beleg zum Ausgleich eines Bargeld-Fehlbetrags beim Kassensturz](/docs/images/kb/android/dialog-cash-withdrawal.avif)

## Inhalt des Z-Bons, Sofortdruck und automatische Nachverarbeitung

Unmittelbar nach dem Abschluss vergibt QuixPOS die nächste fortlaufende **Berichtsnummer** (unter **Einstellungen → Basisdaten → Berichtsnummern** vorab erhöh-, aber nie verringerbar), ordnet alle bezahlten und stornierten Belege dieser Periode zu und zeigt direkt die fertige **TAGESABSCHLUSS**-Vorschau:

![Druckfertige Vorschau des Tagesabschlussberichts (Z-Bon) mit Umsatz-, Steuer-, Bargeldbestands- und Unterschriftsbereich](/docs/images/kb/android/dialog-reconciliation-report.avif)

- **Sofortdruck:** Tippen Sie direkt im Vorschaudialog auf **Drucken**, um den Z-Bon auf dem Bondrucker auszugeben.
- **Inhalt des Z-Bons (Standardvorlage):**
  - Kopfdaten: **Firma**, **Standort**, **Adresse**, **Steuernummer**, **Bericht-Nr.**, **Datum**, **Kasse**, **Seriennr.** (TSE), **Letzter Bericht**, **Beleg von** / **Beleg bis**.
  - **Gesamtumsatz netto:** **Verkäufe**, **Retouren**, **Nettogesamt**, **Steuern**, **Bruttogesamt**.
  - **Stornierte Belege:** Tabelle mit **Bon#**, **Stornogrund** und **Brutto**.
  - **Bargeldbestand:** **Kassenbestand(alt)**, **BAR Bruttoumsatz**, **Einlagen**, **Entnahmen** und neuer **Kassenbestand**.
  - **Gesamtumsatz nach Steuersätzen:** Aufschlüsselung nach **St**, **Netto**, **Steuer**, **Brutto** und **Gesamt**.
  - **Gesamtumsatz nach Zahlungsart:** **BAR**, **KARTE** und **Gesamt**.
  - **Unterschriftenfeld:** Am unteren Ende gedruckter und per E-Mail versendeter Abschlüsse befindet sich ein Feld mit Trennlinie, Schreibbereich, Unterschriftslinie und dem Label **Unterschrift**.
- **Automatischer E-Mail-Versand und Backups im Hintergrund:**
  - **Kassenabstimmungs-E-Mail** (wenn unter [E-Mail-Versand (SMTP)](/docs/email-und-s3-backups) konfiguriert): Sendet den Bericht mit Betreff `Kassenabschluss #<ID>`, Monospace-Volltext inklusive aller Einzelbelege der Periode sowie drei Anhängen an **Empfänger für Kassenabstimmung**:
    - `reconciliation-<ID>.png` (gerendertes Druckbild)
    - `reconciliation-<ID>.csv` (strukturierte CSV-Datei mit Berichts-ID, Zeitstempel, Standort, Kassen-ID, TSE-Seriennummer, Währung, Verkaufs-/Retourenzahlen, Netto/Steuer/Brutto, Bar-/Kartenumsatz, altem/neuem Kassenbestand sowie erster/letzter Belegnummer)
    - `reconciliation-<ID>.txt` (Textfassung)
  - **Sicherungs-E-Mail** (wenn **Empfänger für Sicherungen** konfiguriert ist): Sendet automatisch eine kompakte SQLite-Datenbanksicherung (ohne Produkt- und Bilddaten) zusammen mit einem vollständigen **TSE-TAR-Export** und zugehöriger Metadaten-Datei.
  - **S3-Sicherung** (wenn unter **Einstellungen → Import / Export** aktiv): Reiht sowohl den Tagesabschluss als auch den vollständigen TSE-TAR-Export samt Metadaten automatisch für den Upload nach S3 ein.

## Frühere Tagesabschlüsse ansehen, nachdrucken und per E-Mail senden

1. Öffnen Sie im linken Startmenü **Alle Belege** und tippen Sie unten auf **Vorherige**.
2. Nutzen Sie bei Bedarf oben die Zeitsprung-Schaltflächen **`-1 Monat`** und **`-1 Jahr`** (sowie **Zeitraum zurücksetzen**), um gezielt zu älteren Abschlüssen zu blättern.
3. **Antippen eines Berichts (`#<ID>`):** Öffnet links die Liste aller Belege dieses Abschlusses (**Belege #<ID>**) und rechts über dem Katalog die gerenderte Z-Bon-Vorschau. Unten links stehen **Drucken** (alternativ Tipp direkt auf die Vorschau) und **E-Mail senden** (sendet PNG, CSV und TXT erneut) bereit.
4. **Langes Drücken (1,5 Sekunden) auf einen Bericht:** Öffnet den schreibgeschützten Dialog **Berichtsdetails** (`Bericht #<ID>`) mit S3-Sicherungsstatus, Zählern für Verkäufe/Retouren/Stornos, Berichtsdaten, **Umsatz & Steuern** inkl. MwSt.-Aufschlüsselung, **Zahlungen & Kasse** sowie der Liste aller **Stornierten Belege**.

## Wichtige Regeln und typische Fehler

- **„Zuerst alle offenen, geparkten und ausstehenden Belege schließen oder abschließen.“:** Öffnen Sie über **Geparkte Belege öffnen** alle blockierenden Bons und schließen Sie diese per Zahlung oder [Storno](/docs/storno-retoure-und-gutschrift) ab.
- **„Tagesabschluss ausführen“ im Kassensturz bleibt grau:** Entweder ist die **Differenz** ungleich `0,00 €` (nutzen Sie dann den angebotenen **Einlage**- bzw. **Entnahme**-Button) oder eine Wert-Zeile enthält einen ungültigen Betrag (rot markiert).
- **Warnung nach dem Abschluss („Kassenabschluss konnte nicht per E-Mail gesendet werden“):** Der Tagesabschluss selbst wurde dennoch lokal sauber erstellt und gespeichert. Prüfen Sie unter **Einstellungen → E-Mail** die SMTP-Daten und senden Sie den Bericht anschließend über **Alle Belege → Vorherige → #<ID> → E-Mail senden** erneut.
- **Rechnungsbelege im Tagesabschluss:** Über [Ausliefern auf Rechnung](/docs/kasse-kunden-und-kundengruppen) abgeschlossene Belege sind keine Bar- oder Kartenzahlungen und erscheinen daher nicht in den Summen **BAR** / **KARTE** oder im **Bargeldbestand**.

## Verwandte Themen

- [Bareinlagen und Barentnahmen (Kassenbewegungen)](/docs/bareinlage-und-barentnahme) — Manuelle oder aus dem Kassensturz gestartete Einlagen und Entnahmen buchen
- [Auftragssuche, Bonhistorie und Nachdruck](/docs/auftragssuche-und-bonhistorie) — Frühere Tagesabschlüsse und deren Einzelbelege durchsuchen und nachdrucken
- [Bon-, Retouren- und Z-Bon-Vorlagen sowie Vorschau](/docs/bonvorlagen-und-vorschau) — Eigene **Tagesabschlussvorlage** anpassen und testen
- [E-Mail-Versand (SMTP) und automatische S3-Backups](/docs/email-und-s3-backups) — Automatischen Z-Bon-Versand (PNG/CSV/TXT), Datenbanksicherung und S3-Upload einrichten
- [Einstellungen-Übersicht, Inline-Speichern und Stammdaten](/docs/einstellungen-uebersicht-und-stammdaten) — Firmendaten auf dem Z-Bon und nächste **Berichts-Nr.** festlegen
- [TSE-Einrichtung (Epson TSE), Zertifikat und Finanzamtsmeldung](/docs/tse-einrichtung-und-betrieb) — TSE-TAR-Export und Fiskalisierung verstehen
