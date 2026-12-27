---
id: systemvoraussetzungen-und-installation
title: Systemvoraussetzungen und grafische MSI-Installation unter Windows
description: Der QuixPOS Windows-Server (quixPosServer) läuft als nativer 64-Bit-Windows-Dienst auf Windows 10/11 und Windows Server 2019–2025 — ganz ohne Docker, WSL2…
---

# Systemvoraussetzungen und grafische MSI-Installation unter Windows

[badge:Windows-Server (quixPosServer):default]

> [!NOTE]
> Der QuixPOS Windows-Server (`quixPosServer`) läuft als nativer 64-Bit-Windows-Dienst auf Windows 10/11 und Windows Server 2019–2025 — ganz ohne Docker, WSL2, Node.js oder zusätzliche Laufzeitbibliotheken. Dieses Dokument beschreibt die Systemvoraussetzungen, den kompletten Ablauf des deutschsprachigen MSI-Installationsassistenten (`quixPosServer-v0.1.0-x64.msi`) inklusive aller Felder, Prüfregeln und Kontrollkästchen sowie die angelegte Ordner-, Dienst- und Berechtigungsstruktur unter `C:\Program Files\quixPosServer\` und `C:\ProgramData\quixPosServer\`.

## Systemvoraussetzungen

Für den Betrieb von **QuixPOS Server** unter Windows benötigen Sie ein 64-Bit-Windows-System mit lokalen Administratorrechten für die Installation:

| Anforderung | Details |
| --- | --- |
| **Betriebssystem** | Windows 10 (64-Bit), Windows 11 (64-Bit) oder Windows Server 2019, 2022 bzw. 2025 (x64) |
| **Zusatzsoftware** | **Keine erforderlich** — kein Docker, kein WSL2, kein Node.js, kein IIS und keine Visual C++ Redistributable (`VCRUNTIME140.dll`) |
| **Webserver / Oberfläche** | Bereits in `quixPosServer.exe` integriert (QuixPOS Mgmt unter `/` sowie Web-Kassenansicht unter `/POS/`) |
| **Datenbank** | SQLite ist vollständig enthalten (Standard); optional ein bestehender Microsoft SQL Server (TCP/IP aktiviert, Standardport `1433`) |
| **Installationsrechte** | Lokale Administratorrechte (Systemweite Installation für alle Benutzer; Windows-Benutzerkontensteuerung / UAC) |
| **Netzwerk (Mehrkassenbetrieb)** | Gemeinsames lokales Netzwerk (LAN/WLAN) mit Windows-Netzwerkprofil **Privat** und freien Ports (Standard: TCP `4208`, TCP `8443`, UDP `5353`) |

> [!IMPORTANT]
> **Wichtig:** Wenn Sie QuixPOS ausschließlich auf einem einzelnen Android-Tablet betreiben möchten, ist kein Windows-Server erforderlich. Vergleichen Sie beide Varianten bei Bedarf unter [Betriebsmodi: Eingebetteter Android-Server vs. separater Windows-Server](/docs/betriebsmodi-lokal-vs-windows).

## Grafische Installation Schritt für Schritt

![Willkommensbildschirm des deutschsprachigen MSI-Installationsassistenten „QuixPOS Server-Setup“](/docs/images/kb/windows/msi-01-welcome.avif)

1. Laden Sie das Windows-Installationspaket `quixPosServer-v0.1.0-x64.msi` herunter und starten Sie es per Doppelklick.
2. Bestätigen Sie den Willkommensbildschirm und akzeptieren Sie die Lizenzvereinbarung.
3. Prüfen oder ändern Sie im Schritt **Zielordner** das Programmverzeichnis (Standard: `C:\Program Files\quixPosServer\`) und klicken Sie auf **Weiter**.
4. Konfigurieren Sie im Dialog **Dienst- & Datenbankkonfiguration** (*„Standard-Einstellungen festlegen (eine vorhandene dashrust.env bleibt erhalten).“*) die Grundparameter für Ihren Server:

| Feld im Assistenten | Standardwert | Bedeutung und Hinweise |
| --- | --- | --- |
| **Schnittstelle:** | `0.0.0.0` | Netzwerkadresse, auf der der Server lauscht: `0.0.0.0` (alle IPv4-Schnittstellen im LAN/WLAN), `127.0.0.1` (nur lokal auf diesem PC) oder eine bestimmte lokale IP-Adresse |
| **HTTP:** | `4208` | TCP-Port für HTTP-Verbindungen (`1` bis `65535`) |
| **HTTPS:** | `8443` | TCP-Port für selbstsigniertes HTTPS und mDNS-Erkennung (`1` bis `65535`, oder `0` zum Deaktivieren) |
| **Datenordner:** | `C:\ProgramData\quixPosServer` | Speicherort für `dashrust.env`, SQLite-Datenbank, Bilder/Dateien, Zertifikate, Backups und Protokolle |
| **Datenbank:** | `SQLite (lokale Datei)` | Auswahl zwischen `SQLite (lokale Datei)` (empfohlener Standard) und `Microsoft SQL Server` |
| **Zeitzone:** | `Europe/Berlin` | Zeitzone für Zeitpläne und lokale Datumsberechnungen (ohne Leerzeichen, z. B. `Europe/Berlin` oder `UTC`) |
| **Admin E-Mail:** | *(leer)* | Optionales initiales Administratorkonto für die Anmeldung in QuixPOS Mgmt (z. B. `admin@quixpos.local`) |
| **Admin-Passwort:** | *(leer)* | Passwort für das initiale Admin-Konto; Hinweis im Dialog: `(mind. 8, leer=behalten)`. Kann auch nach der Installation über den Tray-Monitor gesetzt werden |

Darunter stehen vier Kontrollkästchen zur Verfügung:

- **System-Tray-Monitor installieren (bei Anmeldung starten)** *(Standard: aktiviert)* — installiert `quixPosServer-tray.exe`, legt die Startmenü-Verknüpfung **QuixPOS Server Ctrl** an und startet den Monitor bei jeder Windows-Anmeldung automatisch.
- **Windows-Firewallregel hinzufügen (lokales Subnetz, Privat)** *(Standard: aktiviert)* — richtet eingehende Windows-Firewallregeln für das lokale Subnetz im Netzwerkprofil **Privat** ein (TCP `PORT`, TCP `HTTPS_PORT` sofern ungleich `0` sowie UDP `5353` für mDNS/Bonjour).
- **Automatischer (verzögerter) Dienststart** *(Standard: deaktiviert)* — stellt den Windows-Dienst auf *Automatisch (Verzögerter Start)* um, damit beim Windows-Systemstart zunächst Netzwerk- und andere Kerndienste hochfahren.
- **Vor dem Start auf MSSQLSERVER-Dienst warten** *(Standard: deaktiviert; nur aktivierbar, wenn unter „Datenbank“ `Microsoft SQL Server` gewählt wurde)* — trägt eine Dienstabhängigkeit auf den lokalen Windows-Dienst `MSSQLSERVER` ein.

![MSI-Konfigurationsdialog „Dienst- & Datenbankkonfiguration“ mit Standardwerten für Schnittstelle, HTTP/HTTPS-Ports, Datenordner, SQLite, Zeitzone und initialem Admin-Konto](/docs/images/kb/windows/msi-04-config-sqlite.avif)

5. Klicken Sie auf **Weiter**. Der Assistent prüft alle Eingaben sofort vor Beginn der Installation. Bei Fehlern erscheint der Hinweisdialog **Bitte Eingaben prüfen:** (Details siehe Abschnitt *Wichtige Regeln und typische Fehler*).
6. Klicken Sie auf **Installieren** und bestätigen Sie die Windows-Benutzerkontensteuerung (UAC).

> [!NOTE]
> **Hinweis bei Auswahl von Microsoft SQL Server im Assistenten:** Der grafische Assistent fragt Servername, Datenbankname und SQL-Zugangsdaten nicht einzeln ab. Wenn Sie **Microsoft SQL Server** wählen, tragen Sie `MSSQL_SERVER`, `MSSQL_DATABASE`, `MSSQL_USER` und `MSSQL_PASSWORD` direkt nach der Installation in `C:\ProgramData\quixPosServer\dashrust.env` ein (siehe [Datenbank-Betrieb: SQLite (Standard), MSSQL und Windows-Defender-Ausnahmen](/docs/datenbank-sqlite-und-mssql)) — oder nutzen Sie die [Unbeaufsichtigte Windows-Installation per msiexec](/docs/unbeaufsichtigte-installation-msiexec), um alle MSSQL-Werte direkt mitzugeben.

## Was der Installer automatisch einrichtet

Während der Installation führt das MSI-Paket alle notwendigen Systemschritte selbstständig aus:

1. **Programm- und Datenstruktur anlegen:**

| Pfad | Inhalt | Berechtigungen (NTFS-ACL) |
| --- | --- | --- |
| `C:\Program Files\quixPosServer\` | `quixPosServer.exe`, `quixPosServer-tray.exe` | Schreibgeschützt für Dienst und Standardbenutzer |
| `C:\ProgramData\quixPosServer\` | `dashrust.env`, `dashrust.env.template`, Unterordner `data\`, `certs\`, `logs\` | Vollzugriff für `SYSTEM`, `Administratoren` und `NT SERVICE\quixPosServer` |
| `C:\ProgramData\quixPosServer\dashrust.env` | Konfigurationsdatei inkl. Secrets (`JWT_SECRET`, `PASSWORD_PEPPER`) | Vererbung entfernt; Zugriff strikt begrenzt auf `SYSTEM` (Vollzugriff), `Administratoren` (Vollzugriff) und `NT SERVICE\quixPosServer` (Ändern) |
| `C:\ProgramData\quixPosServer\data\` | `dash.db`, `storage\`, `vfs\`, `backups\`, `uploads\` | Vollzugriff für Dienst und Administratoren; bleibt bei Updates und Deinstallation erhalten |
| `C:\ProgramData\quixPosServer\logs\` | `quixPosServer.log` (rotierend) | Zusätzlich Leserecht für `Benutzer`, damit Protokolle ohne Admin-Rechte eingesehen werden können |

2. **Sichere Erstkonfiguration (`dashrust.env`):** Bei einer Neuinstallation erzeugt der Installer aus `dashrust.env.template` eine neue `dashrust.env`, aktiviert die Passwort-Anmeldung (`PASSWORD_AUTH_ENABLED=true`) und generiert kryptografisch zufällige 64-stellige Hex-Schlüssel für `JWT_SECRET` und `PASSWORD_PEPPER`.
3. **Windows-Dienst registrieren und starten:** Der Dienst `quixPosServer` (Anzeigename **QuixPOS Server Backend-Dienst**) wird unter dem wenig privilegierten virtuellen Dienstkonto `NT SERVICE\quixPosServer` auf automatischen Start gestellt, mit automatischem Neustart nach 5 Sekunden bei Ausfall versehen und sofort gestartet.
4. **Ereignisprotokoll und Erkennung:** Registriert die Quelle `quixPosServer` in der Windows-Ereignisanzeige (**Anwendung**) sowie die nicht-geheimen Installationspfade in der Windows-Registry (`HKLM\SOFTWARE\quixPosServer`), damit der Tray-Monitor und spätere Updates den Server automatisch wiederfinden.
5. **Tray-Monitor starten:** Bei einer grafischen Erstinstallation mit aktivem Tray-Monitor startet `quixPosServer-tray.exe` am Ende der Installation automatisch im Infobereich neben der Uhr.

Sobald der Dienst läuft, erreichen Sie das integrierte **QuixPOS Mgmt** im Browser unter `http://127.0.0.1:4208/` und melden sich mit dem im Assistenten eingerichteten Admin-Konto an. Fahren Sie anschließend direkt mit der [Erstinbetriebnahme nach der Windows-Server-Installation](/docs/erstinbetriebnahme-windows) fort.

![Erster Browser-Aufruf von QuixPOS Mgmt nach der Windows-Installation: Anmeldebildschirm mit E-Mail-/Passwort-Login](/docs/images/kb/mgmt/01-auth-shell/login-empty.avif)

## Wichtige Regeln und typische Fehler

- **Eingabefehler im Dialog „Dienst- & Datenbankkonfiguration“:** Beim Klick auf **Weiter** prüft der Assistent alle Felder und listet Probleme im Dialog **Bitte Eingaben prüfen:** auf:
  - *„Schnittstelle (HOST) darf nicht leer sein.“* / *„Schnittstelle (HOST) darf keine Leerzeichen enthalten.“* — tragen Sie `0.0.0.0`, `127.0.0.1` oder eine gültige IP ohne Leerzeichen ein.
  - *„HTTP-Port muss eine Zahl zwischen 1 und 65535 sein.“* / *„HTTPS-Port muss 0 (aus) oder eine Zahl zwischen 1 und 65535 sein.“* / *„HTTP- und HTTPS-Port dürfen nicht identisch sein.“* — wählen Sie unterschiedliche gültige Ports (Standard `4208` und `8443`).
  - *„Datenordner darf nicht leer sein.“* / *„Zeitzone darf nicht leer sein.“* / *„Zeitzone darf keine Leerzeichen enthalten (z. B. Europe/Berlin).“*
  - *„Admin E-Mail ist keine gültige E-Mail-Adresse (z. B. admin@quixpos.local).“* — Format `name@domain.tld` ohne Leer- oder Steuerzeichen verwenden.
  - *„Admin-Passwort muss mindestens 8 Zeichen lang sein (oder leer lassen).“* / *„Admin-Passwort darf höchstens 1024 Zeichen lang sein.“*
  - *„Bitte eine Admin E-Mail angeben, wenn ein Admin-Passwort gesetzt wird.“* — ein Passwort ohne E-Mail-Adresse ist nicht zulässig.

![Validierungs-Fehlerdialog „QuixPOS Server-Setup — Ungültige Eingabe“ (Bitte Eingaben prüfen:) bei ungültiger E-Mail-Adresse und zu kurzem Admin-Passwort](/docs/images/kb/windows/msi-06-config-error.avif)

- **„Eine neuere Version von QuixPOS Server ist bereits installiert.“:** Ein direktes Downgrade über eine neuere MSI-Version wird blockiert. Wie Sie sauber auf eine frühere Version zurückgehen, beschreibt [Updates, Vorab-Backups, Deinstallation, Rollback und Datenübernahme](/docs/updates-backups-und-rollback).
- **Sprachunabhängige Berechtigungen:** Der Installer verwendet interne Windows-Sicherheitskennungen (SIDs), sodass die Berechtigungen sowohl auf deutschem Windows (*Administratoren*, *Benutzer*) als auch auf englischem Windows (*Administrators*, *Users*) zuverlässig greifen.
- **Bestehende `dashrust.env` bei Neuinstallation oder Update:** Wenn am gewählten Datenordner bereits eine `dashrust.env` existiert, bleiben `JWT_SECRET` und ein gesetzter `PASSWORD_PEPPER` immer unangetastet. Änderungen an Schnittstelle, HTTP- oder HTTPS-Port aus dem grafischen Assistenten werden hingegen übernommen.

## Verwandte Themen

- [Erstinbetriebnahme nach der Windows-Server-Installation](/docs/erstinbetriebnahme-windows) — erste Schritte direkt nach Abschluss des MSI-Assistenten
- [Unbeaufsichtigte Windows-Installation per msiexec](/docs/unbeaufsichtigte-installation-msiexec) — automatisierte Installation und Übergabe aller Parameter inkl. MSSQL per Befehlszeile
- [Windows System-Tray-Monitor (quixPosServer-tray.exe)](/docs/windows-tray-app) — Bedienung des Tray-Symbols für Dienststeuerung, Netzwerk und Passwort-Anmeldung
- [Konfigurationsdatei dashrust.env und wichtige Server-Parameter](/docs/konfiguration-dashrust-env) — vollständige Referenz aller Server-Einstellungen
- [Datenbank-Betrieb: SQLite (Standard), MSSQL und Windows-Defender-Ausnahmen](/docs/datenbank-sqlite-und-mssql) — empfohlene Defender-Ausnahmen und MSSQL-Anbindung
- [Fehlerbehebung: Windows-Dienst startet nicht, Ports, Firewall und MSSQL](/docs/windows-server-start-und-netzwerk) — Hilfe, falls der Dienst nach der Installation nicht startet
