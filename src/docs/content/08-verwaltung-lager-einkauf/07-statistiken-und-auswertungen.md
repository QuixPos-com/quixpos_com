---
id: statistiken-und-auswertungen
title: Statistiken und Umsatzauswertungen
description: Dieses Dokument beschreibt die Umsatz- und Verkaufsauswertungen unter Infos → Statistik (sowie die artikelbezogene Statistik im Tab Stats).
---

# Statistiken und Umsatzauswertungen

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument beschreibt die Umsatz- und Verkaufsauswertungen unter **Infos → Statistik** (sowie die artikelbezogene Statistik im Tab **Stats**). Sie erfahren, welche Zeiträume und Balkendiagramme angezeigt werden, wie Sie nach einzelnen POS-Terminals filtern, Top-Artikel und Top-Kategorien auswerten und den Auswertungszeitraum monats- oder jahresweise in die Vergangenheit verschieben.

## Wo Sie die Statistiken finden

- **Unternehmensweite Auswertung:** Öffnen Sie im Hauptmenü **Infos → Statistik**.
- **Einzelartikel-Auswertung:** Öffnen Sie einen Artikel und wechseln Sie in die Registerkarte **Stats** (zeigt Netto-Umsatz, verkaufte Menge und Lagerbestand in 1-Tages- bzw. 1-Monats-Auflösung über ein Jahr).

## Filterleiste: Zeitraum verschieben und nach POS-Terminal filtern

Im oberen Bereich von **Infos → Statistik** stehen zwei zentrale Filter zur Verfügung:

1. **Zeitraum-Versatz (Monate / Jahre zurück):**
   - Im Gegensatz zu den Listenansichten unter *Journal* und *Logbuch* verschiebt der Zeitregler in den Statistiken das **gesamte Berichts-Fenster** um die gewählte Anzahl Monate/Jahre in die Vergangenheit (`0` = aktueller Zeitraum bis heute, `-1` = komplettes Fenster um 1 Monat zurückverschoben; zulässig bis `1.200` Monate).
   - Jede Kachel zeigt oben genau den abgefragten Datumsbereich samt Zeitzone an.
2. **POS-Terminal-Filter (`Alle Terminals`):**
   - Sobald POS-Terminals im Unternehmen existieren, können Sie über das Dropdown neben dem Zeitregler zwischen **Alle Terminals** (Gesamtunternehmen inkl. Kassen und Aufträgen) oder einem **einzelnen POS-Terminal** wählen, um gezielt die Umsätze einer einzelnen Kasse auszuwerten.

![Infos → Statistik: Top-Artikel, Top-Kategorien und Umsatzdiagramme mit Zeitraum- und POS-Terminal-Filter](/docs/images/kb/mgmt/12-infos-stats/infos-statistics.avif)

## Enthaltene Auswertungs-Kacheln unter `Infos → Statistik`

| Kachel | Inhalt & Details |
| :--- | :--- |
| **Top-Artikel** | Rangliste der umsatzstärksten Artikel im gewählten Monatsfenster mit Rang, Artikelname, verkaufter Menge und Netto-Umsatz (Klick öffnet direkt den Artikel). |
| **Top-Kategorien · 1 Monat** | Rangliste der umsatzstärksten Kategorien mit visuellem Balken-Anteil, Verkaufsmenge und Netto-Umsatz (Klick springt direkt in die Kategorie unter `Artikel → Kategorieen`). |
| **1 Monat · 30 Minuten** | Netto-Umsatz-Verteilung im 30-Minuten-Takt über einen Monat (ideal zur Analyse von Stoßzeiten im Ladenbetrieb). |
| **7 Tage · 1 Stunde** | Stündliche Netto-Umsätze der letzten 7 Tage (zeigt detailliert den Tagesverlauf pro Wochentag). |
| **1 Jahr · 1 Tag** | Tägliche Netto-Umsätze über ein komplettes Jahr. |
| **7 Jahre · 1 Monat** | Monatliche Netto-Umsätze über bis zu 7 Jahre (für langfristige Saison- und Jahresvergleiche). |

## Ablesen der Werte in den Diagrammen

- Fahren Sie mit der Maus (oder tippen Sie auf dem Tablet) auf einen beliebigen Balken eines Umsatzdiagramms, zeigt der Tooltip exakt die **Anzahl der Verkäufe** sowie den **Netto-Umsatz in Euro** für diesen Zeitabschnitt an.
- **Wichtige Berechnungsgrundlage:** Alle Umsatzbeträge in den Statistiken sind **Netto-Umsätze** (ohne Mehrwertsteuer), damit unterschiedliche Steuersätze (z. B. 7 % und 19 %) sauber vergleichbar bleiben. Die gerundeten Balkenwerte werden über das Höchstzahlverfahren (Largest-Remainder-Rundung) auf den Gesamt-Netto-Umsatz (`totalNet`) abgestimmt, sodass die Summe aller Balken stets centgenau dem Gesamtwert entspricht.

## Einzelartikel-Auswertung im Artikel-Tab `Stats`

Für die gezielte Entwicklung eines einzelnen Produkts öffnen Sie den Artikel in QuixPOS Mgmt und wechseln auf die Registerkarte **Stats**. Dort sehen Sie den zeitlichen Verlauf von Netto-Umsatz, verkaufter Menge und Lagerbestand in Tages- bzw. Monatsauflösung direkt am Artikel:

![Einzelartikel-Statistik im Artikel-Tab „Stats“ mit Netto-Umsatz, Verkaufsmenge und Bestandsverlauf](/docs/images/kb/mgmt/12-infos-stats/article-tab-stats-populated.avif)

## Verwandte Themen

- [Buchungsjournal (Ledger), Artikel-Historie und globales Logbuch](/docs/buchungsjournal-und-historie) — Einzelne Buchungen und Änderungen unter `Infos` prüfen
- [POS-Terminals anlegen, koppeln, Kategorien freigeben und entkoppeln](/docs/pos-terminals-verwalten) — Kassen anlegen, die im Terminal-Filter erscheinen
- [Kassensturz (Zählprotokoll) und Tagesabschluss (Z-Bon)](/docs/kassensturz-und-tagesabschluss) — Kassenseitige Tagesumsätze und Z-Berichte auf dem Android-Tablet
- [Applets, Skills und geplante Assistenten-Timer](/docs/applets-skills-und-timer) — Vorgefertigtes Monatsumsatz-Applet (`order-revenue-by-month`) für eigene Auswertungen
- [Angebote erstellen und in Aufträge/Bestellungen umwandeln](/docs/angebote-und-auftraege) — Wie Kassen- und Backoffice-Aufträge entstehen
