---
id: windows-tray-app
title: Windows System-Tray-Monitor (quixPosServer-tray.exe)
description: Der Windows System-Tray-Monitor (quixPosServer-tray.exe, Startmenü-Eintrag QuixPOS Server Ctrl) überwacht alle 4 Sekunden den Zustand des Windows-Dienstes…
---

# Windows System-Tray-Monitor (quixPosServer-tray.exe)

[badge:Windows-Server (quixPosServer):default] [badge:QuixPOS Mgmt:default]

> [!NOTE]
> Der Windows System-Tray-Monitor (`quixPosServer-tray.exe`, Startmenü-Eintrag **QuixPOS Server Ctrl**) überwacht alle 4 Sekunden den Zustand des Windows-Dienstes `quixPosServer` sowie dessen HTTP-Gesundheitsprüfung (`/health`) und zeigt den Live-Status über ein farbiges Ampel-Symbol im Infobereich der Taskleiste an. Über das Kontextmenü steuern Sie den Dienst (`Start Service`, `Stop Service`, `Restart Service`), öffnen QuixPOS Mgmt (`Open QuixPos`) oder den Datenordner (`Open Data Folder`) und passen Netzwerk- sowie Passwort-Einstellungen (`Network Settings...`, `Password Auth Settings...`) inklusive automatischer UAC-Erhöhung an.

## Start, Speicherort und automatische Konfigurationserkennung

Der Tray-Monitor wird bei der Standardinstallation (`INSTALL_TRAY=1`) unter `C:\Program Files\quixPosServer\quixPosServer-tray.exe` installiert und automatisch bei der Windows-Anmeldung gestartet. Sollten Sie ihn manuell öffnen wollen, suchen Sie im Windows-Startmenü nach **QuixPOS Server Ctrl**.

- **Einzelinstanz:** Pro Windows-Desktop-Sitzung läuft automatisch nur eine Instanz des Tray-Monitors.
- **Automatisches Design:** Das Kontextmenü übernimmt ab Windows 10 (Version 1809) und unter Windows 11 automatisch das helle oder dunkle Windows-Farbschema.
- **Automatische Pfaderkennung:** Der Monitor ermittelt Dienstname, Programmordner, Datenordner und `dashrust.env` zunächst über die Windows-Registry (`HKLM\SOFTWARE\quixPosServer`), ersatzweise aus der Windows-Dienstkonfiguration (SCM) und zuletzt über die Standardpfade (`C:\Program Files\quixPosServer` und `C:\ProgramData\quixPosServer`).

## Status-Ampel und Desktop-Benachrichtigungen

Alle **4 Sekunden** fragt der Tray-Monitor sowohl den Windows-Dienststatus als auch `http://127.0.0.1:<PORT>/health` (Timeout: 1,2 Sekunden) ab. Das Symbol neben der Windows-Uhr und der Tooltip zeigen sofort den aktuellen Zustand:

| Symbolfarbe | Angezeigter Status (Originaltext) | Bedeutung |
| --- | --- | --- |
| **Grün** | `QuixPOS Server — Running` | Dienst läuft und antwortet auf `/health` mit HTTP `200` (Normalbetrieb) |
| **Gelb / Bernstein** | `QuixPOS Server — Starting...` / `Stopping...` | Dienst startet oder fährt gerade kontrolliert herunter |
| **Gelb / Bernstein** | `QuixPOS Server — Running — /health unreachable on :<PORT>` oder `Degraded` | Dienstprozess läuft, aber der interne Gesundheitscheck auf dem HTTP-Port antwortet nicht (z. B. Datenbank- oder Portproblem) |
| **Rot** | `QuixPOS Server — Stopped` | Der Windows-Dienst `quixPosServer` ist gestoppt |
| **Grau** | `QuixPOS Server — Service not installed` | Kein Windows-Dienst `quixPosServer` gefunden |

Bei wichtigen Zustandswechseln blendet der Monitor automatisch Windows-Benachrichtigungen ein:

- **`QuixPOS Server stopped`** (*The backend service stopped unexpectedly.*) — der laufende Dienst wurde unerwartet beendet.
- **`QuixPOS Server restarted`** (*The backend service restarted with a new process ID.*) — der Dienst wurde neu gestartet (neue Prozess-ID, z. B. nach automatischer Fehler-Wiederherstellung).
- **`QuixPOS Server degraded`** — der Dienst ist weiterhin aktiv, `/health` antwortet jedoch nicht mehr.
- **`QuixPOS Server recovered`** — der Server ist nach einer Störung wieder normal erreichbar.

## Mausbedienung und alle Menüpunkte

- **Linksklick auf das Tray-Symbol:** Öffnet sofort QuixPOS Mgmt im Standardbrowser (entspricht `Open QuixPos`).
- **Rechtsklick auf das Tray-Symbol:** Öffnet das Kontextmenü. Da die Menütexte im Tray-Monitor auf Englisch erscheinen, finden Sie hier die exakte Zuordnung aller Einträge:

| Menüpunkt (Originaltext im Tray) | Deutsche Bedeutung & Funktion |
| --- | --- |
| `QuixPOS Server — <Status>` | Reine Statuszeile (nicht anklickbar), zeigt denselben Zustand wie der Tooltip |
| **`Start Service`** | Startet den Windows-Dienst `quixPosServer` (nur aktiv, wenn der Dienst gestoppt ist; fragt Administratorrechte per UAC an) |
| **`Stop Service`** | Stoppt den Windows-Dienst sauber inklusive SQLite-Checkpoint (aktiv bei laufendem, startendem oder gestörtem Dienst; UAC) |
| **`Restart Service`** | Startet den Windows-Dienst neu (aktiv außer während des Stoppens; UAC) |
| **`Open QuixPos`** | Öffnet die Weboberfläche im Standardbrowser (siehe wichtigen `FRONTEND_URL`-Hinweis unten!) |
| **`Open Data Folder`** | Öffnet `C:\ProgramData\quixPosServer\` im Windows-Explorer (schneller Zugriff auf `logs\quixPosServer.log`, `data\backups\` und `dashrust.env`) |
| **`Network Settings...`** | Öffnet den Dialog **QuixPOS Server — Network Settings** zum Anpassen von `HOST`, `PORT` und `HTTPS_PORT` |
| **`Password Auth Settings...`** | Öffnet den Dialog **QuixPOS Server — Password Auth Settings** für initiales Admin-Konto und Passwort-Login |
| **`Start Monitor on Logon`** | Schaltet den benutzerbezogenen Autostart des Tray-Monitors (`HKCU\...\Run`) ein oder aus *(Hinweis: Der MSI-Installer registriert zusätzlich den systemweiten Autostart für alle Benutzer)* |
| **`Exit Tray Monitor`** | Schließt **nur** das Tray-Symbol — der Windows-Dienst `quixPosServer` läuft im Hintergrund unverändert weiter! |

![Kontextmenü des Windows System-Tray-Monitors im Normalbetrieb („QuixPOS Server — Running“) mit aktiviertem Autostart „Start Monitor on Logon“](/docs/images/kb/windows/tray-01-menu-running.avif)

> [!IMPORTANT]
> **Wichtiger Hinweis zu `Open QuixPos` und `FRONTEND_URL`:** Der Tray-Monitor liest beim Start die Datei `dashrust.env`, sofern das aktuelle Windows-Konto Leserechte besitzt.
> - **Als normaler Windows-Benutzer:** `dashrust.env` ist durch Administrator-ACLs geschützt. Der Tray-Monitor nutzt dann automatisch `http://127.0.0.1:<PORT>/` (Standard `http://127.0.0.1:4208/`) — damit öffnet sich direkt das im Server eingebettete **QuixPOS Mgmt**.
> - **Als Windows-Administrator:** Der Monitor kann `dashrust.env` lesen. Steht dort noch die Standardzeile `FRONTEND_URL=http://localhost:4209`, öffnet `Open QuixPos` (und ein Linksklick) Port `4209` statt `4208`. Um immer das eingebettete QuixPOS Mgmt zu öffnen, setzen Sie in `C:\ProgramData\quixPosServer\dashrust.env` einfach `FRONTEND_URL=http://127.0.0.1:4208` (oder lassen Sie den Wert hinter `FRONTEND_URL=` leer) und starten den Tray-Monitor neu.

## Dialog „Network Settings...“ (Netzwerkeinstellungen)

Über **Rechtsklick → `Network Settings...`** öffnen Sie das Fenster **QuixPOS Server — Network Settings**:

1. Prüfen Sie die obere Statuszeile (zeigt aktuelle Werte oder den Hinweis `Config is protected by Administrator ACLs. Saving will request elevation (UAC).`).
2. Stellen Sie die drei Felder ein:
   - **`Listen Interface (HOST):`** Auswahl aus `0.0.0.0` (alle IPv4-Schnittstellen), `127.0.0.1` (nur lokaler PC), `[::]` (IPv6/IPv4) oder eigene IP-Adresse.
   - **`HTTP Port:`** Zahl zwischen `1` und `65535` (Standard `4208`).
   - **`HTTPS (0 = off):`** Zahl zwischen `1` und `65535` (Standard `8443`) oder `0` zum Deaktivieren. Darf nicht identisch mit dem HTTP-Port sein.
3. Lassen Sie **`Restart service after saving`** (Dienst nach dem Speichern neu starten) angehakt und klicken Sie auf **`Save`** (oder **`Cancel`** zum Abbrechen).
4. Falls `dashrust.env` geschützt ist, fragt Windows automatisch nach Administratorrechten (UAC). Der Monitor schreibt die geänderten Werte unter vollständigem Erhalt der NTFS-Berechtigungen in `dashrust.env`, aktualisiert die Registry-Werte unter `HKLM\SOFTWARE\quixPosServer` und startet den Dienst neu.

![Dialog „QuixPOS Server — Network Settings“ im Tray-Monitor zum Ändern von Listen Interface (HOST), HTTP-Port und HTTPS-Port](/docs/images/kb/windows/tray-02-network-settings.avif)

> [!IMPORTANT]
> **Wichtige Folgehinweise bei Portänderungen:**
> - Wenn Sie den **HTTP-Port** geändert haben, meldet der Dialog `Restart the tray monitor to poll the new HTTP port.` Beenden Sie den Tray-Monitor über **`Exit Tray Monitor`** und starten Sie ihn über **QuixPOS Server Ctrl** neu, damit die Statusabfrage den neuen Port verwendet.
> - Der Dialog passt die **Windows-Firewallregeln** nicht automatisch an. Geben Sie geänderte Ports bei Bedarf in der Windows Defender Firewall frei (siehe [Netzwerk, HTTP/HTTPS-Ports, mDNS, Windows-Firewall und Reverse Proxy](/docs/netzwerk-https-mdns-und-firewall)).

## Dialog „Password Auth Settings...“ (Passwort-Anmeldung)

Über **Rechtsklick → `Password Auth Settings...`** öffnen Sie das Fenster **QuixPOS Server — Password Auth Settings**:

- Die obere Statuszeile zeigt an, ob `PASSWORD_AUTH_ENABLED=true` aktiv und `PASSWORD_PEPPER` konfiguriert ist (oder ob beim Speichern UAC angefordert wird).
- **`Initial Admin Email (PASSWORD_AUTH_INITIAL_EMAIL):`** Gültige E-Mail-Adresse für das erste Admin-Konto.
- **`Initial Admin Password (min. 8 chars):`** Passwort mit **8 bis 1024 Zeichen** (ohne Steuerzeichen). Ist bereits ein Passwort in `dashrust.env` eingetragen, lautet die Beschriftung `Initial Admin Password (set — leave blank to keep, min. 8 chars):` — lassen Sie das Feld leer, um es unverändert zu lassen.
- **`Clear PASSWORD_AUTH_INITIAL_PASSWORD`:** Aktivieren Sie dieses Kontrollkästchen, um das hinterlegte Klartext-Erstpasswort wieder aus `dashrust.env` zu löschen (empfohlen, sobald Sie sich angemeldet und Ihr Passwort in QuixPOS Mgmt geändert haben).
- **`Restart service after saving`:** Standardmäßig aktiviert, damit ein neu eingetragenes Admin-Konto beim Dienststart sofort angelegt wird.
- **`Save` / `Cancel`:** Beim Speichern erzwingt der Tray-Monitor immer `PASSWORD_AUTH_ENABLED=true` und erzeugt einen fehlenden `PASSWORD_PEPPER` automatisch — ein bereits vorhandener `PASSWORD_PEPPER` wird **niemals überschrieben**.

![Dialog „QuixPOS Server — Password Auth Settings“ im Tray-Monitor zum Einrichten oder Bereinigen des initialen Admin-Kontos](/docs/images/kb/windows/tray-03-password-auth-settings.avif)

## Wichtige Regeln und typische Fehler

- **Tray-Monitor beendet, aber Kassen laufen weiter:** Das ist beabsichtigt. `Exit Tray Monitor` beendet nur das Überwachungssymbol. Um den Server selbst zu stoppen, wählen Sie **`Stop Service`**.
- **UAC-Abfrage bei Standardbenutzern:** Alle Dienstbefehle (`Start Service`, `Stop Service`, `Restart Service`) sowie das Speichern in der geschützten `dashrust.env` lösen unter Standardbenutzerkonten eine Windows-UAC-Abfrage aus. Wird diese abgebrochen, erscheint `Elevation cancelled or failed.` und es wird nichts geändert.
- **Gelbes Symbol (`Running — /health unreachable on :4208`):** Der Dienst läuft, antwortet aber nicht auf HTTP. Prüfen Sie das Protokoll über **`Open Data Folder`** → `logs\quixPosServer.log` und führen Sie bei Bedarf eine Konfigurationsprüfung per CLI durch (siehe [Windows-Dienst, Befehlszeile (CLI), Protokolle und Ereignisanzeige](/docs/windows-dienst-cli-und-diagnose)).

![Tray-Kontextmenü im gestörten Zustand „QuixPOS Server — Running — /health unreachable on :4208“](/docs/images/kb/windows/tray-04-menu-degraded.avif)

- **Status auf der Konsole prüfen:** Zu Diagnosezwecken unterstützt der Tray-Monitor den Aufruf `quixPosServer-tray.exe --smoke-test`, der den aktuellen SCM- und `/health`-Zustand direkt ausgibt, ohne ein Tray-Symbol zu öffnen.
- **Start- und Prüfwerkzeuge (`--check-config`, `--self-test`):** Diese Diagnosebefehle gehören zur Server-Datei `quixPosServer.exe` und werden über die Windows-Befehlszeile ausgeführt (siehe [Windows-Dienst, Befehlszeile (CLI), Protokolle und Ereignisanzeige](/docs/windows-dienst-cli-und-diagnose)).

## Verwandte Themen

- [Erstinbetriebnahme nach der Windows-Server-Installation](/docs/erstinbetriebnahme-windows) — Einsatz des Tray-Monitors direkt nach dem MSI-Setup
- [Netzwerk, HTTP/HTTPS-Ports, mDNS, Windows-Firewall und Reverse Proxy](/docs/netzwerk-https-mdns-und-firewall) — Hintergründe zu `HOST`, `PORT`, `HTTPS_PORT` und Firewall-Anpassungen
- [Anmeldung, initiales Admin-Konto und Passwort-Authentifizierung](/docs/anmeldung-und-passwort-auth) — vollständige Regeln zu `PASSWORD_AUTH_INITIAL_EMAIL`, `PASSWORD_PEPPER` und Benutzerverwaltung
- [Konfigurationsdatei dashrust.env und wichtige Server-Parameter](/docs/konfiguration-dashrust-env) — manuelle Anpassung von `FRONTEND_URL` und weiteren Parametern
- [Windows-Dienst, Befehlszeile (CLI), Protokolle und Ereignisanzeige](/docs/windows-dienst-cli-und-diagnose) — Dienststeuerung und Diagnose per PowerShell/CMD
- [Fehlerbehebung: Windows-Dienst startet nicht, Ports, Firewall und MSSQL](/docs/windows-server-start-und-netzwerk) — gezielte Hilfe bei gelbem oder rotem Tray-Symbol
