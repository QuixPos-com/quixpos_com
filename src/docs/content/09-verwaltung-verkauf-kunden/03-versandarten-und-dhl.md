---
id: versandarten-und-dhl
title: Versandarten (Carriers), Pakete und DHL-Anbindung
description: Dieses Dokument zeigt, wie Administratoren unter Auftrag → Versandarten Versanddienstleister (Carriers) samt Paket- und Retouren-Eigenschaften pflegen und…
---

# Versandarten (Carriers), Pakete und DHL-Anbindung

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument zeigt, wie Administratoren unter **Auftrag → Versandarten** Versanddienstleister (Carriers) samt Paket- und Retouren-Eigenschaften pflegen und sortieren sowie unter **Einstellungen → Versand** das eigene **DHL-Paket-DE-Geschäftskundenkonto** (GKP) verbinden, testen, einer Versandart zuordnen und bei Bedarf wieder trennen.

## 1. Versandarten / Carriers verwalten (`Auftrag → Versandarten`)

Öffnen Sie in QuixPOS Mgmt **Auftrag → Versandarten**, um alle verfügbaren Versanddienstleister und Versandarten (z. B. *DHL Paket*, *Selbstabholung*, *Brief*, *DHL Retoure*) einzurichten:

- **Neue Versandart anlegen (nur Administratoren):** Namen in das Such-/Eingabefeld eintippen und auf **Hinzufügen** klicken.
- **Reihenfolge:** Administratoren ziehen Einträge am Griff-Symbol per Drag-and-Drop in die gewünschte Reihenfolge (die erste passende Versandart wird im Auslieferungsdialog automatisch vorselektiert).
- **Name bearbeiten:** Direkt inline in der Zeile anklicken, ändern und mit `Enter` (oder Verlassen des Felds) speichern; `Esc` verwirft die Eingabe.
- **Eigenschaften pro Versandart:**
  - **Pakete / Sendungen (`hasPackages`):** Legt fest, ob Sendungen über diese Versandart einzelne Pakete mit Paketdaten und Trackingnummern führen.
  - **Retouren-Versandart (`isReverse`):** Kennzeichnet Versandarten für Rücksendungen. Im Auslieferungsdialog eines normalen Auftrags werden vorrangig ausgehende Versandarten angeboten; im Dialog einer [Kundenretoure](/docs/kundenretouren) vorrangig als Retouren-Versandart markierte Dienstleister.
- **Löschschutz (`409`):** Eine Versandart kann **nicht gelöscht** werden, solange noch mindestens eine Sendung (Shipping) darauf verweist.

![Auftrag → Versandarten: Versanddienstleister (Carriers) anlegen, sortieren und Optionen festlegen](/docs/images/kb/mgmt/11-fulfillment-returns/shipping-methods.avif)

> **Abgrenzung:** Versanddienstleister unter **Auftrag → Versandarten** steuern den Versand und das Tracking. Artikelbezogene Versandkosten-Kategorien und Steuersätze pflegen Sie hingegen unter [Artikel → Versandklassen](/docs/versandklassen).

## 2. DHL Paket DE anbinden (`Einstellungen → Versand`)

Über das [Einstellungen-Menü → Tab `Versand`](/docs/einstellungen-dialog-und-rechte) verbinden Administratoren ihr **DHL Geschäftskundenportal (GKP)** mit QuixPOS Mgmt (alle Unternehmensmitglieder sehen den Verbindungsstatus; Anlegen, Bearbeiten, Testen und Trennen sind Administratoren vorbehalten):

### Voraussetzungen auf dem Server
Die DHL-API-Client-Zugangsdaten des Servers müssen in der Server-Konfiguration (z. B. `dashrust.env`) hinterlegt sein; andernfalls meldet der Server, dass die DHL-API auf diesem Server nicht konfiguriert ist.

### Konto verbinden (Ein-Konto-Modell pro Unternehmen)
1. Öffnen Sie **Einstellungen → Versand** und füllen Sie das Verbindungsformular aus:
   - **Kontoname** (frei wählbare Bezeichnung)
   - **GKP-Systembenutzername** und **Passwort** (aus dem DHL Geschäftskundenportal)
   - **Abrechnungsnummer (Billing Number):** optional, exakt **14 alphanumerische Zeichen** (z. B. `33333333330101`)
   - **Verknüpfte Versandart (Carrier):** optional eine bestehende Versandart aus **Auftrag → Versandarten**
2. Beim Speichern prüft der Server die Zugangsdaten **sofort live** gegen die DHL-Parcel-DE-API (`/token` + `/hello`), speichert das Passwort **verschlüsselt** (`secretBox` / AES-256-GCM) und cached das Zugriffs-Token (ein Hintergrunddienst frischt DHL-Tokens automatisch rechtzeitig auf).
3. **Pro Unternehmen ist in der Oberfläche genau ein aktives DHL-Konto vorgesehen** (bei bestehender Verbindung erscheint eine Konto-Karte statt eines weiteren „Hinzufügen“-Formulars).

![Einstellungen → Versand: DHL-Paket-DE-Zugangsdaten eingeben und live prüfen](/docs/images/kb/mgmt/02-settings-dialog/settings-versand-filled.avif)

![Einstellungen → Versand: Verbundenes DHL-Paket-DE-Konto mit Statusanzeige sowie Testen, Bearbeiten und Trennen](/docs/images/kb/mgmt/02-settings-dialog/settings-versand-connected.avif)

### Konto prüfen, bearbeiten und trennen
- **Verbindung testen:** Prüft live, ob Zugangsdaten und DHL-API erreichbar sind.
- **Bearbeiten:** Änderungen an Name, Abrechnungsnummer oder verknüpftem Carrier werden direkt gespeichert; Änderungen an Benutzername oder Passwort werden vor dem Speichern erneut live gegen DHL geprüft.
- **Trennen:** Nach Sicherheitsabfrage werden das hinterlegte Konto, die verschlüsselten Zugangsdaten und alle zwischengespeicherten Sitzungstokens vollständig gelöscht.

![Bestätigungsdialog „DHL-Konto trennen?“ vor dem Entfernen der hinterlegten Zugangsdaten](/docs/images/kb/mgmt/02-settings-dialog/dialog-dhl-disconnect-confirm.avif)

## Typische Fehler bei der DHL-Anbindung

- **Ungültige Abrechnungsnummer:** Muss leer sein oder exakt 14 Buchstaben/Ziffern ohne Leerzeichen enthalten.
- **Ungültige Zugangsdaten (`400`):** Prüfen Sie im DHL GKP, ob es sich um einen aktiven **Systembenutzer** handelt und das Passwort nicht abgelaufen ist.
- **DHL-Konto bereits vorhanden (`409`):** Für dieselbe Umgebung und denselben Benutzernamen kann kein zweites Konto registriert werden.
- **DHL-API nicht konfiguriert / Rate-Limit:** Prüfen Sie die Serverkonfiguration bzw. warten Sie bei vorübergehendem DHL-Limit kurz ab.

## Verwandte Themen

- [Auslieferungen, Versandstatus, Bestandsbuchung und Storno](/docs/auslieferung-und-versandstatus) — Versandarten und Trackingnummern bei Auslieferungen verwenden
- [Versandklassen anlegen und Artikeln zuordnen](/docs/versandklassen) — Artikel-Versandklassen im Unterschied zu Versandarten (Carriers)
- [Kundenretouren erfassen, einbuchen und erstatten](/docs/kundenretouren) — Nutzung von Retouren-Versandarten (`isReverse`)
- [Konfigurationsdatei dashrust.env und wichtige Server-Parameter](/docs/konfiguration-dashrust-env) — Server-Umgebungsvariablen für Integrationen und Verschlüsselung
- [Einstellungen-Dialog: Alle 14 Tabs und Sichtbarkeitsregeln](/docs/einstellungen-dialog-und-rechte) — Rechte und Zugriff auf den Tab `Versand`
