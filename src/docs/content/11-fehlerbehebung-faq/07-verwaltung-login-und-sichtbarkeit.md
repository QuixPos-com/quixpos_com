---
id: verwaltung-login-und-sichtbarkeit
title: Fehlerbehebung: Anmeldung, Passwort-Login und fehlende Einstellungs-Tabs
description: Dieses Dokument klärt die häufigsten Fragen und Probleme rund um Login, Passwörter, Berechtigungen und ausgeblendete Oberflächen-Elemente in QuixPOS Mgmt…
---

# Fehlerbehebung: Anmeldung, Passwort-Login und fehlende Einstellungs-Tabs

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument klärt die häufigsten Fragen und Probleme rund um Login, Passwörter, Berechtigungen und ausgeblendete Oberflächen-Elemente in QuixPOS Mgmt: vergessenes Admin-Passwort auf dem Windows-Server, Login-Sperre nach Fehlversuchen, `400 No company selected`, fehlende Tabs (`Backups`, `Mitglieder`, `Gesundheit`, `Drucker`) sowie schreibgeschützte Schaltflächen für normale Benutzer.

## 1. Warum fehlen bestimmte Tabs im Einstellungen-Dialog?

QuixPOS Mgmt blendet einzelne Registerkarten im [Einstellungen-Dialog](/docs/einstellungen-dialog-und-rechte) gezielt nach **Benutzerrolle** und **Betriebsmodus** aus — das ist beabsichtigt und kein Defekt:

| Fehlender Tab / Bereich | Ursache | Lösung |
| :--- | :--- | :--- |
| **`Mitglieder`** und **`Backups`** fehlen komplett | Ihr Benutzerkonto besitzt im aktuell gewählten Unternehmen nur die Rolle **Benutzer** (`user`), nicht **Administrator** (`admin`) | Lassen Sie sich von einem Unternehmens-Administrator unter [Einstellungen → Mitglieder](/docs/unternehmen-und-mitglieder) die Rolle **Administrator** zuweisen. |
| **`Gesundheit`** fehlt (Dialog startet direkt auf **`Unternehmen`**) | QuixPOS Mgmt läuft gegen den **eingebetteten Android-Server** (oder im VHost-Betrieb) | Normales Verhalten: Auf dem eingebetteten Android-Server ist der Tab **Gesundheit** dauerhaft ausgeblendet. |
| **`Gesundheit`**, **`Backups`** und **`Drucker`** fehlen gleichzeitig | Server läuft im **VHost-Betrieb** | Normales Verhalten im gehosteten VHost-Modus; lokale Drucker binden Sie stattdessen über **Drucker-Agent** oder die **Android-Druckerfreigabe** an. |
| **Schaltflächen zum Speichern / Hinzufügen fehlen** (z. B. bei *Nummernkreise*, *Lager*, *Kundengruppen*, *Versandarten*, *Auftrag → Konten*, *Einstellungen*, *DHL*, *Banking (FinTS)*, *Import/Export*) | Ansicht ist sichtbar, aber Bearbeitungsaktionen sind für **Administratoren** reserviert (`AdminOnly`) | Mit einem Administratorkonto anmelden oder Admin-Rolle erteilen lassen. |
| **Tab `Supplier` am Artikel gesperrt** | Der geöffnete Artikel ist ein **Vaterartikel** | Gewünschte **Variante (Kindartikel)** öffnen — Lieferanten liegen auf Variantenebene. |
| **Tab `Beschreibung` am Artikel gesperrt** | Der geöffnete Artikel ist ein **Variations-Kind** | Zugehörigen **Vaterartikel** öffnen — Beschreibungen werden vom Vater vererbt. |

![Einstellungen-Dialog für normale Benutzer: Die Admin-Tabs „Backups“ und „Mitglieder“ sind ausgeblendet](/docs/images/kb/mgmt/16-reload-restart-rbac/rbac-staff-settings.avif)

![Lageransicht ohne Admin-Rechte: Schaltflächen zum Hinzufügen und Umsortieren sind gesperrt](/docs/images/kb/mgmt/16-reload-restart-rbac/rbac-staff-lager-disabled.avif)

## 2. Anmelde- und Passwort-Probleme lösen

| Problem / Fehlermeldung | Ursache | Lösung |
| :--- | :--- | :--- |
| **Erstmalige Anmeldung nach Windows-Installation klappt nicht (kein Benutzer vorhanden)** | Im MSI-Assistenten wurden E-Mail und Passwort für das initiale Admin-Konto leer gelassen | Im Windows-Tray-Monitor **Password Auth Settings...** öffnen, Admin-E-Mail und ein Passwort (mind. 8 Zeichen) speichern und Dienst neu starten — siehe [Anmeldung & Passwort-Auth](/docs/anmeldung-und-passwort-auth). |
| **Admin-Passwort auf dem Windows-Server vergessen** | Passwort unbekannt (und ein erneuter MSI-Durchlauf überschreibt bestehende Benutzer absichtlich nicht!) | In einer Administrator-PowerShell direkt per CLI zurücksetzen:<br>`quixPosServer.exe --work-dir C:\ProgramData\quixPosServer --env-file C:\ProgramData\quixPosServer\dashrust.env --set-user-password <E-Mail> --password <NeuesPasswort>` |
| **Anmeldung vorübergehend blockiert (Rate-Limit / `429`)** | Mehr als **10 fehlgeschlagene Passwort-Anmeldungen** innerhalb von **15 Minuten** | 15 Minuten warten und anschließend mit dem korrekten Passwort erneut anmelden. |
| **Anmeldung gelingt, aber Cookies halten nicht / ständiger Logout** | Browser blockiert Cookies (z. B. Drittanbieter-Blockade im eingebetteten Frame) oder HTTPS-Cookie-Regeln bei falscher Proxy-Konfiguration | Cookies für die Server-URL zulassen; bei Betrieb hinter einem Reverse Proxy HTTPS sauber konfigurieren. Die reguläre Sitzung gilt 24 Stunden und verlängert sich bei Aktivität automatisch. |
| **Fehler `No company selected` (`400`)** | Benutzer ist angemeldet, gehört aber noch keinem Unternehmen an oder hat keines ausgewählt | Im ersten Start-Dialog bzw. über das Benutzermenü oben ein bestehendes Unternehmen auswählen oder ein neues Unternehmen anlegen. |
| **Neuer Passwort-Benutzer lässt sich im Tab `Mitglieder` nicht anlegen** | Passwort kürzer als 8 Zeichen (`8–1024` Zeichen), E-Mail bereits vergeben (`409`) oder Passwort-Anmeldung am Server deaktiviert (`403`) | Prüfen, dass `PASSWORD_AUTH_ENABLED=true` in `dashrust.env` gesetzt ist; bei bereits bestehender E-Mail den Benutzer stattdessen im oberen Bereich **Mitglieder** per E-Mail hinzufügen. |

![Anmeldefehler bei fehlenden oder ungültigen Zugangsdaten auf der Login-Seite](/docs/images/kb/mgmt/01-auth-shell/login-validation-error.avif)

![Fehlermeldung im Dialog „Passwort ändern“ bei falschem aktuellem Passwort](/docs/images/kb/mgmt/01-auth-shell/dialog-change-password-wrong-current.avif)

Bei der Anmeldung externer MCP-Clients über OAuth 2.1 weist eine entsprechende Fehlerseite auf abgelaufene, abgebrochene oder ungültige Autorisierungsparameter hin — starten Sie die Verbindung in diesem Fall direkt im MCP-Client neu.

![Fehlerseite bei ungültiger oder abgelaufener OAuth-/MCP-Autorisierungsanfrage](/docs/images/kb/mgmt/15-sse-oauth-responsive/oauth-authorize-error.avif)

## Verwandte Themen

- [Einstellungen-Dialog: Alle 15 Tabs und Sichtbarkeitsregeln](/docs/einstellungen-dialog-und-rechte) — Vollständige Matrix aller 15 Tabs und Rechte
- [Banking (FinTS 3.0): Bankzugänge, Kontenabruf, TAN-Freigabe und Umsätze](/docs/banking-fints-konten) — Admin-Rechte zum Einrichten, Abrufen, Abgleichen und Entfernen von Bankzugängen
- [Anmeldung, initiales Admin-Konto und Passwort-Authentifizierung](/docs/anmeldung-und-passwort-auth) — Passwort-CLI (`--list-users`, `--create-password-user`, `--set-user-password`)
- [Unternehmensdaten, Mandantenwechsel, Mitglieder und Auto-Einladung](/docs/unternehmen-und-mitglieder) — Rollen und Passwort-Benutzer verwalten
- [Sicherheit und MCP-Anbindungen (OAuth)](/docs/sicherheit-und-mcp) — Eigenes Passwort ändern
- [Erstinbetriebnahme nach der Windows-Server-Installation](/docs/erstinbetriebnahme-windows) — Erster Login nach der Installation
