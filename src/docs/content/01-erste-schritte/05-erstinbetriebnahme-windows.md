---
id: erstinbetriebnahme-windows
title: Erstinbetriebnahme nach der Windows-Server-Installation
description: Nach der Installation des Windows-MSI-Pakets (quixPosServer-v0.1.0-x64.msi) richten Sie in wenigen Schritten den produktiven Serverbetrieb ein: Dienststatus…
---

# Erstinbetriebnahme nach der Windows-Server-Installation

[badge:Windows-Server (quixPosServer):default] [badge:QuixPOS Mgmt:default]

> [!NOTE]
> Nach der Installation des Windows-MSI-Pakets (`quixPosServer-v0.1.0-x64.msi`) richten Sie in wenigen Schritten den produktiven Serverbetrieb ein: Dienststatus im Windows-Tray-Monitor prüfen, initiales Admin-Konto für die Passwort-Anmeldung verifizieren oder nachpflegen, QuixPOS Mgmt im Browser öffnen (`http://127.0.0.1:4208/` oder `https://<Server-IP>:8443/`), das erste Unternehmen mit Steuersätzen und Nummernkreisen anlegen, ein POS-Terminal mit 6-stelliger Kopplungs-PIN erstellen und Windows-Defender-Ausnahmen setzen.

## Voraussetzungen und Prüfpunkte direkt nach der MSI-Installation

Voraussetzung ist die abgeschlossene Installation von `quixPosServer-v0.1.0-x64.msi` unter Windows 10/11 oder Windows Server 2019–2025 (siehe [Systemvoraussetzungen und grafische MSI-Installation unter Windows](/docs/systemvoraussetzungen-und-installation)). Dabei wurden zwei getrennte Verzeichnisse angelegt:

| Verzeichnis | Inhalt | Hinweis |
| --- | --- | --- |
| `C:\Program Files\quixPosServer\` | `quixPosServer.exe` (Dienst) und `quixPosServer-tray.exe` (Tray-Monitor) | Schreibgeschützt für Dienst und Standardbenutzer |
| `C:\ProgramData\quixPosServer\` | `dashrust.env`, `data\dash.db`, `data\storage\`, `data\vfs\`, `data\backups\`, `data\uploads\`, `certs\`, `logs\quixPosServer.log` | Bleibt bei Updates und Deinstallation vollständig erhalten; Zugriff auf `dashrust.env` ist auf `SYSTEM`, Administratoren und `NT SERVICE\quixPosServer` beschränkt |

Prüfen Sie als Erstes das Symbol **QuixPOS Server Ctrl** im Windows-Infobereich (System-Tray neben der Uhr):

- **Grünes Symbol (`Running`):** Der Windows-Dienst `quixPosServer` läuft und antwortet auf den internen Gesundheitscheck (`/health`).
- **Gelbes Symbol (`Starting...`, `Stopping...`, `Degraded`):** Der Dienst startet gerade noch oder `/health` ist auf dem HTTP-Port nicht erreichbar.
- **Rotes Symbol (`Stopped`):** Der Dienst läuft nicht. Klicken Sie mit der rechten Maustaste auf das Tray-Symbol und wählen Sie **Start Service** (Dienst starten).

![Kontextmenü des Windows System-Tray-Monitors im laufenden Zustand („QuixPOS Server — Running“)](/docs/images/kb/windows/tray-01-menu-running.avif)

## Schritt 1: Initiales Admin-Konto prüfen oder nachträglich anlegen

Bei einer Neuinstallation aktiviert der Windows-Installer automatisch die Passwort-Authentifizierung (`PASSWORD_AUTH_ENABLED=true`) und erzeugt sichere 64-stellige Zufallsschlüssel (`JWT_SECRET` und `PASSWORD_PEPPER`) in `C:\ProgramData\quixPosServer\dashrust.env`.

- **Haben Sie im MSI-Dialog bereits „Admin E-Mail“ und „Admin-Passwort“ (mind. 8 Zeichen) eingetragen?** Dann hat der Dienst beim ersten Start dieses Konto automatisch angelegt — fahren Sie direkt mit Schritt 2 fort.
- **Haben Sie die Felder bei der Installation leer gelassen?** Holen Sie die Einrichtung über den Tray-Monitor nach:
  1. Rechtsklick auf das Tray-Symbol → **Password Auth Settings...** (Passwort-Anmeldeeinstellungen).
  2. Tragen Sie unter **Initial Admin Email** eine gültige E-Mail-Adresse (z. B. `admin@quixpos.local`) und unter **Initial Admin Password** ein Passwort mit **8 bis 1024 Zeichen** ein.
  3. Lassen Sie das Häkchen bei **Restart service after saving** (Dienst nach dem Speichern neu starten) aktiviert und klicken Sie auf **Save** (Speichern).
  4. Bestätigen Sie die Windows-Benutzerkontensteuerung (UAC), damit die geschützte Datei `dashrust.env` aktualisiert und der Dienst neu gestartet wird.

![Dialog „QuixPOS Server — Password Auth Settings“ im Tray-Monitor zum Nachpflegen von E-Mail und Initialpasswort](/docs/images/kb/windows/tray-03-password-auth-settings.avif)

## Schritt 2: QuixPOS Mgmt im Browser öffnen und anmelden

Der Windows-Server liefert die Verwaltungsoberfläche **QuixPOS Mgmt** direkt über seinen integrierten Webserver aus — ein separater Webserver ist nicht nötig:

- **Lokal direkt am Server-PC:** `http://127.0.0.1:4208/` (oder im Tray-Menü **Open QuixPos** bzw. Linksklick auf das Tray-Symbol).
- **Von anderen Geräten im lokalen Netzwerk (LAN/WLAN):** `https://<Server-IP>:8443/` oder `https://quixposserver.local:8443/` (sowie per HTTP über `http://<Server-IP>:4208/`).

> [!IMPORTANT]
> **Wichtiger Hinweis zu „Open QuixPos“:** Bei Standardbenutzern öffnet **Open QuixPos** direkt `http://127.0.0.1:4208/`. Läuft der Tray-Monitor mit Administrationsrechten und enthält `dashrust.env` noch die Standardzeile `FRONTEND_URL=http://localhost:4209`, öffnet der Browser unter Umständen Port `4209`. Geben Sie in diesem Fall direkt `http://127.0.0.1:4208/` in die Adresszeile ein oder setzen Sie `FRONTEND_URL=http://127.0.0.1:4208` in `C:\ProgramData\quixPosServer\dashrust.env`.

Melden Sie sich auf der Seite **QuixPOS — Management Interface Login** mit Ihrer **E-Mail** und Ihrem **Passwort** per Klick auf **Anmelden** an.

![Anmeldeseite „QuixPOS — Management Interface Login“ mit E-Mail und Passwort](/docs/images/kb/mgmt/01-auth-shell/login-filled-ready.avif)

> [!IMPORTANT]
> **Sicherheitsempfehlung:** Ändern Sie nach dem ersten Login ein vorläufiges Passwort über das Benutzermenü → **Passwort ändern** und legen Sie für weitere Teammitglieder eigene Benutzerkonten unter **Einstellungen → Mitglieder → Passwort-Benutzer anlegen** an.

## Schritt 3: Erstes Unternehmen und Nummernkreise einrichten

Nach der ersten Anmeldung öffnet sich automatisch der Einrichtungsdialog für Ihr Unternehmen:

1. Geben Sie den **Unternehmensname** ein.
2. Wählen Sie die **Sprache** (`Deutsch` oder `English`).
3. Prüfen Sie **Normalsatz** (Standard `19 %`) und **Ermäßigter Satz** (Standard `7 %`).
4. Wählen Sie eine der vier Vorlagen für die **Nummernkreise** oder passen Sie Präfix, Stellenzahl und Startnummer für alle neun Beleg- und Objektarten (Artikelnummer, Eigene EAN, Kundennummer, Lieferschein, Bestandskorrektur, Angebot, Bestellung, Rücksendung, Retoure) individuell an:
   - **Standard:** klassische Kürzel (`A000001`, `KD-001001`, `LS-000001`, `ANG-000001`, `AUF-000001` …)
   - **Rein numerisch:** reine Nummernblöcke ohne Präfix (`10001`, `20001`, `30001` …)
   - **Kurzkürzel:** kompakte Kürzel (`A-00001`, `K-01001`, `L-00001` …)
   - **International:** englische Kürzel (`SKU-00001`, `C-01001`, `DEL-00001` …)
5. Klicken Sie auf **Unternehmen anlegen**. QuixPOS richtet automatisch die Standard-Kundengruppe **POS**, die Wurzelkategorie, zwei Standard-ZPL-Etikettenvorlagen sowie den Datei-Arbeitsbereich (VFS) mit Standard-Skills und Beispiel-Applets ein.

![Einrichtungsdialog für das erste Unternehmen mit Sprache, Steuersätzen und Nummernkreis-Vorlagen](/docs/images/kb/mgmt/01-auth-shell/dialog-company-setup-ready.avif)

## Schritt 4: Sortiment anlegen und erstes POS-Terminal für Android vorbereiten

1. Erstellen Sie unter **Artikel → Kategorieen** Ihre ersten Warengruppen und legen Sie unter **Artikel** erste Produkte an — oder importieren Sie ein bestehendes Unternehmens-Archiv (ZIP) unter **Einstellungen → Import/Export**.
2. Öffnen Sie in QuixPOS Mgmt **Einstellungen → POS Terminal**.
3. Geben Sie im Feld **Neues Terminal...** einen eindeutigen Namen ein (z. B. `Kasse 1`).
4. Prüfen Sie die zugewiesene **Kundengruppe** (Standard: `Standard (POS)`) und lassen Sie den Schalter **Alle Kategorien für dieses Terminal aktivieren** bei Bedarf eingeschaltet.
5. Klicken Sie auf **Hinzufügen**.
6. In der neuen Terminal-Karte wird sofort die **6-stellige PIN** (`PIN: ...`) angezeigt. Mit dieser PIN koppeln Sie nun Ihre Android-Kasse (siehe [Erstinbetriebnahme der QuixPOS Android-App](/docs/erstinbetriebnahme-android)).

![Einstellungen → POS Terminal in QuixPOS Mgmt mit angelegten Kassen und 6-stelliger Kopplungs-PIN](/docs/images/kb/mgmt/02-settings-dialog/settings-pos-terminal-populated.avif)

## Schritt 5: Netzwerk, Firewall und Windows-Defender-Ausnahmen prüfen

- **Netzwerk & Ports prüfen:** Standardmäßig bindet der Server an `HOST=0.0.0.0` mit HTTP-Port `4208`, selbstsigniertem HTTPS-Port `8443` und aktivem mDNS/Bonjour (`quixposserver.local`). Änderungen nehmen Sie jederzeit über das Tray-Menü **Network Settings...** (Netzwerkeinstellungen) vor.
- **Windows-Netzwerkprofil:** Die vom Installer angelegten Windows-Firewall-Regeln (TCP `4208`, TCP `8443`, UDP `5353`) gelten für das Netzwerkprofil **Privat** im lokalen Subnetz. Stellen Sie in den Windows-Netzwerkeinstellungen sicher, dass Ihr LAN/WLAN als **Privates Netzwerk** eingestuft ist, damit Android-Tablets den Server erreichen können.
- **Windows-Defender-Ausnahmen einrichten:** Für schnelle SQLite- und VFS-Schreibvorgänge sowie zur Vermeidung vorübergehender Dateisperren fügen Sie in der Windows-Sicherheit Ausschlüsse für folgende Pfade hinzu:
  - `C:\ProgramData\quixPosServer\data\`
  - `C:\ProgramData\quixPosServer\logs\`
  - `C:\Program Files\quixPosServer\quixPosServer.exe`

## Wichtige Regeln und typische Fehler

- **„Derzeit ist keine Anmeldemethode konfiguriert.“ oder Anmeldung schlägt fehl:** Öffnen Sie im Tray **Password Auth Settings...** und speichern Sie eine gültige E-Mail-Adresse und ein Passwort (mind. 8 Zeichen) mit aktiviertem Dienst-Neustart. Hinweis: Ein bestehendes Passwort eines bereits angelegten Kontos wird beim Neustart nicht automatisch durch `PASSWORD_AUTH_INITIAL_PASSWORD` überschrieben.
- **Sperre nach Fehlversuchen (HTTP 429):** Nach zu vielen falschen Passwort-Eingaben meldet QuixPOS Mgmt `Zu viele fehlgeschlagene Anmeldeversuche. Bitte warten Sie 15 Minuten und versuchen Sie es erneut.`
- **Zertifikatswarnung im Browser auf Port `8443`:** Das Zertifikat unter `C:\ProgramData\quixPosServer\certs\` ist für das lokale Netzwerk selbstsigniert — eine Browser-Warnung im LAN ist normal. Für einen Zugriff über das öffentliche Internet schalten Sie stets einen Reverse Proxy (Caddy, nginx, IIS ARR oder Traefik) mit gültigem TLS-Zertifikat vor `http://127.0.0.1:4208`.
- **Android-Kasse findet den Server nicht:** Prüfen Sie zuerst das Windows-Netzwerkprofil (**Privat** statt **Öffentlich**) und ob im Tray `Running` (grünes Symbol) angezeigt wird.
- **Datenbank nie im laufenden Betrieb kopieren:** Stoppen Sie vor einem manuellen Kopieren von `C:\ProgramData\quixPosServer\data\dash.db` immer zuerst den Dienst über **Stop Service**, damit alle ausstehenden Transaktionen sauber in die Datenbankdatei geschrieben werden.

## Verwandte Themen

- [Betriebsmodi: Eingebetteter Android-Server vs. separater Windows-Server](/docs/betriebsmodi-lokal-vs-windows) — Vergleich der Server-Architekturen und Entscheidungshilfe
- [Erstinbetriebnahme der QuixPOS Android-App](/docs/erstinbetriebnahme-android) — nächsten Schritt ausführen und das erste Android-Tablet koppeln
- [Systemvoraussetzungen und grafische MSI-Installation unter Windows](/docs/systemvoraussetzungen-und-installation) — Details zu allen Feldern im Windows-Installer
- [Windows System-Tray-Monitor (quixPosServer-tray.exe)](/docs/windows-tray-app) — alle Menüpunkte, Statusfarben und Dialoge des Tray-Monitors
- [Anmeldung, initiales Admin-Konto und Passwort-Authentifizierung](/docs/anmeldung-und-passwort-auth) — Benutzeranlage, Passwortregeln und Sicherheitsdetails
- [POS-Terminals anlegen, koppeln, Kategorien freigeben und entkoppeln](/docs/pos-terminals-verwalten) — vollständige Verwaltung Ihrer Kassen-Terminals in QuixPOS Mgmt
- [Fehlerbehebung: Windows-Dienst startet nicht, Ports, Firewall und MSSQL](/docs/windows-server-start-und-netzwerk) — direkte Hilfe bei Start- oder Netzwerkproblemen unter Windows
