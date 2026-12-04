# Hinweise für die Arbeit am Touchtisch

Auf Deutsch mit Philipp arbeiten. Die Spiele laufen auf einem horizontalen LED-Tisch. Mehrere Menschen spielen gleichzeitig von unterschiedlichen Tischkanten aus. Die Mitte ist für die Hände schwer erreichbar. Der Videocontroller trägt zur Latenz bei.

- Die gesamte Fläche nutzen. Bedienelemente an den erreichbaren Kanten platzieren und zum jeweiligen Spieler drehen. Die Oberfläche schlicht halten und auf zusätzliche Erklärtexte verzichten.
- Multitouch, geringe Eingabeverzögerung und gut erkennbare Farben sind wichtig. Die HTML-Dateien müssen einzeln offline funktionieren.
- Airhockey und Mole Rush sind eigenständige HTML-Quellen. Bei Mole Rush die drei Schwierigkeitsstufen, zufällige Löcher, zeitversetzte Ziele und die Kulanz bei knapp verspäteten Treffern berücksichtigen.

## Schwerpunkt Frost Rally

Der aktuelle Stand ist die Ausgangsbasis fürs Feintuning. Die Fahrphysik soll sich wie eine Carrera-Bahn anfühlen. Pro Person gibt es ein Gaspedal ohne Tempoanzeige und Bremshinweise. Loslassen bremst. Der Kurs hat vier gleich lange mögliche Spuren, eine Brücke und 18 Kurven.

- In `spielquellen/slot-model.js` liegen Strecke, Spurführung, Abflüge, Leitplanken und Wiedereinsetzen. `Frost_Rally.js` im selben Ordner zeichnet die Karte, Autos und Bedienelemente. `tisch.js` verarbeitet Eingaben und den Spielablauf.
- OpenSlotCars ist mit MIT-Lizenz unter `spielquellen/openslotcars/` eingebunden. Beim Bauen die Lizenz erhalten.
- Nach Quelländerungen die drei Befehle in der README ausführen. Die gebaute HTML mitliefern. `test-driver.js` dient nur dem Fahrvergleich. `check.js` enthält zusätzliche Browsertests für eine temporäre Spielkopie.
- Beim Abstimmen Vollgas mit dosiertem Gas auf allen Spuren vergleichen. Auf Drift, Abflugrichtung, Aufprall und Wiedereinsetzen achten. Bei Änderungen an der Darstellung die Brücke und die vier Bedienflächen im Querformat prüfen.
- Simulierte Eingaben und Messungen auf dem echten Tisch klar auseinanderhalten.
