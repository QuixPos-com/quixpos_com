---
id: pos-terminals-verwalten
title: POS-Terminals anlegen, koppeln, Kategorien freigeben und entkoppeln
description: Dieses Dokument erklärt die zentrale Verwaltung aller Android-Kassen unter Einstellungen → POS Terminal in QuixPOS Mgmt: neues Terminal anlegen, 6-stellige…
---

# POS-Terminals anlegen, koppeln, Kategorien freigeben und entkoppeln

[badge:QuixPOS Mgmt:default] [badge:Android-App (QuixPOS):default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument erklärt die zentrale Verwaltung aller Android-Kassen unter **Einstellungen → POS Terminal** in QuixPOS Mgmt: neues Terminal anlegen, 6-stellige Kopplungs-PIN anzeigen, Wurzelkategorie, automatische Aktivierung neuer Kategorien (**Neue Kategorien automatisch aktivieren**), Standard-Kundengruppe und die 5 Artikel-Sync-Filter konfigurieren, freigegebene Drucker des Terminals steuern sowie Terminals sicher entkoppeln oder löschen.

## Wo Sie POS-Terminals verwalten

Öffnen Sie in QuixPOS Mgmt **Einstellungen → POS Terminal**. Jede gekoppelte Android-Kasse (und ggf. jedes separate [Kundendisplay](/docs/kundendisplay-showroom-und-matrix)) benötigt hier einen eigenen Terminal-Eintrag. Alle Mitglieder sehen den Status; Änderungen sind **Administratoren** vorbehalten.

## Neues POS-Terminal anlegen und mit der Android-App koppeln

1. Vergeben Sie einen eindeutigen **Terminalnamen** (z. B. *Kasse 1* oder *Theke EG*).
2. Wählen Sie die **Standard-Kundengruppe** für dieses Terminal (standardmäßig **`POS`**; alle Kundengruppen außer `Lieferanten` sind wählbar).
3. Legen Sie über die Option **Alle Kategorien aktivieren** fest, ob zunächst alle bestehenden Kategorien für diese Kasse freigegeben werden sollen.
4. Nach dem Anlegen zeigt die Terminal-Karte eine **6-stellige Kopplungs-PIN** an.
5. Tragen Sie Serveradresse, Port und diese PIN auf dem Android-Tablet unter [Einstellungen → Synchronisation](/docs/synchronisation-und-kopplung) ein (oder nutzen Sie dort die automatische mDNS-Suche). Die PIN wird beim Koppeln atomar verbraucht und durch ein dauerhaftes Authentifizierungs-Token ersetzt.

![Einstellungen → POS Terminal: Angelegte Terminals mit 6-stelliger Kopplungs-PIN, Kundengruppe und Optionen](/docs/images/kb/mgmt/02-settings-dialog/settings-pos-terminal-populated.avif)

## Einstellungen pro POS-Terminal

An jeder Terminal-Karte lassen sich folgende Optionen gezielt steuern:

| Option | Wirkung auf die Android-Kasse |
| :--- | :--- |
| **Aktiviert (`enabled`)** | Deaktiviert ein Terminal vorübergehend. Das Abschalten trennt sofort aktive Echtzeitverbindungen (`/v1/events`), leert den Kundendisplay-Zustand und entfernt temporäre Druckerfreigaben. |
| **Wurzelkategorie** | Bestimmt die Start-Kategorie der Kasse (Standard: Unternehmens-Wurzelkategorie; kann auf eine Filial-Unterkategorie eingeschränkt werden). |
| **Neue Kategorien automatisch aktivieren** (`category_auto_add`) | **Standardmäßig aktiv.** Ist dieser Schalter aktiviert, werden neu angelegte Kategorien unterhalb der Wurzelkategorie automatisch für dieses Terminal freigeschaltet, ohne dass sie manuell nachgepflegt werden müssen. Deaktivieren Sie den Schalter für Kassen mit streng kuratiertem Sortiment. |
| **Artikel in Wurzelkategorie synchronisieren** | Legt fest, ob direkt in der Startkategorie liegende Artikel (neben Unterkategorien) an die Kasse gesendet werden. |
| **Standard-Kundengruppe** | Bestimmt, welche [Kundengruppen-Preise](/docs/preise-steuern-und-staffelpreise) standardmäßig für Laufkundschaft an dieser Kasse gelten. |
| **Freigegebene Kategorien** | Einzelne Kategorien schalten Sie komfortabel direkt unter [Artikel → Kategorieen](/docs/kategorien-und-sortimentsbaum) pro Terminal ein oder aus. |
| **Reihenfolge / Sortierung** | Über Pfeile oder Sortiernummer ordnen Sie die Terminals in der Oberfläche und in Statistik-Filtern. |
| **Freigegebene Terminal-Drucker** | Zeigt alle Bondrucker und ZPL-Etikettendrucker an, die dieses Android-Tablet über die [Hintergrund-Druckerfreigabe](/docs/druckerfreigabe-hintergrunddienst) gemeldet hat — inklusive Online-Status, Testdruck, Aktivieren/Deaktivieren und Reihenfolge. |

![Einstellungen → POS Terminal: Terminal-Karte mit dem Schalter „Neue Kategorien automatisch aktivieren“](/docs/images/kb/mgmt/kb-extra/settings-pos-terminal-auto-add.avif)

![POS-Terminal-Karte mit angeschlossenen, über die Android-Druckerfreigabe gemeldeten Bondruckern und ZPL-Druckern samt Testdruck](/docs/images/kb/mgmt/kb-extra/settings-pos-terminal-printers.avif)

## Die 5 Artikel-Filter für den Kassen-Sync

Um unfertige oder nur für den Online-Versand gedachte Artikel automatisch von der Kasse fernzuhalten, können Sie pro Terminal bis zu fünf Filter aktivieren:

1. **Ohne Foto überspringen** — blendet Artikel ohne Bild aus *(Varianten erben das Foto ihres Vaterartikels)*.
2. **Ohne Gewicht & Versandklasse überspringen** — überträgt nur Artikel mit Gewicht `> 0` oder zugewiesener Versandklasse *(Vaterartikel über ihre Varianten)*.
3. **Ohne SEO-Text überspringen** — prüft die Standardsprache *(Varianten erben vom Vaterartikel)*.
4. **Ohne Langbeschreibung überspringen** — prüft die Standardsprache *(Varianten erben vom Vaterartikel)*.
5. **Ohne Preis oder Preis 0 überspringen** — überträgt nur Artikel mit effektivem Terminal-Preis `> 0` *(Vaterartikel über ihre Varianten)*.

![Aktivierte Artikel-Sync-Filter an einem POS-Terminal unter Einstellungen → POS Terminal](/docs/images/kb/mgmt/02-settings-dialog/settings-pos-terminal-filter-on.avif)

## Terminal entkoppeln oder löschen

- **Entkoppeln:** Hebt die Gerätebindung auf, trennt sofort aktive Synchronisations- und Event-Streams, setzt den Kundendisplay-Zustand zurück, entfernt flüchtige Druckerregistrierungen und erzeugt bei Bedarf eine neue Kopplungs-PIN für ein neues Tablet.
- **Löschen — Schutzregel (`409`):** Ein POS-Terminal kann **nicht gelöscht** werden, sobald bereits Kassenaufträge, Zahlungen oder Sendungen mit diesem Terminal verknüpft sind. Deaktivieren oder entkoppeln Sie das Terminal stattdessen.

## Verwandte Themen

- [Synchronisation mit dem Server, PIN-Kopplung und mDNS](/docs/synchronisation-und-kopplung) — Gegenstück auf dem Android-Tablet einrichten
- [Kategorien, Sortimentsbaum und POS-Kategorie-Freigabe](/docs/kategorien-und-sortimentsbaum) — Kategorien direkt im Sortimentsbaum pro Terminal umschalten
- [Hintergrund-Druckerfreigabe für QuixPOS Mgmt und Server](/docs/druckerfreigabe-hintergrunddienst) — Wie Android-Kassen ihre Drucker an QuixPOS Mgmt melden
- [Drucker und Drucker-Agent (inkl. Kopplung mit Android-Druckerfreigabe)](/docs/drucker-und-drucker-agent) — Zentrale Drucker-Verwaltung neben POS-Terminals
- [Fehlerbehebung: Android-Synchronisation, mDNS, HTTPS und Kopplung](/docs/android-sync-und-verbindungsfehler) — Hilfe bei fehlgeschlagener PIN-Kopplung oder fehlenden Artikeln an der Kasse
