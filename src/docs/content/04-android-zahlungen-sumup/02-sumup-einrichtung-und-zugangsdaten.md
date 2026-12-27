---
id: sumup-einrichtung-und-zugangsdaten
title: SumUp einrichten: Zugangsdaten, API-Key und Webhooks
description: Unter Einstellungen → SumUp richten Sie die Kartenzahlung für Solo (mit 8-stelligem Händlercode, API-Schlüssel sup_sk_…, optionaler HTTPS-Webhook-URL und…
---

# SumUp einrichten: Zugangsdaten, API-Key und Webhooks

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> Unter **Einstellungen → SumUp** richten Sie die Kartenzahlung für **Solo** (mit 8-stelligem **Händlercode**, **API-Schlüssel** `sup_sk_…`, optionaler HTTPS-**Webhook**-URL und optionalen AWS-**IoT-Webhooks** per 1-Scan-QR aus dem AWS Manager) oder für **Lite/Air** (direkte Anmeldung per **Bei SumUp-SDK anmelden** ohne API-Key) ein. Dieses Dokument erklärt alle Eingabefelder, exakten Validierungsregeln, das Inline-Speichern, das sichere Trennen sowie die Übertragung der SumUp-Konfiguration per Einstellungen-QR.

## Wo Sie die Funktion finden und welche Voraussetzungen gelten

Öffnen Sie in der QuixPOS Android-App **Einstellungen → SumUp** (oder tippen Sie in der Kassen-App-Leiste auf das Kreditkarten-Symbol und anschließend auf das Zahnrad-Symbol). Ist unter [Admin-Schutz und PIN-Sperre](/docs/admin-schutz-und-pin) die Option **Admin-Rechte erforderlich für → Einstellungen** aktiviert, entsperren Sie zunächst den Administrator-Modus mit Ihrer Admin-PIN.

Welche Daten Sie vorab bereithalten sollten:

- **Für SumUp Solo**: Ihren **Händlercode** (8 Zeichen) und einen **API-Schlüssel** (`sup_sk_…`) aus dem SumUp-Entwicklerportal. Optional für Echtzeit-Webhooks: den QR-Code aus dem **[AWS Manager](https://github.com/sebseb7/awsManager/releases)** (`IoT Webhooks -> POS Keys & QR`) oder die einzelnen AWS-IoT-Zugangsdaten.
- **Für SumUp Lite/Air**: Die Zugangsdaten Ihres SumUp-Händlerkontos (E-Mail und Passwort) für die Anmeldung direkt auf dem Android-Gerät. Händlercode und API-Schlüssel sind hier nicht erforderlich.

## Variante 1: SumUp Solo einrichten (Cloud-API)

1. Wählen Sie unter **Kartenzahlung** den Eintrag **Solo**.
2. Geben Sie den **Händlercode** ein (genau 8 Buchstaben oder Ziffern; Kleinbuchstaben werden automatisch in Großbuchstaben umgewandelt, Sonderzeichen entfernt).
3. Geben Sie den **API-Schlüssel** ein (beginnt mit `sup_sk_`).
4. Optional: Tragen Sie unter **Webhook** eine HTTPS-URL ein oder richten Sie die **IoT-Webhooks** ein (siehe nächster Abschnitt).
5. Tippen Sie auf **Speichern**.

QuixPOS prüft Ihre Angaben sofort live gegen die SumUp-Cloud-API. Erst wenn Händlercode und API-Schlüssel von SumUp akzeptiert wurden, wird das Konto als verbunden gespeichert, der Modus **Solo** aktiviert und die Liste der gekoppelten [Kartenterminals](/docs/sumup-lesegeraete-verwalten) geladen.

Im verbundenen Zustand zeigt die Zusammenfassung den **Händlercode**, den maskierten **API-Schlüssel** (erste 8 Zeichen, Punkte und letzte 4 Zeichen), die konfigurierte **Webhook**-URL sowie die wichtigsten IoT-Werte.

![Einstellungen → SumUp vor dem Verbinden: Eingabefelder für Händlercode, API-Schlüssel, Webhook und AWS-IoT-Zugangsdaten](/docs/images/kb/android/settings-sumup.avif)

![Einstellungen → SumUp nach erfolgreicher Solo-Verbindung: Zusammenfassung mit Händlercode, maskiertem API-Schlüssel und Bereich „IoT-Webhooks“](/docs/images/kb/android/settings-sumup-solo-connected.avif)

> **Zugangsdaten später ändern:** Um Händlercode oder API-Schlüssel zu ändern, tippen Sie unten auf **Konto trennen**. Dadurch wird nur die aktive Verbindung aufgehoben und das ausgewählte Primärterminal geleert — die zuvor eingetragenen Felder (Händlercode, API-Schlüssel, Webhook und IoT-Werte) bleiben vorbefüllt erhalten, sodass Sie gezielt einzelne Werte anpassen und erneut auf **Speichern** tippen können.

## Optionale Echtzeit-Webhooks (HTTPS-Webhook & AWS IoT Core MQTT)

Im Solo-Modus fragt QuixPOS laufende Kartenzahlungen standardmäßig alle **2 Sekunden** über die SumUp-Cloud ab. Um Zahlungsbestätigungen noch schneller und ohne unnötige Wartezeit zu erhalten, können Sie zusätzlich Echtzeit-Webhooks über **AWS IoT Core MQTT** (`wss://:443` mit AWS-SigV4-Authentifizierung) konfigurieren. Beide Verfahren laufen bei jeder Zahlung parallel — die schnellere Antwort schließt den Checkout ab.

### Schnell-Einrichtung mit 1-Scan-QR („Aus AWS Manager scannen“)

1. Öffnen Sie im **[AWS Manager](https://github.com/sebseb7/awsManager/releases)** den Bereich `IoT Webhooks -> POS Keys & QR` und lassen Sie den Pos420-QR-Code anzeigen.
2. Tippen Sie in QuixPOS unter **Einstellungen → SumUp → IoT-Webhooks** auf **Aus AWS Manager scannen**.
3. Richten Sie die Kamera auf den QR-Code (im Web oder falls kein direkter Kamerascan genutzt wird, öffnet sich der Dialog **AWS Manager IoT-Webhook-QR scannen**, der auch den Datei-Import unterstützt).
4. QuixPOS übernimmt automatisch **Webhook**, **IoT-Endpunkt**, **AWS-Region**, **MQTT-Topic**, **Client-ID-Präfix**, **IAM Access Key ID** und **IAM Secret Access Key**, speichert sofort und startet den SumUp-Dienst neu (Meldung: „IoT-Webhook-Einstellungen aus AWS Manager übernommen“).

![Dialog „AWS Manager IoT-Webhook-QR scannen“ mit Kamerascanner und optionalem Datei-Import („Oder Datei“)](/docs/images/kb/android/dialog-sumup-aws-qr-scan.avif)

### Manuelle Eingabe und Inline-Speichern

Alle Webhook- und IoT-Felder lassen sich auch einzeln von Hand eintragen und — sowohl vor als auch nach dem Verbinden — jeweils direkt über das feldbezogene Inline-**Speichern** übernehmen (Meldung: „IoT-Einstellungen gespeichert“). Die IoT-Gruppe ist insgesamt optional; sobald jedoch **mindestens ein** IoT-Feld gesetzt ist, müssen **IoT-Endpunkt**, **MQTT-Topic**, **IAM Access Key ID** und **IAM Secret Access Key** vollständig und gültig ausgefüllt sein.

### Übersicht aller Felder und Validierungsregeln (Solo & IoT)

| Feld | Pflicht? | Format / Validierungsregel | Standard / Verhalten |
| --- | --- | --- | --- |
| **Händlercode** | Ja (Solo) | Genau 8 Buchstaben oder Ziffern (`A–Z`, `0–9`) | Automatisch Großbuchstaben, max. 8 Zeichen |
| **API-Schlüssel** | Ja (Solo) | Muss mit `sup_sk_` beginnen | Im verbundenen Zustand maskiert angezeigt |
| **Webhook** | Optional | Gültige `https://`-URL (kein `http://`) | Wird beim Solo-Checkout als `return_url` an SumUp gesendet |
| **IoT-Endpunkt** | Pflicht bei IoT | Gültiger AWS-IoT-Hostname `*.iot.<region>.amazonaws.com` (z. B. `xxxxx-ats.iot.eu-central-1.amazonaws.com`) | Protokoll, Port und Pfad werden automatisch bereinigt |
| **AWS-Region** | Optional bei IoT | AWS-Regionsformat (z. B. `eu-central-1`) | Bleibt das Feld leer, automatisch aus dem IoT-Endpunkt abgeleitet (Fallback: `eu-central-1`) |
| **MQTT-Topic** | Pflicht bei IoT | Max. 256 Zeichen, keine Leerzeichen, keine Wildcards (`+`, `#`), kein führender oder abschließender `/` (z. B. `pos420/webhooks/berlin-mitte`) | QuixPOS abonniert dieses Topic mit QoS 1 |
| **Client-ID-Präfix** | Optional bei IoT | Frei wählbares Präfix (z. B. `pos-berlin-mitte`) | Falls leer: aus letztem Topic-Segment (`pos-<Kanal>`) bzw. Händlercode abgeleitet. Jedes Terminal hängt automatisch seine eigene zufällige Geräte-ID an (`<Präfix>-<Geräte-ID>`), sodass mehrere Kassen derselben Filiale parallel verbunden bleiben |
| **IAM Access Key ID** | Pflicht bei IoT | Beginnt mit `AKIA` (oder `ASIA`), gefolgt von 12–124 Großbuchstaben/Ziffern | Eingeschränkter `/iot-webhook-users/`-Schlüssel |
| **IAM Secret Access Key** | Pflicht bei IoT | Mindestens 16 Zeichen, keine Leerzeichen | Maskierte Eingabe; eingeschränkter Subscribe-Only-Schlüssel |

> **Netzwerk-Hinweis für Administratoren:** Die MQTT-Verbindung arbeitet über verschlüsselte WebSockets auf Standard-HTTPS-Port **443** (`wss://<Endpunkt>:443/mqtt`) mit 45 s Keepalive, 15 s Verbindungs-Timeout und automatischer Neuverbindung alle 5 Sekunden mit frisch signierter SigV4-URL. In typischen Firmen-Firewalls sind daher keine zusätzlichen Sonderports freizugeben. Den Live-Status der Verbindung prüfen Sie jederzeit im [SumUp-Statusdialog](/docs/sumup-lesegeraete-verwalten).

## Variante 2: SumUp Lite/Air einrichten (Android-Merchant-SDK)

1. Wählen Sie unter **Einstellungen → SumUp → Kartenzahlung** den Eintrag **Lite/Air**.
2. Prüfen Sie die Statuszeile unterhalb der Beschreibung: Sie zeigt `SDK angemeldet` / `SDK nicht angemeldet` sowie `Terminal verbunden` / `Kein Terminal verbunden`.
3. Tippen Sie auf **Bei SumUp-SDK anmelden** (Hinweis: „SumUp-Anmeldung geöffnet — bitte am Gerät anmelden“).
4. Melden Sie sich im eingeblendeten SumUp-Anmeldefenster mit Ihrem SumUp-Konto an.
5. Nach erfolgreicher Anmeldung aktiviert QuixPOS automatisch den Modus **Lite/Air** („SDK angemeldet“), zeigt den erkannten **Händlercode** an und blendet **Kartenterminal-Einstellungen** sowie **Vom SumUp-SDK abmelden** ein.
6. Koppeln Sie anschließend Ihr Bluetooth-Lesegerät über **Kartenterminal-Einstellungen** (Details unter [SumUp-Lesegeräte koppeln, auswählen und verwalten](/docs/sumup-lesegeraete-verwalten)).

![Einstellungen → SumUp im Modus „Lite/Air“ mit SDK-Statuszeile, Anmeldung über „Bei SumUp-SDK anmelden“ und „Konto trennen“](/docs/images/kb/android/settings-sumup-lite.avif)

War das SumUp-SDK auf dem Gerät bereits angemeldet, **Lite/Air** aber noch nicht als aktive Variante gespeichert, genügt ein Tipp auf **Lite/Air aktivieren** („SumUp Lite/Air aktiviert“). Mit **Vom SumUp-SDK abmelden** melden Sie das Händlerkonto wieder vom Gerät ab; **Konto trennen** deaktiviert die SumUp-Anbindung in QuixPOS.

## SumUp-Einstellungen auf weitere Kassen übertragen (Einstellungen-QR)

Über [Einstellungen per QR-Code oder Datei exportieren und importieren](/docs/einstellungen-import-export-qr) können Sie die Gruppe **SumUp** bequem auf weitere Tablets übertragen. Dabei gelten zwei wichtige Besonderheiten:

- **Enthaltene Felder**: Händlercode, API-Schlüssel, ausgewählte Leser-ID, Webhook-URL sowie alle AWS-IoT-Einstellungen (Endpunkt, Region, Topic, Client-ID-Präfix, Access Key und Secret Key). Behandeln Sie den QR-Code vertraulich, da er API- und IAM-Schlüssel enthält.
- **Geräte-Isolation bleibt erhalten**: Die lokale IoT-Geräte-ID wird bewusst **nicht** mitexportiert — jedes importierende Terminal erzeugt eine eigene zufällige Geräte-ID als Suffix, damit es zu keinen MQTT-Client-ID-Kollisionen kommt. Prüfen Sie nach dem Import unter **Einstellungen → SumUp**, ob die gewünschte Variante aktiv ist, und koppeln Sie bei Bedarf das eigene Solo-Terminal dieser Kasse.

## Wichtige Regeln und typische Fehler

| Fehlermeldung / Symptom | Ursache | Lösung |
| --- | --- | --- |
| **Der Händlercode muss genau 8 Buchstaben oder Ziffern haben** | Zu kurzer, zu langer oder fehlerhafter Händlercode. | Den exakten 8-stelligen Händlercode aus dem SumUp-Konto ohne Leer- oder Sonderzeichen eingeben. |
| **Der API-Schlüssel muss mit sup_sk_ beginnen** | Es wurde ein anderer Schlüsseltyp (z. B. Public Key oder OAuth-Client) eingefügt. | Einen Secret API Key (`sup_sk_…`) im SumUp-Entwicklerportal erstellen und vollständig kopieren. |
| **SumUp-Konto konnte nicht verbunden werden** / HTTP 401/403 | Händlercode und API-Schlüssel passen nicht zusammen, der Schlüssel ist abgelaufen oder hat fehlende Berechtigungen. | API-Schlüssel im SumUp-Portal prüfen (Live vs. Sandbox nicht mischen!) und Internetverbindung testen. |
| **Gültige https://-URL eingeben** | Im Feld **Webhook** wurde `http://` oder eine ungültige Adresse eingetragen. | Vollständige Adresse beginnend mit `https://` eingeben oder Feld leer lassen. |
| **Gültiges MQTT-Topic ohne + oder # Wildcards eingeben** | Das Topic enthält Leerzeichen, `+`, `#` oder beginnt/endet mit `/`. | Exaktes Kanal-Topic ohne Wildcards verwenden (z. B. `pos420/webhooks/filiale-1`). |
| **Das ist kein gültiger AWS-Manager-QR-Code…** | Gescannt wurde ein falscher QR-Code (z. B. normaler Einstellungs-QR oder S3-QR). | Im [AWS Manager](https://github.com/sebseb7/awsManager/releases) gezielt den QR-Code unter `IoT Webhooks -> POS Keys & QR` erzeugen. |
| **Lite/Air-Checkout ist nur auf Android verfügbar…** | Variante **Lite/Air** wurde im Webbrowser gewählt. | Im Browser die Variante **Solo** nutzen oder die QuixPOS Android-App verwenden. |
| **Partnerschlüssel ist für Lite/Air erforderlich** | Die verwendete App-Installation enthält keinen hinterlegten SumUp-Partnerschlüssel. | Offizielle QuixPOS-Android-APK installieren oder den Modus **Solo** verwenden. |

## Verwandte Themen

- [SumUp-Überblick: App/SDK, Solo Cloud/IoT und manuelle Zahlung](/docs/sumup-ueberblick-und-modi) — Vergleich der Modi vor der Einrichtung
- [SumUp-Lesegeräte koppeln, auswählen und verwalten](/docs/sumup-lesegeraete-verwalten) — nächster Schritt nach erfolgreicher Kontoverbindung
- [Einstellungen-Übersicht, Inline-Speichern und Stammdaten](/docs/einstellungen-uebersicht-und-stammdaten) — allgemeine Bedienung der Einstellungsseiten und des Inline-Speicherns
- [Einstellungen per QR-Code oder Datei exportieren und importieren](/docs/einstellungen-import-export-qr) — SumUp-Konfiguration schnell auf weitere Kassen ausrollen
- [Admin-Schutz und PIN-Sperre](/docs/admin-schutz-und-pin) — Zugriff auf die SumUp-Einstellungen mit einer Admin-PIN absichern
- [Fehlerbehebung: TSE-Fehler und SumUp-Zahlungsprobleme](/docs/android-tse-und-sumup-probleme) — Diagnose bei fehlgeschlagener Verbindung oder MQTT-Problemen
