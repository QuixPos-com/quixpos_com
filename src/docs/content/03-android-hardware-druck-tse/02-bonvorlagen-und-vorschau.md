---
id: bonvorlagen-und-vorschau
title: Bon-, Retouren- und Z-Bon-Vorlagen sowie Vorschau
description: In QuixPOS passen Sie das Layout für bezahlte Verkaufsbelege (Belegvorlage), Retourenbelege (Retourenvorlage) und Tagesabschlussberichte…
---

# Bon-, Retouren- und Z-Bon-Vorlagen sowie Vorschau

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> In QuixPOS passen Sie das Layout für bezahlte Verkaufsbelege (Belegvorlage), Retourenbelege (Retourenvorlage) und Tagesabschlussberichte (Tagesabschlussvorlage) separat über ein leicht lesbares ESC/POS-Markup mit Platzhaltern an. Zu jeder Vorlage öffnen Sie eine realistische Live-Vorschau mit Beispieldaten und setzen Änderungen jederzeit mit einem Tipp auf den Standard zurück; im laufenden Kassenbetrieb zeigt QuixPOS das fertige 80-mm-Bonbild inklusive KassenSichV-TSE-QR-Code direkt vor dem Druck an.

## Wo Sie die Funktion finden / Voraussetzungen

- **Vorlagen bearbeiten & Vorschau prüfen:** Öffnen Sie **Einstellungen → Drucker** und scrollen Sie nach unten zum Abschnitt **Belegvorlagen**.
- **Ausgabeformat:** Alle Belege und Berichte werden in QuixPOS als einheitliche Schwarz-Weiß-Grafik mit **576 Punkten Breite** (Standard für 80-mm-Thermobonpapier) gerendert. Dadurch sehen Bildschirmvorschau, gedruckter Bon und per E-Mail versendeter Z-Bericht (PNG) exakt identisch aus.
- **Stammdaten:** Firmenname, Standortname, Adresse, PLZ, Ort, Währung und Steuernummer werden aus **Einstellungen → Basisdaten** übernommen ([Einstellungen-Übersicht und Stammdaten](/docs/einstellungen-uebersicht-und-stammdaten)).

## Die drei Vorlagen im Überblick

| Vorlage | Verwendungszweck | Besonderheiten |
| --- | --- | --- |
| **Belegvorlage** | Bezahlte Verkaufsbelege (Bar, Karte/SumUp, Rechnung) sowie Stornobelege | Enthält die Schleifen `<position>…</position>` und `<taxrows>…</taxrows>` sowie den Pflicht-Platzhalter `<TSEQR/>`. Bei Stornos wechselt die Überschrift automatisch auf Stornobeleg; bei Rechnung werden `GEZAHLT 0,00 €` und `OFFEN` zweizeilig ausgewiesen. |
| **Retourenvorlage** | Retourenbelege (Gutschriften aus Rückgaben) | Entspricht im Auslieferungszustand der Belegvorlage, lässt sich aber völlig unabhängig anpassen (z. B. um ein Unterschriftsfeld für den Kunden zu ergänzen). |
| **Tagesabschlussvorlage** | Tagesabschlussbericht (Z-Bon) für Druck und E-Mail-Anhang | Enthält vorkonfigurierte Zeilen-Platzhalter für Umsätze, Stornos, Bargeldbestand, Steuersätze, Zahlungsarten sowie das standardmäßige Unterschriftenfeld (`$signature_line$` / `$signature_label$`) am Berichtsende. |

## Vorlagen bearbeiten, testen und zurücksetzen

### Vorlage im Editor anpassen, speichern und zurücksetzen

1. Öffnen Sie **Einstellungen → Drucker → Belegvorlagen**.
2. Bearbeiten Sie das Textfeld der gewünschten Vorlage. Sobald der Inhalt vom gespeicherten Stand abweicht, erscheint direkt unter dem Textfeld die Schaltfläche **Speichern** (Inline-Speichern).
3. Tippen Sie auf **Speichern**, um die geänderte Vorlage zu übernehmen.
4. Mit **Auf Standard zurücksetzen** stellen Sie die werkseitige Vorlage sofort wieder her. Die Schaltfläche ist deaktiviert, solange der Text bereits dem Standard entspricht.

![Einstellungen → Drucker → Belegvorlagen: ESC/POS-Editor für Beleg-, Retouren- und Tagesabschlussvorlage mit Vorschau- und Zurücksetzen-Schaltflächen](/docs/images/kb/android/settings-receipt-templates.avif)

### Live-Vorschau mit Beispieldaten prüfen

Tippen Sie vor oder nach dem Speichern auf **Vorschau**, um das aktuelle Layout im Vorschaudialog zu prüfen. Die Vorschau nutzt feste Beispieldaten (Hinweis **Beispieldaten — nicht zum Drucken**), darunter Beispiel-Firma `Test GmbH`, Standort `Laden Mitte`, Beispielpositionen und einen Demo-TSE-QR-Code. Es werden keine echten TSE-Signaturen ausgelöst und keine Datenbankwerte verändert.

![Live-Vorschau der 80-mm-Belegvorlage mit Beispieldaten, Steuertabelle und KassenSichV-TSE-QR-Code](/docs/images/kb/android/dialog-receipt-template-preview.avif)

## Unterstützte Formatierungs-Tags (ESC/POS-Markup)

In allen drei Vorlagen stehen **48 Zeichen pro Zeile** in Standardschriftart A (`12×24 px`) zur Verfügung; Schriftart B (`9×16 px`) ist schmaler und eignet sich für Tabellen und Zahlungsdetails. Umlaute (`Ä`, `Ö`, `Ü`, `ä`, `ö`, `ü`, `ß`), `§` und das Eurozeichen (`€`) werden vollständig unterstützt.

| Tag | Wirkung |
| --- | --- |
| `<BR>` | Erzwingt einen Zeilenumbruch (echte Zeilenumbrüche im Editor werden ignoriert). |
| `<C>…</C>` | Zentrierte Ausrichtung. |
| `<L>…</L>` | Linksbündiger Block. |
| `<R>…</R>` | Rechtsbündiger Block. Zusammen mit `<L>…</L>` in derselben Zeile werden beide Blöcke auf einer Grundlinie links und rechts ausgerichtet (z. B. `<L>$customer_no_line$</L><R>$currency$  St <BR></R>`). |
| `<B>…</B>` | Fettschrift. |
| `<H2>…</H2>` | Doppelte Texthöhe (z. B. für Überschrift `KASSENBON` oder `SUMME`). |
| `<F2>…</F2>` | Kleinere Schriftart B (`9×16 px`), z. B. für Zahlungsdetails und die Steuertabelle. |
| `<position>…</position>` | Wiederholungsblock in Beleg-/Retourenvorlagen: wird einmal pro Artikelposition gerendert. |
| `<taxrows>…</taxrows>` | Wiederholungsblock in Beleg-/Retourenvorlagen: wird einmal pro aktivem Steuersatz gerendert. |
| `<TSEQR/>` | Rendert den zentrierten KassenSichV-TSE-QR-Code (`V0;…`). **Muss in Beleg- und Retourenvorlagen erhalten bleiben.** |

## Platzhalter für Beleg- und Retourenvorlage

Platzhalter werden von Dollarzeichen umschlossen (z. B. `$total$`). Unbekannte Platzhalter bleiben leer.

| Bereich | Platzhalter | Ausgabe / Bedeutung |
| --- | --- | --- |
| **Kopf & Hinweise** | `$receipt_heading$`, `$return_note$`, `$customer_no_line$`, `$order_no_line$`, `$currency$` | Überschrift (`KASSENBON` bzw. Storno), Retouren-/Stornohinweis, optionale Kundennummer, optionale Wawi-Auftragsnummer, Währungssymbol (`€`). |
| **Positionen** *(in `<position>…</position>`)* | `$pos_name$`, `$pos_total$`, `$pos_tax$` | Menge, Artikelname und ggf. Positionsrabatt (auf Spaltenbreite aufgefüllt; vollständig retournierte Zeilen erscheinen durchgestrichen), Zeilenbetrag, Steuersatz (z. B. `19%`). |
| **Summe** | `$sum_label$`, `$sum_right$`, `$total$`, `$money_total$`, `$sum_amount$` | Standardzeile `SUMME` + rechtsbündiger Gesamtbetrag mit Währung (bei Zahlungsart `Rechnung` automatisch zweizeilig `GEZAHLT` / `OFFEN`). |
| **Zahlung** | `$payment_method$`, `$payment_info$` | Zahlungsart (`Barzahlung`, `Kartenzahlung`, `Rechnung`). Zahlungsdetails: bei Barzahlung `Gegeben` und `Zurück`; bei SumUp-Kartenzahlung Transaktionscode (`Txn …`), Kartentyp/letzte 4 Ziffern und Eingabemodus. |
| **Steuertabelle** | `$tax_table_header$`, `$tax_row$` *(in `<taxrows>`)*, `$tax_total_row$` | Spaltenkopf (`St Netto Steuer Brutto`), je eine Zeile pro aktivem Steuersatz und Summenzeile `Gesamt`. |
| **Fuß & Stammdaten** | `$receipt_no_label$`, `$receipt_no$`, `$date_label$`, `$date$`, `$time$`, `$branch_label$`, `$location$`, `$customer$`, `$address$`, `$zip$`, `$city$`, `$taxId$` | Belegnummer, Datum (`TT.MM.JJJJ`) und Uhrzeit (`HH:MM`), Filiale/Standortname, Firmenname (`$customer$`), Anschrift und Steuernummer aus **Einstellungen → Basisdaten**. |

## Platzhalter für die Tagesabschlussvorlage (Z-Bon)

Die Tagesabschlussvorlage arbeitet überwiegend mit fertig formatierten 48-Zeichen-Zeilen-Platzhaltern (`*_line`), damit Beschriftungen links und Werte rechts sauber bündig stehen:

| Abschnitt | Wichtige Platzhalter |
| --- | --- |
| **Kopf & Zeitraum** | `$report_title$`, `$company_line$`, `$location_line$`, `$address_line$`, `$tax_id_line$`, `$report_no_line$`, `$date_line$`, `$cash_register_line$`, `$serial_line$` *(lange TSE-Seriennummern werden automatisch umgebrochen)*, `$last_report_line$`, `$receipt_from_line$`, `$receipt_to_line$` |
| **Umsatz & Stornos** | `$net_sales_heading$`, `$sales_line$`, `$returns_line$`, `$net_total_line$`, `$taxes_line$`, `$gross_total_line$`, `$cancelled_heading$`, `$cancelled_columns_line$`, `$cancelled_rows$` |
| **Bargeldbestand** | `$cash_heading$`, `$cash_balance_old_line$`, `$cash_gross_line$`, `$deposits_line$`, `$withdrawals_line$`, `$cash_balance_line$` *(optional auch verfügbar: `$non_cash_change_line$`, `$tips_line$`, `$cash_counted_line$`, `$cash_difference_line$`, `$cash_balance_new_line$`)* |
| **Steuern & Zahlungsarten** | `$tax_breakdown_heading$`, `$tax_header_line$`, `$tax_rows$`, `$tax_total_line$`, `$payment_breakdown_heading$`, `$payment_rows$`, `$payment_total_line$` |
| **Trennlinien & Unterschrift** | `$rule$` (48 Bindestriche), `$double_rule$` (48 Gleichheitszeichen), `$note_heading$`, `$signature_line$` (48 Unterstriche), `$signature_label$` (`Unterschrift`) |

## Vorschau im Kassenbetrieb und beim Tagesabschluss

- **Bezahlter Beleg:** Unmittelbar nach dem Abschluss einer Bar-, Karten- oder Rechnungszahlung blendet QuixPOS die fertige Bonvorschau über dem Milchglas-Hintergrund ein. Tippen auf die Bonfläche startet direkt den Ausdruck auf dem Belegdrucker; Tippen auf den Rand daneben schließt die Ansicht. Während des Renderns verhindert ein transparenter Platzhalter in Bonbreite ein weißes Aufblitzen.
- **Tagesabschluss (Z-Bericht):** Nach dem Ausführen eines Tagesabschlusses (oder beim Öffnen früherer Berichte) erscheint die Z-Bericht-Vorschau mit direktem **Drucken**-Button sowie optional **E-Mail senden** ([Kassensturz und Tagesabschluss](/docs/kassensturz-und-tagesabschluss)).

![Fertige 80-mm-Bonvorschau eines bezahlten Belegs mit TSE-QR-Code im Kassenbetrieb](/docs/images/kb/android/pos-paid-overlay.avif)

![Vorschau des Tagesabschlussberichts (Z-Bon) mit Umsatz-, Kassen- und Steueraufstellung sowie direkter Drucken-Schaltfläche](/docs/images/kb/android/dialog-reconciliation-report.avif)

## Wichtige Regeln und typische Fehler

- **Pflicht-Tag `<TSEQR/>` nicht löschen:** Fehlt `<TSEQR/>` in einer Beleg- oder Retourenvorlage, erscheint unter der Vorschau der rote Hinweis **`TSE-QR: Vorlage ohne <TSEQR/>-Platzhalter`**, und der gedruckte Bon enthält keinen KassenSichV-QR-Code.
- **Weitere TSE-QR-Diagnosemeldungen unter der Belegvorschau:**
  - `TSE-QR: Startdaten fehlen` / `TSE-QR: Abschlussdaten fehlen` — die TSE-Transaktion für diesen Beleg wurde noch nicht vollständig signiert (siehe [Offene TSE-Transaktionen und TSE-Neustart](/docs/tse-transaktionen-und-neustart)).
  - `TSE-QR: kein öffentlicher Schlüssel` / `TSE-QR: Kassen-ID fehlt` — TSE-Verbindung bzw. Kassen-Seriennummer unter **Einstellungen → TSE** prüfen.
  - `TSE-QR: Erstellung fehlgeschlagen — …` / `TSE-QR: Rendern fehlgeschlagen — …` / `Belegwiedergabe fehlgeschlagen: …` — prüfen Sie die Vorlagensyntax (z. B. sauber geschlossene Tags wie `<B>…</B>`) und testen Sie bei Bedarf mit **Auf Standard zurücksetzen**.
- **Zeilenumbrüche nicht vergessen:** Da echte Zeilenumbrüche aus dem Editor beim Rendern entfernt werden, benötigt jede neue Zeile zwingend ein `<BR>` am Ende (Ausnahme: mehrzeilige Platzhalter wie `$receipt_from_line$`, `$cancelled_rows$` oder `$tax_rows$` bringen ihre `<BR>` bereits mit).

## Verwandte Themen

- [Bondrucker (ESC/POS-Netzwerk, Epson Bluetooth/BLE) und Kassenlade](/docs/bondrucker-escpos-und-ble) — Drucker anbinden und Druckgeschwindigkeit sowie Schwärzung für klare QR-Codes optimieren
- [TSE-Einrichtung (Epson TSE), Zertifikat und Finanzamtsmeldung](/docs/tse-einrichtung-und-betrieb) — TSE einrichten, damit der KassenSichV-QR-Code auf allen Belegen erscheint
- [Auftragssuche, Bonhistorie und Nachdruck](/docs/auftragssuche-und-bonhistorie) — frühere Belege anzeigen und erneut drucken
- [Kassensturz (Zählprotokoll) und Tagesabschluss (Z-Bon)](/docs/kassensturz-und-tagesabschluss) — Z-Berichte erstellen, in der Vorschau drucken und per E-Mail versenden
- [Einstellungen-Übersicht, Inline-Speichern und Stammdaten](/docs/einstellungen-uebersicht-und-stammdaten) — Firmenname, Anschrift und Steuernummer für den Bonkopf und -fuß pflegen
- [Fehlerbehebung: Bondrucker, Epson BLE, Kassenlade und Druckerfreigabe](/docs/android-druck-und-kassenlade) — Hilfe bei blassem Druckbild oder Druckfehlern
