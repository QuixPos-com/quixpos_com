---
id: synchronisation-und-kopplung
title: Synchronisation mit dem Server, PIN-Kopplung und mDNS
description: Über Einstellungen → Synchronisation verbinden Sie die QuixPOS Android-App per HTTPS mit Ihrem quixPosServer (z. B.
---

# Synchronisation mit dem Server, PIN-Kopplung und mDNS

[badge:Android-App (QuixPOS):default] [badge:Windows-Server (quixPosServer):default] [badge:QuixPOS Mgmt:default]

> [!NOTE]
> Über **Einstellungen → Synchronisation** verbinden Sie die QuixPOS Android-App per HTTPS mit Ihrem `quixPosServer` (z. B. auf einem Windows-PC oder einem anderen Android-Gerät im Vollnetzwerk-Modus). Sie können den Server im lokalen WLAN automatisch über **Netzwerk scannen (mDNS)** finden oder Host und Port manuell eintragen und die Kasse anschließend mit einem **6-stelligen Kopplungscode** koppeln. Im Betrieb synchronisiert QuixPOS Artikel, Kategorien, Kunden, Kundengruppen, Bilder und Verkaufsbelege über **HTTP/3** (mit automatischem Fallback) und einen dauerhaften **Live-Stream** inklusive Schutz vor Datenbank-Verwechslungen.

## Wo Sie die Funktion finden / Voraussetzungen

Die Verbindungsdaten richten Sie unter **Einstellungen → Synchronisation** ein. Den laufenden Status kontrollieren Sie jederzeit über das **Wolken-Symbol** (**Synchronisation**) in der oberen App-Leiste der Kasse.

**Voraussetzungen für die Kopplung mit einem externen Server:**

- Der Schalter **Internen Server verwenden** (Android) ist **ausgeschaltet** (für den lokalen Betrieb direkt auf dem Tablet siehe [Eingebetteter Android-Server](/docs/eingebetteter-android-server)).
- Ihr `quixPosServer` läuft und ist per HTTPS erreichbar (standardmäßig Port **8443** im lokalen Netzwerk oder Port **443** hinter einem Reverse Proxy).
- In **QuixPOS Mgmt** wurde unter **Einstellungen → POS-Terminals** ein neues POS-Terminal angelegt und ein **6-stelliger Kopplungscode** erzeugt (siehe [POS-Terminals anlegen, koppeln, Kategorien freigeben und entkoppeln](/docs/pos-terminals-verwalten)).
- Für die automatische Server-Suche per mDNS befinden sich Server und Android-Gerät im selben WLAN/LAN, **UDP-Port 5353** ist nicht blockiert und auf neueren Android-Versionen (ab Android 17) wurde die Berechtigung für das lokale Netzwerk erteilt.

![QuixPOS Mgmt → Einstellungen → POS Terminal: angelegte Kassen-Terminals mit erzeugtem 6-stelligen Kopplungscode (PIN)](/docs/images/kb/mgmt/02-settings-dialog/settings-pos-terminal-populated.avif)

## Sync-Server im Netzwerk per mDNS suchen (Android)

Statt IP-Adresse und Port abzutippen, können Sie auf Android das lokale Netzwerk nach HTTPS-Servern durchsuchen:

1. Öffnen Sie **Einstellungen → Synchronisation** (im nicht gekoppelten Zustand).
2. Tippen Sie auf **Netzwerk scannen (mDNS)**.
3. Im Dialog **Sync-Server suchen** durchsucht QuixPOS für etwa 6 Sekunden das lokale Netzwerk nach per Bonjour / mDNS angekündigten HTTPS-Diensten (`_https._tcp.`).
4. Erkannte QuixPOS-Server erscheinen ganz oben und sind mit dem Hinweis **QuixPOS** markiert (z. B. `quixposserver`).
5. Tippen Sie auf den gewünschten Eintrag, um die bevorzugte **IPv4-Adresse** und den **Port** direkt in die Felder **Host / IP** und **Port** zu übernehmen.
   - Wird zusätzlich ein `.local`-Hostname (z. B. `quixposserver.local`) gemeldet, können Sie über die Schaltfläche **.local nutzen** statt der IP-Adresse den `.local`-Namen übernehmen. QuixPOS löst `.local`-Namen auf Android eigenständig mit einem 30-Sekunden-IPv4-Zwischenspeicher auf.
6. Bei Bedarf wiederholen Sie die Suche über **Erneut scannen**.

> [!TIP]
> **Tipp:** Nach der Auswahl aus dem mDNS-Dialog stehen Host und Port als Entwurf in den Eingabefeldern. Sie können direkt auf **Koppeln** tippen (die Daten werden dabei automatisch mitgespeichert) oder die Felder einzeln per Inline-**Speichern** sichern.

## Verbindung konfigurieren und mit 6-stelligem Code koppeln

| Feld | Beschreibung & Regeln |
| --- | --- |
| **Host / IP** | IPv4-Adresse, Domain oder `.local`-Hostname des Sync-Servers (z. B. `192.168.1.50`, `quixposserver.local` oder `pos.beispiel.de`). |
| **Port** | HTTPS-Port des Servers (gültiger Bereich `1–65535`, z. B. `8443` im LAN oder `443` bei öffentlicher Domain). |
| **Serverzertifikat (PEM, optional)** | Leer lassen, um den System-Zertifikatsspeicher (System-CA) zu nutzen. Bei Bedarf vollständigen PEM-Block (`-----BEGIN CERTIFICATE-----` bis `-----END CERTIFICATE-----`) einfügen. |

**Schritt-für-Schritt-Kopplung:**

1. Tragen Sie **Host / IP**, **Port** und optional das **Serverzertifikat (PEM, optional)** ein (oder wählen Sie den Server per mDNS).
2. Tippen Sie unten auf **Koppeln**.
3. Geben Sie im Dialog **Mit Sync-Server koppeln** den **Kopplungscode (6-stellig)** aus QuixPOS Mgmt ein.
   - Es handelt sich um den genau 6-stelligen Zifferncode vom Sync-Server – **nicht** um Ihr Benutzer-Login-Passwort.
4. Tippen Sie auf **Koppeln**. QuixPOS tauscht den Code gegen ein dauerhaftes **Auth-Token** (sowie die zugehörige Mandant-ID), speichert alle Felder und startet sofort die Hintergrundsynchronisation.

![Dialog „Mit Sync-Server koppeln“ zur Eingabe des 6-stelligen Kopplungscodes aus QuixPOS Mgmt](/docs/images/kb/android/dialog-sync-pair.avif)

**Gekoppelter Zustand & Trennen:**
Nach erfolgreicher Kopplung werden **Host / IP**, **Port**, **Serverzertifikat** und das gekürzte **Auth-Token** schreibgeschützt angezeigt. Möchten Sie Host, Port oder Zertifikat ändern, tippen Sie zuerst auf **Trennen** – dabei wird das Auth-Token lokal entfernt und die Felder werden wieder bearbeitbar.

![Einstellungen → Synchronisation im gekoppelten Zustand mit schreibgeschützten Verbindungsdaten, gekürztem Auth-Token und Schaltfläche „Trennen“](/docs/images/kb/android/settings-sync.avif)

## Transportprotokoll (HTTP/3), Live-Stream und Hintergrund-Sync

Nach erfolgreicher Kopplung hält QuixPOS den lokalen Katalog und den Auftragsabgleich vollautomatisch aktuell:

- **HTTP/3 (QUIC) mit automatischem Fallback:** Auf Android nutzt QuixPOS bevorzugt **HTTP/3 (QUIC)** (über Google Play Services) für schnelle, parallele Katalog-, Bild- und Auftragsübertragungen. Sind die Google Play Services nicht verfügbar, wird ein `.local`-Hostname verwendet oder nutzt der Server ein selbstsigniertes Zertifikat, schaltet QuixPOS transparent auf **HTTP/1.1** zurück. Das aktuell ausgehandelte Protokoll sehen Sie im Statusdialog unter **Protokoll:** (z. B. `HTTP/3`, `HTTP/2`, `HTTP/1.1` oder `direct`).
- **Dauerhafter Live-Stream (SSE) und Selbstheilung:**
  - QuixPOS hält eine dauerhafte Ereignisverbindung zum Server offen (**Live-Stream: verbunden**), über die Änderungen an Artikeln, Kategorien, Kunden, Kundengruppen, Löschungen, Kundendisplay-Befehlen und Ferndruck-Aufträgen in Echtzeit eintreffen.
  - Alle **15 Sekunden** sendet der Server ein Heartbeat-Signal inklusive aktueller Änderungsstände. Bleibt ein Heartbeat über **30 Sekunden** aus, baut QuixPOS die Verbindung leise neu auf. Kurz vor 200 Sekunden Verbindungsdauer erfolgt eine nahtlose Übergabe auf eine frische Verbindung, ohne Ereignisse zu verlieren.
  - Sollte der Live-Stream vorübergehend unterbrochen sein oder ein Synchronisations-Worker einen Fehler melden, prüft QuixPOS automatisch alle **15 Sekunden** per Fallback-Abfrage nach neuen Daten und gleicht verpasste Änderungsstände selbstständig nach.
- **Acht spezialisierte Synchronisations-Worker:** Im Statusdialog sehen Sie für jeden Bereich einzeln den Zustand (`inaktiv`, `eingereiht`, `läuft`, `Fehler`): **Initialisierung**, **Kategorien**, **Produkte**, **Kunden**, **Kundengruppen**, **Gelöscht**, **Bilder** und **Bestellungen**.
  - Im passiven **Kundendisplay**-Modus bleiben Kunden-, Kundengruppen- und Bestell-Sync automatisch inaktiv; synchronisiert werden nur Katalogdaten, Löschungen und Bilder.

## Status-Symbol und Sync-Status-Dialog bedienen

Das **Wolken-Symbol** in der oberen App-Leiste zeigt den Zustand auf einen Blick:

| Darstellung in der App-Leiste | Bedeutung |
| --- | --- |
| Durchgestrichene Wolke, grau | Kein Sync-Server konfiguriert oder gekoppelt. |
| Wolke in Akzentfarbe (grün/primär) | Live-Stream verbunden oder kürzlich erfolgreich synchronisiert; alle Bilder aktuell. |
| Wolke in Gelb | Synchronisation ist manuell pausiert **oder** es stehen noch Bild-Downloads aus. |
| Wolke in Rot | Es liegt ein Synchronisationsfehler vor (inkl. Bild-Download-Fehlern oder UUID-Blockade). |
| Ausgefüllte Wolke | Der [eingebettete Android-Server](/docs/eingebetteter-android-server) läuft aktiv auf diesem Gerät. |

Tippen Sie auf das Wolken-Symbol, öffnet sich der Dialog **Synchronisation** mit folgenden Informationen und Aktionen:

- **Linke Spalte:** **Server**, **Protokoll**, **Firma**, **Version** (Build-Version des Backends), **Letzte Aktualisierung** sowie lokale Zähler für **Kategorien**, **Produkte**, **Kunden**, **Kundengruppen** und **Bilder · Ausstehend**.
- **Rechte Spalte:** Status aller acht Synchronisations-Worker, **Live-Stream**-Status (`verbunden`, `verbindet…`, `verbindet neu…`, `getrennt`, `Fehler`, `Polling-Fallback`), **Letzter Heartbeat** sowie (falls vorhanden) **Bestellungen zu synchronisieren**.
- **Fehlermeldung & Einrichtungs-Hinweis:** Auftretende Sync- oder Bild-Download-Fehler erscheinen in Rot und sind **markierbar**, sodass Sie den Text zur Diagnose kopieren können. Ist auf dem [eingebetteten Android-Server](/docs/eingebetteter-android-server) noch keine Firma angelegt, zeigt der Dialog den Hinweis *„Auf dem internen Server wurde noch keine Firma angelegt.“* mit der Schaltfläche **QuixPOS Mgmt öffnen**.
- **Schalter (Ein/Aus):** Pausiert die Synchronisation vorübergehend oder startet sie wieder (ohne die Kopplung zu lösen).
- **Jetzt synchronisieren:** Löst sofort einen manuellen Abgleich aus.
- **Leeren:** Löscht lokal zwischengespeicherte Katalog-, Bild-, Kunden- und Kundengruppendaten sowie alle Sync-Zähler und die gespeicherte Server-Datenbank-UUID, damit der Katalog komplett frisch geladen wird. **Ihre lokalen Belege, Z-Berichte und Einstellungen bleiben beim „Leeren“ vollständig erhalten.** Ist die Synchronisation per Schalter pausiert, bleibt sie auch nach **Leeren** pausiert.

![Statusdialog „Synchronisation“ aus der oberen App-Leiste mit Zählern, allen acht Sync-Workern, Live-Stream-Status und den Aktionen „Leeren“ sowie „Jetzt synchronisieren“](/docs/images/kb/android/dialog-sync-status.avif)

## Wichtige Regeln und typische Fehler

- **Datenbank-UUID-Schutz (`Synchronisation blockiert`):** Jede Server-Datenbank besitzt eine eindeutige UUID, die QuixPOS beim ersten Abgleich speichert. Verbinden Sie die Kasse versehentlich mit einer *anderen* Datenbank (z. B. Test- vs. Produktivserver oder neu aufgesetzter Server), blockiert QuixPOS die Synchronisation sofort mit:
  *„Synchronisation blockiert: Server-Datenbank-UUID (<Ist>) stimmt nicht mit dieser Kassen-Datenbank (<Erwartet>) überein. Zum Synchronisieren einer anderen Datenbank ‚Leeren‘ ausführen oder die Datenbank in den Einstellungen zurücksetzen.“*
  - **Lösung:** Wenn der Wechsel auf die neue Server-Datenbank gewollt ist, öffnen Sie den **Synchronisation**-Statusdialog über das Wolken-Symbol und tippen Sie auf **Leeren**. Die Kasse verwirft die alten Katalogdaten, akzeptiert die neue Datenbank-UUID und lädt das neue Sortiment vollständig neu.
- **Kopplungscode abgelaufen oder falsch:** Die Meldungen *„Der Kopplungscode ist falsch oder abgelaufen.“* oder *„Kein passender Kopplungscode gefunden.“* bedeuten, dass der 6-stellige Code bereits benutzt, abgelaufen oder vertippt wurde. Erzeugen Sie in QuixPOS Mgmt unter **POS-Terminals** einen neuen 6-stelligen Code und wiederholen Sie die Kopplung.
- **Server nicht erreichbar (`https://<Host>:<Port> nicht erreichbar`):** Prüfen Sie, ob der Server läuft, Port **8443** in der Windows-Firewall freigegeben ist und beide Geräte im selben Netzwerk sind (siehe [Fehlerbehebung: Android-Synchronisation, mDNS, HTTPS und Kopplung](/docs/android-sync-und-verbindungsfehler)).
- **Keine Server beim mDNS-Scan gefunden:** Prüfen Sie, ob mDNS am Server aktiv ist, ob sich Tablet und Server im selben Subnetz/WLAN befinden (kein Gast-WLAN mit Client-Isolation!), ob UDP 5353 erlaubt ist und ob die Android-Berechtigung für das lokale Netzwerk erteilt wurde. Alternativ tragen Sie IP-Adresse und Port direkt von Hand ein.
- **Zertifikatsfehler beim Speichern:** Ein eingetragenes Zertifikat muss zwingend die vollständigen Zeilen `-----BEGIN CERTIFICATE-----` und `-----END CERTIFICATE-----` enthalten; ansonsten lassen Sie das Feld leer.

## Verwandte Themen

- [Eingebetteter Android-Server (internes quixPosServer-Backend)](/docs/eingebetteter-android-server) — Alternative ohne externen PC: Server direkt auf dem Android-Tablet betreiben
- [POS-Terminals anlegen, koppeln, Kategorien freigeben und entkoppeln](/docs/pos-terminals-verwalten) — 6-stelligen Kopplungscode in QuixPOS Mgmt erzeugen und Kategorien für die Kasse freigeben
- [Netzwerk, HTTP/HTTPS-Ports, mDNS, Windows-Firewall und Reverse Proxy](/docs/netzwerk-https-mdns-und-firewall) — Netzwerk- und Port-Konfiguration auf dem Windows-Server
- [Einstellungen per QR-Code oder Datei exportieren und importieren](/docs/einstellungen-import-export-qr) — Sync-Einstellungen auf weitere Terminals übertragen
- [Fehlerbehebung: Android-Synchronisation, mDNS, HTTPS und Kopplung](/docs/android-sync-und-verbindungsfehler) — gezielte Hilfe bei Verbindungs-, TLS-, HTTP-401- und mDNS-Problemen
- [Hintergrund-Druckerfreigabe für QuixPOS Mgmt und Server](/docs/druckerfreigabe-hintergrunddienst) — lokale Bondrucker und Etikettendrucker über die bestehende Sync-Verbindung teilen
