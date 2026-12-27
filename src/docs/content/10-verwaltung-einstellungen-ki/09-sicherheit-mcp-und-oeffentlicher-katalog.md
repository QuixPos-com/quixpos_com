---
id: sicherheit-mcp-und-oeffentlicher-katalog
title: Sicherheit, MCP-Anbindungen (OAuth) und öffentlicher Katalog
description: Dieses Dokument beschreibt den Tab Einstellungen → Sicherheit & MCP in QuixPOS Mgmt: eigenes Passwort ändern, externe KI-Clients (wie VS Code / Copilot oder…
---

# Sicherheit, MCP-Anbindungen (OAuth) und öffentlicher Katalog

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument beschreibt den Tab **Einstellungen → Sicherheit & MCP** in QuixPOS Mgmt: eigenes Passwort ändern, externe KI-Clients (wie VS Code / Copilot oder andere MCP-Clients) per OAuth 2.1 + PKCE ohne manuelles Token über `<Server-URL>/mcp` anbinden, aktive MCP-Freigaben prüfen und widerrufen sowie den optionalen schreibgeschützten **öffentlichen Katalog** (`/public/<companyId>/…`) verstehen.

## 1. Eigenes Passwort ändern (`Einstellungen → Sicherheit & MCP`)

Sofern auf Ihrem Server die [Passwort-Anmeldung](/docs/anmeldung-und-passwort-auth) aktiviert ist (Standard auf dem Windows-Server und dem eingebetteten Android-Server), finden Sie im Tab **Sicherheit & MCP** die Schaltfläche zum **Passwort ändern** für Ihr eigenes Benutzerkonto. Neue Passwörter müssen mindestens **8 Zeichen** (maximal 1.024 Zeichen) lang sein.

![Dialog „Passwort ändern“ für das eigene Benutzerkonto](/docs/images/kb/mgmt/01-auth-shell/dialog-change-password-ready.avif)

## 2. Externe KI-Tools über MCP verbinden (OAuth 2.1 / PKCE)

`quixPosServer` enthält einen integrierten **MCP-Server (Model Context Protocol)** über Streamable HTTP. Damit können externe KI-Werkzeuge (z. B. VS Code mit Copilot im Agent-Modus oder andere kompatible MCP-Clients) sicher und benutzerbezogen auf Ihre QuixPOS-Daten und Werkzeuge zugreifen — ganz ohne Kopieren langlebiger Passwörter oder statischer API-Tokens:

1. Öffnen Sie **Einstellungen → Sicherheit & MCP** und kopieren Sie oben die angezeigte **MCP-Server-URL** (in der Regel `http://<Server>:4208/mcp` bzw. `https://<Server>:8443/mcp` oder `<Ihre-Domain>/mcp`).
2. Fügen Sie die URL in Ihrem MCP-Client (z. B. in VS Code über *Add MCP Server* → URL eingeben → Server-ID wie `quixpos` vergeben → Global oder Workspace wählen) ein.
3. Der Client erkennt die OAuth-Endpunkte automatisch über `/.well-known/oauth-authorization-server` und öffnet eine QuixPOS-Bestätigungsseite im Browser.
4. Melden Sie sich ggf. an und klicken Sie auf **Zulassen**. Die Sitzung wird sicher per OAuth 2.1 mit PKCE erstellt (der Autorisierungscode ist einmalig einlösbar).
5. Der verbundene Client erscheint sofort in der Liste **Aktive MCP-Clients** im Tab **Sicherheit & MCP**.

![OAuth-2.1-Bestätigungsseite beim Autorisieren eines externen MCP-Clients](/docs/images/kb/mgmt/15-sse-oauth-responsive/oauth-authorize-consent.avif)

![Einstellungen → Sicherheit & MCP mit MCP-Server-URL und aktivem verbundenem MCP-Client](/docs/images/kb/mgmt/15-sse-oauth-responsive/settings-sicherheit-mcp-active.avif)

### Freigaben prüfen und widerrufen
- In der Liste **Aktive MCP-Clients** sehen Sie alle derzeit berechtigten externen Anwendungen.
- Über das Papierkorb-Symbol an einem Client widerrufen Sie dessen Zugriff nach Sicherheitsabfrage sofort — bestehende Tokens dieses Clients werden ungültig.

![Widerrufen-Bestätigungsdialog für einen aktiven MCP-Client](/docs/images/kb/mgmt/15-sse-oauth-responsive/dialog-mcp-revoke-confirm.avif)

## 3. Öffentlicher Katalog (schreibgeschützte Produktabfrage)

Zusätzlich zu den geschützten ERP- und POS-Bereichen bietet der Server schreibgeschützte öffentliche Katalog-Endpunkte ohne Login-Cookie, über die eine Website oder ein externes Schaufenster Kategorien und Artikel eines Unternehmens abrufen kann:

- **Kategorien:** `GET /api/public/<companyId>/categories`
- **Artikelliste (mit Suche & Kategoriefilter, max. 200 Treffer je Abruf):** `GET /api/public/<companyId>/articles`
- **Artikeldetail:** `GET /api/public/<companyId>/articles/<sku>`

Dabei werden die Daten mit kurzem Cache (`max-age=60`) bereitgestellt und enthalten keine vertraulichen internen Einkaufs-, Kunden- oder Buchungsdaten.

## Sicherheitshinweis für Windows-Server im LAN / Internet

- Standardmäßig lauscht der Windows-Server im lokalen privaten Netzwerk (`HOST=0.0.0.0`, HTTP `4208`, selbstsigniertes HTTPS `8443`).
- Wenn Sie QuixPOS Mgmt, MCP oder den öffentlichen Katalog über das **Internet** erreichbar machen möchten, stellen Sie immer einen **Reverse Proxy mit vertrauenswürdigem TLS-Zertifikat** (z. B. Caddy, nginx, IIS ARR oder Traefik) davor — siehe [Netzwerk, HTTP/HTTPS-Ports, mDNS, Windows-Firewall und Reverse Proxy](/docs/netzwerk-https-mdns-und-firewall).

## Verwandte Themen

- [Anmeldung, initiales Admin-Konto und Passwort-Authentifizierung](/docs/anmeldung-und-passwort-auth) — Passwort-Login, Rate-Limit und Notfall-Passwort-Reset auf dem Windows-Server
- [Einstellungen-Dialog: Alle 14 Tabs und Sichtbarkeitsregeln](/docs/einstellungen-dialog-und-rechte) — Übersicht über den Tab `Sicherheit & MCP`
- [Unternehmensdaten, Mandantenwechsel, Mitglieder und Auto-Einladung](/docs/unternehmen-und-mitglieder) — Benutzerkonten und Rollen verwalten
- [Netzwerk, HTTP/HTTPS-Ports, mDNS, Windows-Firewall und Reverse Proxy](/docs/netzwerk-https-mdns-und-firewall) — Sichere Netzwerkanbindung für QuixPOS Mgmt und MCP
- [KI-Assistent (Webchat), Datei-Arbeitsbereich (VFS) und API-Guthaben](/docs/ki-assistent-webchat-und-vfs) — Interner KI-Assistent direkt in QuixPOS Mgmt
