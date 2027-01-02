---
id: eingebetteter-android-server
title: Eingebetteter Android-Server (internes quixPosServer-Backend)
description: Die QuixPOS Android-App enthält einen vollwertigen, optional zuschaltbaren quixPosServer direkt auf dem Android-Gerät – ganz ohne separaten Windows-PC.
---

# Eingebetteter Android-Server (internes quixPosServer-Backend)

[badge:Android-App (QuixPOS):default] [badge:Eingebetteter Android-Server:default] [badge:QuixPOS Mgmt:default]

> [!NOTE]
> Die QuixPOS Android-App enthält einen vollwertigen, optional zuschaltbaren **`quixPosServer`** direkt auf dem Android-Gerät – ganz ohne separaten Windows-PC. Nach Aktivierung unter **Einstellungen → Synchronisation → Internen Server verwenden** synchronisiert sich die Kasse direkt im Prozess ohne Kopplungscode, öffnet **QuixPOS Mgmt** automatisch angemeldet als Lesezeichen-Tab und schaltet die lokale Druckerfreigabe dauerhaft ein. Über den **Vollen Netzwerk-Modus** erreichen bei Bedarf auch andere Geräte im WLAN das interne Backend über HTTP, HTTPS (Port **8443**) und mDNS (`quixposserver.local`).

## Wo Sie die Funktion finden / Voraussetzungen

Sie finden die Steuerung entweder direkt beim allerersten App-Start im Einrichtungsdialog **Willkommen bei QuixPOS** (Schalter **Internen Server verwenden** + **Firmenname** → **Mit internem Server starten**) oder jederzeit nachträglich ganz oben unter **Einstellungen → Synchronisation** im Abschnitt **Internen Server verwenden**.

**Voraussetzungen & Plattformhinweise:**

- Ausschließlich in der nativen **Android-App** verfügbar (unterstützte Prozessorarchitekturen: `arm64-v8a` und `x86_64`); im Webbrowser steht diese Option nicht zur Verfügung.
- Standardmäßig ist der interne Server **ausgeschaltet**.
- Für den zuverlässigen Dauerbetrieb im Hintergrund – insbesondere im **Vollen Netzwerk-Modus** – sollten Sie die beim Einschalten angefragten Android-Systemberechtigungen für **Benachrichtigungen** und **Akku-Optimierung deaktivieren** zulassen.

![Einstellungen → Synchronisation: Bei ausgeschaltetem internem Server werden die externen Sync-Server-Verbindungsdaten angezeigt; auf Android steht darüber der Abschnitt „Internen Server verwenden“](/docs/images/kb/android/settings-sync.avif)

## Was beim Einschalten automatisch geschieht

Sobald Sie **Internen Server verwenden** einschalten, übernimmt QuixPOS folgende Aufgaben vollautomatisch:

### 1. Vollständig isoliertes Backend auf dem Gerät
QuixPOS startet das eingebettete `quixPosServer`-Backend in einem eigenen, streng getrennten Datenverzeichnis (`quixposserver/` im App-Speicher) mit eigener SQLite-Datenbank (`dash.db`), eigenem Medienspeicher, VFS-Arbeitsbereich, Uploads und Protokollen. Die lokale Kassen-Datenbank (`pos420.db`) bleibt davon vollständig isoliert.

### 2. Direkte Synchronisation ohne Kopplungscode
Die Kasse kommuniziert intern direkt mit dem Backend – ohne Netzwerk-Socket und ohne manuelles Eingeben eines 6-stelligen Kopplungscodes. Die Felder für einen externen Sync-Server werden automatisch ausgeblendet. Im Sync-Statusdialog steht als Server **Interner Server (direkt)** und als Protokoll `direct`; das Wolken-Symbol in der App-Leiste erscheint **ausgefüllt**. Ist auf dem internen Server noch keine Firma angelegt, zeigt der **Synchronisation**-Dialog den Hinweis *„Auf dem internen Server wurde noch keine Firma angelegt.“* sowie die Schaltfläche **QuixPOS Mgmt öffnen**, die direkt zum eingebetteten Verwaltungs-Lesezeichen führt.

### 3. Automatisch angemeldetes QuixPOS Mgmt
In der oberen App-Leiste erscheint automatisch ein **QuixPOS Mgmt**-Lesezeichen-Symbol, das die komplette Verwaltungsoberfläche direkt über `http://127.0.0.1:<Port>/` öffnet – bereits angemeldet als lokaler Administrator (`local@pos.quixpos`). Bereits gespeicherte Lesezeichen auf QuixPOS Mgmt oder den früheren Sync-Host werden dabei sauber ersetzt, sodass kein doppeltes Symbol entsteht (Details siehe [Website-Lesezeichen und integriertes QuixPOS Mgmt](/docs/website-lesezeichen-und-quixpos-mgmt)). Die Einstellungsansicht von QuixPOS Mgmt passt sich dabei automatisch an den eingebetteten Betrieb an: Alle lokalen Verwaltungsbereiche von **Unternehmen** über **Drucker** und **Backups** bis **Sicherheit & MCP** stehen bereit, während der rein serverseitige Latenz-Tab **Gesundheit** ausgeblendet bleibt.

![QuixPOS Mgmt im eingebetteten Modus: vollständige Einstellungsverwaltung ohne den rein serverseitigen Tab „Gesundheit“](/docs/images/kb/mgmt/kb-extra/settings-embedded-mode.avif)

### 4. Dauerhafte Druckerfreigabe aktiviert
Unter **Einstellungen → Drucker** ist der Schalter **Lokale Drucker für Sync-Server freigeben** bei aktivem internem Server **immer aktiv** und fest eingeschaltet. So können Sie aus dem integrierten QuixPOS Mgmt heraus sofort auf Ihren lokalen ESC/POS-Bondruckern und ZPL-Etikettendruckern drucken.

### 5. Hochpriorisierter Vordergrunddienst, Benachrichtigungs-Steuerung & automatischer Neustart
Android betreibt den internen Server über einen permanenten Vordergrunddienst mit dauerhafter Benachrichtigung (**QuixPOS Server**), CPU-Wachhalte-Sperre und Low-Latency-WLAN-Sperre. Der Server läuft selbst dann weiter, wenn QuixPOS im Hintergrund ist, das Display ausgeschaltet wird oder die App aus der Liste zuletzt geöffneter Apps gewischt wird. Direkt in der Benachrichtigung **QuixPOS Server** steht die Schaltfläche **`Beenden`** (engl. **`Stop`**) bereit, mit der Sie den Hintergrunddienst bei Bedarf jederzeit geordnet aus der Android-Benachrichtigungsleiste heraus stoppen können, ohne zuvor die App-Einstellungen öffnen zu müssen. Nach einem **Geräteneustart** oder einem **App-Update** startet der Vordergrunddienst den internen Server automatisch mit der gespeicherten Konfiguration wieder (sofern **Internen Server verwenden** eingeschaltet bleibt).

## Loopback-Modus (Standard) vs. Voller Netzwerk-Modus

Standardmäßig ist der eingebettete Server nur lokal auf demselben Tablet erreichbar. Wenn weitere Kassen-Tablets, Kundendisplays oder ein PC-Browser im selben WLAN auf diesen Server zugreifen sollen, aktivieren Sie den **Vollen Netzwerk-Modus**.

| Eigenschaft | Loopback-Modus (**Voller Netzwerk-Modus** AUS, Standard) | **Voller Netzwerk-Modus** EIN |
| --- | --- | --- |
| **Netzwerk-Bindung** | Nur lokal (`127.0.0.1`) | Alle Netzwerkschnittstellen (`0.0.0.0`) |
| **HTTP-Port** | Bevorzugter **Server-Port** (Standard `4208`; weicht bei Belegung automatisch auf einen freien Port aus) | Konfigurierter **Server-Port** (Standard `4208`, Bereich `1024–65535`) |
| **HTTPS-Port (selbstsigniert)** | Deaktiviert | Port **`8443`** (falls HTTP-Port = `8443`, automatisch **`8444`**; bei Port-Konflikt Fallback auf reines HTTP) |
| **WLAN mDNS / Bonjour** | Inaktiv | Aktiv als **`quixposserver.local`** (`_https._tcp.` mit dauerhaftem WLAN-Multicast-Empfang), automatisch auffindbar über **Netzwerk scannen (mDNS)** |
| **Zugriff für dieses Tablet** | Direkte interne Synchronisation + automatisch angemeldetes QuixPOS Mgmt | Direkte interne Synchronisation + automatisch angemeldetes QuixPOS Mgmt |
| **Zugriff für andere Geräte im LAN/WLAN** | Nicht möglich | Möglich über `https://quixposserver.local:8443`, `https://<LAN-IP>:8443` oder `http://<LAN-IP>:<Port>` |
| **Anmeldung externer Geräte** | – | **Erforderlich:** Externe Kassen müssen per 6-stelligem Code gekoppelt werden; externe Browser benötigen Benutzername/Passwort (oder Google-Login). |

## Passwort-Authentifizierung für externe Benutzer

Auf dem eingebetteten Android-Server ist die E-Mail-/Passwort-Authentifizierung standardmäßig aktiviert (mit dauerhaft gespeicherten 256-Bit-Sicherheitsschlüsseln im geschützten App-Verzeichnis, sodass Konten und Sitzungen jeden Neustart überstehen):

- Auf dem Tablet selbst meldet sich der integrierte **QuixPOS Mgmt**-Tab automatisch als lokaler Administrator `local@pos.quixpos` an.
- **Schnellstart per Admin-Einladungs-PIN:** Aktivieren Sie den internen Server über den Erststart-Dialog **Willkommen bei QuixPOS**, schaltet QuixPOS automatisch den **Vollen Netzwerk-Modus** mit mDNS (`quixposserver.local`) ein und erzeugt sofort eine **einmalige 6-stellige Admin-Einladungs-PIN** (Dialog **Admin-Einladungs-PIN** mit **PIN kopieren** und **Server-Adresse im Netzwerk**). Öffnen Sie eine der angezeigten Adressen im Browser am PC oder Tablet und erstellen Sie über **Mit PIN registrieren** direkt Ihr eigenes E-Mail-/Passwort-Konto.
- Nachträglich können Sie im lokalen QuixPOS Mgmt unter **Einstellungen → Mitglieder** jederzeit weitere Einladungs-PINs einsehen, neu erstellen oder Benutzerkonten direkt anlegen (siehe [Unternehmensdaten, Mandantenwechsel, Mitglieder und Auto-Einladung](/docs/unternehmen-und-mitglieder) und [Anmeldung, initiales Admin-Konto und Passwort-Authentifizierung](/docs/anmeldung-und-passwort-auth)).

## Live-Statuskarte „Interner Server – Infos“ und Bedienung

Bei aktiviertem internem Server zeigt **Einstellungen → Synchronisation** eine Live-Statuskarte mit allen Betriebs- und Speicherwerten:

| Anzeige / Aktion | Bedeutung |
| --- | --- |
| **Server-Port** | Konfigurierbarer HTTP-Port (`1024–65535`, Standard `4208`). Nach Änderung per Inline-**Speichern** startet der Server automatisch auf dem neuen Port neu. |
| **Status** | `Aktiv (v<Version>)` oder `Gestoppt`. |
| **Hintergrund-Priorität** | Zeigt an, ob der Vordergrunddienst mit uneingeschränktem Akku läuft (`Vordergrunddienst · Uneingeschränkter Akku`), ob Android ihn noch drosselt (`Vordergrunddienst · Akku-Optimierung aktiv`) oder ob er gerade startet (`Vordergrunddienst wird gestartet…`). |
| **Lokale QuixPOS Mgmt-URL** | Lokale Loopback-Adresse (`http://127.0.0.1:<Port>/`). |
| **Netzwerk-URLs** *(nur im Netzwerk-Modus)* | Liste aller erreichbaren LAN-Adressen (`https://quixposserver.local:8443`, `https://<IP>:8443`, `http://<IP>:<Port>`) oder Hinweis *„Keine LAN-IP-Adresse gefunden“*. |
| **WLAN mDNS / Bonjour** *(nur im Netzwerk-Modus)* | Zeigt `quixposserver.local (HTTPS :8443)` bei aktiver Ankündigung oder *„Inaktiv (HTTPS-Port nicht verfügbar)“*. |
| **Speicherbelegung** | Aufschlüsselung nach **VFS-Größe** (Bytes & Dateianzahl), **Backend-SQLite-DB**, **Medienspeicher**, **Backups, Uploads & Logs** sowie **Backend-Speicher gesamt**. |
| **Infos aktualisieren** | Liest Laufzeitstatus, LAN-IPs, Akku-Status und Speichergrößen neu ein. |
| **Server neu starten** | Startet das interne Backend kontrolliert neu (trennt kurzzeitig laufende Live-Verbindungen und erneuert lokale Sitzungs-Tokens). |
| **Akku-Optimierung deaktivieren** | Erscheint automatisch, solange Android die App noch akku-optimiert. Öffnet den Android-Systemdialog, um QuixPOS von Energiesparbeschränkungen auszunehmen. |

## Wichtige Regeln und typische Fehler

- **Akku-Optimierung unbedingt deaktivieren:** Wenn unter **Hintergrund-Priorität** *„Vordergrunddienst · Akku-Optimierung aktiv“* angezeigt wird, kann Android den Server im Ruhemodus (Doze) ausbremsen oder Netzwerkanfragen verzögern. Tippen Sie auf **Akku-Optimierung deaktivieren** und bestätigen Sie die Ausnahme in Android.
- **Keine automatischen stündlichen Backend-Dateibackups:** Um den internen Gerätespeicher auf Android-Tablets nicht zu füllen, sind die automatischen stündlichen lokalen SQLite-Dateisicherungen im eingebetteten Server deaktiviert. Sichern Sie Ihre Backend-Daten regelmäßig über **QuixPOS Mgmt → Einstellungen → Backups** (oder richten Sie dort eine externe Sicherung ein; siehe [Server-Backups, VFS-Wiederherstellung, Import/Export und Systemgesundheit](/docs/backups-import-export-und-vfs)) sowie über [E-Mail- und S3-Backups der Kasse](/docs/email-und-s3-backups).
- **Port-Konflikt auf Port `8443` oder `4208`:** Belegt bereits eine andere App auf demselben Gerät den HTTPS-Port `8443`, startet der eingebettete Server im Netzwerk-Modus ohne HTTPS (Fallback auf HTTP); dann steht **WLAN mDNS / Bonjour** auf *„Inaktiv (HTTPS-Port nicht verfügbar)“*. Wählen Sie ggf. einen anderen HTTP-**Server-Port** oder beenden Sie die konkurrierende Server-App.
- **Wechsel zwischen internem und externem Server:** Schalten Sie **Internen Server verwenden** aus, wird der interne Server samt Vordergrunddienst sofort gestoppt, die gespeicherten Daten im Verzeichnis `quixposserver/` bleiben jedoch erhalten. Beachten Sie beim Wechsel auf einen anderen externen Server den Datenbank-UUID-Schutz (siehe [Synchronisation mit dem Server, PIN-Kopplung und mDNS](/docs/synchronisation-und-kopplung)).
- **Android-Benachrichtigung nicht dauerhaft blockieren:** Die permanente Benachrichtigung **QuixPOS Server** (z. B. *„Aktiv im LAN (Port 4208)“*) ist technisch erforderlich, damit Android dem Server die höchste Hintergrundpriorität gewährt, und bietet über **`Beenden`** zugleich einen Schnellzugriff zum geordneten Stoppen des Dienstes.

## Verwandte Themen

- [Betriebsmodi: Eingebetteter Android-Server vs. separater Windows-Server](/docs/betriebsmodi-lokal-vs-windows) — Entscheidungshilfe, wann der interne Server genügt und wann ein Windows-Server sinnvoll ist
- [Synchronisation mit dem Server, PIN-Kopplung und mDNS](/docs/synchronisation-und-kopplung) — wie weitere Android-Kassen per mDNS und Kopplungscode an diesen Server gekoppelt werden
- [Website-Lesezeichen und integriertes QuixPOS Mgmt](/docs/website-lesezeichen-und-quixpos-mgmt) — Bedienung des automatisch angelegten QuixPOS Mgmt-Tabs in der Kassen-App
- [Hintergrund-Druckerfreigabe für QuixPOS Mgmt und Server](/docs/druckerfreigabe-hintergrunddienst) — Nutzung der dauerhaft aktiven Druckerfreigabe aus QuixPOS Mgmt heraus
- [Fehlerbehebung: Datenbank gesperrt, interner Server und App-Probleme](/docs/android-datenbank-und-app-probleme) — Hilfe, wenn der interne Server nicht startet oder im WLAN nicht erreichbar ist
- [Server-Backups, VFS-Wiederherstellung, Import/Export und Systemgesundheit](/docs/backups-import-export-und-vfs) — Backups der eingebetteten Backend-Datenbank direkt aus QuixPOS Mgmt erstellen
