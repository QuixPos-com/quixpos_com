---
id: etikettendruck-zpl
title: Etikettendruck (ZPL) in der Android-App
description: In der QuixPOS Android-App richten Sie einen oder mehrere Zebra- bzw. ZPL-kompatible Etikettendrucker (z. B.
---

# Etikettendruck (ZPL) in der Android-App

[badge:Android-App (QuixPOS):default] [badge:QuixPOS Mgmt:default]

> [!NOTE]
> In der QuixPOS Android-App richten Sie einen oder mehrere Zebra- bzw. ZPL-kompatible Etikettendrucker (z. B. Zebra ZD41x oder ZD42x) über Bluetooth Low Energy (BLE), TCP/Netzwerk (Port 9100) oder USB Direkt ein, überwachen deren Live-Zustand alle 4 Sekunden und prüfen die Verbindung per Testetikett. Über die integrierte Druckerfreigabe stellt die Android-App diese ZPL-Drucker automatisch als lokalen Druck-Proxy für den Etikettendruck aus QuixPOS Mgmt bereit.

## Wo Sie die Funktion finden / Voraussetzungen

- **Einrichtung:** Öffnen Sie **Einstellungen → Drucker** und scrollen Sie zum Abschnitt **ZPL-Etikettendrucker (Proxy)**.
- **Live-Überwachung:** Alle eingerichteten ZPL-Drucker erscheinen sowohl in **Einstellungen → Drucker** als auch im **Drucker**-Statusdialog der oberen Kassen-App-Leiste unter **ZPL-Etikettendrucker**.
- **Aufgabenteilung mit QuixPOS Mgmt:** In der Android-App binden Sie die ZPL-Drucker-Hardware an, überwachen Papier-/Druckkopfstatus und drucken Diagnose-Testetiketten. Das Gestalten von Etikettenvorlagen und das eigentliche Drucken von Artikeletiketten erfolgt in **QuixPOS Mgmt** ([Etikettenvorlagen gestalten und Etiketten drucken](/docs/etikettenvorlagen-und-druck)), das die ZPL-Druckaufträge über die [Hintergrund-Druckerfreigabe](/docs/druckerfreigabe-hintergrunddienst) an die Android-App weiterleitet.
- **Berechtigungen (Android):** Für BLE muss Bluetooth eingeschaltet sein und die Android-Bluetooth-Berechtigung erteilt sein; für USB ist die einmalige Bestätigung der Android-USB-Freigabe erforderlich.

![QuixPOS Mgmt (Artikeldetail → Etiketten): Vorschau von ZPL-Etikettenvorlagen, die über den Android-ZPL-Proxy gedruckt werden](/docs/images/kb/mgmt/06-article-detail/article-tab-label-preview.avif)

## ZPL-Drucker hinzufügen (BLE, TCP und USB)

Sie können beliebig viele ZPL-Drucker parallel betreiben (auch gemischt über BLE, TCP und USB). Gehen Sie im Bereich **ZPL-Drucker hinzufügen** wie folgt vor:

1. Wählen Sie unter **Verbindungsart** eine der drei Optionen:
   - **BLE (Bluetooth Low Energy)** *(Standardauswahl)*
   - **TCP / Netzwerk (Port 9100)**
   - **USB Direkt**
2. Tragen Sie optional einen sprechenden **Druckername** ein (z. B. `Regal ZD410`). Bleibt das Feld leer, vergibt QuixPOS automatisch einen Namen aus Gerätename, IP oder USB-Pfad.
3. Konfigurieren Sie das gewählte Verbindungsziel entsprechend der folgenden Übersicht:

| Verbindungsart | Erforderliche Felder / Schritte | Technische Details |
| --- | --- | --- |
| **BLE (Bluetooth Low Energy)** | **BLE-MAC-Adresse / ID** (z. B. `AA:BB:CC:DD:EE:FF`) eingeben oder auf **BLE-Drucker suchen** tippen und den Drucker aus der Trefferliste (**Auswählen**) übernehmen. | Scannt ca. 3,5 Sekunden und zeigt bereits gekoppelte Bluetooth-Geräte sowie gefundene BLE-Drucker (inkl. Signalstärke in dBm; Zebra-Geräte zuerst). Nutzt das Zebra-BLE-GATT-Profil mit MTU-Aushandlung bis 512 Bytes. |
| **TCP / Netzwerk (Port 9100)** | **Drucker-IP / Host** (z. B. `192.168.1.60`) und **TCP-Port** (Standard **`9100`**, gültiger Bereich `1–65535`). | Raw-TCP-Socket direkt an den ZPL-Port des Druckers. |
| **USB Direkt** | Standardmäßig ist **Jeden Zebra-USB-Drucker automatisch erkennen** gewählt. Über **USB-Geräte aktualisieren** lassen sich angeschlossene USB-Drucker anzeigen und gezielt auswählen. | Erkennt Zebra-Drucker (USB-Vendor-ID `0x0A5F`) sowie allgemeine USB-Drucker. Fehlt die Berechtigung, wird der Android-USB-Dialog beim Auswählen des Geräts ausgelöst (**USB-Berechtigung erteilen**). |

Tippen Sie abschließend auf **Drucker hinzufügen**. QuixPOS speichert den Drucker (standardmäßig aktiviert) und startet sofort die Statusüberwachung.

![Einstellungen → Drucker: Abschnitt „ZPL-Etikettendrucker (Proxy)“ für Zebra-Etikettendrucker über BLE, TCP und USB](/docs/images/kb/android/settings-zpl-printers.avif)

## Testetikett drucken, aktivieren/deaktivieren und verwalten

Für jeden eingetragenen ZPL-Drucker zeigt die Liste Namen, Transport-Badge (`BLE`, `TCP` oder `USB`), Zieladresse, automatisch ausgelesene Gerätedaten (Modell, Seriennummer `SN:`, Firmware `FW:`) sowie den Live-Status. Direkt an jeder Zeile stehen folgende Aktionen bereit:

- **Testetikett:** Sendet ein kompaktes ZPL-Diagnoseetikett (`QuixPOS Label Proxy` mit Druckername, Verbindungsart, Zieladresse und Zeitstempel) an den Drucker, um die Verbindung bis zum Druckkopf zu testen. Bei Erfolg erscheint `Testetikett an <Name> gesendet`.
- **Deaktivieren / Aktivieren:** Pausiert einen ZPL-Drucker gezielt, ohne ihn zu löschen. Deaktivierte Drucker werden nicht mehr abgefragt, beenden aktive BLE-Sitzungen und werden nicht mehr an QuixPOS Mgmt freigegeben.
- **Entfernen** (Papierkorb-Symbol): Löscht den ZPL-Drucker dauerhaft aus der Konfiguration.
- **Status aktualisieren:** Fragt sofort alle aktiven ZPL-Drucker neu ab.

## Live-Überwachung und Statusmeldungen

QuixPOS fragt alle aktivierten ZPL-Drucker automatisch **alle 4 Sekunden** über die Zebra-Befehle `~HS` (Host Status), `~HI` (Host Identification) und `! U1 getvar "device.unique_id"` (Seriennummer) ab. Dadurch werden auch Etikettenlänge (in Dots), Modellname, Firmware und Hardware-Warnungen direkt erkannt und an QuixPOS Mgmt gemeldet.

| Angezeigter Status | Farbe | Bedeutung |
| --- | --- | --- |
| **Online** | Primärfarbe | Drucker erreichbar, Etiketten eingelegt, Druckkopf geschlossen und bereit. |
| **Verbinde…** | Gelb | Verbindungsaufbau oder erste Statusabfrage läuft. |
| **Druckkopf offen** | Rot | Druckkopf bzw. Deckel des Etikettendruckers ist geöffnet. |
| **Etiketten / Papier leer** | Rot | Etikettenrolle aufgebraucht oder Sensor erkennt kein Medium. |
| **Farbband leer** | Rot | Bei Thermotransfer-Betrieb ist das Farbband leer. |
| **Pausiert** | Rot | Der Drucker befindet sich im Pause-Modus (Pause-Taste am Drucker drücken). |
| **Offline** / **Getrennt** | Rot | Drucker ausgeschaltet, außer Bluetooth-Reichweite, USB abgezogen oder TCP-Verbindung fehlgeschlagen. |
| **Deaktiviert** | Grau | Drucker wurde manuell über **Deaktivieren** ausgeschaltet. |

Ein Fehler an einem aktivierten ZPL-Drucker färbt auch das **Drucker**-Symbol in der oberen Kassen-App-Leiste rot, sodass Störungen sofort auffallen.

## Wichtige Regeln und typische Fehler

- **Serielle Auftragsverarbeitung pro Drucker:** Eingehende ZPL-Druckaufträge und die 4-Sekunden-Statusabfragen werden pro Drucker strikt nacheinander ausgeführt. So blockieren sich gleichzeitige Druckjobs nicht auf USB-Schnittstellen oder einzelnen TCP-9100-Verbindungen.
- **Passiver Kundendisplay-Modus:** Im passiven Kundendisplay-Modus werden ZPL-Drucker automatisch gestoppt und nicht überwacht.
- **`Keine BLE-Drucker in der Nähe gefunden.` / `Bluetooth is turned off`:** Schalten Sie Bluetooth auf dem Android-Tablet ein, prüfen Sie die Nähe zum Zebra-Drucker und stellen Sie sicher, dass am Zebra-Drucker Bluetooth Low Energy (BLE) aktiviert ist.
- **`Aktuell kein USB-Drucker angeschlossen.` / `USB permission not granted`:** Prüfen Sie das USB-OTG-Kabel, tippen Sie auf **USB-Geräte aktualisieren** und bestätigen Sie beim Auswählen des Druckers die Android-USB-Abfrage.
- **`Testetikett fehlgeschlagen: …`:** Prüfen Sie bei TCP-Druckern, ob Drucker und Tablet im selben Netzwerk sind und Port `9100` (oder der konfigurierte Port) erreichbar ist. Bei BLE-Druckern hilft oft ein Aus- und Einschalten des Druckers, wenn eine vorherige GATT-Sitzung hängt.
- **`Gültigen Port eingeben (1–65535)` / `BLE-Druckeradresse auswählen oder eingeben`:** Validierungsfehler im Formular — korrigieren Sie die Eingabe vor dem Tippen auf **Drucker hinzufügen**.

## Verwandte Themen

- [Hintergrund-Druckerfreigabe für QuixPOS Mgmt und Server](/docs/druckerfreigabe-hintergrunddienst) — wie QuixPOS Mgmt die lokalen ZPL-Drucker im Hintergrund für Ferndruck nutzt
- [Etikettenvorlagen gestalten und Etiketten drucken](/docs/etikettenvorlagen-und-druck) — ZPL-Etikettenvorlagen in QuixPOS Mgmt anlegen und Artikeletiketten drucken
- [Drucker und Drucker-Agent (inkl. Kopplung mit Android-Druckerfreigabe)](/docs/drucker-und-drucker-agent) — Sichtbarkeit und Zuordnung freigegebener Android-Drucker in QuixPOS Mgmt
- [Bondrucker (ESC/POS-Netzwerk, Epson Bluetooth/BLE) und Kassenlade](/docs/bondrucker-escpos-und-ble) — Einrichtung der Bondrucker im selben Einstellungsbereich
- [Fehlerbehebung: Bondrucker, Epson BLE, Kassenlade und Druckerfreigabe](/docs/android-druck-und-kassenlade) — Diagnose bei fehlgeschlagenen Druckaufträgen und Verbindungsabbrüchen
