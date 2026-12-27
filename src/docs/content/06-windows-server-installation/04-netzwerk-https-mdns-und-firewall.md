---
id: netzwerk-https-mdns-und-firewall
title: Netzwerk, HTTP/HTTPS-Ports, mDNS, Windows-Firewall und Reverse Proxy
description: In der Windows-Standardinstallation bindet quixPosServer alle IPv4-Schnittstellen (HOST=0.0.0.0) auf HTTP-Port 4208 und selbstsigniertem HTTPS-Port 8443…
---

# Netzwerk, HTTP/HTTPS-Ports, mDNS, Windows-Firewall und Reverse Proxy

[badge:Windows-Server (quixPosServer):default] [badge:Android-App (QuixPOS):default] [badge:QuixPOS Mgmt:default]

> [!NOTE]
> In der Windows-Standardinstallation bindet `quixPosServer` alle IPv4-Schnittstellen (`HOST=0.0.0.0`) auf HTTP-Port `4208` und selbstsigniertem HTTPS-Port `8443`, macht sich über mDNS/Bonjour automatisch als `quixposserver.local` für Android-Kassen auffindbar und legt passende Windows-Firewallregeln für TCP `4208`, TCP `8443` und UDP `5353` im Netzwerkprofil **Privat** an. Dieses Dokument erklärt Zertifikate, mDNS-Voraussetzungen, Firewall-Stolpersteine, CORS-Regeln und die sichere Bereitstellung über einen Reverse Proxy im Internet.

## Standard-Ports und Erreichbarkeit im lokalen Netzwerk

Der Windows-Server bedient über seine beiden Ports gleichzeitig die API, die POS-Synchronisation (`/api/v1/*`), die integrierte Verwaltungsoberfläche **QuixPOS Mgmt** (`/`) sowie die Web-Kassenansicht (`/POS/`):

| Einstellung | Windows-Standard | Zweck | Typische Aufruf-URLs |
| --- | --- | --- | --- |
| `HOST` | `0.0.0.0` | Netzwerk-Bindung (`0.0.0.0` = alle IPv4-Adapter, `127.0.0.1` = nur lokaler PC, `[::]` = IPv6/IPv4) | — |
| `PORT` | `4208` | Unverschlüsselter HTTP-Port (lokaler Zugriff, LAN-Verwaltung, Reverse-Proxy-Ziel) | `http://127.0.0.1:4208/` oder `http://<Server-IP>:4208/` |
| `HTTPS_PORT` | `8443` | Verschlüsselter HTTPS-Port mit selbstsigniertem Zertifikat (empfohlen für Android-Kassen im LAN; `0` deaktiviert HTTPS) | `https://<Server-IP>:8443/` oder `https://quixposserver.local:8443/` |

Sie können `HOST`, `PORT` und `HTTPS_PORT` bereits bei der Installation (MSI-Dialog oder `msiexec`), jederzeit über den Tray-Monitor (**Rechtsklick → `Network Settings...`**) oder direkt in `C:\ProgramData\quixPosServer\dashrust.env` anpassen.

![Tray-Dialog „QuixPOS Server — Network Settings“ zur Anpassung von HOST, HTTP-Port 4208 und HTTPS-Port 8443](/docs/images/kb/windows/tray-02-network-settings.avif)

## Selbstsigniertes HTTPS-Zertifikat (`certs\`)

Sobald `HTTPS_PORT` größer als `0` ist (Standard `8443`), prüft `quixPosServer` beim Start die Pfade `HTTPS_KEY_PATH` (Standard `C:\ProgramData\quixPosServer\certs\key.pem`) und `HTTPS_CERT_PATH` (Standard `C:\ProgramData\quixPosServer\certs\cert.pem`):

- **Automatische Erzeugung:** Fehlen die Dateien beim ersten Start, erzeugt der Server selbstständig ein selbstsigniertes X.509-Zertifikat inklusive privatem Schlüssel für `localhost`, `quixposserver.local` und `127.0.0.1`.
- **Eigenes Zertifikat verwenden:** Vorhandene PEM-Dateien an diesen Pfaden werden vom Server **nicht** überschrieben. Sie können dort ein eigenes internes CA-Zertifikat ablegen (im PEM-Format) und den Dienst neu starten.
- **Browser vs. Android-App:** Im Webbrowser erscheint bei einem selbstsignierten Zertifikat im LAN eine übliche Sicherheitswarnung (Ausnahme bestätigen oder lokal über `http://127.0.0.1:4208/` arbeiten). Die QuixPOS Android-App prüft bei der Kopplung gezielt den SHA-1-Zertifikats-Fingerabdruck des Servers und kommuniziert verschlüsselt über Port `8443`.
- **HTTPS abschalten:** Setzen Sie `HTTPS_PORT=0` (auch `false`, `none` oder `disabled` werden akzeptiert), wenn HTTPS nicht benötigt wird oder vollständig durch einen vorgeschalteten Reverse Proxy übernommen wird.

## Automatische Server-Erkennung per mDNS / Bonjour

Für eine schnelle Einrichtung der Android-Kassen bringt `quixPosServer` einen eigenen, integrierten mDNS-/Bonjour-Dienst mit — Sie müssen unter Windows **keinen** separaten Apple Bonjour Service installieren.

- **Standardverhalten:** Ist `MDNS_ENABLED=true` (Standard), `HTTPS_PORT` aktiviert (nicht `0`) und `HOST` keine reine Loopback-Adresse (`127.0.0.1`, `::1`, `localhost`), kündigt sich der Server im lokalen Netzwerk als `quixposserver._https._tcp.local.` unter dem Hostnamen `quixposserver.local` auf dem konfigurierten `HTTPS_PORT` an.
- **Instanzname anpassen (`MDNS_NAME`):** Wenn Sie mehrere Server im selben Netzwerk betreiben, vergeben Sie in `dashrust.env` eindeutige Namen (z. B. `MDNS_NAME=quixpos-filiale2`). Der Name wird automatisch in kleingeschriebene DNS-Zeichen umgewandelt (`quixpos-filiale2.local`).
- **mDNS abschalten:** Setzen Sie `MDNS_ENABLED=false` (oder `0`) in `dashrust.env` und starten Sie den Dienst neu.

Damit Android-Tablets den Server über die automatische Suche finden (siehe [Synchronisation mit dem Server, PIN-Kopplung und mDNS](/docs/synchronisation-und-kopplung)), müssen vier Bedingungen erfüllt sein:

1. `HTTPS_PORT` ist ungleich `0` (mDNS bewirbt ausschließlich den HTTPS-Endpunkt).
2. `HOST` steht auf `0.0.0.0`, `[::]` oder der konkreten LAN-IP des Servers (nicht `127.0.0.1`).
3. UDP-Port `5353` ist in der Windows-Firewall erlaubt.
4. Windows-Server und Android-Tablets befinden sich im selben Subnetz/VLAN und im WLAN-Router ist **Client-Isolation / AP-Isolation** deaktiviert sowie **Multicast** erlaubt.

## Windows-Firewallregeln und Netzwerkprofil „Privat“

Wenn bei der Installation die Option **Windows-Firewallregel hinzufügen (lokales Subnetz, Privat)** (`ADD_FIREWALL_RULE=1`, Standard) aktiv war, legt der Installer bis zu drei eingehende Regeln in der **Windows Defender Firewall mit erweiterter Sicherheit** an:

| Regelname | Protokoll & Port | Programmbindung | Geltungsbereich & Profil |
| --- | --- | --- | --- |
| `QuixPOS Server HTTP (<PORT>)` | TCP `4208` (bzw. gewählter `PORT`) | `C:\Program Files\quixPosServer\quixPosServer.exe` | Lokales Subnetz (`localSubnet`), Profil **Privat** |
| `QuixPOS Server HTTPS (<HTTPS_PORT>)` | TCP `8443` (nur angelegt, wenn `HTTPS_PORT` ≠ `0`) | `C:\Program Files\quixPosServer\quixPosServer.exe` | Lokales Subnetz (`localSubnet`), Profil **Privat** |
| `QuixPOS Server mDNS/Bonjour (UDP 5353)` | UDP `5353` | `C:\Program Files\quixPosServer\quixPosServer.exe` | Lokales Subnetz (`localSubnet`), Profil **Privat** |

> **Häufigste Ursache für Verbindungsprobleme:** Windows stuft neue LAN- oder WLAN-Verbindungen oft automatisch als **Öffentliches Netzwerk** ein. In diesem Fall greifen die Firewallregeln für das Profil **Privat** nicht und Android-Kassen können den Server nicht erreichen!
> - **Lösung unter Windows 10/11:** Öffnen Sie **Einstellungen → Netzwerk und Internet → Ethernet** (bzw. **WLAN**) und ändern Sie den Netzwerkprofiltyp auf **Privates Netzwerk**.
> - **Domänen-Netzwerke (Active Directory):** In Windows-Domänen ist das Profil **Domäne** aktiv. Aktivieren Sie in der **Windows Defender Firewall mit erweiterter Sicherheit** bei den drei QuixPOS-Regeln zusätzlich das Profil **Domäne** (Reiter **Erweitert**).
> - **Nach manueller Portänderung:** Wenn Sie `PORT` oder `HTTPS_PORT` nach der Installation über `Network Settings...` oder `dashrust.env` ändern, passen Sie die Portnummern in den Firewallregeln entsprechend an oder führen Sie ein MSI-Upgrade mit `APPLY_NETWORK=1` aus.

## CORS-Freigaben für Browser-Zugriffe

Standardmäßig akzeptiert `quixPosServer` Browser-Anfragen von:

- `localhost`, `127.0.0.1` und allen privaten LAN-IPv4-Adressen (`192.168.x.x`, `10.x.x.x`, `172.16.x.x–172.31.x.x`),
- `quixpos.com` und `*.quixpos.com`,
- sowie allen zusätzlich in `CORS_ORIGINS` (kommagetrennt in `dashrust.env`) hinterlegten Ursprüngen.

Wenn Sie QuixPOS Mgmt über eine eigene interne oder öffentliche Domain (z. B. `https://kasse.ihrefirma.de`) hinter einem Reverse Proxy betreiben, ergänzen Sie diese URL bei Bedarf in `CORS_ORIGINS` und setzen Sie `FRONTEND_URL` entsprechend.

## Sicherer Internet-Zugriff über einen Reverse Proxy

Geben Sie den unverschlüsselten HTTP-Port `4208` oder das selbstsignierte Zertifikat auf Port `8443` **nicht** direkt im öffentlichen Internet frei. Für externe Zugriffe oder zentrale Server empfehlen wir:

1. Binden Sie `quixPosServer` lokal an `HOST=127.0.0.1` und `PORT=4208` (optional `HTTPS_PORT=0`, sofern keine lokalen mDNS-Kassen direkt zugreifen).
2. Terminieren Sie TLS mit einem offiziellen Zertifikat (z. B. Let's Encrypt) vor dem Server mittels **Caddy**, **nginx**, **IIS ARR** oder **Traefik** und leiten Sie Anfragen an `http://127.0.0.1:4208` weiter.
3. **Wichtige Proxy-Einstellungen für reibungslosen Betrieb:**
   - **SSE-Buffering deaktivieren:** QuixPOS Mgmt, Android-Kassen und der Druck-Agent nutzen Server-Sent Events (`/api/events`, `/api/v1/events`, `/api/agent/events`). Schalten Sie Antwort-Pufferung im Proxy ab (bei nginx z. B. `proxy_buffering off;`, `proxy_read_timeout 3600s;`, HTTP/1.1 mit leerem `Connection`-Header), damit Live-Updates ohne Verzögerung ankommen.
   - **Proxy-Header weiterleiten:** Senden Sie `Host`, `X-Forwarded-For` und `X-Forwarded-Proto` mit, damit das Login-Rate-Limiting einzelne Client-IPs sauber unterscheiden kann.
   - **Upload-Limit angleichen:** Erlauben Sie im Reverse Proxy mindestens die in `BODY_LIMIT` konfigurierte Anfragegröße (Standard `100mb`), damit Artikelbilder und Unternehmens-Importe (ZIP) nicht vom Proxy abgelehnt werden.

## Wichtige Regeln und typische Fehler

- **Port bereits belegt (`Port 4208 (HTTP) on 0.0.0.0 is already in use`):** Der Dienst bricht den Start sofort mit einer klaren Meldung im Log bzw. in der Ereignisanzeige ab. Ermitteln Sie den blockierenden Prozess per `netstat -ano | findstr :4208` oder wählen Sie über `Network Settings...` einen freien Port.
- **Ports unter 1024:** Ports unterhalb von `1024` (wie `80` oder `443`) erfordern erhöhte Bindungsrechte und sind für den Dienstbenutzer `NT SERVICE\quixPosServer` nicht empfohlen — verwenden Sie Ports `>= 1024` und schalten Sie für `80`/`443` einen Reverse Proxy vor.
- **IPv6-Notation:** Bei Angabe von IPv6 in `HOST` sind eckige Klammern Pflicht (z. B. `[::]`, nicht `::`).
- **mDNS taucht auf Android nicht auf, obwohl HTTPS läuft:** Prüfen Sie zuerst `HOST` (muss ungleich `127.0.0.1` sein), das Windows-Netzwerkprofil (**Privat**), die Firewallregel für UDP `5353` sowie WLAN-Router-Einstellungen (Multicast / Client-Isolation). Alternativ können Sie in der Android-App immer direkt `https://<Server-IP>:8443` eintragen.

## Verwandte Themen

- [Windows System-Tray-Monitor (quixPosServer-tray.exe)](/docs/windows-tray-app) — `HOST`, `PORT` und `HTTPS_PORT` bequem über `Network Settings...` ändern
- [Konfigurationsdatei dashrust.env und wichtige Server-Parameter](/docs/konfiguration-dashrust-env) — alle Netzwerk-, TLS-, mDNS- und CORS-Parameter im Detail
- [Synchronisation mit dem Server, PIN-Kopplung und mDNS](/docs/synchronisation-und-kopplung) — wie die Android-App den Windows-Server über mDNS oder IP findet und koppelt
- [Erstinbetriebnahme nach der Windows-Server-Installation](/docs/erstinbetriebnahme-windows) — Netzwerkprüfung nach der Installation
- [Fehlerbehebung: Windows-Dienst startet nicht, Ports, Firewall und MSSQL](/docs/windows-server-start-und-netzwerk) — Schritt-für-Schritt-Lösungen bei Portkonflikten und Firewall-Blockaden
- [Fehlerbehebung: Android-Synchronisation, mDNS, HTTPS und Kopplung](/docs/android-sync-und-verbindungsfehler) — Fehlerdiagnose auf Android-Seite bei Verbindungsproblemen
