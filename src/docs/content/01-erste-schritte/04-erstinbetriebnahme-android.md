---
id: erstinbetriebnahme-android
title: Erstinbetriebnahme der QuixPOS Android-App
description: Diese Schritt-für-Schritt-Anleitung führt Sie durch die komplette Erstinbetriebnahme der QuixPOS Android-App auf Ihrem Tablet: vom automatischen…
---

# Erstinbetriebnahme der QuixPOS Android-App

[badge:Android-App (QuixPOS):default] [badge:Eingebetteter Android-Server:default] [badge:QuixPOS Mgmt:default]

> [!NOTE]
> Diese Schritt-für-Schritt-Anleitung führt Sie durch die komplette Erstinbetriebnahme der QuixPOS Android-App auf Ihrem Tablet: vom automatischen Einrichtungsdialog beim Erststart (**Willkommen bei QuixPOS** inkl. internem Server, **Admin-Einladungs-PIN** und optionaler **Demo-TSE**) über Basisdaten und Belegnummern, den eingebetteten Android-Server (**Internen Server verwenden**) oder die Kopplung mit einem separaten Windows-Server per mDNS und 6-stelligem Kopplungscode bis hin zu Admin-PIN, Bondrucker, TSE, SumUp und dem ersten Testverkauf.

## Voraussetzungen und Einrichtungsdialog beim Erststart („Willkommen bei QuixPOS“)

- Ein Android-Tablet (für den Kassenbetrieb empfohlen im Querformat) mit installierter QuixPOS Android-App.
- **Wichtig:** Die native Android-App startet immer mit einer sauberen, leeren Datenbank — ein automatischer Demo-Modus wird auf Android nicht aktiviert.
- Beim ersten Start prüft QuixPOS automatisch die Struktur der lokalen Datenbank, fordert (je nach Android-Version) die **Berechtigung für das lokale Netzwerk** an (erlauben Sie diesen Zugriff für mDNS, Netzwerkdrucker und Netzwerk-TSE) und zeigt den Einrichtungsdialog **Willkommen bei QuixPOS**:
  - **Internen Server verwenden:** Aktiviert optional in einem Schritt den eingebetteten QuixPOS-Server auf dem Tablet samt **Vollem Netzwerk-Modus** (`0.0.0.0`) und mDNS (`quixposserver.local`), legt das Unternehmen unter dem eingegebenen **Firmennamen** an und zeigt im Anschluss den Dialog **Admin-Einladungs-PIN** mit einer **einmaligen 6-stelligen Admin-PIN** (**PIN kopieren**) sowie den kopierbaren **Server-Adressen im Netzwerk** (`https://quixposserver.local:8443` / `https://<LAN-IP>:8443`). Damit können Sie direkt im Browser am PC oder Tablet über **Mit PIN registrieren** ein eigenes Admin-Passwortkonto anlegen.
  - **Demo-TSE verwenden:** Konfiguriert auf Wunsch sofort die Sandbox-Cloud-TSE (`tse.quixpos.com:20001`) mit automatisch erzeugter Demo-Seriennummer für unverbindliche Tests. *(Für den produktiven Ladenbetrieb ausgeschaltet lassen und eine echte TSE einrichten!)*
  - Tippen Sie auf **Mit internem Server starten** (bzw. **Weiter**, wenn Sie stattdessen später einen separaten Windows-Server koppeln möchten).

![Einrichtungsdialog „Willkommen bei QuixPOS“ beim Erststart mit aktiviertem internem Server, Firmenname und optionaler Demo-TSE](/docs/images/kb/android/first-open-android-enabled.avif)

![Dialog „Admin-Einladungs-PIN“ nach Einrichtung des internen Servers mit einmaliger 6-stelliger PIN und kopierbaren LAN-Adressen](/docs/images/kb/android/first-open-android-pin.avif)
- Die Einstellungen erreichen Sie jederzeit über das **Zahnrad-Symbol** links in der oberen App-Leiste. Dort stehen zwölf Bereiche bereit: `Basisdaten`, `Barcodes`, `Admin`, `E-Mail`, `Synchronisation`, `Drucker`, `SumUp`, `TSE`, `Oberfläche`, `Kundendisplay`, `Website-Lesezeichen` und `Import / Export`.
- **Bedienhinweis (Inline-Speichern):** In allen Einstellungsformularen erscheint neben jedem geänderten Textfeld automatisch eine eigene Schaltfläche **Speichern** (alternativ per Bestätigungstaste auf der Tastatur). Schalter werden sofort ohne zusätzlichen Klick übernommen.

## Schritt 1: Basisdaten und Nummernkreise festlegen

Öffnen Sie **Einstellungen → Basisdaten** und tragen Sie Ihre Geschäftsdaten für Kassenbons und Tagesabschlüsse ein:

| Einstellung | Standardwert | Hinweis |
| --- | --- | --- |
| **Firma**, **Adresse**, **PLZ**, **Ort**, **Steuernummer** | Leer | Erscheinen auf Kassenbons und Tagesabschlussberichten |
| **Standortname** | Leer | Wird oben links neben dem Zahnrad in der App-Leiste angezeigt |
| **Währung** | `EUR` | ISO-Währungscode (Standard Euro) |
| **Sprache** | `Deutsch` | Wechsel zwischen `Deutsch` und `Englisch` |
| **Standard-Steuersatz (+ Position)** | `19 %` | Vorausgewählter Steuersatz (`0 %`, `7 %`, `19 %`) für freie Positionen |
| **Belegnummern** (**Präfix**, **Nummernlänge**, **Nächste Beleg-Nr.**) | `R-`, Länge `5`, ab `1` | Ergibt z. B. `R-00001`. Kann später nur **erhöht**, nie verringert werden |
| **Berichtsnummern** (**Nächste Berichts-Nr.**) | Ab `1` | Fortlaufende Nummer für Tagesabschlüsse; ebenfalls nur erhöhbar |

> [!TIP]
> **Tipp bei Systemwechsel:** Wenn Sie eine bestehende Kasse ablösen und die bisherige Beleg- oder Z-Bon-Nummerierung fortführen möchten, tragen Sie die gewünschte Startnummer jetzt unter **Nächste Beleg-Nr.** bzw. **Nächste Berichts-Nr.** ein.

![Einstellungen → Basisdaten mit Sprache, Firma, Standortname, Adresse, Währung und Steuernummer](/docs/images/kb/android/settings-baseinfo.avif)

## Schritt 2: Datenquelle einrichten (Server-Anbindung)

Wählen Sie nun je nach Ihrem gewünschten [Betriebsmodus](/docs/betriebsmodi-lokal-vs-windows) **Variante A** (ohne zusätzlichen PC) oder **Variante B** (mit separatem Windows- oder Sync-Server).

### Variante A: Eingebetteter Android-Server (All-in-One auf dem Tablet)

1. Öffnen Sie **Einstellungen → Synchronisation**.
2. Aktivieren Sie den Schalter **Internen Server verwenden**.
3. Bestätigen Sie die angeforderte Benachrichtigungsberechtigung und tippen Sie bei Aufforderung (oder über den Button **Akku-Optimierung deaktivieren**) auf Zulassen, damit der hochpriorisierte Vordergrunddienst im Hintergrund aktiv bleibt.
4. *(Optional für weitere Geräte im WLAN)* Aktivieren Sie **Voller Netzwerk-Modus**, damit andere Kassen oder PCs den Server über `quixposserver.local` bzw. die angezeigten LAN-URLs (Standard HTTP `4208`, HTTPS `8443`) erreichen.
5. Kehren Sie zur Kassenansicht zurück. In der oberen App-Leiste sehen Sie nun ein **ausgefülltes Cloud-Symbol** sowie rechts neben dem Admin-Symbol das neue Lesezeichen-Symbol für **QuixPOS Mgmt**.
6. Tippen Sie auf **QuixPOS Mgmt**. Die Verwaltung öffnet sich ohne Passworteingabe direkt im lokalen Admin-Konto (`local@pos.quixpos`).
7. Beim allerersten Öffnen legen Sie im Einrichtungsdialog Ihr Unternehmen an (**Unternehmensname**, **Sprache**, **Normalsatz**, **Ermäßigter Satz**, **Nummernkreise** → **Unternehmen anlegen**).
8. Legen Sie anschließend in **QuixPOS Mgmt** unter **Artikel → Kategorieen** und **Artikel** Ihre ersten Kategorien und Produkte an — sie erscheinen über die direkte Synchronisation sofort im Kassenkatalog.

### Variante B: Kopplung mit einem separaten Windows-Server (oder Sync-Server)

1. Stellen Sie sicher, dass das Tablet im selben WLAN/LAN wie der Server ist und in QuixPOS Mgmt unter **Einstellungen → POS Terminal** bereits ein Terminal angelegt wurde (inkl. angezeigter 6-stelliger `PIN`; siehe [Erstinbetriebnahme nach der Windows-Server-Installation](/docs/erstinbetriebnahme-windows)).
2. Öffnen Sie in der Android-App **Einstellungen → Synchronisation** (der Schalter **Internen Server verwenden** bleibt ausgeschaltet).
3. Tippen Sie auf **Netzwerk scannen (mDNS)**, um per Bonjour/mDNS angekündigte HTTPS-Server im lokalen Netz (z. B. `quixposserver` auf Port `8443`) automatisch zu finden, und wählen Sie Ihren Server per Tipp aus (optional können Sie über **.local nutzen** den `.local`-Hostnamen übernehmen).
   - *Alternativ manuell:* Tragen Sie **Host / IP** (z. B. `192.168.1.50` oder `quixposserver.local`) und **Port** (Standard Windows-HTTPS: `8443`) von Hand ein und speichern Sie die Felder. Das Feld **Serverzertifikat (PEM, optional)** bleibt im Normalfall leer (`System-CA`).
4. Tippen Sie auf **Koppeln**.
5. Geben Sie im Dialog **Mit Sync-Server koppeln** den **6-stelligen Kopplungscode** aus QuixPOS Mgmt ein und bestätigen Sie mit **Koppeln**.
6. Nach der Meldung `Gekoppelt` startet die Hintergrundsynchronisation automatisch und lädt Kategorien, Produkte, Kunden, Kundengruppen und Bilder. Den aktuellen Stand sehen Sie jederzeit per Tipp auf das **Cloud-Symbol** in der App-Leiste (**Synchronisation**).
7. *(Optional)* Hinterlegen Sie unter **Einstellungen → Website-Lesezeichen** die URL Ihres QuixPOS Mgmt-Servers, um die Verwaltung direkt als Tab aus der Kassen-App zu öffnen.

![Dialog „Mit Sync-Server koppeln“ zur Eingabe des 6-stelligen Kopplungscodes](/docs/images/kb/android/dialog-sync-pair.avif)

![Einstellungen → Synchronisation nach erfolgreicher Kopplung mit Host, Port, Zertifikat und Auth-Token](/docs/images/kb/android/settings-sync.avif)

## Schritt 3: Admin-PIN, Drucker, TSE und Zahlungsmittel einrichten

Sobald Ihr Sortiment synchronisiert ist, schließen Sie die Grundkonfiguration ab:

1. **Admin-Schutz einrichten (**Einstellungen → Admin**):** Ohne PIN arbeitet die Kasse im Modus `Admin (ohne PIN)` — jeder hat vollen Zugriff. Vergeben Sie eine **Admin-PIN** und legen Sie unter **Admin-Rechte erforderlich für** fest, welche Aktionen (`Einstellungen`, `Kunde anlegen`, `Ausliefern auf Rechnung`) eine PIN erfordern.
2. **Bondrucker & Kassenlade verbinden (**Einstellungen → Drucker**):** Fügen Sie Ihren ESC/POS-Netzwerkdrucker (IP) oder Epson Bluetooth-/BLE-/USB-Drucker hinzu und wählen Sie ihn als Bondrucker. Testen Sie über das **Drucker-Symbol** in der App-Leiste **Schnitt** und **Kassenlade**.
3. **TSE einrichten (**Einstellungen → TSE**):** Verbinden Sie Ihre **Epson-Drucker-TSE** (über den ausgewählten Netzwerkdrucker) oder Ihre **Cloud-TSE** und tragen Sie Ihre Kassen-Seriennummer ein. Prüfen Sie den Status über das **TSE-Symbol** in der App-Leiste.
4. **Kartenzahlung mit SumUp (**Einstellungen → SumUp**):** Richten Sie optional **SumUp Solo** (Cloud-API) oder **SumUp Lite/Air** (Bluetooth/Android-SDK) ein und koppeln Sie Ihr Kartenlesegerät.
5. **Feinschliff (**Einstellungen → Oberfläche**, **E-Mail**, **Import / Export**):** Passen Sie Kachelgröße, Theme und ggf. ein eigenes Katalog-Logo an, hinterlegen Sie bei Bedarf SMTP-Daten für den automatischen Versand des Tagesabschlusses und aktivieren Sie lokale oder S3-Sicherungen.

![Einstellungen → Drucker zum Einrichten von Bondruckern, ZPL-Etikettendruckern und Druckerfreigabe](/docs/images/kb/android/settings-printer.avif)

![Einstellungen → TSE zur Anbindung einer Epson-Drucker-TSE oder Cloud-TSE samt Statusprüfung](/docs/images/kb/android/settings-tse.avif)

## Schritt 4: Ersten Funktionscheck durchführen

Wechseln Sie zurück auf den Kassenbildschirm und prüfen Sie:
- Sind alle Statussymbole in der oberen App-Leiste (TSE, Drucker, Synchronisation, ggf. SumUp) im erwarteten grünen/aktiven Zustand?
- Werden Ihre Kategorien und Artikel im Katalog links angezeigt (inkl. Bildern)?
- Lässt sich ein Testartikel antippen oder per Barcodescanner scannen und im Bon rechts hinzufügen?

> [!NOTE]
> **Hinweis:** Führen Sie echte Zahlungsbuchungen erst durch, wenn TSE, Steuersätze und Belegnummern korrekt eingerichtet sind. Für unverbindliche Tests nutzen Sie den [Demomodus](/docs/demomodus-und-beispieldaten) oder ein separates Test-Unternehmen in QuixPOS Mgmt.

## Wichtige Regeln und typische Fehler

- **Katalog bleibt trotz „Gekoppelt“ leer:** Öffnen Sie QuixPOS Mgmt → **Einstellungen → POS Terminal** und prüfen Sie, ob das Terminal aktiviert ist und Kategorien für dieses Terminal freigegeben wurden. Tippen Sie danach im Sync-Status-Dialog der Kasse auf **Jetzt synchronisieren**.
- **Fehlermeldung „Der Kopplungscode ist falsch oder abgelaufen“:** Erzeugen Sie in QuixPOS Mgmt ein neues POS-Terminal (oder entkoppeln Sie das vorhandene, um eine neue 6-stellige PIN zu erhalten) und versuchen Sie die Kopplung erneut. Achten Sie darauf, nicht Ihr QuixPOS-Mgmt-Login-Passwort einzugeben.
- **„Keine HTTPS-Server im lokalen Netzwerk gefunden“ beim mDNS-Scan:** Prüfen Sie, ob Tablet und Server im selben WLAN/Subnetz sind, ob Android die Berechtigung für das lokale Netzwerk erteilt hat und ob auf dem Windows-Server Port `8443` (TCP) sowie Port `5353` (UDP) freigegeben sind.
- **App-Updates & Bezugsquelle (Google Play vs. Direkt-APK):** Haben Sie QuixPOS über den **Google Play Store** installiert, erfolgen alle Updates automatisch über Google Play (der In-App-Updater ist in der Play-Store-Ausgabe ausgeblendet; zeigt Google Play ein neu freigegebenes Update zunächst nicht an, hilft das Leeren des Play-Store-Caches — siehe [Fehlerbehebung: Datenbank gesperrt, interner Server und App-Probleme](/docs/android-datenbank-und-app-probleme)). Bei der **Direkt-APK** (`pos.quixpos.com`) wählen Sie unter **Einstellungen → Admin → App-Updates** Ihren gewünschten Update-Kanal (**`Release`** empfohlen für den produktiven Ladenbetrieb, **`Candidate`** als Standard oder **`Snapshot`**).

## Verwandte Themen

- [Betriebsmodi: Eingebetteter Android-Server vs. separater Windows-Server](/docs/betriebsmodi-lokal-vs-windows) — Hilfe bei der Entscheidung zwischen internem Server und Windows-Server
- [Erstinbetriebnahme nach der Windows-Server-Installation](/docs/erstinbetriebnahme-windows) — Einrichtung des Windows-Servers vor der Kopplung
- [Einstellungen-Übersicht, Inline-Speichern und Stammdaten](/docs/einstellungen-uebersicht-und-stammdaten) — alle Felder in den Basisdaten und Einstellungen im Detail
- [Synchronisation mit dem Server, PIN-Kopplung und mDNS](/docs/synchronisation-und-kopplung) — vertiefende Infos zu Sync-Zuständen, Zertifikaten und Fehlerdiagnose
- [Eingebetteter Android-Server (internes quixPosServer-Backend)](/docs/eingebetteter-android-server) — Betrieb, Speicheranzeige, Netzwerk-Modus und Akku-Optimierung des internen Servers
- [Bondrucker (ESC/POS-Netzwerk, Epson Bluetooth/BLE) und Kassenlade](/docs/bondrucker-escpos-und-ble) — detaillierte Druckereinrichtung nach der Grundinstallation
