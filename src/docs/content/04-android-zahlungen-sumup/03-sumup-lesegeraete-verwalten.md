---
id: sumup-lesegeraete-verwalten
title: SumUp-Lesegeräte koppeln, auswählen und verwalten
description: Nach dem Verbinden Ihres SumUp-Kontos koppeln und verwalten Sie Ihre Kartenterminals unter Einstellungen → SumUp: SumUp Solo-Geräte werden per 8- oder…
---

# SumUp-Lesegeräte koppeln, auswählen und verwalten

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> Nach dem Verbinden Ihres SumUp-Kontos koppeln und verwalten Sie Ihre Kartenterminals unter **Einstellungen → SumUp**: SumUp Solo-Geräte werden per 8- oder 9-stelligem Kopplungscode über die Cloud an genau diese Kassen-Seriennummer gebunden und als Primärterminal ausgewählt, während SumUp Lite/Air-Geräte auf Android per Bluetooth über **Kartenterminal-Einstellungen** gekoppelt werden. Zudem überwachen Sie Online-Status, Akku, Firmware, Verbindung und MQTT-Webhooks jederzeit live über das Kartensymbol (**SumUp**) in der Kassen-App-Leiste.

## Wo Sie die Funktion finden und welche Voraussetzungen gelten

- **Geräteverwaltung (Einrichtung & Kopplung)**: **Einstellungen → SumUp** (im Bereich **Kartenterminals** für **Solo** bzw. über **Kartenterminal-Einstellungen** für **Lite/Air**).
- **Live-Status während des Verkaufs**: Tippen Sie in der oberen Kassen-App-Leiste auf das Kreditkarten-Symbol (**SumUp**).
- **Voraussetzung**: Ihr SumUp-Konto muss bereits unter [SumUp einrichten: Zugangsdaten, API-Key und Webhooks](/docs/sumup-einrichtung-und-zugangsdaten) verbunden bzw. im Android-SDK angemeldet sein.

## SumUp Solo-Terminals koppeln (Cloud-Kopplung)

1. Schalten Sie Ihr **SumUp Solo** ein und stellen Sie sicher, dass es mit WLAN oder Mobilfunk verbunden ist.
2. Starten Sie auf dem SumUp Solo die Cloud-Kopplung (API-Kopplungsmodus). Das Terminal zeigt einen **8- oder 9-stelligen Kopplungscode** (Buchstaben und Ziffern) auf dem Bildschirm an.
3. Öffnen Sie in QuixPOS **Einstellungen → SumUp** und scrollen Sie zum Abschnitt **Kartenterminals**.
4. Tragen Sie den Code in das Feld **Kopplungscode** ein (8 oder 9 Zeichen; Sonderzeichen werden automatisch entfernt und Buchstaben großgeschrieben).
5. Vergeben Sie im Feld **Terminalname** eine eindeutige Bezeichnung (Pflichtfeld, maximal 500 Zeichen, z. B. `Theke Kasse 1`).
6. Tippen Sie auf **Terminal hinzufügen**.
7. Bestätigen Sie — falls auf dem Gerät angezeigt — die Kopplung direkt am SumUp Solo.

QuixPOS meldet je nach Gerätestatus **„Terminal erstellt — Kopplung auf dem Gerät bestätigen“** (Status `Processing`) oder **„Terminal hinzugefügt“**. Das neu gekoppelte Terminal wird automatisch als aktives Primärterminal ausgewählt.

> [!TIP]
> **Tipp für Tests ohne Hardware:** Unter `https://virtual-solo.sumup.com/` können Sie im Browser ein virtuelles SumUp Solo starten, den dort angezeigten 8- bis 9-stelligen Kopplungscode in QuixPOS eingeben und den kompletten Kartenzahlungsablauf testen (ideal zusammen mit dem [Demo-Modus](/docs/demomodus-und-beispieldaten)).

## Wichtige Besonderheit: Zuordnung zur Kassen-Seriennummer

Jedes über QuixPOS gekoppelte SumUp Solo wird in der SumUp-Cloud automatisch mit der **Kassen-Seriennummer** dieses Tablets (aus [TSE-Einrichtung](/docs/tse-einrichtung-und-betrieb) bzw. der lokalen Demo-Kassen-ID) markiert. In der Liste **Kartenterminals** zeigt QuixPOS gezielt **nur die Terminals dieser Kasse** an:

- **Vorteil im Mehrkassenbetrieb**: Wenn mehrere Kassen dasselbe SumUp-Händlerkonto nutzen, sieht jede Kasse ausschließlich ihre eigenen Terminals und sendet keine Zahlungen versehentlich an das Lesegerät einer Nachbarkasse.
- **Folge bei geänderter Kassen-Seriennummer**: Wenn Sie die Kassen-Seriennummer ändern oder im Demo-Modus **POS-Seriennr. zurücksetzen** ausführen, erscheinen zuvor gekoppelte Solo-Terminals nicht mehr in der Liste dieser Kasse und müssen neu gekoppelt werden.

## Primäres Solo-Terminal auswählen, aktualisieren und entfernen

In der Liste **Kartenterminals** sehen Sie zu jedem Gerät den **Namen** (oder „Unbenanntes Terminal“), **Modell und Gerätekennung** sowie den **Status** (`Paired`, `Processing` usw.):

- **Auswählen**: Tippen Sie neben dem gewünschten Terminal auf **Auswählen**. Die Schaltfläche wechselt auf **Ausgewählt** („Primäres Terminal aktualisiert“), und QuixPOS verwendet dieses Terminal ab sofort für alle Kartenzahlungen.
- **Automatische Auswahl**: Ist noch kein Terminal gespeichert (oder wurde das bisherige gelöscht) und dieser Kasse ist genau **ein** Terminal zugeordnet, wählt QuixPOS dieses automatisch als Primärterminal aus. Bei zwei oder mehr Terminals müssen Sie explizit eines auswählen.
- **Nur Status `Paired` ist zahlungsbereit**: Befindet sich ein Terminal noch im Status `Processing` (Kopplung nicht bestätigt) oder in einem anderen Zustand, verweigert QuixPOS den Checkout mit einem entsprechenden Hinweis.
- **Liste aktualisieren**: Über **Terminals aktualisieren** laden Sie die aktuelle Geräteliste samt aktuellem Kopplungsstatus neu aus der SumUp-Cloud.
- **Entfernen**: Über das Papierkorb-Symbol (**`<Name>` entfernen**) entkoppeln und löschen Sie ein Solo-Terminal aus Ihrem SumUp-Händlerkonto („Terminal entfernt“). War es das aktive Primärterminal, wählt QuixPOS automatisch ein verbleibendes Einzelterminal oder setzt die Auswahl zurück. (Virtuelle 3D-Showroom-Terminals können nicht gelöscht werden.)

![Einstellungen → SumUp → Kartenterminals: gekoppelte SumUp-Solo-Geräte („Ausgewählt“ / „Auswählen“, Entfernen-Symbol) sowie Formular zum Koppeln neuer Terminals](/docs/images/kb/android/settings-sumup-solo-readers.avif)

## SumUp Lite/Air-Lesegeräte koppeln (Bluetooth / Android)

Im Modus **Lite/Air** erfolgt die Hardware-Kopplung über das integrierte SumUp-Android-SDK:

1. Aktivieren Sie Bluetooth auf Ihrem Android-Tablet und schalten Sie Ihr SumUp Lite, SumUp Air oder Solo Lite ein.
2. Öffnen Sie **Einstellungen → SumUp** (mit gewählter Variante **Lite/Air** und angemeldetem SDK).
3. Tippen Sie auf **Kartenterminal-Einstellungen**.
4. Folgen Sie der offiziellen SumUp-Kopplungsansicht auf dem Bildschirm, um das Bluetooth-Lesegerät zu suchen, die letzten Ziffern der Seriennummer zu bestätigen und die Verbindung zu testen.
5. Nach der Rückkehr nach QuixPOS aktualisiert sich die Statuszeile automatisch auf **`SDK angemeldet · Terminal verbunden`**.

Hinweis zu **SumUp Air / Lite**: Das Lesegerät trennt zwischen Zahlungen häufig aus Energiespargründen die aktive Bluetooth-Verbindung und wacht erst beim Zahlungsstart wieder auf. QuixPOS berücksichtigt das im SDK gespeicherte Lesegerät daher als verbunden und einsatzbereit, sodass der **SumUp**-Button an der Kasse nutzbar bleibt.

## Live-Status in der Kassen-App-Leiste überwachen

Das Kreditkarten-Symbol (**SumUp**) in der oberen App-Leiste zeigt den aktuellen Zustand auf einen Blick:

| Darstellung des Symbols | Bedeutung |
| --- | --- |
| Durchgestrichene Karte (gedimmt) | SumUp ist nicht konfiguriert oder getrennt |
| Karte in Primärfarbe | Terminal ist **online** und zahlungsbereit |
| Karte in Akzentfarbe (Tertiärfarbe) | Eine Kartenzahlung läuft gerade |
| Karte in Fehlerfarbe (Rot) | Fehler beim Statusabruf oder Terminal nicht bereit |
| Karte in normaler Textfarbe | Konfiguriert, aber offline, kein Terminal ausgewählt oder Abruf läuft |

Beim Antippen öffnet sich der Statusdialog **SumUp** (löst sofort eine frische Abfrage aus und aktualisiert Laufzeiten/Zeitangaben jede Sekunde; im Hintergrund fragt QuixPOS den Solo-Status zusätzlich alle **2 Minuten** ab):

- **Kopfzeile**: **Händler** (Händlercode oder `Nicht konfiguriert`) und **Gekoppelte Terminals** (Anzahl).
- **Terminal-Bereich** (Name des aktiven Terminals):
  - **Modell** (z. B. `solo`, `AIR`)
  - **Online** (`ONLINE` / `OFFLINE`)
  - **Status** (`IDLE`, `WAITING_FOR_CARD`, `WAITING_FOR_PIN`, `WAITING_FOR_SIGNATURE`, `DISCONNECTED` usw.)
  - **Akku** (Ladestand in % und — sofern vom Solo gemeldet — Akkutemperatur in °C)
  - **Verbindung** (`Wi-Fi`, `Bluetooth`, `LTE`, `UMTS`, `GPRS`, `Edge`, `USB`)
  - **Firmware** (z. B. `v…`)
  - **Zuletzt aktiv** (relative Zeitangabe wie `Gerade eben` oder `vor 3 Minuten`)
- **Bereich „MQTT / IoT“** (nur im Solo-Modus sichtbar):
  - **MQTT**: `Nicht konfiguriert`, `Bereit`, `Verbindet`, `Verbunden`, `Getrennt` oder `Fehler`
  - **Endpunkt** und **Client-ID** (inkl. gerätespezifischem Suffix)
  - **Verbunden für** (ununterbrochene Verbindungsdauer) und **Letztes Ereignis** (`Nie` oder Zeit seit letztem Webhook)
  - **Fehler**: erscheint bei Verbindungs- oder Berechtigungsproblemen
- **Aktionen**: Über **Aktualisieren** stoßen Sie jederzeit einen manuellen Statusabruf an; das Zahnrad-Symbol oben im Dialog führt direkt zu **Einstellungen → SumUp**.

![SumUp-Statusdialog in der App-Leiste mit Händlerstatus, gekoppelten Terminals, Terminalstatus und Bereich „MQTT / IoT“](/docs/images/kb/android/dialog-payment-terminal.avif)

## Wichtige Regeln und typische Fehler

- **„Kein Terminal ausgewählt“**: Es sind entweder noch keine Terminals gekoppelt oder bei mehreren Terminals wurde keines per **Auswählen** als Primärterminal markiert.
- **„Terminal ‚…‘ ist processing — ein gekoppeltes Terminal unter Einstellungen → SumUp wählen“**: Die Kopplung wurde auf dem SumUp Solo noch nicht bestätigt. Bestätigen Sie den Hinweis auf dem Terminal und tippen Sie anschließend auf **Terminals aktualisieren**.
- **„Der Kopplungscode muss 8 oder 9 Buchstaben oder Ziffern haben“**: Kopplungscode auf dem Solo-Display prüfen; Bindestriche oder Leerzeichen nicht mitzählen.
- **Terminal taucht nach Kassen-Wechsel nicht auf**: Prüfen Sie die Kassen-Seriennummer (siehe Abschnitt *Zuordnung zur Kassen-Seriennummer*). Ein bereits an eine andere Kasse gebundenes Solo erscheint erst, wenn es für diese Kasse neu gekoppelt wird.
- **Lite/Air zeigt „Kein Terminal verbunden“**: Öffnen Sie **Einstellungen → SumUp → Kartenterminal-Einstellungen**, prüfen Sie Bluetooth und Android-Standort-/Bluetooth-Berechtigungen und koppeln Sie das Gerät erneut.

## Verwandte Themen

- [SumUp einrichten: Zugangsdaten, API-Key und Webhooks](/docs/sumup-einrichtung-und-zugangsdaten) — Konto verbinden, bevor Sie Lesegeräte koppeln
- [Kartenzahlung mit SumUp durchführen und abbrechen](/docs/sumup-kartenzahlung-ablauf) — mit dem gekoppelten Terminal an der Kasse kassieren
- [SumUp-Störungen, verwaiste Transaktionen und manueller Rückfall](/docs/sumup-stoerungen-und-offene-transaktionen) — vorgehen, wenn ein gekoppeltes Terminal offline geht oder hängt
- [Kassenoberfläche, App-Leiste und Navigation](/docs/kassenoberflaeche-und-navigation) — alle Statussymbole in der oberen App-Leiste im Überblick
- [TSE-Einrichtung (Epson TSE), Zertifikat und Finanzamtsmeldung](/docs/tse-einrichtung-und-betrieb) — Kassen-Seriennummer, die auch für die SumUp-Solo-Gerätezuordnung genutzt wird
- [Fehlerbehebung: TSE-Fehler und SumUp-Zahlungsprobleme](/docs/android-tse-und-sumup-probleme) — detaillierte Fehlerdiagnose für Offline-Reader und Bluetooth-Probleme
