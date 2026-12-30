---
id: banking-fints-konten
title: Banking (FinTS 3.0): Bankkonten und Sparkasse-Zugänge einrichten
description: Dieses Dokument erklärt den Tab Einstellungen → Banking (Banking (FinTS)) in QuixPOS Mgmt (verfügbar ab Datenbankschema v44): wie Administratoren ein oder…
---

# Banking (FinTS 3.0): Bankkonten und Sparkasse-Zugänge einrichten

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument erklärt den Tab **Einstellungen → Banking** (**Banking (FinTS)**) in QuixPOS Mgmt (verfügbar ab Datenbankschema `v44`): wie Administratoren ein oder mehrere **FinTS 3.0 (PIN/TAN)**-Bankkonten (mit integrierten **Sparkasse-Vorlagen** für alle 16 Bundesländer oder benutzerdefinierter Bank-URL) einrichten, sicher per **AES-256-GCM** verschlüsselte Online-Banking-PINs speichern, TAN-Verfahren (`pushTAN 2.0`, `chipTAN`, `smsTAN`) und QuixPOS-Zahlungskonten verknüpfen sowie eingerichtete Bankkonten bearbeiten oder entfernen.

## Überblick, Rechte und Sicherheit

Unter **Einstellungen → Banking** hinterlegen Unternehmen ihre **FinTS 3.0 (PIN/TAN)**-Bankzugänge für den künftigen automatisierten Kontoumsatz-Abruf:

- **Mehrere Bankkonten pro Unternehmen:** Sie können beliebig viele FinTS-Konten je Mandant anlegen. Die Kombination aus **Bankleitzahl (BLZ)** und **Anmeldename / Legitimations-ID** muss pro Unternehmen eindeutig sein (bei Duplikat meldet der Server HTTP `409`).
- **Sichtbarkeit & Rollenrechte:** Alle Mitglieder des Unternehmens sehen die eingerichteten FinTS-Bankkonten samt Verbindungsstatus (ohne PIN). Das **Hinzufügen**, **Bearbeiten** und **Entfernen** ist ausschließlich **Administratoren** vorbehalten.
- **Verschlüsselte PIN-Speicherung:** Ihre Online-Banking-PIN wird auf dem Server **AES-256-GCM verschlüsselt** abgelegt (`companyfints`) und **niemals** wieder im Klartext über die API zurückgegeben.
- **Live-Synchronisation:** Änderungen an FinTS-Konten werden per Server-Sent Events (`fints`) sofort an alle geöffneten Browser-Sitzungen desselben Unternehmens übertragen.

## Neues FinTS-Bankkonto einrichten

Öffnen Sie den [Einstellungen-Dialog](/docs/einstellungen-dialog-und-rechte) und wählen Sie die Registerkarte **Banking**. Ist noch kein Konto angelegt, öffnet sich das Einrichtungsformular direkt (bei vorhandenen Konten klicken Sie oben rechts auf **`+ Bankkonto hinzufügen`**):

1. **Sparkasse-Vorlage (FinTS 3.0) wählen *(optional)*:** Wählen Sie Ihr Bundesland bzw. Institut (alle 16 deutschen Sparkassen-FinTS-3.0-Endpunkte von *Sparkasse Sachsen* über *Sparkasse Bayern* und *Berliner Sparkasse* bis *Haspa / Sparkasse Hamburg* und *Sparkasse Thüringen*). QuixPOS füllt automatisch die offizielle **FinTS 3.0 Server-URL** sowie — falls noch leer — eine passende **Bezeichnung** vor. Für Volksbanken, Raiffeisenbanken oder andere Kreditinstitute belassen Sie die Auswahl auf *Benutzerdefinierte Bank / URL*.
2. **IBAN & Bankleitzahl (BLZ) eingeben:**
   - **IBAN (optional):** Wird sofort gegen das internationale IBAN-Format und die Modulo-97-Prüfziffer validiert. Bei einer deutschen **`DE`-IBAN** übernimmt QuixPOS automatisch die 8-stellige **BLZ** (Stellen 5–12), sofern das BLZ-Feld noch leer ist.
   - **Bankleitzahl (BLZ) *(Pflichtfeld)*:** Exakt **8 Ziffern** (z. B. `85050300`).
3. **FinTS 3.0 Server-URL *(Pflichtfeld)*:** Gültige `https://`-Adresse des PIN/TAN-Endpunkts Ihrer Bank (max. 500 Zeichen, ohne eingebettete Benutzerdaten; für lokale Testumgebungen wird auch `http://localhost` / `http://127.0.0.1` akzeptiert).
4. **Anmeldename / Legitimations-ID & Online-Banking PIN *(Pflichtfelder)*:** Tragen Sie Ihre regulären Online-Banking-Zugangsdaten ein (das Auge-Symbol schaltet die PIN-Anzeige bei Bedarf kurz sichtbar).
5. **TAN-Verfahren & TAN-Medium *(optional)*:** Standardmäßig ist **`pushTAN 2.0 (921)`** vorausgewählt. Folgende Verfahren stehen direkt zur Auswahl:
   - `Automatisch erkennen (Standard)`
   - `pushTAN 2.0 (921)` · `pushTAN decoupled (922)`
   - `chipTAN-QR (913)` · `chipTAN optisch (911)` · `chipTAN-USB (912)` · `chipTAN manuell (910)`
   - `smsTAN (920)`
   Tragen Sie unter **TAN-Medium / Gerät** optional den Gerätenamen aus Ihrem Online-Banking ein (z. B. `S-pushTAN`).
6. **Zahlungskonto in QuixPOS & FinTS Produkt-ID *(optional)*:**
   - Unter **Zahlungskonto in QuixPOS** verknüpfen Sie das Bankkonto mit einem vorhandenen Finanzkonto aus [Konten & Zahlungen](/docs/zahlungen-und-konten) (z. B. `Sparkasse Geschäftskonto (transfer)`).
   - Unter **FinTS Produkt-ID** können Sie bei Bedarf eine eigene DK-Produkt-Registrierungsnummer hinterlegen.
7. Klicken Sie auf **`Bankkonto speichern`**.

![Einstellungen → Banking (FinTS): Einrichtungsformular mit gewählter Sparkasse-Vorlage, vorausgefüllter FinTS 3.0 Server-URL, BLZ, IBAN, pushTAN 2.0 und verknüpftem Zahlungskonto](/docs/images/kb/mgmt/kb-extra/settings-banking-setup.avif)

## Statuskarten, Bearbeiten und Entfernen

Jedes gespeicherte FinTS-Bankkonto erscheint als übersichtliche Karte mit BLZ, Anmeldename, formatierter IBAN, FinTS-URL, TAN-Verfahren/Medium, verknüpftem Zahlungskonto und Aktualisierungszeitpunkt:

- **Status-Abzeichen:**
  - **`Eingerichtet`** *(blau)* — Zugangsdaten sind gespeichert, noch nicht verifiziert.
  - **`Verbunden`** *(grün)* — Verbindung erfolgreich geprüft (`lastVerifiedAt`).
  - **`Fehler`** *(rot)* — Zeigt zusätzlich eine rote Fehlerbox **Letzter Verbindungsfehler** (`lastError`) direkt auf der Karte an.
- **Bearbeiten (`Bearbeiten`):** Öffnet das Formular direkt in der Karte. Lassen Sie das Feld **Neue Online-Banking PIN (optional)** leer, bleibt die bereits verschlüsselt gespeicherte PIN unverändert erhalten.
- **Entfernen (`Entfernen`):** Nach Bestätigung im Dialog **FinTS-Bankkonto entfernen?** werden der FinTS-Zugang und die verschlüsselt gespeicherte PIN unwiderruflich gelöscht.
- **Aktualisieren:** Das Kreis-Symbol oben rechts lädt die Kontenliste und den Verbindungsstatus neu.

![Einstellungen → Banking (FinTS): Gespeichertes Sparkasse-Geschäftskonto mit Status „Eingerichtet“, verknüpftem Zahlungskonto sowie Schaltflächen zum Bearbeiten, Entfernen und Hinzufügen weiterer Konten](/docs/images/kb/mgmt/kb-extra/settings-banking-connected.avif)

![Bestätigungsdialog „FinTS-Bankkonto entfernen?“ mit Hinweis auf das dauerhafte Löschen der verschlüsselt gespeicherten PIN](/docs/images/kb/mgmt/kb-extra/dialog-banking-delete-confirm.avif)

## Häufige Validierungs- und Fehlermeldungen

| Meldung / Code | Ursache | Lösung |
| :--- | :--- | :--- |
| *„Bitte geben Sie eine gültige 8-stellige Bankleitzahl (BLZ) ein.“* (`400`) | BLZ enthält weniger/mehr als 8 Ziffern oder Buchstaben | Genau 8 Ziffern eintragen (oder zuerst eine deutsche `DE`-IBAN eingeben, um die BLZ automatisch zu übernehmen). |
| *„Bitte geben Sie eine gültige FinTS 3.0 HTTPS-URL an.“* (`400`) | Protokoll ist kein `https://` oder URL enthält Benutzername/Passwort | Offizielle `https://`-FinTS-3.0-URL der Bank oder eine **Sparkasse-Vorlage** auswählen. |
| *„Bitte prüfen Sie die IBAN (Format und Prüfziffer ungültig).“* (`400`) | Zahlendreher in der IBAN oder fehlerhafte Prüfziffer | IBAN kontrollieren oder Feld leer lassen (optional). |
| **HTTP `409` (Duplikat)** | Für dieses Unternehmen existiert bereits ein FinTS-Konto mit derselben BLZ und demselben Anmeldenamen | Bestehendes Konto über **Bearbeiten** anpassen statt es doppelt anzulegen. |
| **Kein Formular / keine Bearbeiten-Buttons sichtbar** | Benutzerkonto hat nur die Rolle **Benutzer** (`user`) statt **Administrator** (`admin`) | Einen Unternehmens-Administrator bitten, das Bankkonto anzulegen oder Admin-Rechte zuzuweisen. |

## Verwandte Themen

- [Einstellungen-Dialog: Alle 15 Tabs und Sichtbarkeitsregeln](/docs/einstellungen-dialog-und-rechte) — Übersicht aller 15 Registerkarten und Admin-Rechte
- [Konten verwalten sowie Zahlungen buchen und stornieren](/docs/zahlungen-und-konten) — QuixPOS-Zahlungskonten, die mit einem FinTS-Bankkonto verknüpft werden können
- [Unternehmensdaten, Mandantenwechsel, Mitglieder und Auto-Einladung](/docs/unternehmen-und-mitglieder) — Administrator-Rechte im Tab `Mitglieder` vergeben
- [Datenbank-Betrieb: SQLite (Standard), MSSQL und Windows-Defender-Ausnahmen](/docs/datenbank-sqlite-und-mssql) — Automatische Schema-Migration (`v44`) für `companyfints`
- [Fehlerbehebung: Anmeldung, Passwort-Login und fehlende Einstellungs-Tabs](/docs/verwaltung-login-und-sichtbarkeit) — Warum Bearbeitungs-Schaltflächen nur für Administratoren sichtbar sind
