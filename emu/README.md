# FM-1 Emulator, angepasste Kopie

Kopie von [joakimeriksson/fm1-emu](https://github.com/joakimeriksson/fm1-emu) (Stand 80943d6, MIT-Lizenz, siehe `LICENSE`), gebaut mit `web/build.sh`. Änderungen:

- Der Emulator rechnet in einem Worker (`emu-worker.js`) statt im Audio-Thread. `ring.js` puffert den Ton.
- `main.js`: lautere Ausgabe mit Limiter, Aussetzer und Pegel in der Statuszeile.

Die Firmware liegt nicht hier. Sie wird wie im Original beim Start von thefirmwarehub.com geladen.
