---
id: banking-fints-konten
title: Banking (FinTS 3.0): Bankzugänge, Kontenabruf, TAN-Freigabe und Umsätze
description: Dieses Dokument erklärt den kompletten Tab Einstellungen → Banking (Banking (FinTS)) in QuixPOS Mgmt (Datenbankschema v45): wie Administratoren FinTS 3.0…
---

# Banking (FinTS 3.0): Bankzugänge, Kontenabruf, TAN-Freigabe und Umsätze

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument erklärt den kompletten Tab **Einstellungen → Banking** (**Banking (FinTS)**) in QuixPOS Mgmt (Datenbankschema `v45`): wie Administratoren **FinTS 3.0 (PIN/TAN)**-Bankzugänge (mit integrierten **Sparkasse-Vorlagen** für alle 16 Bundesländer oder benutzerdefinierter Bank-URL) und AES-256-GCM verschlüsselten PINs einrichten, per **Kontenabruf** alle verfügbaren Bankkonten samt PSD2-**TAN-Freigabe** (`pushTAN 2.0` decoupled sowie manuelles `chipTAN`/`photoTAN`/`smsTAN`) ermitteln, Salden und **CAMT.052-/MT940-Umsätze** abrufen, erkannte Konten einzelnen QuixPOS-Zahlungskonten zuordnen und synchronisierte Bankumsätze im Tab **Synchronisierte Umsätze** filtern und mit QuixPOS-Zahlungen abgleichen.

## Überblick, Rechte und Sicherheit

Unter **Einstellungen → Banking** verwalten Unternehmen ihre **FinTS 3.0 (PIN/TAN)**-Bankzugänge sowie den automatisierten Konten-, Salden- und Umsatzabruf. Sobald mindestens ein Bankzugang angelegt ist, gliedert sich die Ansicht in zwei Registerkarten:

- **`Bankzugänge & Konten`:** Einrichtung und Verwaltung der FinTS-Bankzugänge, **Kontenabruf**, erkannte Bankkonten (z. B. Geschäftsgirokonto, Tagesgeld, Kreditkarte) samt Salden, Abruf-Schaltern und Zahlungskonto-Zuordnung.
- **`Synchronisierte Umsätze`:** Filter- und durchsuchbare Umsatzliste aller abgerufenen gebuchten und vorgemerkten Bankbewegungen inklusive direktem **Zahlungsabgleich** mit QuixPOS-Zahlungen.

Dabei gelten folgende Sicherheits- und Rechte-Regeln:

- **Mehrere Bankzugänge pro Unternehmen:** Sie können beliebig viele FinTS-Zugänge je Mandant anlegen. Die Kombination aus **Bankleitzahl (BLZ)** und **Anmeldename / Legitimations-ID** muss pro Unternehmen eindeutig sein (bei Duplikat meldet der Server HTTP `409`).
- **Sichtbarkeit & Rollenrechte:** Alle Mitglieder des Unternehmens sehen die eingerichteten FinTS-Bankzugänge, erkannten Konten, Salden und synchronisierten Umsätze (ohne PIN). Das **Hinzufügen**, **Bearbeiten**, **Entfernen**, **Konten abrufen**, **Umsätze abrufen** sowie der **Zahlungsabgleich** sind ausschließlich **Administratoren** vorbehalten.
- **Verschlüsselte PIN-Speicherung:** Ihre Online-Banking-PIN wird auf dem Server **AES-256-GCM verschlüsselt** abgelegt (`companyfints`) und **niemals** wieder im Klartext über die API zurückgegeben.
- **FinTS Produkt-ID (DK-Registrierung):** Für produktive Bankabrufe benötigt FinTS 3.0 eine registrierte Produkt-ID der Deutschen Kreditwirtschaft — entweder zentral auf dem Server (`FINTS_PRODUCT_ID` in `dashrust.env`) oder pro Bankzugang direkt im Feld **FinTS Produkt-ID**.
- **Live-Synchronisation:** Änderungen an FinTS-Zugängen, erkannten Konten und Umsätzen werden per Server-Sent Events (`fints`) sofort an alle geöffneten Browser-Sitzungen desselben Unternehmens übertragen.

## Schritt 1: Neuen FinTS-Bankzugang einrichten

Öffnen Sie den [Einstellungen-Dialog](/docs/einstellungen-dialog-und-rechte) und wählen Sie die Registerkarte **Banking**. Ist noch kein Zugang angelegt, öffnet sich das Einrichtungsformular direkt (bei vorhandenen Zugängen klicken Sie oben rechts auf **`+ Bankkonto hinzufügen`**):

1. **Sparkasse-Vorlage (FinTS 3.0) wählen *(optional)*:** Wählen Sie Ihr Bundesland bzw. Institut (alle 16 deutschen Sparkassen-FinTS-3.0-Endpunkte von *Sparkasse Sachsen* über *Sparkasse Bayern* und *Berliner Sparkasse* bis *Haspa / Sparkasse Hamburg* und *Sparkasse Thüringen*). QuixPOS füllt automatisch die offizielle **FinTS 3.0 Server-URL** sowie — falls noch leer — eine passende **Bezeichnung** vor. Für Volksbanken, Raiffeisenbanken (z. B. Atruvia) oder andere Kreditinstitute belassen Sie die Auswahl auf *Benutzerdefinierte Bank / URL*.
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
   - Unter **Zahlungskonto in QuixPOS** verknüpfen Sie den Bankzugang mit einem Standard-Finanzkonto aus [Auftrag → Konten](/docs/zahlungen-und-konten) (z. B. `Sparkasse Geschäftskonto (transfer)`), das für neu erkannte Bankkonten vorbelegt wird.
   - Unter **FinTS Produkt-ID** können Sie optional eine eigene DK-Produkt-Registrierungsnummer hinterlegen (überschreibt die serverweite `FINTS_PRODUCT_ID`).
7. Klicken Sie auf **`Bankkonto speichern`**.

![Einstellungen → Banking (FinTS): Einrichtungsformular mit gewählter Sparkasse-Vorlage, vorausgefüllter FinTS 3.0 Server-URL, BLZ, IBAN, pushTAN 2.0 und verknüpftem Zahlungskonto](/docs/images/kb/mgmt/kb-extra/settings-banking-setup.avif)

Nach dem Speichern erscheint der Bankzugang zunächst mit dem blauen Status **`Eingerichtet`** und einem Hinweis, über **`Konten abrufen`** alle zugehörigen Bankkonten zu ermitteln:

![Einstellungen → Banking (FinTS): Gespeicherter Sparkasse-Zugang mit Status „Eingerichtet“ vor dem ersten Kontenabruf](/docs/images/kb/mgmt/kb-extra/settings-banking-connected.avif)

## Schritt 2: Bankkonten ermitteln (`Konten abrufen`) & PSD2-TAN-Freigabe

Klicken Sie auf der Zugangskarte auf **`Konten abrufen`**. QuixPOS führt eine vollständige FinTS-3.0-Synchronisation (`HKSYN`) samt SEPA-Kontenabruf (`HIUPD` + `HKSPA`) durch, speichert die zugewiesene **Geräte-ID** (`systemId`) sowie die erkannten Bank-Fähigkeiten (z. B. **`CAMT.052`**, **`MT940`**, **`Saldenabruf`**, **`Geräte-ID aktiv`**) und legt alle über diesen Zugang verfügbaren Konten automatisch unter **Erkannte Bankkonten** an.

Verlangt Ihre Bank gemäß PSD2 eine **Starke Kundenauthentifizierung (SCA)**, öffnet QuixPOS automatisch den passenden Freigabedialog (mit laufendem Gültigkeits-Countdown, Standard `5:00` Minuten gemäß `FINTS_CHALLENGE_TTL_MS`):

- **Decoupled `pushTAN 2.0` (`HKTAN` v7) — Dialog „Freigabe in der Banking-App“:** Zeigt die Originalmeldung Ihrer Bank an, prüft den Freigabestatus automatisch alle **2,5 Sekunden** im Hintergrund und bietet zusätzlich die Schaltfläche **`Status jetzt prüfen`**. Sobald Sie den Auftrag in Ihrer Banking-App (z. B. *S-pushTAN*) freigegeben haben, schließt sich der Dialog automatisch und übernimmt die Daten.
- **Manuelle TAN (`chipTAN-QR`, `chipTAN optisch/USB/manuell`, `photoTAN`, `smsTAN`) — Dialog „TAN-Eingabe erforderlich“:** Zeigt die Bankmeldung (sowie ggf. einen Hinweis auf übermittelte HHD-UC-Flicker-/QR-Daten) und ein Eingabefeld **TAN-Code** für die erzeugte 6-stellige TAN samt **`TAN absenden`**.

![Dialog „Freigabe in der Banking-App“ bei decoupled pushTAN 2.0 mit Bankmeldung, Countdown (5:00), automatischer Statusprüfung und „Status jetzt prüfen“](/docs/images/kb/mgmt/kb-extra/dialog-banking-pushtan-challenge.avif)

![Dialog „TAN-Eingabe erforderlich“ bei chipTAN-QR mit HHD-UC-Hinweis, 6-stelligem TAN-Feld und „TAN absenden“](/docs/images/kb/mgmt/kb-extra/dialog-banking-manual-tan.avif)

## Schritt 3: Erkannte Bankkonten konfigurieren und Umsätze abrufen

Nach erfolgreicher Synchronisation wechselt das Status-Abzeichen des Zugangs auf grün (**`Verbunden`**), zeigt die **Erkannten Bank-Fähigkeiten** an und listet darunter jedes erkannte Bankkonto (z. B. *Geschäftsgirokonto*, *Tagesgeld Rücklage*, *Kreditkarte*) als eigene Zeile auf:

- **Auswahl per Schalter (`Synchronisieren`):** Aktivieren (**`Abruf aktiv`**) oder pausieren (**`Pausiert`**) Sie für jedes einzelne Bankkonto gezielt, ob es beim Umsatzabruf berücksichtigt werden soll.
- **Aktueller Saldo & Stand:** Zeigt den zuletzt per `HKSAL` bzw. Kontoauszug gemeldeten Kontostand (grün bei Guthaben, rot bei Soll) inklusive Saldendatum bzw. Abrufzeitpunkt.
- **QuixPOS Zahlungskonto:** Ordnen Sie jedem erkannten Bankkonto individuell das zugehörige Finanzkonto aus [Auftrag → Konten](/docs/zahlungen-und-konten) zu.
- **Abruf ab Datum:** Optionales festes Startdatum für den Umsatzabruf dieses Kontos. Bleibt das Feld leer, fragt QuixPOS beim ersten Abruf standardmäßig die letzten **30 Tage** ab und bei jedem Folgeabruf automatisch ab dem letzten Abrufzeitpunkt mit **3 Tagen Überlappung** (bereits gespeicherte Buchungen werden eindeutig dedupliziert).
- **Salden & Umsätze abrufen:**
  - Über **`Umsätze abrufen`** oben auf der Zugangskarte synchronisieren Sie alle aktivierten Konten dieses Zugangs auf einmal.
  - Über **`Abrufen`** direkt in einer Kontozeile rufen Sie gezielt nur dieses einzelne Konto ab.
  - Technisch bevorzugt QuixPOS das moderne ISO-20022-Format **CAMT.052** (`HKCAZ`) und fällt automatisch auf **MT940** (`HKKAZ`) zurück, falls die Bank kein CAMT.052 anbietet; mehrseitige Auszüge werden per Aufsetzpunkt automatisch vollständig nachgeladen (bis zu 20 Seiten).
- **Direktsprung & Entfernen:** Ein Klick auf **`Umsätze`** wechselt direkt in den Tab **Synchronisierte Umsätze**, vorgefiltert auf genau dieses Bankkonto. Über das Papierkorb-Symbol entfernen Sie ein einzelnes erkanntes Bankkonto (inklusive dessen synchronisierter Umsätze) aus der Synchronisationsliste.

![Einstellungen → Banking (FinTS): Verbundener Sparkasse-Zugang mit erkannten Bank-Fähigkeiten, erkannten Konten (Geschäftsgirokonto & Tagesgeld), Salden, Zahlungskonto-Zuordnung, Startdatum und Erfolgs-Toast nach Umsatzabruf](/docs/images/kb/mgmt/kb-extra/settings-banking-upstream-accounts.avif)

## Schritt 4: Synchronisierte Umsätze filtern und mit Zahlungen abgleichen

Im zweiten Tab **`Synchronisierte Umsätze`** sehen Sie alle abgerufenen Kontobewegungen zentral in einer durchsuchbaren Tabelle:

- **Filterleiste:** Filtern Sie nach **Bankkonto**, **Buchungsstatus** (`Alle`, `Gebucht`, `Vorgemerkt`), **Abgleich** (`Alle`, `Offen`, `Zugeordnet`), Volltext-**Suche** (Empfänger/Auftraggeber, Verwendungszweck, IBAN oder SEPA-End-to-End-Referenz `EREF`) sowie Zeitraum (**Von** / **Bis**) → **`Filtern`** bzw. **`Zurücksetzen`**.
- **Status-Zusammenfassung:** Kompakte Zähler-Chips oben über der Tabelle zeigen die Gesamtzahl sowie auf der aktuellen Seite die Anzahl **gebucht**, **vorgemerkt** und **zugeordnet** an; größere Listen werden seitenweise (`Zurück` / `Weiter`) geblättert.
- **Tabelleninhalte:** Buchungsdatum (plus Valuta und Quellformat `CAMT.052` / `MT940`), Gegenpartei mit IBAN, Verwendungszweck, Buchungstext, `EREF` und Kontoname, Buchungsstatus (**`Gebucht`** grün / **`Vorgemerkt`** orange), vorzeichenbehafteter Betrag (Eingänge grün `+`, Ausgänge rot `−`) sowie die Spalte **Zahlungsabgleich**.

![Tab „Synchronisierte Umsätze“ mit Filterleiste, Zähler-Chips, gebuchten und vorgemerkten CAMT.052-Bankumsätzen sowie Abgleichsstatus](/docs/images/kb/mgmt/kb-extra/settings-banking-transactions.avif)

- **Zahlungsabgleich für Administratoren:**
  1. Klicken Sie bei einem offenen Bankumsatz in der Spalte **Zahlungsabgleich** auf **`Zuordnen`**.
  2. Tragen Sie die zugehörige **Zahlungs-ID** aus QuixPOS ein und bestätigen Sie mit **`OK`** (oder brechen Sie mit **`Abbr.`** ab).
  3. Zugeordnete Umsätze erscheinen als Chip **`Zahlung #<ID>`** und lassen sich über das Entkoppeln-Symbol daneben jederzeit wieder lösen.

![Inline-Zahlungsabgleich an einem synchronisierten Bankumsatz mit Eingabefeld für die QuixPOS Zahlungs-ID](/docs/images/kb/mgmt/kb-extra/settings-banking-transactions-reconcile.avif)

## Statuskarten, Bearbeiten, Fehleranzeige und Entfernen

Jeder Bankzugang zeigt jederzeit seinen aktuellen Verbindungszustand direkt über das Status-Abzeichen an:

- **`Eingerichtet`** *(blau)* — Zugangsdaten sind gespeichert, noch nicht verifiziert.
- **`Verbunden`** *(grün)* — Verbindung erfolgreich geprüft (`Zuletzt verifiziert`).
- **`Fehler`** *(rot)* — Zeigt eine rote Fehlerbox **Letzter Verbindungsfehler** (`lastError`) mit der genauen Bank-Rückmeldung (z. B. `9931: PIN ist ungültig`) direkt auf der Karte an.
- **Bearbeiten (`Bearbeiten`):** Öffnet das Formular direkt in der Karte. Lassen Sie das Feld **Neue Online-Banking PIN (optional)** leer, bleibt die bereits verschlüsselt gespeicherte PIN unverändert erhalten.
- **Entfernen (`Entfernen`):** Nach Bestätigung im Dialog **FinTS-Bankkonto entfernen?** werden der FinTS-Zugang, die verschlüsselt gespeicherte PIN sowie alle zugehörigen erkannten Konten und synchronisierten Umsätze unwiderruflich gelöscht.

![Fehlerzustand an einem FinTS-Bankzugang: rotes Abzeichen „Fehler“, Fehlerbox „Letzter Verbindungsfehler“ mit Bank-Rückmeldung (9931) und Fehler-Toast](/docs/images/kb/mgmt/kb-extra/settings-banking-error.avif)

![Bestätigungsdialog „FinTS-Bankkonto entfernen?“ mit Hinweis auf das dauerhafte Löschen von verschlüsselter PIN, erkannten Konten und Umsätzen](/docs/images/kb/mgmt/kb-extra/dialog-banking-delete-confirm.avif)

## Häufige Validierungs- und Fehlermeldungen

| Meldung / Code | Ursache | Lösung |
| :--- | :--- | :--- |
| *„Bitte geben Sie eine gültige 8-stellige Bankleitzahl (BLZ) ein.“* (`400`) | BLZ enthält weniger/mehr als 8 Ziffern oder Buchstaben | Genau 8 Ziffern eintragen (oder zuerst eine deutsche `DE`-IBAN eingeben, um die BLZ automatisch zu übernehmen). |
| *„Bitte geben Sie eine gültige FinTS 3.0 HTTPS-URL an.“* (`400`) | Protokoll ist kein `https://` oder URL enthält Benutzername/Passwort | Offizielle `https://`-FinTS-3.0-URL der Bank oder eine **Sparkasse-Vorlage** auswählen. |
| *„Bitte prüfen Sie die IBAN (Format und Prüfziffer ungültig).“* (`400`) | Zahlendreher in der IBAN oder fehlerhafte Prüfziffer | IBAN kontrollieren oder Feld leer lassen (optional). |
| **HTTP `409` (Duplikat)** | Für dieses Unternehmen existiert bereits ein FinTS-Zugang mit derselben BLZ und demselben Anmeldenamen | Bestehenden Zugang über **Bearbeiten** anpassen statt ihn doppelt anzulegen. |
| **`FinTS productId is not configured`** | Weder am Zugang noch serverweit (`FINTS_PRODUCT_ID`) ist eine DK-Produkt-ID hinterlegt | DK-Produkt-Registrierungsnummer im Feld **FinTS Produkt-ID** am Zugang oder in `dashrust.env` eintragen. |
| **`9931: PIN ist ungültig`** / Bank-Rückmeldung unter **Letzter Verbindungsfehler** | Falsche Online-Banking-PIN, falscher Anmeldename oder gesperrter Zugang | Zugangsdaten über **Bearbeiten** korrigieren (Achtung: nach wiederholten Fehlversuchen sperren Banken den Online-Banking-Zugang). |
| **TAN-Freigabe abgelaufen** | Das Zeitfenster (`FINTS_CHALLENGE_TTL_MS`, Standard 5 Minuten) wurde überschritten | Dialog schließen und **Konten abrufen** bzw. **Umsätze abrufen** erneut starten. |
| **Kein Formular / keine Bearbeiten-Buttons sichtbar** | Benutzerkonto hat nur die Rolle **Benutzer** (`user`) statt **Administrator** (`admin`) | Einen Unternehmens-Administrator bitten, den Bankzugang zu verwalten oder Admin-Rechte zuzuweisen. |

## Verwandte Themen

- [Einstellungen-Dialog: Alle 15 Tabs und Sichtbarkeitsregeln](/docs/einstellungen-dialog-und-rechte) — Übersicht aller 15 Registerkarten und Admin-Rechte
- [Konten verwalten sowie Zahlungen buchen und stornieren](/docs/zahlungen-und-konten) — QuixPOS-Zahlungskonten unter `Auftrag → Konten` pflegen, zusammenführen und mit FinTS-Konten verknüpfen
- [Unternehmensdaten, Mandantenwechsel, Mitglieder und Auto-Einladung](/docs/unternehmen-und-mitglieder) — Administrator-Rechte im Tab `Mitglieder` vergeben
- [Konfigurationsdatei dashrust.env und wichtige Server-Parameter](/docs/konfiguration-dashrust-env) — Server-Parameter `FINTS_PRODUCT_ID`, `FINTS_PRODUCT_VERSION`, `FINTS_REQUEST_TIMEOUT_MS` und `FINTS_CHALLENGE_TTL_MS`
- [Datenbank-Betrieb: SQLite (Standard), MSSQL und Windows-Defender-Ausnahmen](/docs/datenbank-sqlite-und-mssql) — Automatische Schema-Migration (`v45`) für `companyfints`, `companyfintsaccount` und `fintstransaction`
- [Fehlerbehebung: Anmeldung, Passwort-Login und fehlende Einstellungs-Tabs](/docs/verwaltung-login-und-sichtbarkeit) — Warum Bearbeitungs-Schaltflächen nur für Administratoren sichtbar sind
