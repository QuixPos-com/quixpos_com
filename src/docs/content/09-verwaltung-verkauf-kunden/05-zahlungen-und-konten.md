---
id: zahlungen-und-konten
title: Konten verwalten sowie Zahlungen buchen und stornieren
description: Dieses Dokument erklärt das Zahlungsjournal unter Auftrag → Zahlungen, die zentrale Kontenverwaltung unter Auftrag → Konten (Zahlungskonten anlegen, suchen…
---

# Konten verwalten sowie Zahlungen buchen und stornieren

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument erklärt das Zahlungsjournal unter **Auftrag → Zahlungen**, die zentrale Kontenverwaltung unter **Auftrag → Konten** (Zahlungskonten anlegen, suchen, inline umbenennen, Zahlungsart umstellen, zwei Konten samt Zahlungen und FinTS-Zuordnungen **zusammenführen** sowie ungenutzte Konten löschen), die Erfassung von Zahlungen und Erstattungen (negative Beträge) auf Aufträgen und Retouren, alle sieben Zahlungsarten sowie das revisionssichere Stornieren über `PAYMENT_STORNO` im Buchungsjournal.

## Wo Sie Zahlungen und Zahlungskonten verwalten

Im Hauptmenü **Auftrag** stehen für den Zahlungsverkehr zwei direkt aufeinanderfolgende Untermenüs bereit:

- **Zentrales Zahlungsjournal (`Auftrag → Zahlungen`):** Zeigt sämtliche gebuchten Zahlungen und Erstattungen des Unternehmens chronologisch an, lässt sich nach Belegart (**Alle Belegarten**, **Aufträge**, **Retouren**), Kunde, Zahlungsart oder Zeitraum filtern und springt per Klick direkt zum zugehörigen Auftrag oder zur Retoure.
- **Kontenverwaltung (`Auftrag → Konten`):** Zentrale Übersicht aller Zahlungskonten des Unternehmens samt Gesamtsumme, Buchungsanzahl je Konto sowie (für **Administratoren**) Neuanlage, Inline-Bearbeitung, **Zusammenführen** und Löschen.
- **Direkt am Beleg buchen:** Öffnen Sie einen Auftrag (**Auftrag → Auftrag**) oder eine Kundenretoure (**Auftrag → Retoure**), um neue Zahlungseingänge oder Rückzahlungen direkt am Beleg zu erfassen.

![Auftrag → Zahlungen: Zentrales Zahlungsjournal mit Filterleiste für Belegart, Kunde, Zahlungsart und Zeitraum](/docs/images/kb/mgmt/11-fulfillment-returns/payments-list.avif)

## Zahlungskonten verwalten (`Auftrag → Konten`)

Unter **Auftrag → Konten** verwalten Sie sämtliche Finanzkonten Ihres Unternehmens (z. B. *Sparkasse Geschäftskonto*, *Barkasse Theke 1*, *SumUp Kartenzahlung*, *PayPal*). Alle Mitglieder sehen die Kontenliste samt Summen und Buchungszahlen; das Anlegen, Bearbeiten, Zusammenführen und Löschen ist **Administratoren** vorbehalten:

- **Gesamtübersicht:** Die Kopfzeile zeigt auf einen Blick die Gesamtzahl aller Konten, die Gesamtzahl der zugeordneten Zahlungen (`N Konten · M Zahlungen`) sowie die kumulierte Summe aller Zahlungsbeträge.
- **Suchen & neues Konto anlegen:** Das obere Eingabefeld **`Konto suchen oder neu anlegen...`** filtert die Kontenliste sofort während der Eingabe. Für Administratoren stehen direkt daneben die **Zahlungsart**-Auswahl (Standard: **Banküberweisung**) und die Schaltfläche **`Hinzufügen`** bereit (`Enter` legt das neue Konto unmittelbar an).
- **Kontoname inline umbenennen:** Klicken Sie in das Namensfeld einer Kontozeile, ändern Sie den Namen und drücken Sie `Enter` oder verlassen Sie das Feld zum sofortigen Speichern (`Escape` verwirft die Eingabe).
- **Zahlungsart ändern:** Wählen Sie in der Kontozeile eine andere Zahlungsart aus dem Dropdown. Sind diesem Konto bereits Zahlungen zugeordnet, aktualisiert QuixPOS die Zahlungsart **aller bestehenden Zahlungen und Zusammenfassungen dieses Kontos atomar in derselben Transaktion** (*„Zahlungsart gespeichert (N Zahlungen aktualisiert).“*). Benutzerdefinierte bzw. ältere Zahlungsarten bleiben im Dropdown erhalten und sind klar gekennzeichnet.
- **Statistik-Badge je Konto:** Zeigt pro Konto die Anzahl der Zahlungen und deren Gesamtsumme (`N · Betrag`) oder `0 Zahlungen`.

![Auftrag → Konten: Kontenübersicht mit Such-/Neuanlage-Leiste, Zahlungsarten, Buchungsstatistiken, Zusammenführen- und Löschen-Schaltflächen](/docs/images/kb/mgmt/kb-extra/auftrag-konten-list.avif)

### Zwei Konten zusammenführen (`Konto zusammenführen`)

Wenn im laufenden Betrieb doppelte oder veraltete Konten entstanden sind (z. B. ein altes PayPal- oder Bankkonto mit bestehenden Zahlungen), lassen sich diese sauber konsolidieren, sobald mindestens zwei Konten existieren:

1. Klicken Sie in der Zeile des aufzulösenden **Quellkontos** auf das **Zusammenführen**-Symbol (zwei zusammenlaufende Pfeile).
2. Im Dialog **Konto zusammenführen** prüfen Sie oben die Daten des Quellkontos (Name, Zahlungsart, Zahlungsanzahl und Summe) und wählen unter **Zielkonto** das aufnehmende Konto aus.
3. Lesen Sie den gelben Warnhinweis und bestätigen Sie mit **`Zusammenführen`**.
4. **Wirkung:** QuixPOS bucht **alle Zahlungen** des Quellkontos auf das **Zielkonto** um (einschließlich Anpassung der Zahlungsart auf die des Zielkontos), überträgt eventuell verknüpfte [FinTS 3.0 Bankkonten](/docs/banking-fints-konten) ebenfalls auf das Zielkonto und löscht das Quellkonto anschließend dauerhaft. Ein Konto kann nicht mit sich selbst zusammengeführt werden (`400`).

![Dialog „Konto zusammenführen“ mit Quellkonto, Zielkonto-Auswahl und Warnhinweis zur Umbuchung aller Zahlungen und FinTS-Zuordnungen](/docs/images/kb/mgmt/kb-extra/dialog-account-merge.avif)

### Konto löschen & Löschschutz (`409`)

- **Ungenutztes Konto (`0 Zahlungen`):** Über das Papierkorb-Symbol in der Kontozeile und Bestätigung im Dialog **Konto löschen** wird das Konto dauerhaft entfernt.
- **Löschschutz (`HTTP 409`):** Sobald mindestens eine Zahlung auf ein Konto verweist, ist das Papierkorb-Symbol gesperrt (Hinweis: *„Konto hat Zahlungen — bitte zuerst zusammenführen“*) und der Server lehnt ein direktes Löschen mit **`409`** ab. Führen Sie das Konto in diesem Fall zuerst über **Konto zusammenführen** in ein bestehendes Zielkonto über.

## Unterstützte Zahlungsarten

QuixPOS unterscheidet sieben standardisierte Zahlungsarten:
- **Banküberweisung** (`transfer`)
- **Barzahlung** (`cash`)
- **EC- / Kreditkarte** (`card`)
- **PayPal** (`paypal`)
- **SEPA-Lastschrift** (`sepa`)
- **Auf Rechnung** (`invoice`)
- **Sonstige** (`other`)

Bei synchronisierten **Kassenbons** aus der Android-App zeigt der Zahlungsdetail-Dialog unter **Auftrag → Zahlungen** zusätzlich — sofern vorhanden — das zugehörige POS-Terminal, Kartenzahlungs-Zusammenfassungen (z. B. SumUp-Details), Gegeben-/Wechselgeld-Angaben bei Barzahlung sowie die fiskalischen **TSE-Daten** an (inkl. Kopier-Schaltflächen).

![Zahlungsdetail-Dialog mit Zahlungsart, Konto, Belegverknüpfung und optionalen Terminal- bzw. TSE-Metadaten](/docs/images/kb/mgmt/11-fulfillment-returns/dialog-payment-detail.avif)

## Zahlung oder Erstattung erfassen

Für jede Zahlung auf einem Auftrag oder einer Retoure sind folgende Angaben erforderlich:
1. **Konto (`accountId`):** Ziel- bzw. Herkunftskonto aus **Auftrag → Konten** (z. B. *Sparkasse Geschäftskonto*, *Barkasse Theke 1*, *PayPal*).
2. **Zahlungsart (`type`):** Eine der sieben Zahlungsarten oben.
3. **Betrag (`amount`):** Dezimalwert in Euro, **ungleich `0`**:
   - **Positiver Betrag (`+`)** = Zahlungseingang vom Kunden.
   - **Negativer Betrag (`-`)** = Erstattung / Rückzahlung an den Kunden (typisch bei [Kundenretouren](/docs/kundenretouren) oder Teilgutschriften).

Beim Speichern trägt QuixPOS die Zahlung im Beleg ein, schreibt sofort einen **`PAYMENT`**-Eintrag in das unveränderliche [Buchungsjournal](/docs/buchungsjournal-und-historie) und aktualisiert automatisch den bezahlten/offenen Saldo der Auftrags- und Retouren-Übersicht.

![Dialog zum Erfassen einer Zahlung oder Erstattung direkt am Auftrag](/docs/images/kb/mgmt/10-quotes-orders/dialog-order-payment-create.avif)

## Zahlung entfernen / stornieren (`PAYMENT_STORNO`)

Wenn eine Zahlung versehentlich falsch erfasst wurde, klicken Sie am Zahlungseintrag (in der Auftragsansicht oder unter **Auftrag → Zahlungen**) auf das Papierkorb-Symbol und bestätigen Sie die Sicherheitsabfrage:
- Die Zahlungszeile wird vom Auftrag gelöst und der offene Saldo neu berechnet.
- Im unveränderlichen **Buchungsjournal** bleibt die ursprüngliche `PAYMENT`-Buchung erhalten; QuixPOS ergänzt automatisch eine **`PAYMENT_STORNO`**-Gegenbuchung, sodass der Zahlungsverlauf jederzeit prüfbar bleibt.

![Bestätigungsdialog beim Löschen bzw. Stornieren einer Zahlung (erzeugt PAYMENT_STORNO im Journal)](/docs/images/kb/mgmt/11-fulfillment-returns/dialog-payment-delete-confirm.avif)

## Verwandte Themen

- [Banking (FinTS 3.0): Bankzugänge, Kontenabruf, TAN-Freigabe und Umsätze](/docs/banking-fints-konten) — Bankzugänge unter `Einstellungen → Banking` einrichten, Zahlungskonten zuordnen und Umsätze abgleichen
- [Angebote erstellen und in Aufträge/Bestellungen umwandeln](/docs/angebote-und-auftraege) — Zahlungen direkt an Bestellungen erfassen
- [Kundenretouren erfassen, einbuchen und erstatten](/docs/kundenretouren) — Negative Zahlungen für Erstattungen buchen
- [Buchungsjournal (Ledger), Artikel-Historie und globales Logbuch](/docs/buchungsjournal-und-historie) — `PAYMENT`- und `PAYMENT_STORNO`-Einträge nachvollziehen
- [Barzahlung, Wechselgeld und Glatter Betrag](/docs/barzahlung-und-wechselgeld) — Wie Barzahlungen aus der Android-Kasse übernommen werden
- [Kartenzahlung mit SumUp durchführen und abbrechen](/docs/sumup-kartenzahlung-ablauf) — Übertragung von SumUp-Kartenzahlungsdaten ins Backoffice
- [Fehlerbehebung: Löschen, Bestandsbuchung und Versand blockiert (400/409)](/docs/verwaltung-loesch-und-buchungsfehler) — Lösungen beim Löschschutz (`409`) für Konten mit bestehenden Zahlungen
