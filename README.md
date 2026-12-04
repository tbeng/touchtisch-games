# Touchtisch Games

Drei eigenständige Offline-Spiele für einen LED-Tisch mit Multitouch. Zum Spielen genügt die jeweilige HTML-Datei. Im Browser öffnen und auf Vollbild schalten.

| Spiel | Datei | Bedienung |
| --- | --- | --- |
| Airhockey | [Neon Rally](Neon_Rally_Direkt.html) | Den Schläger direkt mit dem Finger führen |
| Whack-a-Mole | [Mole Rush](Mole_Rush.html) | Im Duell 30 Sekunden lang Maulwürfe treffen |
| Slotcar-Rennen | [Frost Rally](Frost_Rally.html) | Mit bis zu vier Personen Gas halten und vor engen Kurven loslassen |

![Frost Rally mit vier Fahrern](Vorschau/Frost_Rally.png)

## Im Browser testen

Für eine Vorschau in einer Entwicklungsumgebung mit Python im Projektordner starten und den jeweiligen Dateinamen im Browser öffnen, etwa `/Frost_Rally.html` auf Port 8000.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

## Frost Rally weiterentwickeln

Die bearbeitbaren Quellen liegen in `spielquellen/`. Node.js 22 genügt für Build und Physiktests. Alle benötigten Module liegen im Projekt.

```sh
node spielquellen/build.cjs
node spielquellen/slot-check.cjs
node --test spielquellen/openslotcars/test/physics.test.js
```

Die neu erzeugte `Frost_Rally.html` zusammen mit den geänderten Quellen einchecken. [Details zur Simulation und Herkunft](spielquellen/Frost_Rally.txt) und [Abflug in der Vorschau](Vorschau/Frost_Rally_Abflug.gif).

Airhockey und Mole Rush lassen sich direkt in der jeweiligen HTML-Datei bearbeiten.

## Zwischen Geräten wechseln

Änderungen in GitHub sichern und geprüfte Änderungen in den Hauptzweig `main` übernehmen.

Auf einem neuen Windows-PC einmal [Git für Windows](https://git-scm.com/install/windows) installieren. Dann im gewünschten Ordner die Eingabeaufforderung öffnen und das öffentliche Projekt ohne Anmeldung herunterladen.

```cmd
git clone https://github.com/tbeng/touchtisch-games.git
```

Im Ordner `touchtisch-games` liegen die drei Spiele und [Spiele_aktualisieren.cmd](Spiele_aktualisieren.cmd). Alternativ kann man die CMD einzeln herunterladen und doppelklicken. Sie legt dann selbst einen Unterordner `Touchtisch-Games` an.

Für spätere Updates dieselbe CMD erneut starten und das Spiel im Browser neu laden. Die CMD funktioniert auch im geklonten Projektordner. Bei eigenen Änderungen an Projektdateien oder einer abweichenden lokalen Historie bricht sie ab. Zum Spielen reicht weiterhin die jeweilige HTML-Datei.
