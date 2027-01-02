---
id: angebote-und-auftraege
title: Angebote erstellen und in Aufträge/Bestellungen umwandeln
description: Dieses Dokument beschreibt den Verkaufsprozess unter Auftrag in QuixPOS Mgmt: Angebote unter Auftrag → Angebot erstellen und kalkulieren, Angebote in…
---

# Angebote erstellen und in Aufträge/Bestellungen umwandeln

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument beschreibt den Verkaufsprozess unter **Auftrag** in QuixPOS Mgmt: Angebote unter **Auftrag → Angebot** erstellen und kalkulieren, Angebote in verbindliche Bestellungen unter **Auftrag → Auftrag** umwandeln, Auftrags-PDFs erzeugen sowie erkennen, wie Kassenbons aus der Android-App als Aufträge im Backoffice erscheinen. Außerdem erläutert es die Schutzregeln beim Löschen von Aufträgen.

## Wo Sie Angebote und Aufträge finden

Im Hauptmenü **Auftrag** stehen für den Verkauf zwei zentrale Ansichten bereit:
- **`Auftrag → Angebot`**: Liste aller Kundenangebote; über die Neu-Aktion legen Sie ein neues Angebot an.
- **`Auftrag → Auftrag`**: Liste aller Kundenaufträge/Bestellungen — einschließlich der automatisch von gekoppelten Android-Kassen synchronisierten Verkaufsbelege.

![Auftrag → Angebot: Übersicht aller erstellten Kundenangebote](/docs/images/kb/mgmt/10-quotes-orders/quotes-list.avif)

![Auftrag → Auftrag: Übersicht aller Bestellungen und synchronisierten Kassenaufträge](/docs/images/kb/mgmt/10-quotes-orders/orders-list.avif)

## Angebote kalkulieren und erstellen

### 1. Neues Angebot öffnen und Kopfdaten ausfüllen

Öffnen Sie **Auftrag → Angebot** und legen Sie ein neues Angebot an. Wählen Sie den **Kunden** (aus [Kunde → Liste](/docs/verwaltung-kunden-und-kundengruppen)) und prüfen Sie Gültigkeits-/Belegdatum sowie eine optionale externe Referenznummer.

![Formular „Neues Angebot“ mit Gültigkeitsdatum, Kundenauswahl und automatischer Angebotsnummer](/docs/images/kb/mgmt/10-quotes-orders/quote-new.avif)

### 2. Artikelpositionen hinzufügen und speichern

Fügen Sie über **Artikel suchen** oder direkt in der Positionstabelle **Artikelpositionen** (Einzelartikel, verkaufbare Varianten oder Stücklisten — **keine** abstrakten [Vaterartikel](/docs/artikeltypen-varianten-stueckliste-optionen)) mit Menge, VPE (`pu`, Standard `1` falls weggelassen), Nettopreis, Rabatt in % (`0–100 %`) und Steuersatz hinzu. Unter jeder Position lassen sich zudem zwei getrennte Textfelder pflegen (jeweils bis `10.000` Zeichen, Übernahme mit `Enter`, Zeilenumbruch mit `Shift+Enter`, nach vollständiger Buchung schreibgeschützt):
- **`+ Interne Notiz`** (oranges Badge **`Intern:`**, Datenbankfeld `note`): rein interne Positionsnotiz — wird **niemals auf dem PDF** gedruckt.
- **`+ Kommentar (PDF)`** (blaues Badge **`PDF-Kommentar:`**, Datenbankfeld `comment`): Kundenkommentar zur Position — wird **auf dem Angebots- bzw. Auftrags-PDF gedruckt**.

![Dialog „Artikel auswählen“ zum Hinzufügen von Artikeln zu einem Angebot oder Auftrag](/docs/images/kb/mgmt/10-quotes-orders/dialog-quote-article-search.avif)

Speichern Sie das Angebot anschließend über **Speichern**. Es erhält automatisch eine eindeutige Belegnummer aus dem [Nummernkreis `quote`](/docs/nummernkreise).

### Angebote direkt im KI-Chat kalkulieren und anlegen

Alternativ können Sie Artikelbestand, Verkaufspreis und Kundenangebot mehrstufig im [KI-Assistenten](/docs/ki-assistent-webchat-und-vfs) erstellen lassen: Der Assistent prüft verfügbare Bestände, berechnet Rabatte und Steuern über den integrierten `Netto-Brutto Rechner` und speichert das Angebot unmittelbar im Mandanten (inkl. Echtzeit-Anzeige unter **Auftrag → Angebot**).

![Zweistufiger Angebotsdialog im KI-Chat: Bestandsprüfung für MIC-COND-1 und direkte Anlage von Angebot ANG-2026-0142 inkl. 5 % Projektrabatt](/docs/images/kb/promo/desktop-1920x1200/13-multi-turn-quote-created.avif)

## Angebot in Auftrag (Bestellung) umwandeln

Sobald der Kunde das Angebot annimmt, wandeln Sie es direkt in der Detailansicht des Angebots über **Bestellung erstellen** in einen **Auftrag** um:

- **Was passiert beim Umwandeln:** QuixPOS kopiert sämtliche Positionen (inkl. **`Intern:`**-Positionsnotizen und **`PDF-Kommentar:`**) und Kopfdaten in einen neuen Auftragsbeleg (`order`) und vergibt automatisch eine neue Auftragsnummer aus dem [Nummernkreis `order`](/docs/nummernkreise).
- **Original bleibt erhalten:** Das ursprüngliche Angebot wird dabei **nicht gelöscht**, sondern bleibt unverändert in Ihrer Angebotsliste dokumentiert.
- **Wichtig — nicht idempotent:** Wenn Sie die Umwandlung für dasselbe Angebot ein zweites Mal auslösen, entsteht ein **weiterer neuer Auftrag**. Prüfen Sie daher vor einem erneuten Auslösen immer, ob der Auftrag bereits unter **Auftrag → Auftrag** angelegt wurde.

![Detailansicht eines Kundenangebots mit Margenübersicht und der Aktion „Bestellung erstellen“](/docs/images/kb/mgmt/10-quotes-orders/quote-detail.avif)

### Direkte Auftragserfassung ohne vorheriges Angebot

Alternativ zur Umwandlung eines Angebots können Sie unter **Auftrag → Auftrag** jederzeit direkt einen neuen Auftrag anlegen, Kunden und Lieferdatum wählen und die gewünschten Artikelpositionen erfassen:

![Formular „Neuer Auftrag“ zur direkten Anlage einer Bestellung ohne vorheriges Angebot](/docs/images/kb/mgmt/10-quotes-orders/order-new.avif)

## Aufträge verwalten, PDFs erzeugen und Kassen-Aufträge erkennen

In der Detailansicht eines Auftrags bündelt QuixPOS Mgmt alle weiteren Schritte:
- **Auftrags-PDF:** Erzeugt serverseitig ein druck- und versandfertiges Auftragsdokument (inkl. Barcodes und Anhängen).
- **Auslieferungen & Versand:** Über den Versanddialog kommissionieren und versenden Sie Teil- oder Gesamtmengen — siehe [Auslieferungen, Versandstatus, Bestandsbuchung und Storno](/docs/auslieferung-und-versandstatus).
- **Zahlungen:** Erfassen und überwachen Sie Zahlungseingänge (z. B. Banküberweisung, Barzahlung, EC-/Kreditkarte, PayPal) direkt am Auftrag — siehe [Konten verwalten sowie Zahlungen buchen und stornieren](/docs/zahlungen-und-konten).
- **Journal-Ansicht:** Zeigt alle zugehörigen Lager- und Zahlungsbuchungen direkt am Auftrag.
- **Auftragsliste vs. Auftragsdetails (API/KI):** Die Übersichtsabfrage `GET /order` liefert für hohe Geschwindigkeit kompakte Zusammenfassungszeilen (`OrderListItem` mit Positionen, Summen sowie Status-Flags `paid`, `shipped`, `delivered`, `paidTotal`, `shippedQuantity`) und lässt verknüpfte Detail-Listen (`payments`, `shipments`, `shippings`, `files`) gezielt weg; vollständige Einzelbelege samt verknüpften Zahlungen, Lieferscheinen, Sendungen und Dateien werden über `GET /order/{id}` geladen.
- **Synchronisierte Kassenbons & Webshop-Aufträge:** Belege, die auf einer gekoppelten Android-Kasse kassiert wurden, laufen automatisch als Aufträge ein (inkl. Kunden-, Zahlungs-, Positionsnotiz- und ggf. TSE-Metadaten) und fließen direkt in die [Statistiken](/docs/statistiken-und-auswertungen) ein. Reguläre Positionsnotizen der Android-Kasse (**Notiz - nicht auf dem Beleg**) werden dabei gezielt als `orderItems[].internalNote` übertragen, sodass sie im internen Feld `note` landen und niemals auf dem Auftrags-PDF erscheinen. Über denselben Sync-Endpunkt (`POST /v1/order`) können auch gekoppelte **Webshops** Bestellungen inklusive Versandfähigkeit je Position (`shippable`), Positionskommentar für das PDF (`orderItems[].note` → `manifestarticle.comment`), rein interner Positionsnotiz (`orderItems[].internalNote` bzw. `internal_note` → `manifestarticle.note`, niemals auf dem PDF gedruckt), deduplizierter Rechnungs- und Lieferadressen (ohne bestehende Standardadressen zu überschreiben), bis zu **5 PDF-/XML-Dateianhängen** pro Auftrag (max. `4 MiB` je Datei, per SHA-256 dedupliziert) sowie erweiterter Rückmeldungen (`?extended=1`) übertragen; exakte Wiederholungen (einschließlich identischer Positionsnotizen) werden idempotent übersprungen (wobei fehlende Adressen oder Anhänge nachgetragen werden), abweichende Kollisionen auf derselben externen Nummer erhalten sauber ein eindeutiges Suffix (z. B. `-001`).

![Auftrag mit erzeugtem Auftrags-PDF, Margenübersicht sowie offenen Bereichen für Lieferscheine und Zahlungen](/docs/images/kb/mgmt/10-quotes-orders/order-pdf-preview.avif)

![Auftrag nach gebuchtem Versand („Geliefert“), erfasster Zahlung und protokollierten Bestandsbuchungen im Journal](/docs/images/kb/mgmt/11-fulfillment-returns/order-detail-paid-and-shipped.avif)

## Löschschutz bei Angeboten und Aufträgen (`409`)

- Ein **Angebot** löst weder Lager- noch Zahlungsbuchungen aus und lässt sich regulär entfernen.
- Ein **Auftrag** kann **nicht gelöscht** werden (**HTTP `409`**), sobald bereits eine **Auslieferung (Shipment)** oder ein Eintrag im [Buchungsjournal](/docs/buchungsjournal-und-historie) (z. B. eine Zahlung oder Bestandsbuchung) darauf verweist. Korrekturen erfolgen in diesem Fall über [Kundenretouren](/docs/kundenretouren), Auslieferungs-Storno oder Zahlungsstorno.

## Verwandte Themen

- [KI-Assistent in der Praxis: Interaktionsbeispiele & Workflows](/docs/ki-praxisbeispiele-und-workflows) — Angebote und Marktpreisanalysen direkt im KI-Chat durchführen
- [Auslieferungen, Versandstatus, Bestandsbuchung und Storno](/docs/auslieferung-und-versandstatus) — Aufträge in einem oder zwei Schritten versenden und Bestände abbuchen
- [Konten verwalten sowie Zahlungen buchen und stornieren](/docs/zahlungen-und-konten) — Zahlungseingänge auf Aufträgen erfassen
- [Kundenretouren erfassen, einbuchen und erstatten](/docs/kundenretouren) — Rücksendungen und Gutschriften zu Aufträgen abwickeln
- [Kundenstamm, Adressen, Kontakte und Kundengruppen](/docs/verwaltung-kunden-und-kundengruppen) — Kunden anlegen und Adressen pflegen
- [Nummernkreise für Belege und Dokumente konfigurieren](/docs/nummernkreise) — Präfix und Zähler für Angebote (`quote`) und Aufträge (`order`)
- [Fehlerbehebung: Löschen, Bestandsbuchung und Versand blockiert (400/409)](/docs/verwaltung-loesch-und-buchungsfehler) — Hilfe bei gesperrtem Löschen oder Versand
