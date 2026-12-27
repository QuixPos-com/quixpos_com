---
id: android-druck-und-kassenlade
title: Fehlerbehebung: Bondrucker, Epson BLE, Kassenlade und Druckerfreigabe
description: Dieses Dokument löst die häufigsten Druck- und Hardwareprobleme an der Android-Kasse: Bondrucker Offline oder Getrennt, Papier- und Deckelmeldungen…
---

# Fehlerbehebung: Bondrucker, Epson BLE, Kassenlade und Druckerfreigabe

[badge:Android-App (QuixPOS):default] [badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument löst die häufigsten Druck- und Hardwareprobleme an der Android-Kasse: Bondrucker `Offline` oder `Getrennt`, Papier- und Deckelmeldungen, Epson-Bluetooth/BLE-Grenzen (keine TSE), nicht öffnende oder falsch erkannte Kassenlade, fehlender TSE-QR-Code auf dem Bon, ZPL-Etikettendrucker-Fehler sowie ausbleibende Ausdrucke über die Android-Hintergrund-Druckerfreigabe.

## 1. Bondrucker (Netzwerk, USB, Epson BLE)

| Symptom / Meldung | Ursache | Lösung |
| :--- | :--- | :--- |
| **Status `Nicht konfiguriert`** | Keine Druckeradresse unter **Einstellungen → Drucker** gespeichert | Netzwerk-IP (Standard ePOS-Port `8009`, Fallback Raw `9100`), `BLE:…` (Scan) oder `USB:` auswählen und testen — siehe [Bondrucker](/docs/bondrucker-escpos-und-ble). |
| **Status `Offline` oder `Getrennt`** | Drucker ausgeschaltet, falsche IP, Tablet nicht im Drucker-WLAN oder USB-Berechtigung fehlt | Strom/WLAN prüfen; bei Netzwerkdruckern im Browser `http://<Drucker-IP>` prüfen; bei USB Kabel neu stecken und Android-USB-Freigabe bestätigen. Die App versucht alle 5 s automatisch einen Reconnect. |
| **Meldung `Papier leer` / `Deckel offen` / `Etiketten / Papier leer`** | Rolle leer, Papier schief eingelegt oder Druckerklappe nicht eingerastet | Rolle korrekt einlegen, Deckel fest schließen (Status aktualisiert sich alle 3 s bzw. 4 s bei ZPL). |
| **Druck zu blass oder zu dunkel / zu langsam** | Druckintensität oder Druckgeschwindigkeit ungünstig gewählt | Unter [Einstellungen → Drucker](/docs/bondrucker-escpos-und-ble) **Druckintensität** (`80 %`, `100 %`, `115 %`, `130 %`) und **Druckgeschwindigkeit** (`Langsam`, `Mittel`, `Schnell`) anpassen. |
| **TSE wird bei Epson-Bluetooth-Drucker nicht gefunden (`Nicht erkannt`)** | Epson-TSE wird über Bluetooth/BLE technisch **nicht unterstützt** | Drucker per **LAN/Netzwerk** oder **USB** verbinden oder auf eine **Cloud-TSE** wechseln. |
| **TSE-QR-Code fehlt auf dem Bon** | Platzhalter `<TSEQR/>` fehlt in der Vorlage oder TSE hat den Beleg nicht signiert | In [Einstellungen → Drucker → Bonvorlagen](/docs/bonvorlagen-und-vorschau) prüfen, ob `<TSEQR/>` in der Vorlage steht, und die Live-Vorschau samt TSE-Diagnosehinweisen öffnen. |

![Einstellungen → Drucker in der Android-App: Bondrucker-Verbindung, Druckqualität und Schalter für die Hintergrund-Druckerfreigabe](/docs/images/kb/android/settings-printer.avif)

## 2. Kassenschublade (Kassenlade)

- **Lade öffnet nicht:**
  - Prüfen Sie im **Drucker-Status**-Dialog der App-Leiste die Testschaltflächen **Kassenlade** (`pulseDrawer`) und **Schnitt & Kassenlade** (`cutAndPulse`).
  - Prüfen Sie das RJ11/RJ12-Kabel zwischen Bondrucker (DK-Anschluss) und Schublade.
- **Barbeleg schließt sich nach dem Kassieren nicht automatisch beim Zuschieben der Lade:**
  - Das automatische Schließen greift nur, wenn die Kassenlade per Impuls geöffnet wurde und der Epson-Drucker den geschlossenen Zustand (`DRAWER_OPEN_LEVEL_LOW`) meldet.
  - Schlägt der Öffnungsimpuls fehl oder reißt die Druckerverbindung ab, bleibt die Belegansicht absichtlich geöffnet, damit Sie den Beleg sicher manuell schließen können.

![Drucker-Statusdialog der App-Leiste mit Papier-, Deckel- und Kassenladen-Test](/docs/images/kb/android/dialog-printer.avif)

## 3. ZPL-Etikettendrucker & Hintergrund-Druckerfreigabe

| Symptom | Ursache | Lösung |
| :--- | :--- | :--- |
| **Etikettendruck aus QuixPOS Mgmt kommt nicht an** | Android-Druckerfreigabe ist aus, Tablet im Tiefschlaf (Akku-Optimierung) oder Drucker im Backend deaktiviert | 1) In der Android-App unter **Einstellungen → Drucker** prüfen, dass **Druckerfreigabe** aktiv ist und die **Akku-Optimierung** für QuixPOS deaktiviert wurde.<br>2) In QuixPOS Mgmt unter [Einstellungen → POS Terminal](/docs/pos-terminals-verwalten) oder [Drucker-Agent](/docs/drucker-und-drucker-agent) prüfen, ob der Drucker **online** und **aktiviert** ist, und einen **Testdruck** auslösen. |
| **Schalter für Druckerfreigabe lässt sich in der Android-App nicht abschalten** | Der **eingebettete Android-Server** ist aktiviert | Kein Fehler: Bei aktivem internem Server bleibt die lokale Druckerfreigabe systemseitig dauerhaft eingeschaltet, damit das interne Backend zuverlässig drucken kann. |
| **ZPL-Bluetooth-Drucker wird beim Scan nicht gefunden** | Bluetooth/Standortberechtigung fehlt oder Drucker ist noch mit anderem Gerät gekoppelt | Android-Bluetooth-Berechtigungen prüfen, Drucker in Kopplungsmodus versetzen und den 3,5-s-Scan erneut starten. |
| **Etikettengröße passt nicht oder abgeschnitten** | Vorlagen-DPI (`203` vs. `300 DPI`) oder Breite/Höhe stimmt nicht mit den eingelegten Etiketten überein | Unter [Artikel → Vorlagen](/docs/etikettenvorlagen-und-druck) DPI und Millimetermaße an die Etikettenrolle anpassen. |

![ZPL-Etikettendrucker-Status unter Einstellungen → Drucker in der Android-App](/docs/images/kb/android/settings-zpl-printers.avif)

## Verwandte Themen

- [Bondrucker (ESC/POS-Netzwerk, Epson Bluetooth/BLE) und Kassenlade](/docs/bondrucker-escpos-und-ble) — Einrichtung aller Bondrucker-Typen und Kassenlade
- [Hintergrund-Druckerfreigabe für QuixPOS Mgmt und Server](/docs/druckerfreigabe-hintergrunddienst) — Android-Vordergrunddienst und Akku-Ausnahme einrichten
- [Etikettendruck (ZPL) in der Android-App](/docs/etikettendruck-zpl) — ZPL-Drucker (BLE, TCP `9100`, USB) einrichten
- [Drucker und Drucker-Agent (inkl. Kopplung mit Android-Druckerfreigabe)](/docs/drucker-und-drucker-agent) — Drucker-Status und Testdruck in QuixPOS Mgmt
- [Fehlerbehebung: TSE-Fehler und SumUp-Zahlungsprobleme](/docs/android-tse-und-sumup-probleme) — Wenn zusätzlich die Drucker-TSE betroffen ist
