---
id: bondrucker-escpos-und-ble
title: Bondrucker (ESC/POS-Netzwerk, Epson Bluetooth/BLE) und Kassenlade
description: In QuixPOS richten Sie einen oder mehrere Epson-Bondrucker über Netzwerk (IP), Bluetooth Low Energy (BLE) oder USB direkt in der Android-App ein, weisen…
---

# Bondrucker (ESC/POS-Netzwerk, Epson Bluetooth/BLE) und Kassenlade

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> In QuixPOS richten Sie einen oder mehrere Epson-Bondrucker über Netzwerk (IP), Bluetooth Low Energy (BLE) oder USB direkt in der Android-App ein, weisen getrennt die Rollen Belegdrucker und TSE-Drucker zu und passen Druckgeschwindigkeit sowie Druckintensität an. Über den Druckerstatus-Dialog in der Kassen-App-Leiste überwachen Sie Papier-, Abdeckungs-, Kassenladen- und Drucker-TSE-Status in Echtzeit, lösen Schnitt oder Kassenladen-Öffnung manuell aus und nutzen das automatische Schließen der Barbeleg-Ansicht beim Zuschieben der Kassenschublade.

## Wo Sie die Funktion finden / Voraussetzungen

- **Einrichtung und Konfiguration:** Öffnen Sie **Einstellungen → Drucker**. Falls der Admin-Schutz für Einstellungen aktiv ist, entsperren Sie zunächst den Administrator-Modus ([Admin-Schutz und PIN-Sperre](/docs/admin-schutz-und-pin)).
- **Live-Status und Schnellaktionen im Kassenbetrieb:** Tippen Sie auf das **Drucker**-Symbol in der oberen Kassen-App-Leiste. Über das Zahnrad-Symbol im Statusdialog gelangen Sie direkt in **Einstellungen → Drucker**.
- **Unterstützte Hardware:** Epson-Thermodrucker der TM-Serien (u. a. TM-m10, TM-m30, TM-m30II, TM-m30III, TM-m50, TM-m50II, TM-m55, TM-T20, TM-T60, TM-T70, TM-T81, TM-T82, TM-T83, TM-T83III, TM-T88, TM-T88VII, TM-T90, TM-T90KP, TM-T100, TM-P20, TM-P20II, TM-P60, TM-P60II, TM-P80, TM-P80II, TM-L90, TM-L90LFC, TM-L100, TM-U220, TM-U220II, TM-U330, TM-H6000). Das Druckermodell wird beim Verbinden automatisch erkannt.
- **Berechtigungen (Android):** Für **Bluetooth LE (ePOS2)** müssen Bluetooth aktiviert und die Android-Bluetooth-/Geräte-in-der-Nähe-Berechtigungen erteilt sein. Für **USB (ePOS2)** ist eine einmalige Bestätigung im Android-USB-Berechtigungsdialog erforderlich.

## Mehrere Bondrucker und Rollenzuweisung

Unter **Konfigurierte Drucker** können Sie beliebig viele Bondrucker hinterlegen und verwalten (z. B. einen Thekendrucker per BLE und einen separaten Netzwerkdrucker mit TSE-Modul im Büro). Jeder Eintrag unterstützt zwei unabhängige Rollen:

| Rolle (Schaltfläche) | Bedeutung | Erlaubte Verbindungsarten |
| --- | --- | --- |
| **Als Belegdrucker wählen** / **Belegdrucker** | Druckt Kassenbons, Retourenbelege, Tagesabschlüsse (Z-Bons), Steuerbarcode-Streifen, Einstellungs-QR-Codes und das Finanzamt-Datenblatt. Wird auch für die [Hintergrund-Druckerfreigabe](/docs/druckerfreigabe-hintergrunddienst) verwendet. | Netzwerk (IP), Bluetooth LE (ePOS2), USB (ePOS2) |
| **Als TSE-Drucker wählen** / **TSE-Drucker** | Stellt das eingesteckte Epson-TSE-Modul für die fiskalische Signatur bereit ([TSE-Einrichtung](/docs/tse-einrichtung-und-betrieb)). | Netzwerk (IP), USB (ePOS2) *(nicht über Bluetooth LE)* |

Über das Stift-Symbol bearbeiten Sie bestehende Drucker; über das Papierkorb-Symbol entfernen Sie einen Eintrag. Wird ein aktiver Drucker entfernt, weist QuixPOS die Rolle automatisch dem nächsten geeigneten Drucker in der Liste zu.

## Verbindungsarten und Protokolle

Beim Hinzufügen oder Bearbeiten eines Druckers unter **Drucker hinzufügen** wählen Sie optional einen **Druckername** (z. B. `Theke TM-m30II` oder `Büro TSE`) sowie eine der drei Verbindungsarten:

![Einstellungen → Drucker: Lokale Druckerfreigabe, konfigurierte Drucker und Formular „Drucker hinzufügen“](/docs/images/kb/android/settings-printer.avif)

### 1. Netzwerk (IP)
1. Wählen Sie **Netzwerk (IP)** und tragen Sie unter **Drucker-IP** die statische IPv4-Adresse des Druckers ein (z. B. `192.168.1.50`).
2. Tippen Sie auf **Drucker hinzufügen** (bzw. **Drucker aktualisieren**).

**Technisches Verbindungsverhalten:**
- In der Android-App verbindet sich QuixPOS über das Epson-ePOS2-SDK bevorzugt über **ePOS-Device XML auf TCP-Port `8009`** (`local_printer`). Dadurch können Bondruck, Statusüberwachung, Epson-TSE (ebenfalls TCP-Port `8009`) und weitere Clients denselben Drucker gleichzeitig nutzen.
- Ist ePOS-Device am Drucker nicht aktiviert oder nicht erreichbar, fällt die Android-App automatisch auf **Raw-ESC/POS über TCP-Port `9100`** zurück.
- Bei Nutzung über einen Web-Browser erfolgt die Verbindung über ePOS-Device WebSocket auf **Port `8008`**.

### 2. Bluetooth LE (ePOS2) *(nur Android)*
1. Wählen Sie **Bluetooth LE (ePOS2)**.
2. Tippen Sie auf **BLE-Epson-Drucker suchen**. Die App sucht 5 Sekunden lang nach Epson-BLE-Druckern in der Nähe und zeigt Gerätename, Zieladresse (z. B. `BLE:AA:BB:CC:DD:EE:FF`) und erkannte Modellserie an.
3. Tippen Sie auf den gewünschten Drucker — **BLE-Druckerziel** und **Druckername** werden übernommen. Alternativ geben Sie die Zieladresse manuell ein (ein fehlendes Präfix `BLE:` wird automatisch ergänzt; auch `BT:`-Adressen werden akzeptiert).
4. Speichern Sie mit **Drucker hinzufügen**.

> [!NOTE]
> **Hinweis:** Über **Bluetooth LE (ePOS2)** kann kein Epson-TSE-Modul angesprochen werden. Wenn Sie die Epson-Drucker-TSE nutzen möchten, schließen Sie den Fiskaldrucker per **Netzwerk (IP)** oder **USB (ePOS2)** an oder kombinieren Sie einen BLE-Belegdrucker mit einem separaten TSE-Drucker im Netzwerk.

### 3. USB (ePOS2) *(nur Android)*
1. Verbinden Sie den Epson-Drucker per USB-OTG-Kabel bzw. USB-Hub mit dem Android-Tablet und wählen Sie **USB (ePOS2)**.
2. Belassen Sie das Feld **USB-Druckerziel** auf `USB:`, um die Option **Jeden Epson-USB-Drucker automatisch erkennen** (**Auto-Erkennung**) zu verwenden, oder tippen Sie auf **USB-Epson-Drucker suchen** und wählen Sie ein konkretes Gerät aus der Liste.
3. Zeigt der Eintrag **Tippen für USB-Berechtigung**, tippen Sie darauf und bestätigen Sie den Android-Systemdialog. Anschließend wechselt der Status auf **Berechtigung erteilt**.
4. Speichern Sie mit **Drucker hinzufügen**.

## Druckgeschwindigkeit und Druckintensität

Direkt an jedem konfigurierten Drucker (und bereits beim Anlegen) können Sie Druckqualität und Thermoschwärzung ohne Drucker-Neustart feinjustieren. Beide Werte werden vor jedem Druckauftrag per ESC/POS-Befehl an den Drucker gesendet:

| Einstellung | Optionen | Standardwert | Wirkung |
| --- | --- | --- | --- |
| **Druckgeschwindigkeit** | **Standard**, **Langsam**, **Mittel**, **Schnell** | **Standard** | Langsamere Geschwindigkeiten liefern dunklere, schärfere Belege und besser lesbare TSE-QR-Codes. |
| **Druckintensität** | **Niedrig** (80 %), **Normal** (100 %), **Hoch** (115 %), **Max** (130 %) | **Normal** | Passt die Thermodruck-Schwärzung an das verwendete Thermopapier an. |

Änderungen an einem bereits angelegten Drucker werden sofort übernommen. Das Zurückstellen auf **Standard** bzw. **Normal** wirkt beim nächsten Bon direkt ohne Aus- und Einschalten des Druckers. Direkt unterhalb des Bondrucker-Formulars befindet sich auf derselben Einstellungsseite der Abschnitt für [ZPL-Etikettendrucker (Proxy)](/docs/etikettendruck-zpl).

![Einstellungen → Drucker: Feineinstellung von Druckgeschwindigkeit und Druckintensität sowie darunter der Abschnitt für ZPL-Etikettendrucker](/docs/images/kb/android/settings-zpl-printers.avif)

## Druckerstatus-Dialog und Symbolfarben in der App-Leiste

Die Android-App überwacht den aktiven Belegdrucker laufend (Statusabfrage alle **3 Sekunden**). Geht die Verbindung verloren, versucht QuixPOS alle **5 Sekunden** automatisch eine Wiederverbindung.

Das **Drucker**-Symbol in der Kassen-App-Leiste fasst den Zustand von Bondrucker und ggf. konfigurierten [ZPL-Etikettendruckern](/docs/etikettendruck-zpl) farblich zusammen:

| Symbolfarbe | Bedeutung |
| --- | --- |
| **Primärfarbe** | Alle konfigurierten Drucker sind verbunden, online und betriebsbereit. |
| **Gelb** | Bonpapier ist **Fast leer** oder ein ZPL-Etikettendrucker verbindet gerade. |
| **Rot** | Fehlerzustand: Drucker offline/getrennt, **Abdeckung offen**, **Papier leer** oder ZPL-Fehler. |
| **Grau / gedimmt** | Weder Bondrucker noch ZPL-Etikettendrucker konfiguriert. |

Tippen Sie auf das **Drucker**-Symbol, öffnet sich der **Drucker**-Statusdialog mit folgenden Angaben und Aktionen:
- **Verbindung & Geräteinformationen:** Produktname, Administrator, Standort, Drucker-IP bzw. Zieladresse (`BLE:…`, `USB:…`), aktueller Status (**Online**, **Offline**, **Verbinde…**, **Getrennt**), **Letzte Aktualisierung** sowie eventuelle letzte Fehlermeldung.
- **Status:** **Abdeckung** (**Geschlossen** / **Abdeckung offen**), **Papier** (**OK** / **Fast leer** / **Papier leer**), **Kassenschublade** (**Offen** / **Geschlossen**) und — sofern keine Cloud-TSE aktiv ist — **Drucker-TSE** (**Aktiv**, **Verfügbar**, **Prüfe…**, **Nicht erkannt**).
- **ZPL-Etikettendrucker:** Falls eingerichtet, erscheinen alle ZPL-Drucker im unteren Bereich mit eigenem Live-Status.
- **Direktaktionen:**
  - **Schnitt:** Löst einen Papierschnitt mit Vorschub aus.
  - **Kassenlade:** Sendet den Öffnungsimpuls an die angeschlossene Kassenschublade.
  - **Aktualisieren:** Fragt Drucker- und ZPL-Status sofort neu ab bzw. startet bei Verbindungsverlust einen Neuaufbau.

![Drucker-Statusdialog in der App-Leiste mit Abdeckung, Papier, Kassenschublade sowie den Direktaktionen Schnitt, Kassenlade und Aktualisieren](/docs/images/kb/android/dialog-printer.avif)

## Kassenlade und automatisches Schließen der Belegansicht

Die Kassenschublade wird über das RJ12-DK-Kabel direkt am Bondrucker angeschlossen. QuixPOS sendet den Standard-Öffnungsimpuls (100 ms an Pin 2 / Schublade 1) und wertet den Rückmeldekontakt nach Standard-Epson-Polarität (`DRAWER_OPEN_LEVEL_LOW`: Pin 3 HIGH = **Geschlossen** bzw. keine Lade angeschlossen, Pin 3 LOW = **Offen**) aus.

**Wann öffnet die Kassenlade?**
- **Automatisch** beim Abschließen jeder Barzahlung ([Barzahlung, Wechselgeld und Glatter Betrag](/docs/barzahlung-und-wechselgeld)), sofern ein Belegdrucker konfiguriert ist.
- **Manuell im Barzahlungsdialog** über **Kassenlade öffnen**.
- **Manuell im Druckerstatus-Dialog** über **Kassenlade**.

**Automatisches Schließen der Belegansicht:**
Wenn nach einer Barzahlung der Öffnungsimpuls erfolgreich gesendet wurde, der Drucker die Schublade als **Offen** meldet und Sie die Schublade danach wieder zuschieben (**Geschlossen**), schließt QuixPOS die angezeigte Belegvorschau des gerade bezahlten Barbelegs automatisch und kehrt direkt zur Kassenansicht zurück.

Zur Sicherheit bleibt die Belegansicht **geöffnet**, wenn:
- der Öffnungsimpuls fehlgeschlagen ist,
- der Drucker währenddessen die Verbindung verliert (`Getrennt`),
- der Beleg nicht bar bezahlt wurde oder Sie bereits eine andere Ansicht geöffnet haben.

## Wichtige Regeln und typische Fehler

- **Timeouts:** Ein Druckauftrag hat ein Timeout von **30 Sekunden**; Einzelbefehle wie **Schnitt** oder **Kassenlade** laufen nach **10 bis 15 Sekunden** in ein Timeout. Alle Druck- und Steuerbefehle werden intern seriell in einer Warteschlange abgearbeitet, damit parallele Zugriffe (z. B. Bon + Fern-Druckauftrag) sich nicht blockieren.
- **`Drucker-IP in den Druckereinstellungen konfigurieren` / `Gültige IPv4-Adresse eingeben`:** Tragen Sie eine vollständige IPv4-Adresse ohne Port oder `http://` ein (z. B. `192.168.178.42`).
- **`Keine Epson-BLE-Drucker in der Nähe gefunden.`:** Prüfen Sie, ob der Drucker eingeschaltet, im Bluetooth-LE-Modus und nicht bereits exklusiv mit einem anderen Tablet verbunden ist, und kontrollieren Sie die Android-Bluetooth-Berechtigungen.
- **`Aktuell kein Epson-USB-Drucker angeschlossen.` / `USB-Berechtigung verweigert`:** Prüfen Sie USB-OTG-Adapter und Stromversorgung des Druckers, tippen Sie auf **USB-Epson-Drucker suchen** und bestätigen Sie den Android-Berechtigungsdialog.
- **`Drucken fehlgeschlagen: Printer error: CODE_ERR_COVER_OPEN` / `CODE_ERR_EMPTY` / `CODE_ERR_CUTTER`:** Papierdeckel schließen, neue 80-mm-Bonrolle einlegen bzw. Papierstau am Messer lösen.
- **`CODE_ERR_IN_USE` / `CODE_ERR_DEVICE_BUSY` / `ERR_CONNECT`:** Der Netzwerkdrucker ist nicht im selben WLAN/LAN erreichbar oder seine Raw-TCP-Verbindung (Port `9100`) wird von einem anderen Gerät blockiert. Aktivieren Sie am Epson-Drucker ePOS-Device (Port `8009`) für gleichzeitigen Mehrgerätebetrieb. Ausführliche Diagnoseschritte finden Sie in der [Fehlerbehebung für Bondrucker und Kassenlade](/docs/android-druck-und-kassenlade).

## Verwandte Themen

- [Bon-, Retouren- und Z-Bon-Vorlagen sowie Vorschau](/docs/bonvorlagen-und-vorschau) — Aussehen von Kassenbons, Retouren und Tagesabschlüssen anpassen und testen
- [Hintergrund-Druckerfreigabe für QuixPOS Mgmt und Server](/docs/druckerfreigabe-hintergrunddienst) — den konfigurierten Bondrucker auch für Ferndruck aus QuixPOS Mgmt bereitstellen
- [TSE-Einrichtung (Epson TSE), Zertifikat und Finanzamtsmeldung](/docs/tse-einrichtung-und-betrieb) — das TSE-Modul eines Epson-Netzwerk- oder USB-Druckers aktivieren
- [Barzahlung, Wechselgeld und Glatter Betrag](/docs/barzahlung-und-wechselgeld) — Zusammenspiel von Barabschluss, Kassenladen-Impuls und Wechselgeld
- [Fehlerbehebung: Bondrucker, Epson BLE, Kassenlade und Druckerfreigabe](/docs/android-druck-und-kassenlade) — gezielte Lösungen bei Verbindungs-, Papier-, BLE-, USB- und Kassenladen-Problemen
