// „Alle meine Entchen“ (Volkslied, gemeinfrei) in C-Dur: Silbe, Note, Länge in Schlägen
const C = 60, D = 62, E = 64, F = 65, G = 67, A = 69;
const L1 = [["Al-", C, 1], ["le", D, 1], ["mei-", E, 1], ["ne", F, 1], ["Ent-", G, 2], ["chen", G, 2]];
const L2 = [["schwim-", A, 1], ["men", A, 1], ["auf", A, 1], ["dem", A, 1], ["See", G, 4]];
const L4 = [["Köpf-", F, 1], ["chen", F, 1], ["in", F, 1], ["das", F, 1], ["Was-", E, 2], ["ser", E, 2]];
const L5 = [["Schwänz-", D, 1], ["chen", D, 1], ["in", D, 1], ["die", D, 1], ["Höh", C, 4]];
const near = [C, 72], ALL = [L1, L2, L2, L4, L5];
export default {
  id: 3, title: "alle meine entchen", minutes: 13,
  steps: [
    { type: "listen", title: "erst mal zuhören", song: ALL, near,
      text: ["Dein erstes Lied braucht nur sechs Töne: C, D, E, F, G und A. Hör es dir einmal an und lies den Text mit."] },
    { type: "info", title: "die hand", panel: ["keys"],
      text: ["Am Gerät legst du den Daumen auf C und jeden weiteren Finger auf die nächste untere Taste. Der kleine Finger landet auf G, fürs A streckst du ihn.",
        "Auf dem Handy reichen Zeigefinger oder Daumen."] },
    { type: "play", title: "zeile 1", song: [L1], hints: true, near, text: ["Fünf Töne aufwärts, der letzte doppelt."] },
    { type: "play", title: "zeile 1, allein", song: [L1], near, text: ["Noch einmal ohne Markierung."] },
    { type: "info", title: "kurz und lang",
      text: ["Töne sind unterschiedlich lang. „Al-le mei-ne“ sind vier kurze, jeder dauert einen Schlag. „Ent-chen“ sind zwei lange zu je zwei Schlägen.",
        "Sing leise mit, dann stimmt der Rhythmus fast von selbst."] },
    { type: "play", title: "zeile 2", song: [L2], hints: true, near, text: ["Viermal A, dann G. Das G hältst du vier Schläge lang."] },
    { type: "play", title: "zeilen 1 bis 3", song: [L1, L2, L2], near, text: ["Zeile 3 ist gleich wie Zeile 2. Spiel alle drei hintereinander."] },
    { type: "play", title: "zeile 4", song: [L4], hints: true, near, text: ["Viermal F, dann zweimal ein langes E."] },
    { type: "play", title: "zeile 5", song: [L5], hints: true, near, text: ["Viermal D, und am Ende kommst du wieder beim C an."] },
    { type: "play", title: "zeilen 4 und 5", song: [L4, L5], near, text: ["Jetzt beide am Stück, ohne Markierung."] },
    { type: "tap", title: "der grundschlag", bpm: 80, beats: 8,
      text: ["Lieder haben einen gleichmäßigen Puls. Hör vier Klicks zu und tippe dann acht Schläge lang mit."] },
    { type: "play", title: "das ganze lied", song: ALL, hints: true, near, text: ["Alle fünf Zeilen mit Markierung. Fehler sind egal, spiel einfach weiter."] },
    { type: "listen", title: "noch einmal hören", song: ALL, near, text: ["Achte diesmal auf die langen Töne am Zeilenende."] },
    { type: "play", title: "auswendig", song: ALL, near, text: ["Das ganze Lied ohne Markierung. Hängst du fest, hilft die App nach zwei Fehlern."] },
    { type: "play", title: "dein sound", song: ALL, near, sounds: true, text: ["Such dir einen Sound aus und spiel das Lied noch einmal."] },
    { type: "check", title: "am fm-1", tasks: ["Mit PRESETS einen passenden Sound suchen", "Das Lied einmal ganz spielen", "Mit OCT+ dasselbe Lied höher spielen"],
      text: ["Für später am echten Gerät. Bis dahin kannst du die Punkte einfach abhaken."] },
  ],
};
