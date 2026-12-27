---
id: android-sync-und-verbindungsfehler
title: Fehlerbehebung: Android-Synchronisation, mDNS, HTTPS und Kopplung
description: Dieses Dokument hilft bei Verbindungs- und Synchronisationsproblemen zwischen der QuixPOS Android-App und dem Server (Windows-Server oder eingebetteter…
---

# Fehlerbehebung: Android-Synchronisation, mDNS, HTTPS und Kopplung

[badge:Android-App (QuixPOS):default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default] [badge:QuixPOS Mgmt:default]

> [!NOTE]
> Dieses Dokument hilft bei Verbindungs- und Synchronisationsproblemen zwischen der QuixPOS Android-App und dem Server (Windows-Server oder eingebetteter Android-Server): fehlgeschlagene 6-stellige PIN-Kopplung, nicht gefundener mDNS-Server, selbstsignierte HTTPS-Zertifikate, fehlende Artikel/Bilder an der Kasse, UUID-Serverwechsel-Sperre und nicht übertragene Aufträge.

## Symptom-Tabelle: Ursache und schnelle Lösung

| Symptom / Meldung | Häufigste Ursache | Lösung |
| :--- | :--- | :--- |
| **PIN-Kopplung schlägt fehl** (`401` / ungültige PIN) | 6-stellige PIN wurde bereits einmal verbraucht, Terminal ist deaktiviert oder Tippfehler bei Host/Port | In QuixPOS Mgmt unter [Einstellungen → POS Terminal](/docs/pos-terminals-verwalten) prüfen, ob das Terminal aktiviert ist; bei Bedarf **Entkoppeln** und frische PIN verwenden. |
| **mDNS findet keinen Server (`quixposserver.local`)** | Windows-Server steht auf `HTTPS_PORT=0` oder `HOST=127.0.0.1`; öffentliches Windows-Netzwerkprofil blockiert UDP `5353`; anderes WLAN/VLAN | Prüfen, dass `HOST=0.0.0.0` und `HTTPS_PORT=8443` aktiv sind, das Windows-Netzwerkprofil auf **Privat** steht und Tablet + PC im selben Subnetz liegen. Alternativ Server-IP und Port manuell unter [Einstellungen → Synchronisation](/docs/synchronisation-und-kopplung) eintragen. |
| **Status `Nicht konfiguriert` oder `getrennt` / `Polling-Fallback`** | Server-Dienst gestoppt, falsche IP nach Router-Neustart oder unterbrochener Event-Stream | Auf dem Windows-PC im [Tray-Monitor](/docs/windows-tray-app) prüfen, ob das Icon grün ist; feste IP per DHCP-Reservierung für den Server-PC vergeben. |
| **Server-UUID stimmt nicht überein (Sperre beim Serverwechsel)** | Das Tablet war bereits mit einer anderen Firma/Server-Datenbank gekoppelt; QuixPOS schützt vor Vermischen fremder Belege | Nur wenn bewusst auf einen neuen Server gewechselt werden soll: lokale Kassen-Datenbank zuerst sichern und dann über [Datenbank zurücksetzen](/docs/datenbank-pruefung-backup-und-reset) sauber neu starten. |
| **Artikel oder Kategorien erscheinen nicht an der Kasse** | Kategorie ist für dieses Terminal nicht freigegeben oder einer der 5 Artikel-Sync-Filter greift | In QuixPOS Mgmt unter [Artikel → Kategorieen](/docs/kategorien-und-sortimentsbaum) die Terminal-Freigabe einschalten und unter [Einstellungen → POS Terminal](/docs/pos-terminals-verwalten) prüfen, ob z. B. *Ohne Foto überspringen* oder *Ohne Preis 0 überspringen* aktiv ist. |
| **Bilder laden nicht / Bild-Sync-Fehler** | Hohe Last auf dem Server (`503`), unterbrochenes WLAN oder defektes Einzelbild | Im **Sync-Status**-Dialog der Android-App lassen sich fehlerhafte Bild-Sync-Einträge einzeln auswählen und inspizieren; nach stabiler WLAN-Verbindung lädt der Bild-Worker automatisch nach. |
| **Kassenbons werden nicht als Aufträge hochgeladen** | Beleg hat den Status `SumUp unbestätigt` oder Sync-Verbindung fehlt | Offene unbestätigte SumUp-Belege über [SumUp verknüpfen](/docs/sumup-stoerungen-und-offene-transaktionen) auflösen; danach überträgt die Kasse den Auftrag automatisch. |
| **HTTPS-Zertifikatswarnung in Website-Lesezeichen** | Eigenes/selbstsigniertes Zertifikat auf nicht-privater Adresse oder nicht importiertes Zertifikat | Private LAN-IPs und `.local`-Hosts werden im QuixPOS-WebView automatisch akzeptiert; für andere eigene Zertifikate Zertifikat unter [Einstellungen → Website-Lesezeichen](/docs/website-lesezeichen-und-quixpos-mgmt) per Datei, QR oder PEM hinterlegen. |

## Diagnose-Checkliste in 3 Schritten

### Schritt 1: Sync-Status in der Android-App prüfen

Tippen Sie oben in der App-Leiste auf das **Cloud-/Sync-Symbol** (`Sync-Status`). Dort sehen Sie direkt den Verbindungszustand, Event-Stream-Status (`verbunden` / `getrennt` / `Polling-Fallback`), die erkannte Backend-Version und konkrete Fehler pro Sync-Bereich.

![Sync-Statusdialog im gekoppelten Betrieb mit Verbindungsstatus, Event-Stream und Backend-Version](/docs/images/kb/android/dialog-sync-status.avif)

![Sync-Statusdialog im ungekoppelten Zustand („Server: Nicht konfiguriert“, „Live-Stream: getrennt“)](/docs/images/kb/android/dialog-sync-status-unpaired.avif)

### Schritt 2: Erreichbarkeit des Windows-Servers prüfen

Öffnen Sie `http://<Server-IP>:4208/api/health` im Browser des Tablets. Antwortet der Server dort nicht mit `ok`, liegt ein Netzwerk- oder Firewall-Problem vor — siehe [Fehlerbehebung: Windows-Dienst startet nicht, Ports, Firewall und MSSQL](/docs/windows-server-start-und-netzwerk).

### Schritt 3: Nach Terminal-Entkopplung neu koppeln

Wurde das Terminal in QuixPOS Mgmt entkoppelt oder deaktiviert, trennt der Server die Kasse sofort. Tragen Sie Server-Host und Port unter **Einstellungen → Synchronisation** ein und koppeln Sie die Kasse mit der neuen 6-stelligen PIN erneut.

![Synchronisations-Einstellungen in der Android-App für Host, Port und Serverzertifikat](/docs/images/kb/android/settings-sync.avif)

![Dialog „Mit Sync-Server koppeln“ zur Eingabe des 6-stelligen Kopplungscodes](/docs/images/kb/android/dialog-sync-pair.avif)

## Verwandte Themen

- [Synchronisation mit dem Server, PIN-Kopplung und mDNS](/docs/synchronisation-und-kopplung) — Einrichtung von Host, Port, PIN und mDNS in der Android-App
- [POS-Terminals anlegen, koppeln, Kategorien freigeben und entkoppeln](/docs/pos-terminals-verwalten) — PIN, Kategorie-Freigabe und die 5 Artikel-Sync-Filter
- [Netzwerk, HTTP/HTTPS-Ports, mDNS, Windows-Firewall und Reverse Proxy](/docs/netzwerk-https-mdns-und-firewall) — Ports `4208`, `8443` und UDP `5353` unter Windows
- [Fehlerbehebung: Windows-Dienst startet nicht, Ports, Firewall und MSSQL](/docs/windows-server-start-und-netzwerk) — Serverseitige Netzwerk- und Firewall-Diagnose
- [Fehlerbehebung: Datenbank gesperrt, interner Server und App-Probleme](/docs/android-datenbank-und-app-probleme) — Hilfe bei Problemen mit dem eingebetteten Android-Server
