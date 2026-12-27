---
id: druckerfreigabe-hintergrunddienst
title: Hintergrund-Druckerfreigabe für QuixPOS Mgmt und Server
description: Mit der Funktion „Lokale Drucker für Sync-Server freigeben“ teilt Ihre Android-Kasse ihren aktiven ESC/POS-Bondrucker sowie alle aktivierten…
---

# Hintergrund-Druckerfreigabe für QuixPOS Mgmt und Server

[badge:Android-App (QuixPOS):default] [badge:Eingebetteter Android-Server:default] [badge:Windows-Server (quixPosServer):default] [badge:QuixPOS Mgmt:default]

> [!NOTE]
> Mit der Funktion „Lokale Drucker für Sync-Server freigeben“ teilt Ihre Android-Kasse ihren aktiven ESC/POS-Bondrucker sowie alle aktivierten ZPL-Etikettendrucker automatisch über die bestehende Synchronisationsverbindung mit dem Server und QuixPOS Mgmt — ohne separates Pairing eines externen Drucker-Agents. Ein nativer Android-Vordergrunddienst hält Verbindungen, Live-Ereignisstrom und Drucker-Warteschlangen auch dann aktiv, wenn QuixPOS im Hintergrund läuft oder das Display ausgeschaltet ist.

## Wo Sie die Funktion finden / Voraussetzungen

- **Einstellung:** Öffnen Sie **Einstellungen → Drucker**. Ganz oben finden Sie den Schalter **Lokale Drucker für Sync-Server freigeben**.
- **Standardwert:** Die Druckerfreigabe ist standardmäßig **eingeschaltet (EIN)**.
- **Voraussetzungen:**
  1. Die Android-Kasse ist mit einem Sync-Server gekoppelt (separater Windows-Server `quixPosServer` oder aktiver eingebetteter Android-Server, siehe [Synchronisation und Kopplung](/docs/synchronisation-und-kopplung)).
  2. Mindestens ein Bondrucker (Belegdrucker) oder mindestens ein aktivierter [ZPL-Etikettendrucker](/docs/etikettendruck-zpl) ist in **Einstellungen → Drucker** konfiguriert.
  3. Das Gerät läuft im regulären Kassenbetrieb (nicht im passiven [Kundendisplay-Modus](/docs/kundendisplay-showroom-und-matrix)).

![Schalter „Lokale Drucker für Sync-Server freigeben“ ganz oben unter Einstellungen → Drucker in der Android-App](/docs/images/kb/android/settings-printer.avif)

## Besonderheit bei aktiviertem internem Server

Wenn Sie unter **Einstellungen → Synchronisation** die Option **Internen Server verwenden** aktiviert haben ([Eingebetteter Android-Server](/docs/eingebetteter-android-server)), gilt eine feste Regel:

- Der Schalter **Lokale Drucker für Sync-Server freigeben** ist **immer aktiviert und gesperrt** (lässt sich nicht ausschalten).
- Die Beschreibung weist darauf hin: *„Bei aktiviertem internem Server immer aktiv. Stellt die Bon- und ZPL-Etikettendrucker dieses Terminals in Dashback für den Ferndruck bereit – auch im Hintergrund.“*
- Dadurch stehen Ihre lokalen Bon- und ZPL-Drucker im integrierten **QuixPOS Mgmt**-Tab sowie für andere Geräte im Netzwerk (im vollen Netzwerk-Modus) jederzeit unmittelbar für den Ferndruck bereit.

## Welche Drucker geteilt werden und wie die Zuordnung funktioniert

Die Android-Kasse meldet alle freigegebenen Drucker automatisch über die bestehende POS-Authentifizierung an den Server — eine zusätzliche Kopplung wie bei einem eigenständigen PC-Drucker-Agent entfällt ([Drucker und Drucker-Agent](/docs/drucker-und-drucker-agent)).

- **Aktiver Belegdrucker (`escpos`):** Der als **Belegdrucker** ausgewählte Epson-Drucker (Netzwerk, BLE oder USB) wird mit Modellname, Seriennummer (bzw. MAC/IP als Rückfallwert), Online-Status, Abdeckungsstatus und Fehlerzustand gemeldet.
- **Aktivierte ZPL-Etikettendrucker (`zpl`):** Jeder nicht deaktivierte ZPL-Drucker (BLE, TCP oder USB) wird mit Modellname, Seriennummer, Online-Status, Druckkopf-offen-, Pause- und Fehlerstatus sowie der erkannten Etikettenlänge (in Dots) gemeldet.
- **Stabile Drucker-Identität:** Einmal erkannte Hardware-Daten (Modell und Seriennummer) speichert QuixPOS lokal zwischen. Startet die App neu, während ein Drucker kurz offline ist, bleibt seine Identität in QuixPOS Mgmt dennoch stabil und wird nicht als doppelter Drucker angelegt.
- **Echtzeit-Statusabgleich:** Statusänderungen der Drucker werden gebündelt (200 ms Entprellung) an den Server gemeldet. Wird die Druckerfreigabe ausgeschaltet, meldet die App eine leere Druckerliste, sodass keine neuen Aufträge mehr zugewiesen werden.

![QuixPOS Mgmt → Einstellungen → POS Terminal: automatisch freigegebene lokale Drucker (ESC/POS-Bondrucker und ZPL-Etikettendrucker) mit Bereit-Status und Testdruck](/docs/images/kb/mgmt/kb-extra/settings-pos-terminal-printers.avif)

## Ablauf von Fern-Druckaufträgen

| Schritt | Verhalten in QuixPOS |
| --- | --- |
| **1. Auftragsempfang** | Neue Druckaufträge aus QuixPOS Mgmt treffen sofort über den Live-Ereignisstrom (SSE) ein. Ist der Live-Stream unterbrochen, fragt die App offene Aufträge zusätzlich über ein **Fallback-Polling alle 20 Sekunden** ab. |
| **2. Warteschlange pro Drucker** | Für jeden lokalen Drucker existiert eine eigene serielle Warteschlange. Ein Bondrucker und ein ZPL-Etikettendrucker können gleichzeitig drucken, während mehrere Aufträge für denselben Drucker sauber nacheinander abgearbeitet werden. Stornierte Aufträge werden vor Ausführung aus der Warteschlange entfernt. |
| **3. Druckausführung** | Der Auftrag wird als `processing` markiert und als ESC/POS-Rohdaten an den Belegdrucker (Timeout **30 Sekunden**) bzw. als ZPL-Befehl an den passenden Etikettendrucker (Timeout **15 Sekunden**) gesendet. |
| **4. Rückmeldung** | Nach erfolgreichem Druck wird der Auftrag als abgeschlossen (`completed`) gemeldet (bei vorübergehendem Serverfehler erfolgt nach 500 ms automatisch ein Wiederholungsversuch). Bei einem Hardware-Fehler (z. B. Papier leer, Abdeckung offen) wird der Auftrag als `failed` markiert und der aktuelle Druckerstatus sofort neu an den Server gemeldet. |

## Der Android-Vordergrunddienst im Hintergrundbetrieb

Damit Ferndruck auch zuverlässig funktioniert, wenn Mitarbeiter auf dem Tablet in eine andere App wechseln oder der Bildschirm ausgeschaltet wird, startet QuixPOS unter Android automatisch einen nativen Vordergrunddienst:

- **Dauerhafte Benachrichtigung:** In der Android-Statusleiste erscheint eine stille Benachrichtigung mit dem Titel **QuixPOS Druckerfreigabe** und dem Text `1 Drucker im Hintergrund für Ferndruck aktiv` bzw. `<Anzahl> Drucker im Hintergrund für Ferndruck aktiv`. Ein Tipp auf die Benachrichtigung öffnet QuixPOS wieder.
- **Energiespar- und WLAN-Schutz:** Der Dienst hält während des Betriebs einen teilweisen **CPU-Wake-Lock** sowie einen **Low-Latency-WLAN-Lock** und sendet alle **5 Sekunden** einen nativen Taktimpuls an die App. Dadurch laufen Live-Stream, automatische Drucker-Reconnects, Statusmeldungen und das 20-Sekunden-Fallback-Polling auch bei ausgeschaltetem Display ohne Verzögerung weiter.
- **Automatisches Starten und Stoppen:** Der Dienst läuft nur, solange alle Voraussetzungen erfüllt sind (Freigabe EIN, Sync aktiv, mindestens ein Drucker konfiguriert, kein Kundendisplay-Modus). Schalten Sie die Freigabe aus oder entfernen den letzten Drucker, beendet sich der Dienst sofort und die Benachrichtigung verschwindet.

## Wichtige Regeln und typische Fehler

- **Benachrichtigungsberechtigung (Android 13+):** Beim Einschalten von **Lokale Drucker für Sync-Server freigeben** fragt QuixPOS unter Android 13 und neuer nach der Berechtigung zum Anzeigen von Benachrichtigungen. Erlauben Sie diese, damit Sie jederzeit in der Benachrichtigungsleiste sehen, ob der Hintergrunddienst aktiv ist (technisch läuft der Dienst auch ohne Anzeige, die Diagnose ist jedoch ohne Statusmeldung schwieriger).
- **Akku-Optimierung deaktivieren:** Aggressive Energiesparfunktionen mancher Android-Hersteller können Hintergrundprozesse trotzdem drosseln. Schließen Sie QuixPOS in den Android-Systemeinstellungen von der Akku-Optimierung aus (bei aktivem internem Server bietet **Einstellungen → Synchronisation** hierfür die Schaltfläche **Akku-Optimierung deaktivieren**).
- **Vollständiges Beenden der App:** Der Druckerfreigabe-Dienst läuft weiter, solange die App im Hintergrund liegt oder der Bildschirm aus ist. Wird die App komplett aus dem Speicher geschlossen oder das Tablet neu gestartet, starten Sie QuixPOS einmal, damit die Druckerfreigabe wieder aktiv wird (beim eingebetteten Android-Server startet der interne Serverdienst nach einem Neustart separat automatisch).
- **Android 12+ Startverzögerung:** Konnte der Vordergrunddienst nicht aus dem Hintergrund heraus gestartet werden, holt QuixPOS den Start automatisch nach, sobald die App das nächste Mal in den Vordergrund geholt wird.
- **Aufträge schlagen fehl (`failed`):** Prüfen Sie im **Drucker**-Statusdialog der App-Leiste, ob der Zieldrucker online ist, ob Papier/Etiketten eingelegt sind und ob Abdeckung bzw. Druckkopf geschlossen sind. Weitere Hilfe finden Sie in der [Fehlerbehebung für Bondrucker und Druckerfreigabe](/docs/android-druck-und-kassenlade).

## Verwandte Themen

- [Drucker und Drucker-Agent (inkl. Kopplung mit Android-Druckerfreigabe)](/docs/drucker-und-drucker-agent) — freigegebene Android-Drucker in QuixPOS Mgmt auswählen und verwalten
- [Bondrucker (ESC/POS-Netzwerk, Epson Bluetooth/BLE) und Kassenlade](/docs/bondrucker-escpos-und-ble) — lokalen Belegdrucker konfigurieren
- [Etikettendruck (ZPL) in der Android-App](/docs/etikettendruck-zpl) — ZPL-Etikettendrucker für den Ferndruck aus QuixPOS Mgmt einrichten
- [Eingebetteter Android-Server (internes quixPosServer-Backend)](/docs/eingebetteter-android-server) — Zusammenspiel mit dauerhaft aktiver Druckerfreigabe und Akku-Priorität
- [Synchronisation mit dem Server, PIN-Kopplung und mDNS](/docs/synchronisation-und-kopplung) — Sync-Verbindung als Grundlage für die Druckerfreigabe einrichten
- [Fehlerbehebung: Bondrucker, Epson BLE, Kassenlade und Druckerfreigabe](/docs/android-druck-und-kassenlade) — Lösungen, wenn Ferndruck-Aufträge ausbleiben oder fehlschlagen
