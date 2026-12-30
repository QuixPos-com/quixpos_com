---
id: anmeldung-und-passwort-auth
title: Anmeldung, initiales Admin-Konto und Passwort-Authentifizierung
description: Unter Windows aktiviert der MSI-Installer standardmäßig die Passwort-Authentifizierung (PASSWORD_AUTH_ENABLED=true) und erzeugt kryptografisch sichere…
---

# Anmeldung, initiales Admin-Konto und Passwort-Authentifizierung

[badge:Windows-Server (quixPosServer):default] [badge:QuixPOS Mgmt:default]

> [!NOTE]
> Unter Windows aktiviert der MSI-Installer standardmäßig die Passwort-Authentifizierung (`PASSWORD_AUTH_ENABLED=true`) und erzeugt kryptografisch sichere Geheimschlüssel (`JWT_SECRET` und `PASSWORD_PEPPER`) in `dashrust.env`. Dieses Dokument beschreibt die Einrichtung des initialen Admin-Kontos (im MSI-Setup, über den Tray-Monitor oder per `msiexec`), Passwortregeln und Brute-Force-Schutz, das Anlegen weiterer Benutzer sowie die **Selbstregistrierung per 6-stelliger Einladungs-PIN** (**Mit PIN registrieren**), die optionale Kombination mit Google SSO sowie das Zurücksetzen vergessener Passwörter über die Server-Befehlszeile.

## Verfügbare Anmeldeverfahren am Windows-Server

Auf der Anmeldeseite **QuixPOS — Management Interface Login** unterstützt `quixPosServer` zwei reguläre Anmeldeverfahren, die sich einzeln oder parallel betreiben lassen:

| Verfahren | Aktivierung in `dashrust.env` | Typischer Einsatz unter Windows |
| --- | --- | --- |
| **E-Mail & Passwort (Standard)** | `PASSWORD_AUTH_ENABLED=true` + nicht-leerer `PASSWORD_PEPPER` | Standardmäßig nach jeder MSI-Installation aktiv; funktioniert komplett offline im LAN ohne Internetzugang |
| **Google-Anmeldung (Google SSO)** | `GOOGLE_CLIENT_ID=<Ihre-Google-OAuth-Client-ID>` | Optional zusätzlich oder alternativ, wenn Mitarbeiter sich mit Google-Konten anmelden sollen (Schaltfläche **Mit Google anmelden**) |

![Anmeldeseite „QuixPOS — Management Interface Login“ mit E-Mail-/Passwort-Formular und optionaler Google-Anmeldung](/docs/images/kb/mgmt/01-auth-shell/login-empty.avif)

![Fehlermeldung „E-Mail oder Passwort ist ungültig.“ bei fehlerhaften Anmeldedaten](/docs/images/kb/mgmt/01-auth-shell/login-validation-error.avif)

> [!NOTE]
> **Hinweis zu `LOCAL_NO_AUTH`:** Die Variable `LOCAL_NO_AUTH=true` (Standardkonto `local@pos.quixpos`) ist für den eingebetteten Android-Server bzw. lokale Testumgebungen vorgesehen. Auf einem produktiven Windows-Server im Netzwerk bleibt sie deaktiviert, damit alle Benutzer sauber per Passwort oder Google SSO authentifiziert werden.

## Initiales Admin-Konto einrichten (3 Wege)

Um sich nach der Installation erstmals in QuixPOS Mgmt anzumelden, benötigt der Server mindestens ein Benutzerkonto mit Passwort. Sie können das initiale Admin-Konto auf drei Wegen festlegen:

1. **Bereits während der grafischen MSI-Installation:** Tragen Sie im Schritt **Dienst- & Datenbankkonfiguration** die Felder **Admin E-Mail** und **Admin-Passwort** ein.
2. **Bei einer unbeaufsichtigten Installation (`msiexec`):** Übergeben Sie die Properties `PASSWORD_AUTH_INITIAL_EMAIL` und `PASSWORD_AUTH_INITIAL_PASSWORD`.
3. **Jederzeit nachträglich über den Windows-Tray-Monitor:**
   - Rechtsklick auf das Tray-Symbol → **`Password Auth Settings...`**
   - **Initial Admin Email (`PASSWORD_AUTH_INITIAL_EMAIL`):** gültige E-Mail-Adresse eintragen (z. B. `admin@quixpos.local`)
   - **Initial Admin Password (`min. 8 chars`):** Passwort mit 8 bis 1024 Zeichen eingeben
   - Kontrollkästchen **`Restart service after saving`** aktiviert lassen und auf **`Save`** klicken (UAC bestätigen)

![Tray-Dialog „QuixPOS Server — Password Auth Settings“ zur Einrichtung des initialen Admin-Kontos und zur Bereinigung von PASSWORD_AUTH_INITIAL_PASSWORD](/docs/images/kb/windows/tray-03-password-auth-settings.avif)

### Wie der Server das initiale Konto beim Start anlegt

Beim jedem Dienststart prüft `quixPosServer`, ob sowohl `PASSWORD_AUTH_INITIAL_EMAIL` als auch `PASSWORD_AUTH_INITIAL_PASSWORD` ausgefüllt sind:

- **Konto existiert noch nicht:** Der Server legt das Benutzerkonto an und speichert das Passwort sicher gehasht in der Datenbank.
- **Konto existiert bereits, hat aber noch kein Passwort** (z. B. ein früheres Google-Konto): Der Server hinterlegt das Passwort für dieses Konto.
- **Konto hat bereits ein Passwort:** Der Server **überschreibt das bestehende Passwort niemals**! Dadurch bleibt ein später in QuixPOS Mgmt geändertes Passwort auch nach Neustarts und Updates geschützt.
- **Nur E-Mail oder nur Passwort angegeben:** Der Server protokolliert eine Warnung und überspringt die automatische Anlage.

> **Empfohlene Absicherung nach dem ersten Login:** Melden Sie sich in QuixPOS Mgmt an, legen Sie Ihr erstes Unternehmen an und ändern Sie ein vorläufiges Passwort über das **Benutzermenü → Passwort ändern**. Öffnen Sie anschließend im Tray-Monitor erneut **`Password Auth Settings...`**, haken Sie **`Clear PASSWORD_AUTH_INITIAL_PASSWORD`** an und speichern Sie — so verbleibt das Erstpasswort nicht länger im Klartext in `dashrust.env`.

## Passwortregeln, Sicherheit und Sitzungsverhalten

- **Passwortlänge:** Mindestens **8** und höchstens **1024 Zeichen**. Leerzeichen bleiben bewusst erhalten, sodass sich auch lange Passphrasen verwenden lassen. Steuerzeichen sind nicht erlaubt.
- **Verschlüsselte Speicherung (`PASSWORD_PEPPER`):** Jedes Passwort wird doppelt gesalzen gespeichert (serverseitiger `PASSWORD_PEPPER` per HMAC-SHA256 kombiniert mit einem zufälligen Einzelsalz pro Benutzer und `scrypt`).
- **Brute-Force-Schutz (Rate-Limiting):** Nach **10 fehlgeschlagenen Anmeldeversuchen innerhalb von 15 Minuten** (pro Client-IP und E-Mail-Adresse) sperrt der Server weitere Versuche vorübergehend mit HTTP `429` (*„Zu viele fehlgeschlagene Anmeldeversuche. Bitte warten Sie 15 Minuten und versuchen Sie es erneut.“*). Ein erfolgreicher Login setzt den Zähler sofort zurück.
- **Sitzungsdauer:** Nach erfolgreicher Anmeldung stellt der Server ein signiertes Session-Cookie (JWT, signiert mit `JWT_SECRET`) mit **24 Stunden** Gültigkeit aus. Bei aktiver Nutzung verlängert sich die Sitzung automatisch, sobald weniger als 2 Stunden Restlaufzeit übrig sind.

## Weitere Benutzer anlegen und Passwort ändern

### Neue Passwort-Benutzer in QuixPOS Mgmt erstellen (für Admins)

1. Öffnen Sie in QuixPOS Mgmt **Einstellungen → Mitglieder**.
2. Nutzen Sie den Bereich **Passwort-Benutzer anlegen**: Tragen Sie **E-Mail**, **Passwort** (8–1024 Zeichen) und die gewünschte Rolle (`user` oder `admin`) ein.
3. Das Konto wird sofort angelegt und dem aktuellen Unternehmen zugewiesen. Weitere Details zu Rollen, Einladungs-PINs und Einladungen finden Sie unter [Unternehmensdaten, Mandantenwechsel, Mitglieder und Auto-Einladung](/docs/unternehmen-und-mitglieder).

### Selbstregistrierung per 6-stelliger Einladungs-PIN (`Mit PIN registrieren`)

Statt ein vorläufiges Passwort für neue Mitarbeiter festzulegen, können Administratoren unter **Einstellungen → Mitglieder → Einladungs-PINs** eine einmalige **6-stellige Einladungs-PIN** mit Ziel **`Passwort-Konto`** und gewünschter Rolle erzeugen und weitergeben:

1. Auf der Anmeldeseite **QuixPOS — Management Interface Login** wechselt der Mitarbeiter vom Tab **Anmelden** auf **`Mit PIN registrieren`** (*„Erstellen Sie mit Ihrer E-Mail-Adresse und einer 6-stelligen Einladungs-PIN ein neues Passwort-Konto.“*).
2. Der Mitarbeiter gibt seine **`E-Mail`**, die **`Einladungs-PIN`** (*6-stellige PIN von Ihrem Administrator*) und sein selbst gewähltes **`Passwort`** (*Mindestens 8 Zeichen (Leerzeichen bleiben erhalten)*) ein und klickt auf **`Konto erstellen`**.
3. Das neue Konto wird angelegt, dem Unternehmen direkt mit der in der PIN hinterlegten Rolle zugewiesen und sofort angemeldet.
4. **Sicherheit & Einmalverwendung:** Jede PIN wird bei der Einlösung atomar verbraucht. Ungültige oder bereits benutzte PINs lehnt der Server mit *„Ungültige oder bereits verwendete Einladungs-PIN.“* ab; wiederholte Fehlversuche werden per Rate-Limit (`HTTP 429`) gebremst.

![Anmeldeseite im Tab „Mit PIN registrieren“ für die Selbstregistrierung eines neuen Passwort-Kontos per 6-stelliger Einladungs-PIN](/docs/images/kb/mgmt/kb-extra/login-register-pin.avif)

### Eigenes Passwort ändern

Jeder angemeldete Passwort-Benutzer kann sein Passwort selbst ändern — entweder über das **Benutzermenü (oben rechts) → Passwort ändern** oder über **Einstellungen → Sicherheit → Passwort ändern**. Geben Sie dort **Aktuelles Passwort**, **Neues Passwort** und **Neues Passwort bestätigen** ein.

![Dialog „Passwort ändern“ mit den drei Pflichtfeldern und dem Hinweis zur Passwortlänge (8–1024 Zeichen)](/docs/images/kb/mgmt/01-auth-shell/dialog-change-password.avif)

![Ausgefüllter Dialog „Passwort ändern“ mit aktivierter Bestätigungsschaltfläche](/docs/images/kb/mgmt/01-auth-shell/dialog-change-password-ready.avif)

## Benutzerverwaltung und Passwort-Reset über die Befehlszeile (Notfallhilfe)

Wenn der einzige Administrator sein Passwort vergessen hat oder Sie Konten skriptgesteuert verwalten möchten, bietet `quixPosServer.exe` direkte Verwaltungsbefehle (in einer **Administrator-PowerShell** ausführen):

### 1. Vorhandene Benutzerkonten auflisten

```powershell
& "C:\Program Files\quixPosServer\quixPosServer.exe" `
  --work-dir "C:\ProgramData\quixPosServer" `
  --env-file "C:\ProgramData\quixPosServer\dashrust.env" `
  --list-users
```

### 2. Passwort eines bestehenden Kontos zurücksetzen

```powershell
$env:PASSWORD_AUTH_CLI_PASSWORD = "NeuesSicheresPasswort123"
& "C:\Program Files\quixPosServer\quixPosServer.exe" `
  --work-dir "C:\ProgramData\quixPosServer" `
  --env-file "C:\ProgramData\quixPosServer\dashrust.env" `
  --set-user-password "admin@quixpos.local"
Remove-Item Env:PASSWORD_AUTH_CLI_PASSWORD
```

### 3. Zusätzlichen Passwort-Benutzer per CLI anlegen

```powershell
$env:PASSWORD_AUTH_CLI_PASSWORD = "WeiteresPasswort123"
& "C:\Program Files\quixPosServer\quixPosServer.exe" `
  --work-dir "C:\ProgramData\quixPosServer" `
  --env-file "C:\ProgramData\quixPosServer\dashrust.env" `
  --create-password-user "notfall-admin@quixpos.local"
Remove-Item Env:PASSWORD_AUTH_CLI_PASSWORD
```

> [!NOTE]
> **Hinweis:** Ist `PASSWORD_AUTH_CLI_PASSWORD` nicht gesetzt, lesen `--set-user-password` und `--create-password-user` das Passwort alternativ von der Standardeingabe (`stdin`). Übergeben Sie stets `--work-dir` und `--env-file`, damit derselbe `PASSWORD_PEPPER` und dieselbe Datenbank wie im laufenden Dienst verwendet werden!

## Google SSO zusätzlich einrichten

Wenn sich Benutzer zusätzlich mit einem Google-Konto anmelden sollen:

1. Tragen Sie Ihre Google OAuth Client-ID als `GOOGLE_CLIENT_ID=...` in `C:\ProgramData\quixPosServer\dashrust.env` ein und starten Sie den Dienst neu.
2. Auf der Login-Seite erscheint unter dem Passwort-Formular automatisch der Trenner **oder** mit der Schaltfläche **Mit Google anmelden**.
3. Standardmäßig dürfen sich nur bereits existierende Benutzer oder per **Auto-Einladung** (in **Einstellungen → Mitglieder**) freigeschaltete E-Mail-Adressen anmelden. Nur wenn Sie bewusst `IMPLICIT_CREATE=true` setzen, darf sich jedes beliebige Google-Konto selbst registrieren.

## Wichtige Regeln und typische Fehler

- **Niemals `PASSWORD_PEPPER` im Betrieb ändern oder löschen:** Alle in der Datenbank gespeicherten Passwort-Hashes hängen kryptografisch von `PASSWORD_PEPPER` ab. Ändern Sie diesen Wert, schlägt jede Passwort-Anmeldung mit `E-Mail oder Passwort ist ungültig.` fehl und alle Passwörter müssten per `--set-user-password` neu gesetzt werden. Der MSI-Installer und der Tray-Monitor schützen einen vorhandenen `PASSWORD_PEPPER` daher automatisch.
- **„Derzeit ist keine Anmeldemethode konfiguriert.“:** Weder `PASSWORD_AUTH_ENABLED=true` noch `GOOGLE_CLIENT_ID` sind wirksam gesetzt. Öffnen Sie im Tray **`Password Auth Settings...`**, speichern Sie mit aktiviertem Dienst-Neustart und laden Sie die Browserseite neu.
- **Dienst startet nicht wegen fehlendem `PASSWORD_PEPPER`:** Wenn `PASSWORD_AUTH_ENABLED=true` manuell gesetzt wurde, `PASSWORD_PEPPER` aber leer ist, bricht der Server den Start aus Sicherheitsgründen ab. Öffnen Sie **`Password Auth Settings...`** und klicken Sie auf **`Save`** — der Tray-Monitor generiert automatisch einen neuen 64-Zeichen-`PASSWORD_PEPPER`.
- **Passwort über `Password Auth Settings...` geändert, aber Login funktioniert noch immer mit dem alten Passwort:** Erwartetes Sicherheitsverhalten — ein bereits existierendes Passwort eines Benutzers wird durch `PASSWORD_AUTH_INITIAL_PASSWORD` nicht überschrieben. Nutzen Sie zum Zurücksetzen entweder **Passwort ändern** in QuixPOS Mgmt oder den oben beschriebenen CLI-Befehl `--set-user-password`.
- **„Passwort-Anmeldung ist auf dem Server deaktiviert.“:** `PASSWORD_AUTH_ENABLED` steht in `dashrust.env` nicht auf `true` (oder der Dienst wurde nach der Änderung noch nicht neu gestartet).

## Verwandte Themen

- [Windows System-Tray-Monitor (quixPosServer-tray.exe)](/docs/windows-tray-app) — Einrichtung über den Dialog `Password Auth Settings...`
- [Konfigurationsdatei dashrust.env und wichtige Server-Parameter](/docs/konfiguration-dashrust-env) — alle Sicherheits- und Authentifizierungsvariablen (`JWT_SECRET`, `PASSWORD_PEPPER`, `GOOGLE_CLIENT_ID`)
- [Erstinbetriebnahme nach der Windows-Server-Installation](/docs/erstinbetriebnahme-windows) — erste Anmeldung und Anlegen des ersten Unternehmens
- [Unternehmensdaten, Mandantenwechsel, Mitglieder und Auto-Einladung](/docs/unternehmen-und-mitglieder) — weitere Benutzer und Rollen in QuixPOS Mgmt verwalten
- [Sicherheit, MCP-Anbindungen (OAuth) und öffentlicher Katalog](/docs/sicherheit-mcp-und-oeffentlicher-katalog) — Sicherheits-Tab und Passwortänderung in QuixPOS Mgmt
- [Fehlerbehebung: Anmeldung, Passwort-Login und fehlende Einstellungs-Tabs](/docs/verwaltung-login-und-sichtbarkeit) — gezielte Lösungen bei Login-Fehlern und Berechtigungsproblemen
