---
id: unternehmen-und-mitglieder
title: Unternehmensdaten, Mandantenwechsel, Mitglieder und Auto-Einladung
description: Dieses Dokument erklärt die Mandantenverwaltung in QuixPOS Mgmt: Stammdaten, Standardsprache und Steuersätze im Tab Unternehmen, den Wechsel zwischen…
---

# Unternehmensdaten, Mandantenwechsel, Mitglieder und Auto-Einladung

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument erklärt die Mandantenverwaltung in QuixPOS Mgmt: Stammdaten, Standardsprache und Steuersätze im Tab **Unternehmen**, den Wechsel zwischen mehreren Unternehmen, das Anlegen neuer **Passwort-Benutzer**, das Hinzufügen bestehender Konten, **Auto-Einladungen** per E-Mail, Rollen (**Benutzer** vs. **Administrator**) sowie den Schutz des letzten Administrators im Tab **Mitglieder**.

## 1. Unternehmensdaten pflegen (`Einstellungen → Unternehmen`)

Im Tab **Unternehmen** legen Administratoren die Basisdaten des aktuell gewählten Mandanten fest:
- **Name:** Firmen- oder Filialname (bis 255 Zeichen).
- **Standardsprache:** Umschaltbar zwischen **`Deutsch`** (`de`) und **`English`** (`en`) — relevant u. a. für Produktbeschreibungen, SEO-Texte und Artikel-Sync-Filter.
- **Normalsatz** (Regelsteuersatz, z. B. `19 %`) und **Ermäßigter Satz** (z. B. `7 %`): Zulässiger Bereich `0–100 %`. Diese Steuersätze stehen systemweit in Artikeln, Versandklassen und Dokumenten zur Auswahl.

![Einstellungen → Unternehmen: Firmenname, Standardsprache sowie Regel- und ermäßigter Steuersatz](/docs/images/kb/mgmt/02-settings-dialog/settings-unternehmen.avif)

## 2. Mehrere Unternehmen (Mandantenwechsel)

QuixPOS ist vollständig mandantenfähig — alle Artikel, Kategorien, Bestände, Belege, Kassen und VFS-Dateien sind streng pro Unternehmen getrennt:
- Über das **Benutzermenü** in der oberen Leiste wechseln Sie mit einem Klick zwischen allen Unternehmen, denen Ihr Konto angehört, oder legen ein neues Unternehmen an.
- Beim Mandantenwechsel aktualisiert der Server Ihre Sitzung; alle Ansichten und die Echtzeitverbindung wechseln automatisch auf das neue Unternehmen.
- Beim Anlegen eines neuen Unternehmens erstellt der Server automatisch die geschützte Kundengruppe **`POS`**, die zwei Standard-ZPL-Vorlagen (`FD057X032Z1`, `E025X013Z1`) sowie alle Standard-Skills und Beispiel-Applets im VFS.

![Benutzermenü in der Kopfleiste für Mandantenwechsel, neues Unternehmen und Einstellungen](/docs/images/kb/mgmt/01-auth-shell/user-menu-open.avif)

## 3. Mitglieder, Passwort-Benutzer & Einladungen (`Einstellungen → Mitglieder`)

Der Tab **Mitglieder** ist ausschließlich für **Administratoren** sichtbar und deckt vier Bereiche ab:

![Einstellungen → Mitglieder mit bestehenden Mitgliedern, Passwort-Benutzer-Formular, Einladungen und Telegram-Chats](/docs/images/kb/mgmt/02-settings-dialog/settings-mitglieder-populated.avif)

### A. Bestehende Mitglieder und Rollen
- Jedes Mitglied hat entweder die Rolle **Benutzer** (`user`) oder **Administrator** (`admin`).
- **Bereits registrierte Benutzer hinzufügen:** Geben Sie die E-Mail-Adresse eines bereits am Server bekannten Benutzers ein, um ihn dem Unternehmen hinzuzufügen. Ist die E-Mail noch nicht registriert (`404`), nutzen Sie stattdessen die **Einladung** oder **Passwort-Benutzer anlegen**.
- **Schutz des letzten Administrators (`409`):** Der letzte verbleibende Administrator eines Unternehmens kann weder auf *Benutzer* herabgestuft (*„Der letzte Administrator kann nicht herabgestuft werden.“*) noch entfernt werden (*„Der letzte Administrator kann nicht entfernt werden.“*).

### B. Neue Passwort-Benutzer anlegen *(wenn Passwort-Anmeldung aktiv ist)*
Auf dem **Windows-Server** und dem **eingebetteten Android-Server** ist die Passwort-Anmeldung standardmäßig aktiviert. Administratoren können im Tab **Mitglieder** direkt neue Mitarbeiterkonten erstellen:
- **E-Mail-Adresse** (eindeutig am Server)
- **Passwort:** **`8` bis `1024` Zeichen** (Leerzeichen am Anfang/Ende bleiben erhalten, sodass auch Passphrasen funktionieren).
- **Rolle:** `Benutzer` oder `Administrator`.
- Existiert bereits ein Konto mit dieser E-Mail (`409`), fügen Sie es stattdessen oben unter **Mitglieder** hinzu.
- Jeder Passwort-Benutzer kann sein eigenes Passwort später jederzeit unter [Einstellungen → Sicherheit & MCP](/docs/sicherheit-mcp-und-oeffentlicher-katalog) ändern.

### C. Auto-Einladungen (`Einladungen`)
- Ideal für Google-Anmeldung oder Benutzer, die sich erst später registrieren: Sie hinterlegen E-Mail-Adresse und gewünschte Rolle (`Benutzer` / `Administrator`).
- Sobald sich die Person erstmals anmeldet, wird sie automatisch in das Unternehmen mit der vorgegebenen Rolle aufgenommen. Offene Einladungen können jederzeit wieder gelöscht werden.

### D. Freigegebene Telegram Chat-IDs
- Im selben Tab **Mitglieder** tragen Administratoren autorisierte **Telegram Chat-IDs** samt Anzeigenamen und Rolle (`Benutzer` oder `Administrator`) ein — Details zur Nutzung finden Sie unter [Telegram-Bot einrichten und im Alltag nutzen](/docs/telegram-bot).

## Verwandte Themen

- [Einstellungen-Dialog: Alle 14 Tabs und Sichtbarkeitsregeln](/docs/einstellungen-dialog-und-rechte) — Übersicht aller Tabs und Admin-Einschränkungen
- [Anmeldung, initiales Admin-Konto und Passwort-Authentifizierung](/docs/anmeldung-und-passwort-auth) — Erstes Admin-Konto auf dem Windows-Server einrichten
- [Telegram-Bot einrichten und im Alltag nutzen](/docs/telegram-bot) — Freigegebene Chat-IDs mit dem Firmen-Bot koppeln
- [Sicherheit, MCP-Anbindungen (OAuth) und öffentlicher Katalog](/docs/sicherheit-mcp-und-oeffentlicher-katalog) — Eigenes Passwort ändern
- [Fehlerbehebung: Anmeldung, Passwort-Login und fehlende Einstellungs-Tabs](/docs/verwaltung-login-und-sichtbarkeit) — Hilfe bei fehlenden Admin-Rechten oder Login-Problemen
