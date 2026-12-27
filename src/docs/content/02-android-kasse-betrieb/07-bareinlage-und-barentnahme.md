---
id: bareinlage-und-barentnahme
title: Bareinlagen und Barentnahmen (Kassenbewegungen)
description: Mit Einlage und Entnahme buchen Sie Bargeldbewegungen, die kein regulärer Warenverkauf sind — etwa das Einlegen von Wechselgeld am Morgen…
---

# Bareinlagen und Barentnahmen (Kassenbewegungen)

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> Mit **Einlage** und **Entnahme** buchen Sie Bargeldbewegungen, die kein regulärer Warenverkauf sind — etwa das Einlegen von Wechselgeld am Morgen, Bargeld-Abschöpfungen in den Tresor oder den Ausgleich einer Zähldifferenz beim Kassensturz. QuixPOS legt dafür einen eigenen, steuerfreien (`0%`) Kassenbewegungs-Beleg an, signiert ihn über die TSE, öffnet beim Bar-Abschluss automatisch die Kassenlade und weist Einlagen sowie Entnahmen im **Info**-Dialog und auf dem Z-Bon getrennt vom Warenumsatz aus.

## Wo Sie die Funktion finden / Voraussetzungen

Sie können eine Kassenbewegung über zwei Wege starten:

1. **Über den Tagesabschluss-Dialog (jederzeit im laufenden Betrieb):** Tippen Sie in der oberen App-Leiste auf das **Waage-Symbol** (**Tagesabschluss**) und wählen Sie dort **Entnahme** oder **Einlage**.
2. **Direkt aus dem Kassensturz („Kassenbestand bestätigen“):** Wenn der gezählte Bargeldbestand vor dem Tagesabschluss vom Soll-Bestand abweicht, bietet der Dialog automatisch die rote Schaltfläche **`Einlage (<Differenz>)`** (bei Überschuss) oder **`Entnahme (<Differenz>)`** (bei Fehlbetrag) an. Dabei wird der exakte Ausgleichsbetrag direkt auf dem neuen Beleg vorausgefüllt und Ihre bisherigen Zählwerte im Kassensturz bleiben erhalten.

![Dialog „Tagesabschluss“ mit den Schaltflächen „Entnahme“ und „Einlage“ zum Starten einer Kassenbewegung](/docs/images/kb/android/dialog-reconciliation.avif)

**Voraussetzungen:**

- Eine TSE muss konfiguriert und verbunden sein.
- Es darf aktuell **kein offener Beleg mit Positionen** aktiv sein (sonst erscheint **Zuerst den offenen Beleg schließen.**; ein leerer offener Beleg wird automatisch wiederverwendet).

## Bareinlage oder Barentnahme buchen

### Schritt 1: Kassenbewegung starten

Starten Sie **Einlage** oder **Entnahme** über den Dialog **Tagesabschluss** (oder direkt aus dem Kassensturz). Es öffnet sich ein neuer Beleg mit eigener Belegnummer, gestarteter TSE-Transaktion und dem Kopfvermerk **Einlage** bzw. **Entnahme**. Eine passende Position ist bereits angelegt:

- **Einlage:** Bezeichnung `Einlage`, Menge `+1`, Steuersatz `0%`, Betrag `0,00 €` (oder vorausgefüllter Differenzbetrag aus dem Kassensturz).
- **Entnahme:** Bezeichnung `Entnahme`, Menge `-1`, Steuersatz `0%`, Betrag `0,00 €` (oder vorausgefüllter Differenzbetrag aus dem Kassensturz).

![Offener Beleg für eine Bareinlage: Kopfvermerk „Einlage“, Position mit Menge +1 und deaktivierter SumUp-Kachel](/docs/images/kb/android/dialog-cash-deposit.avif)

![Offener Beleg für eine Barentnahme: Kopfvermerk „Entnahme“, Position mit Menge −1 und deaktivierter SumUp-Kachel](/docs/images/kb/android/dialog-cash-withdrawal.avif)

### Schritt 2: Betrag und optionalen Verwendungszweck festlegen

- Tippen Sie die Position an, um **Belegposition bearbeiten** zu öffnen.
- Geben Sie den Betrag am Ziffernblock (Cent-Shift-Modus) ein — bei einer Entnahme geben Sie den positiven Betrag ein, da die Menge bereits `-1` beträgt.
- Optional können Sie unter **Name auf dem Beleg** einen sprechenden Hinweis eintragen (z. B. `Wechselgeld Start` oder `Abschöpfung Bank`).
- Bestätigen Sie mit **Übernehmen**.

### Schritt 3: Buchung bar abschließen

- Tippen Sie unten rechts auf **Bar** (**Kassieren Bar**).
- Bei einer **Einlage** (positive Summe) ist **Gegeben** mit dem Einlagebetrag vorbelegt; bei einer **Entnahme** (negative Summe) ist **Gegeben** `0,00 €` und **Zurück** zeigt den entnommenen Betrag.
- Tippen Sie auf **Abschließen**. Bei konfiguriertem Bondrucker öffnet sich die Kassenschublade automatisch, die TSE schließt den Vorgang ab und Sie können den Beleg bei Bedarf ausdrucken.

## Auswirkungen auf Umsatz, Steuern, Sync und Kassenbestand

| Bereich | Verhalten bei Einlage / Entnahme |
| --- | --- |
| **Kassenbestand (Soll)** | **Einlage** erhöht den Kassenbestand, **Entnahme** vermindert ihn (`Kassenbestand = Alt + BAR Bruttoumsatz + Einlagen − Entnahmen`). |
| **Warenumsatz & MwSt.** | Kein Einfluss auf **Verkäufe**, **Retouren**, **Nettogesamt**, **Steuern** oder **Bruttogesamt** (immer `0%` Steuer). |
| **Tagesabschluss (Z-Bon) & Info** | Werden mit Anzahl und Gesamtsumme separat als **Einlagen (N)** und **Entnahmen (N)** ausgewiesen. |
| **TSE & S3-Sicherung** | Vollständige TSE-Signatur (Start & Abschluss) sowie automatischer Upload in die S3-Sicherung. |
| **Dashback-Auftragssync** | Reine Kassenbewegungen ohne Artikel werden nicht als Kundenauftrag an QuixPOS Mgmt übertragen (in **Belegdetails** als **Nicht relevant (keine Artikel)** gekennzeichnet). |

## Wichtige Regeln und typische Fehler

- **„Zuerst den offenen Beleg schließen.“:** Parken, stornieren oder kassieren Sie zuerst den aktuell geöffneten Verkaufsbeleg, bevor Sie eine Einlage oder Entnahme starten.
- **SumUp und „Summe glätten“ sind nicht verfügbar:** Bei Kassenbewegungs-Belegen sperrt QuixPOS bewusst sowohl **SumUp** (Kartenzahlung) als auch **Summe glätten**, da es sich um reine Bargeldbuchungen handelt.
- **Versehentlich gestartete Kassenbewegung abbrechen:** Solange Sie noch nicht über **Bar → Abschließen** gebucht haben, brechen Sie den Beleg einfach über **Storno** (1 Sekunde halten → **Tippen für Storno**) ab.
- **Entnahme wurde bereits versehentlich mit falschem Betrag abgeschlossen:** Bezahlte Belege lassen sich nicht mehr ändern. Gleichen Sie die Differenz sauber über eine gegenläufige **Einlage** bzw. **Entnahme** mit entsprechendem Hinweis im Namen aus.

## Verwandte Themen

- [Kassensturz (Zählprotokoll) und Tagesabschluss (Z-Bon)](/docs/kassensturz-und-tagesabschluss) — Automatische Differenzbuchung per **Einlage** / **Entnahme** beim Kassensturz und Darstellung auf dem Z-Bon
- [Barzahlung, Wechselgeld und Glatter Betrag](/docs/barzahlung-und-wechselgeld) — Bedienung des Dialogs **Kassieren Bar** und Öffnen der Kassenlade
- [Bon erstellen, Positionen bearbeiten und freie Artikel](/docs/bon-erstellen-und-bearbeiten) — Betrag und Bezeichnung der Kassenbewegungs-Position bearbeiten
- [Bon abbrechen, Storno und Retoure an der Kasse](/docs/storno-retoure-und-gutschrift) — Versehentlich begonnene Kassenbewegung stornieren
- [Konten verwalten sowie Zahlungen buchen und stornieren](/docs/zahlungen-und-konten) — Zahlungs- und Kontenverwaltung in QuixPOS Mgmt
