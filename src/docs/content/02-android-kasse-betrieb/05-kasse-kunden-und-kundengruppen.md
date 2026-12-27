---
id: kasse-kunden-und-kundengruppen
title: Kunden zuordnen und Kundengruppen-Regeln an der Kasse
description: Einem offenen Bon können Sie in QuixPOS sowohl synchronisierte Kunden aus der Kundenliste als auch freie Kundennummern oder gescannte Code128-Kundenkarten…
---

# Kunden zuordnen und Kundengruppen-Regeln an der Kasse

[badge:Android-App (QuixPOS):default] [badge:Eingebetteter Android-Server:default] [badge:Windows-Server (quixPosServer):default] [badge:QuixPOS Mgmt:default]

> [!NOTE]
> Einem offenen Bon können Sie in QuixPOS sowohl synchronisierte Kunden aus der Kundenliste als auch freie Kundennummern oder gescannte Code128-Kundenkarten zuordnen. Kundengruppen- und kundenspezifische Staffelpreise werden dabei sofort auf alle Katalogpositionen des Belegs angewendet und transparent als Zeilenrabatt ausgewiesen; für nicht im Kundenstamm gelistete Nummern steuern die **Kundennummern-Regeln** unter **Einstellungen → Barcodes** die automatische Zuordnung zur richtigen Kundengruppe. Außerdem starten Sie im Kundendialog bei Bedarf den abgesicherten Rechnungsverkauf über **Ausliefern auf Rechnung**.

## Wo Sie die Funktion finden / Voraussetzungen

- **Kunde zuweisen am Beleg:** Personen-Symbol oben rechts in der Kopfzeile jedes offenen Belegs (nicht verfügbar bei gesperrten, zahlungsausstehenden Belegen).
- **Kundennummern-Regeln konfigurieren:** **Einstellungen → Barcodes → Kundennummern-Regeln**.
- **Voraussetzungen:** Synchronisierte Kunden und Kundengruppen stammen aus [QuixPOS Mgmt](/docs/verwaltung-kunden-und-kundengruppen) über den gekoppelten Sync-Server bzw. den internen Android-Server. Freie Kundennummern funktionieren auch ohne vorherige Kundensynchronisation.

## Kunden einem offenen Beleg zuordnen

Es gibt drei Wege, einen Kunden mit dem aktuellen Beleg zu verknüpfen:

1. **Aus der synchronisierten Kundenliste wählen:**
   - Tippen Sie im offenen Beleg oben rechts auf das Personen-Symbol (**Kunde zuweisen** bzw. **Kunde ändern**).
   - Nutzen Sie das Suchfeld **Kundennummer eingeben oder suchen**, um nach **Kundennummer**, **Vorname**, **Nachname** oder **E-Mail** zu filtern.
   - Tippen Sie den passenden Kunden an — er wird sofort zugeordnet und der Dialog schließt sich.
2. **Freie Kundennummer eingeben:**
   - Tippen Sie die gewünschte Nummer in das Feld **Kundennummer eingeben oder suchen** und drücken Sie **Zuweisen**.
   - **Admin-Schutz:** Ist unter **Einstellungen → Admin** die Option **Kunde anlegen** geschützt, steht die Schaltfläche **Zuweisen** für freie Eingaben nur im aktiven Admin-Modus zur Verfügung.
3. **Code128-Kundenkarte direkt scannen:**
   - Scannen Sie die Kundenkarte mit dem Hardware-Barcodescanner direkt auf dem Kassenbildschirm (oder über die Katalogsuche).
   - Passt der Code zu einer konfigurierten **Kundennummern-Regel** (z. B. `K1042` für `K1nnn`), eröffnet QuixPOS bei Bedarf automatisch einen neuen Beleg und weist die gescannte Kundennummer sofort zu.

**Kundendetails prüfen:** Halten Sie in der Liste von **Kunde zuweisen** einen Eintrag **1,5 Sekunden** lang gedrückt, um den schreibgeschützten Dialog **Kundendetails** zu öffnen (Kunden-ID, Kundennummer, Vor- und Nachname, Kundengruppe mit Standard-Hinweis, Gruppenrabatt in %, E-Mail, Telefon und Notiz).

![Dialog „Kunde zuweisen“ mit Suchfeld, freier Zuweisung, „Ausliefern auf Rechnung“ und „Entfernen“](/docs/images/kb/android/dialog-assign-customer.avif)

**Anzeige am Beleg und Entfernen:** Im Belegkopf erscheint der zugeordnete Kunde als `<Kundengruppenname> <Kundennummer>` (wenn eine Kundengruppe greift) oder als `Kunde <Kundennummer>`. Über **Entfernen** im Dialog **Kunde ändern** lösen Sie die Zuordnung wieder — alle Katalogpositionen werden sofort auf Standardpreise zurückgerechnet.

![Belegdetailansicht mit im Belegkopf und auf dem Kassenbon ausgewiesener Kundennummer (Kd-Nr. K-1005)](/docs/images/kb/android/receipt-detail-customer.avif)

## Ausliefern auf Rechnung

Wenn ein Kunde die Ware direkt mitnimmt und auf Rechnung bezahlt, wickeln Sie den Vorgang ebenfalls im Dialog **Kunde ändern** ab:

1. Ordnen Sie dem offenen Beleg zunächst einen Kunden zu (und legen Sie alle Artikel mit gültigem Preis auf den Bon).
2. Öffnen Sie erneut **Kunde ändern** über das Personen-Symbol.
3. Halten Sie die Sicherheitskachel **Ausliefern auf Rechnung** **1 Sekunde** gedrückt (**Halten…**) und tippen Sie innerhalb von 5 Sekunden erneut auf **Tippen für Rechnung**.
4. QuixPOS schließt die TSE-Transaktion mit Zahlungsart Rechnung ab, speichert den Beleg mit Status **Rechnung**, reiht das S3-Backup ein und überträgt den Vorgang an die Auftrags-Synchronisation. Rechnungsbelege fließen im Tagesabschluss nicht in den Bar- oder Kartenumsatz ein.

> **Admin-Schutz:** Ist unter **Einstellungen → Admin** die Option **Ausliefern auf Rechnung** aktiviert, ist die Kachel im Benutzer-Modus gesperrt und erst nach Entsperren per Admin-PIN nutzbar.

## Kundennummern-Regeln einrichten (**Einstellungen → Barcodes**)

Unter **Einstellungen → Barcodes → Kundennummern-Regeln** definieren Sie eine geordnete Liste von Regeln, die Code128-Kartenmuster oder nicht gelistete Kundennummern automatisch einer synchronisierten Kundengruppe (oder **Keine (Standardpreise)**) zuordnen. Ab Werk ist die Standardregel `Knnnn` ohne Kundengruppe hinterlegt.

**Wichtige Auswertungsregel:** Alle Regeln werden strikt **von oben nach unten** ausgewertet — der **erste Treffer gewinnt** und beendet die Prüfung. Ordnen Sie spezifische Muster (z. B. `K1nnn`) daher immer **oberhalb** allgemeinerer Muster (z. B. `Knnnn` oder `*`) an. Über die Pfeiltasten neben jeder Regel verschieben Sie die Reihenfolge, über **Regel hinzufügen** ergänzen Sie weitere Einträge.

| Muster-Typ | Beispiel | Bedeutung & Einsatzbereich |
| --- | --- | --- |
| **Maskenmuster (Standard)** | `K1nnn`, `K2nnn`, `K000n` | `n` oder `#` steht für genau eine Ziffer (`0`–`9`). Alle anderen Zeichen müssen exakt übereinstimmen (Groß-/Kleinschreibung wie im Code128). Gilt sowohl für **Code128-Karten-Scans** als auch für **Rabatte**. Unter dem Feld zeigt QuixPOS live den erfassten Bereich (z. B. `K1000–K1999`). |
| **Platzhalter `*`** | `*` | Passt auf **jeden nicht gelisteten Kundennamen / jede freie Nummer** für Rabatte, fängt aber **keine** Barcodescanner-Eingaben ab. Ideal als letzte Auffangregel ganz unten. |
| **Regulärer Ausdruck** | `/^K1\d{3}$/` | Erweiterte Muster in Schrägstrich-Notation (`/Muster/Flags`) für komplexe Nummernschemata. |

## Wie Kundengruppen- und Staffelpreise berechnet werden

Sobald ein Artikel hinzugefügt, seine Menge geändert oder ein Kunde am offenen Beleg zugeordnet bzw. gewechselt wird, ermittelt QuixPOS automatisch den passenden Preis:

1. **Kundengruppen-Ermittlung:**
   - Existiert die Kundennummer im synchronisierten Kundenstamm, gilt ausschließlich die im Kundenstamm hinterlegte Kundengruppe (auch wenn dort keine Gruppe hinterlegt ist — Musterregeln überschreiben keinen synchronisierten Kunden).
   - Ist die Kundennummer **nicht** in der lokalen Kundendatenbank enthalten, bestimmt die erste passende **Kundennummern-Regel** die Kundengruppe.
2. **Preis-Rangfolge (jeweils höchste erreichte Mengenstaffel `≤ |Menge|`; bei Gleichstand der niedrigere Preis):**
   1. **Kundenspezifischer Preis** für genau diesen Kunden
   2. **Kundengruppen-Preis** für die ermittelte Kundengruppe
   3. **Allgemeiner Staffelpreis** (für alle Kunden)
   4. **Regulärer Artikelpreis**
3. **Ausweis als Rabatt auf dem Beleg:** Ist der ermittelte Kunden- oder Gruppenpreis niedriger als der reguläre Preis für diese Menge, bleibt der reguläre Stückpreis auf dem Beleg stehen und QuixPOS berechnet automatisch den exakten prozentualen Zeilenrabatt (sichtbar als `−X%` an der Position sowie als **Gespart …** in der Belegsumme). Ist der Gruppenpreis gleich oder höher als der reguläre Preis, bleibt es beim regulären Preis mit `0%` Rabatt.
4. **Neuberechnung & Schutz manueller Eingaben:** Beim Zuweisen, Ändern oder Entfernen eines Kunden (sowie nach dem Speichern geänderter Kundennummern-Regeln) werden alle Katalogpositionen des offenen Belegs automatisch neu bepreist. **Ausgenommen** sind freie Positionen, Zeilen mit manuell geändertem Preis oder Rabatt, **Summe glätten**, Kassenbewegungen sowie Retourenbelege.

## Wichtige Regeln und typische Fehler

- **Kundenkarte wird beim Scannen nicht als Kunde erkannt:** Prüfen Sie unter **Einstellungen → Barcodes → Kundennummern-Regeln**, ob ein passendes Maskenmuster angelegt ist und Groß-/Kleinschreibung sowie Stellenanzahl exakt zum Code128 passen. Beachten Sie, dass der Platzhalter `*` keine Barcodescanner-Eingaben abfängt.
- **Erwarteter Gruppenrabatt greift nicht:** Prüfen Sie die Reihenfolge der Regeln (eine allgemeinere Regel weiter oben wie `Knnnn` mit **Keine (Standardpreise)** greift vor `K1nnn`, wenn sie darüber steht). Prüfen Sie außerdem per langem Drücken auf die Artikelkachel unter **Artikelinformationen → Staffelpreise & Rabatte**, ob für die gewählte Kundengruppe tatsächlich günstigere Preise synchronisiert wurden.
- **„Noch keine Kundengruppen synchronisiert.“:** Koppeln Sie den Sync-Server und stoßen Sie über das Wolken-Symbol in der App-Leiste **Jetzt synchronisieren** an.
- **„Zuweisen“ oder „Ausliefern auf Rechnung“ ist deaktiviert:** Für **Ausliefern auf Rechnung** muss zuerst ein Kunde zugeordnet sein; zudem können beide Aktionen über **Einstellungen → Admin** an die Admin-PIN gebunden sein.

## Verwandte Themen

- [Bon erstellen, Positionen bearbeiten und freie Artikel](/docs/bon-erstellen-und-bearbeiten) — Offene Belege verwalten und manuelle Zeilenrabatte setzen
- [Barcodescanner und UI-Steuerbarcodes](/docs/barcodescanner-und-steuerbarcodes) — Zusammenspiel von Hardware-Scannern, Steuerbarcodes und Kundenkarten
- [Admin-Schutz und PIN-Sperre](/docs/admin-schutz-und-pin) — Schutzoptionen für **Kunde anlegen** und **Ausliefern auf Rechnung** verwalten
- [Kundenstamm, Adressen, Kontakte und Kundengruppen](/docs/verwaltung-kunden-und-kundengruppen) — Kunden und Kundengruppen in QuixPOS Mgmt pflegen
- [Preise, Steuersätze und kundengruppenspezifische Staffelpreise](/docs/preise-steuern-und-staffelpreise) — Hinterlegen von Gruppen- und Mengenpreisen am Artikel
- [Auftragssuche, Bonhistorie und Nachdruck](/docs/auftragssuche-und-bonhistorie) — Aufträge gezielt nach Kundennummer suchen und als Bon übernehmen
