---
id: drucker-und-drucker-agent
title: Drucker und Drucker-Agent (inkl. Kopplung mit Android-Druckerfreigabe)
description: Dieses Dokument erklärt den Unterschied zwischen Einstellungen → Drucker (direkt vom Server erreichbare Netzwerkdrucker) und Einstellungen → Drucker-Agent…
---

# Drucker und Drucker-Agent (inkl. Kopplung mit Android-Druckerfreigabe)

[badge:QuixPOS Mgmt:default] [badge:Android-App (QuixPOS):default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument erklärt den Unterschied zwischen **Einstellungen → Drucker** (direkt vom Server erreichbare Netzwerkdrucker) und **Einstellungen → Drucker-Agent** (über gekoppelte Agenten oder die Android-Hintergrund-Druckerfreigabe bereitgestellte Bondrucker und ZPL-Etikettendrucker), wie Agenten per QR-Code gekoppelt werden, wie Sie Drucker testen, sortieren und aktivieren sowie wie Druckaufträge verarbeitet werden.

## Zwei Druckwege in QuixPOS Mgmt

Wenn Sie aus QuixPOS Mgmt heraus Etiketten (ZPL) oder ESC/POS-Ausdrucke (z. B. Inventurlisten) drucken möchten, stehen zwei Wege zur Verfügung:

1. **Direkte Server-Drucker (`Einstellungen → Drucker`):**
   - Netzwerkdrucker, die der Windows-Server direkt über das lokale Netzwerk erreicht (im VHost-Betrieb ist dieser Tab ausgeblendet).
   - Eignet sich für fest im LAN installierte Drucker direkt am Standort des Servers.
2. **Drucker-Agenten & Android-Druckerfreigabe (`Einstellungen → Drucker-Agent` und `Einstellungen → POS Terminal`):**
   - Überbrücken Drucker, die lokal per **Bluetooth/BLE**, **USB** oder im lokalen Laden-WLAN an einem Kassen-Tablet oder separaten Drucker-Agenten hängen — ohne dass der Server direkten Netzwerkzugriff auf den Drucker benötigt.

![Einstellungen → Drucker: Direkt vom Server erreichbare Netzwerkdrucker (ESC/POS und ZPL)](/docs/images/kb/mgmt/02-settings-dialog/settings-drucker-populated.avif)

![Dialog zum Hinzufügen eines direkten Netzwerkdruckers unter Einstellungen → Drucker](/docs/images/kb/mgmt/02-settings-dialog/dialog-add-printer-filled.avif)

## 1. Drucker über die Android-Hintergrund-Druckerfreigabe (empfohlen für Kassentablets)

Wenn Ihre Android-Kasse bereits mit dem Server gekoppelt ist und in der Android-App unter **Einstellungen → Drucker** die **Druckerfreigabe** aktiv ist (Standard: EIN; beim eingebetteten Android-Server zwingend dauerhaft EIN):
- Meldet das Android-Tablet automatisch alle dort konfigurierten **ESC/POS-Bondrucker** und **ZPL-Etikettendrucker** samt Modell, Seriennummer und aktuellem Online-Status an den Server.
- Diese Drucker erscheinen in QuixPOS Mgmt sowohl unter **Einstellungen → POS Terminal** (beim jeweiligen Terminal) als auch in allen Druckdialogen (z. B. unter [Artikel → Vorlagen](/docs/etikettenvorlagen-und-druck) und im Artikel-Tab **Label**).
- Die Android-App holt eingehende Druckaufträge im Hintergrund automatisch ab (Echtzeit-Stream + 20-Sekunden-Fallback-Abruf) — Details siehe [Hintergrund-Druckerfreigabe](/docs/druckerfreigabe-hintergrunddienst).

## 2. Eigenständige Drucker-Agenten (`Einstellungen → Drucker-Agent`)

Für Standorte mit dediziertem Drucker-Agenten (ohne POS-Terminal) richten Administratoren unter **Einstellungen → Drucker-Agent** eigene Agenten ein:
1. Geben Sie einen **Namen** für den neuen Drucker-Agenten ein und erstellen Sie ihn.
2. Auf der Agenten-Karte erscheint ein **Kopplungs-QR-Code** samt Kopplungsdaten (einmalig einlösbar).
3. Nach dem Koppeln meldet der Agent seine verfügbaren Drucker und deren Live-Status an den Server.
4. Administratoren können Agenten **umbenennen**, **aktivieren/deaktivieren**, per Pfeil/Sortiernummer **umsortieren** oder löschen.

![Einstellungen → Drucker-Agent mit Kopplungs-QR-Code, Status und Sortierung](/docs/images/kb/mgmt/02-settings-dialog/settings-drucker-agent-populated.avif)

![Sicherheitsabfrage vor dem Löschen eines Drucker-Agenten](/docs/images/kb/mgmt/02-settings-dialog/dialog-confirm-delete-agent.avif)

## Drucker verwalten, testen und Reihenfolge festlegen

Für jeden gemeldeten Agent- oder Terminal-Drucker stehen in der Druckzeile folgende Funktionen bereit:
- **Live-Status:** Zeigt sofort an, ob der Drucker bzw. das vermittelnde Tablet aktuell online und druckbereit ist.
- **Aktivieren / Deaktivieren:** Blendet vorübergehend nicht gewünschte Drucker aus den Druckdialogen aus.
- **Reihenfolge:** Über Auf-/Ab-Pfeile bestimmen Sie, welcher ZPL- oder Bondrucker in Auswahllisten ganz oben als Standard angeboten wird.
- **Testdruck:** Sendet sofort einen Testauftrag (z. B. Testetikett) an den gewählten Drucker, um die gesamte Kette Server → Agent/Android-App → Drucker zu prüfen.
- **Druckauftrag-Status:** Druckaufträge durchlaufen feste Zustände (`wartend` → `in Bearbeitung` → `abgeschlossen` / `abgebrochen` / `fehlgeschlagen`); einmal abgeschlossene oder fehlgeschlagene Aufträge werden nicht mehr nachträglich überschrieben.

## Verwandte Themen

- [Hintergrund-Druckerfreigabe für QuixPOS Mgmt und Server](/docs/druckerfreigabe-hintergrunddienst) — Android-Vordergrunddienst für dauerhafte Druckerfreigabe
- [Etikettendruck (ZPL) in der Android-App](/docs/etikettendruck-zpl) — ZPL-Etikettendrucker per Bluetooth, Netzwerk oder USB an der Kasse einrichten
- [Etikettenvorlagen gestalten und Etiketten drucken](/docs/etikettenvorlagen-und-druck) — Vorlagen über freigegebene ZPL-Drucker ausgeben
- [POS-Terminals anlegen, koppeln, Kategorien freigeben und entkoppeln](/docs/pos-terminals-verwalten) — Terminal-gebundene Drucker verwalten
- [Fehlerbehebung: Bondrucker, Epson BLE, Kassenlade und Druckerfreigabe](/docs/android-druck-und-kassenlade) — Hilfe, wenn Druckaufträge nicht ankommen oder Drucker offline erscheinen
