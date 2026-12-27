---
id: website-lesezeichen-und-quixpos-mgmt
title: Website-Lesezeichen und integriertes QuixPOS Mgmt
description: Mit Website-Lesezeichen öffnen Sie Web-Apps wie QuixPOS Mgmt, Lieferantenportale oder interne Werkzeuge direkt über Favicon-Symbole in der oberen…
---

# Website-Lesezeichen und integriertes QuixPOS Mgmt

[badge:Android-App (QuixPOS):default] [badge:Eingebetteter Android-Server:default] [badge:QuixPOS Mgmt:default]

> [!NOTE]
> Mit **Website-Lesezeichen** öffnen Sie Web-Apps wie **QuixPOS Mgmt**, Lieferantenportale oder interne Werkzeuge direkt über Favicon-Symbole in der oberen Kassen-App-Leiste als dauerhafte Multi-Tab-Ansicht. Ein Tipp auf **Zurück** bringt Sie sofort zurück zur Kasse, ohne geöffnete Webseiten, Formulare oder Anmeldungen zu entladen. Auf Android unterstützt der integrierte Lesezeichen-Browser zudem automatische `.local`-Auflösung, Vertrauen für lokale HTTPS-Zertifikate, native **Google-Anmeldung** sowie das Einfügen von Bildern über das Android-Teilen-Menü.

## Wo Sie die Funktion finden / Voraussetzungen

Die Konfiguration erfolgt unter **Einstellungen → Website-Lesezeichen**. Alle eingerichteten Lesezeichen erscheinen als eigene Favicon-Schaltflächen in der oberen POS-App-Leiste **rechts neben dem Admin-Symbol**.

Ist der [eingebettete Android-Server](/docs/eingebetteter-android-server) aktiviert, wird automatisch ein **QuixPOS Mgmt**-Lesezeichen eingeblendet – auch dann, wenn Sie selbst noch keine Lesezeichen angelegt haben.

## Website-Lesezeichen anlegen und verwalten

1. Öffnen Sie **Einstellungen → Website-Lesezeichen**.
2. Tippen Sie auf **Seite hinzufügen**. Es erscheint eine neue Karte (z. B. **Seite #1**).
3. Geben Sie im Feld **URL** die gewünschte Webadresse ein (z. B. `https://quixposserver.local:8443` oder `https://beispiel.de`). Fehlt das Protokoll (`http://` bzw. `https://`), ergänzt QuixPOS automatisch `https://`.
4. Bestätigen Sie mit der Inline-Schaltfläche **Speichern**. QuixPOS lädt daraufhin automatisch den Seitentitel und das Favicon der Website herunter und speichert sie lokal.

**Weitere Aktionen auf jeder Lesezeichen-Karte:**

- **Favicon aktualisieren** (Kreispfeil-Symbol): Lädt Favicon und erkannten Seitentitel erneut von der angegebenen URL.
- **Nach oben / Nach unten** (Pfeile): Ändert die Reihenfolge der Favicon-Symbole in der POS-App-Leiste (wird sofort gespeichert).
- **Löschen** (Papierkorb-Symbol): Entfernt das Lesezeichen aus der App-Leiste und schließt zugehörige offene Tabs.

![Einstellungen → Website-Lesezeichen mit gespeicherten URL-Karten, Aktionssymbolen und dem Bereich für ein lokales HTTPS-Zertifikat](/docs/images/kb/android/settings-websitebookmarks.avif)

## Den integrierten Multi-Tab-Browser bedienen

Tippen Sie in der POS-App-Leiste auf ein Favicon, blendet QuixPOS die Vollbild-Lesezeichenansicht mit eigener Titelleiste ein. Ein kleiner farbiger Punkt unten rechts am Favicon in der POS-App-Leiste zeigt an, dass für dieses Lesezeichen bereits ein geladener Tab im Speicher aktiv ist.

| Schaltfläche in der Lesezeichen-Titelleiste | Funktion |
| --- | --- |
| **Zurück** (Pfeil links) | Kehrt sofort zur Kassenoberfläche zurück. **Alle offenen Tabs bleiben geladen** (Scrollposition, geöffnete Formulare, Sitzungen und Live-Verbindungen gehen nicht verloren). |
| **Tab-Leiste** (horizontal scrollbar) | Zeigt alle geöffneten Tabs mit Favicon und Seitentitel. Ein Tipp wechselt sofort zwischen Tabs; ein erneuter Tipp auf das Favicon in der POS-App-Leiste kehrt zum zuletzt aktiven Tab dieses Lesezeichens zurück. |
| **Neuer Tab** (`+`) | Öffnet einen weiteren Tab für das aktuell aktive Lesezeichen (z. B. zwei QuixPOS Mgmt-Ansichten nebeneinander nutzbar). |
| **Andere URL öffnen** (Stift-Plus-Symbol) | Öffnet den Dialog **URL in neuem Tab öffnen** (**Website-URL**). Damit rufen Sie spontan beliebige HTTP(S)-Webseiten in einem persistenten Tab auf – inkl. automatischer Titel-/Favicon-Erkennung und `.local`-Auflösung –, ohne Ihre gespeicherten Lesezeichen zu verändern. |
| **Aktualisieren** (Kreispfeil) | Lädt den aktuell aktiven Tab neu und prüft die Verbindung erneut. |
| **Im Browser öffnen** *(nur Web-Version)* | Öffnet die URL des aktiven Tabs im regulären Browserfenster. |
| **Tab schließen** (Papierkorb-Symbol) | Schaltet den Schließmodus ein (alle Tabs färben sich rot). Tippen Sie auf den gewünschten Tab, um ihn zu schließen – oder erneut auf das Papierkorb-Symbol (**Tab schließen abbrechen**). Beim Schließen des letzten Tabs kehrt QuixPOS automatisch zur Kasse zurück. |

**Schutz vor Barcodescanner-Fehleingaben:** Solange Sie sich auf dem Kassenbildschirm befinden, blockiert Android automatisch Tastatur- und Hardware-Barcodescanner-Eingaben für im Hintergrund gehaltene Lesezeichen-Tabs. Nur eine tatsächlich sichtbare Lesezeichen-Ansicht empfängt Eingaben.

## Integriertes QuixPOS Mgmt bei aktivem internem Server

Wenn Sie unter **Einstellungen → Synchronisation** den Schalter **Internen Server verwenden** aktiviert haben:

- QuixPOS blendet automatisch ein **QuixPOS Mgmt**-Symbol in der App-Leiste ein und meldet Sie beim Öffnen automatisch über ein geschütztes Sitzungs-Cookie als lokalen Administrator (`local@pos.quixpos`) an. Läuft die kurzlebige Sitzung ab (`401`), erneuert QuixPOS das Token nahtlos im Hintergrund.
- **Keine doppelten Symbole:** Hatten Sie zuvor bereits manuell ein Lesezeichen für QuixPOS Mgmt, den konfigurierten Sync-Host oder den lokalen Loopback-Server gespeichert, ersetzt QuixPOS dieses Lesezeichen für die Dauer des internen Servers an Ort und Stelle durch das eingebettete **QuixPOS Mgmt**-Symbol (inklusive gespeichertem Favicon). Schalten Sie den internen Server später wieder aus, erscheinen Ihre gespeicherten Lesezeichen automatisch wieder.

![Integriertes QuixPOS Mgmt nach dem Öffnen über das Lesezeichen-Symbol mit Hauptnavigation und Artikelliste](/docs/images/kb/mgmt/05-articles-list-table/articles-list.avif)

## Lokale HTTPS-Zertifikate und automatisches Vertrauen

Beim Zugriff auf lokale Server im Firmen-WLAN kommen häufig selbstsignierte HTTPS-Zertifikate zum Einsatz (z. B. beim Windows-Server `quixPosServer` oder beim eingebetteten Android-Server im Netzwerk-Modus):

1. **Automatisches Vertrauen für lokale Adressen (Android):** Innerhalb der Lesezeichen-WebViews vertraut Android automatisch selbstsignierten HTTPS-Zertifikaten (auch bei abweichendem Hostnamen nach der `.local`-zu-LAN-IP-Auflösung) für alle lokalen und privaten Netzadressen: `localhost`, `*.localhost`, `*.local`, `127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16` sowie lokale IPv6-Adressen (`::1`, `fc00::/7`, `fe80::/10`).
2. **Eigenes lokales HTTPS-Zertifikat hinterlegen:** Falls Sie eine interne Zertifizierungsstelle (CA) oder ein selbstsigniertes Zertifikat für einen benutzerdefinierten Hostnamen nutzen möchten, konfigurieren Sie es unter **Einstellungen → Website-Lesezeichen → Lokales HTTPS-Zertifikat**. Das Zertifikat gilt **ausschließlich innerhalb der QuixPOS-Lesezeichen** (nicht systemweit für andere Android-Apps).
   - **Zertifikatsdatei wählen…** (bzw. **Zertifikat ersetzen…**, Android): Wählt eine X.509-Zertifikatsdatei (PEM/DER/CRT) aus dem Gerätespeicher.
   - **Zertifikats-QR scannen…** (Android): Scannt einen QR-Code, der ein PEM-/Base64-Zertifikat oder eine Download-URL (`http://` / `https://`) für das Zertifikat enthält.
   - **Zertifikat-PEM (optional):** Fügen Sie den PEM-Block direkt ein und tippen Sie auf **Zertifikat-PEM speichern**.
   - **Zertifikat entfernen:** Löscht das hinterlegte Zertifikat wieder.
   - Nach jedem Speichern zeigt der Status **Status: Geladen**, und bereits offene Lesezeichen-Tabs werden automatisch neu geladen.

## Google-Anmeldung, Medien, Kamera und Bilder teilen

Die eingebetteten Lesezeichen-WebViews bieten auf Android spezielle Integrationen, die besonders für **QuixPOS Mgmt** nützlich sind:

- **Native Google-Anmeldung:** Melden Sie sich an einem entfernten QuixPOS Mgmt-Server per Google-Konto an, öffnet QuixPOS die native Android-Kontenauswahl (über Google Play Services) statt eines blockierten WebView-Popups.
- **Kamera, Mikrofon & Medien:** Eingebettete Web-Apps dürfen Android-Kamera und -Mikrofon nutzen (z. B. für Belegscans, Barcode-Scans oder Spracheingaben im KI-Assistenten) und Medien inline abspielen.
- **Zwischenablage & Android-Teilen-Menü:** Die WebViews unterstützen das Kopieren und Einfügen von Text, HTML und Bildern. Zusätzlich können Sie aus jeder anderen Android-App (z. B. Kamera oder Galerie) ein Foto über das Android-**Teilen**-Menü an **QuixPOS** senden. QuixPOS speichert das Bild kurzzeitig für die Zwischenablage (Systemhinweis `Image ready to paste` – „Bild zum Einfügen bereit“), sodass Sie es sofort im geöffneten QuixPOS Mgmt-Tab (z. B. als Artikelbild oder im KI-Chat) einfügen können.

## Wichtige Regeln und typische Fehler

- **Favicon wird nicht geladen (*„Favicon konnte nicht geladen werden“*):** Prüfen Sie, ob der Zielserver aus dem aktuellen WLAN erreichbar ist und die **URL** korrekt eingetragen wurde. Bei Servern mit eigenem Zertifikat außerhalb privater IP-Bereiche hinterlegen Sie zuerst das **Lokale HTTPS-Zertifikat** und tippen danach auf **Favicon aktualisieren**.
- **Zertifikat lässt sich nicht speichern (*„Zertifikat konnte nicht geladen werden.“*):** Die Datei, der QR-Code oder der eingefügte Text muss ein gültiges X.509-Zertifikat (PEM-Block mit `BEGIN/END CERTIFICATE`, DER oder eine erreichbare URL zu einem solchen Zertifikat) enthalten.
- **Google-Anmeldung scheitert:** Stellen Sie sicher, dass auf dem Android-Gerät aktuelle **Google Play Services** installiert sind und der Server eine gültige Web-OAuth-Client-ID ausliefert. Auf Geräten ohne Google Play Services nutzen Sie alternativ die E-Mail-/Passwort-Anmeldung (siehe [Anmeldung, initiales Admin-Konto und Passwort-Authentifizierung](/docs/anmeldung-und-passwort-auth)).
- **Lesezeichen werden nicht über den Einstellungen-QR übertragen:** Website-Lesezeichen und das lokale Lesezeichen-Zertifikat sind gerätespezifisch und nicht Bestandteil des [Einstellungen-QR](/docs/einstellungen-import-export-qr); sie werden jedoch bei einem vollständigen [lokalen SQLite-Datenbank-Export](/docs/datenbank-pruefung-backup-und-reset) mitgesichert.

## Verwandte Themen

- [Eingebetteter Android-Server (internes quixPosServer-Backend)](/docs/eingebetteter-android-server) — startet das lokale QuixPOS Mgmt-Lesezeichen automatisch mit Vorab-Anmeldung
- [Navigation in QuixPOS Mgmt, Artikelliste und Tabellenansicht](/docs/navigation-und-artikeluebersicht) — Bedienung der QuixPOS Mgmt-Weboberfläche
- [Artikelbilder, Bildupload und KI-Hintergrund-/Mosaik-Generierung](/docs/artikelbilder-und-hintergrundgenerierung) — über Android geteilte Bilder direkt als Artikelbilder einfügen
- [Kassenoberfläche, App-Leiste und Navigation](/docs/kassenoberflaeche-und-navigation) — Position der Lesezeichen-Favicons in der oberen App-Leiste
- [Fehlerbehebung: Anmeldung, Passwort-Login und fehlende Einstellungs-Tabs](/docs/verwaltung-login-und-sichtbarkeit) — Hilfe bei Login-Problemen in QuixPOS Mgmt
- [Fehlerbehebung: Android-Synchronisation, mDNS, HTTPS und Kopplung](/docs/android-sync-und-verbindungsfehler) — Diagnose bei `.local`-Auflösung und HTTPS-Verbindungsfehlern
