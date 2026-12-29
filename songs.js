// Song-Tutorials: Tempo, Tonart, vereinfachte Akkorde und ein Beat im Stil des Songs.
// Bewusst ohne Originalmelodien, Riffs und Songtexte: Die sind geschützt, und diese Seite ist öffentlich.
// Die Melodie findet man in der Übung „ear“ selbst nach Gehör; sie bleibt auf dem Gerät.
// Tempo und Akkorde nach den Analysen auf hooktheory.com (Stand Dezember 2026).
const FLOOR = { kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14] };
const EAR = "Hör den Song in deiner Musik-App und summ eine kurze Stelle. Such den ersten Ton, dann geh in kleinen Schritten weiter.";
const PRIVATE = "Die markierten Tasten sind ein guter Anfang. Deine Aufnahme bleibt nur auf diesem Gerät.";
const last = (task) => ({ type: "check", title: "am fm-1", tasks: ["Einen ähnlichen Sound suchen", task, "Die Akkorde zum Original mitspielen", "Deine Melodie dazu aufnehmen"],
  text: ["Für später am echten Gerät. Bis dahin kannst du die Punkte einfach abhaken."] });

const dare = [["G5", [55, 62], 43], ["B-Dur", [58, 62, 65], 46]];
const pretend = [["D-Dur", [62, 66, 69], 50], ["A-Dur", [57, 61, 64], 45], ["G-Dur", [55, 59, 62], 43], ["A-Dur", [57, 61, 64], 45]];
const partyEasy = [["F-Dur", [53, 57, 60], 53], ["G-Dur", [55, 59, 62], 55], ["a-Moll", [57, 60, 64], 45], ["C-Dur", [60, 64, 67], 48]];
const party = [["Ges-Dur", [54, 58, 61], 54], ["As-Dur", [56, 60, 63], 56], ["b-Moll", [58, 61, 65], 46], ["Des-Dur", [56, 61, 65], 49]];
const computer = [["As-Dur", [56, 60, 63], 44], ["B-Dur", [58, 62, 65], 46], ["F-Dur", [53, 57, 60], 41], ["C-Dur", [60, 64, 67], 48]];

export default [
  { id: "s1", title: "dare", artist: "gorillaz", minutes: 12, bpm: 120, steps: [
    { type: "info", title: "dare", text: ["Gorillaz, 2005. Ein Tanzstück mit 120 BPM, das fast nur zwischen zwei Akkorden pendelt. Deshalb ist es der leichteste Einstieg.",
      "Das Spannende passiert im Rhythmus und im Sound. Die Akkorde sind hier zum Üben vereinfacht."] },
    { type: "tap", title: "der puls", bpm: 120, beats: 16, text: ["120 BPM sind genau zwei Schläge pro Sekunde. Hör vier Schläge zu, dann tippe mit."] },
    { type: "grid", title: "vier auf den boden", bpm: 120, rows: FLOOR, text: ["Die kick kommt auf jeden Schlag, die hat dazwischen. So ein Beat trägt sehr viel Tanzmusik."] },
    { type: "chord", title: "zwei griffe", chords: dare, hints: true, text: ["G5 hat nur zwei Töne, G und D. Er klingt weder nach Dur noch nach Moll.", "B-Dur beginnt auf dem Ais. Diese Taste heißt auch B."] },
    { type: "chord", title: "ohne markierung", chords: [...dare, ...dare], text: ["Das D gehört zu beiden Griffen. Dieser Finger kann liegen bleiben."] },
    { type: "band", title: "mit band", goal: "follow", bpm: 120, start: 80, bars: 2, rows: FLOOR, chords: dare, text: ["Die Band läuft langsam los. Wechsle mit dem orangen Feld. Klappt es, geh auf 120 BPM."] },
    { type: "band", title: "drüber spielen", goal: "jam", bpm: 120, start: 120, bars: 2, rows: FLOOR, chords: dare, scale: [55, 58, 60, 62, 65, 67, 70, 72], sound: "bass", text: ["Jetzt spielt die Band die Akkorde. Erfinde kurze Bassfiguren mit den markierten Tasten."] },
    { type: "shape", title: "ein knackiger bass", sound: "bass", controls: ["decay", "sustain", "cutoff", "drive"], need: ["sustain", "cutoff", "drive"], text: ["Stell sustain fast auf 0, cutoff auf etwa 1500 hz und gib etwas gain dazu."] },
    { type: "ear", title: "nach gehör", id: "dare", sound: "bass", scale: [55, 58, 60, 62, 65, 67], text: [EAR, PRIVATE] },
    last("Einen Beat mit 120 BPM dazu laufen lassen"),
  ] },
  { id: "s2", title: "time to pretend", artist: "mgmt", minutes: 13, bpm: 101, steps: [
    { type: "info", title: "time to pretend", text: ["MGMT, D-Dur, etwa 101 BPM. Der Song lebt von einem hellen Synthesizer, der sich ständig wiederholt.",
      "Darunter liegen einfache Akkorde aus D, G und A. Sie sind hier zum Üben vereinfacht."] },
    { type: "tap", title: "der puls", bpm: 101, beats: 16, text: ["Ein gemütliches Lauftempo. Hör vier Schläge zu, dann tippe mit."] },
    { type: "grid", title: "ein gerader beat", bpm: 101, rows: { kick: [0, 8, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] }, given: ["hat"], text: ["Die hat läuft schon durch. Setz kick und snare. Der doppelte kick schiebt nach vorn."] },
    { type: "chord", title: "drei griffe", chords: pretend.slice(0, 3), hints: true, text: ["In D-Dur und A-Dur liegt der mittlere Ton oben: Fis und Cis."] },
    { type: "chord", title: "die folge", chords: pretend, text: ["Ohne Markierung: D, A, G, A. Von G zu A rutscht die ganze Hand nur ein Stück nach rechts."] },
    { type: "band", title: "mit band", goal: "follow", bpm: 101, start: 70, bars: 2, rows: { kick: [0, 8, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] }, chords: pretend, text: ["Wechsle mit dem orangen Feld. Klappt es, geh auf 101 BPM."] },
    { type: "band", title: "drüber spielen", goal: "jam", bpm: 101, start: 101, bars: 1, rows: { kick: [0, 8, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] }, chords: pretend, scale: [54, 57, 59, 62, 64, 66, 69, 71, 74, 76, 78], sound: "lead", text: ["Spiel eine kurze Figur aus drei oder vier Tönen und wiederhol sie. Genau davon lebt dieser Stil."] },
    { type: "shape", title: "der helle lead", sound: "lead", controls: ["attack", "release", "cutoff", "reverb"], need: ["release", "cutoff", "reverb"], text: ["Der Sound hier ist eine Sägezahnwelle. Nimm cutoff ein wenig zurück und gib release und reverb dazu."] },
    { type: "ear", title: "nach gehör", id: "pretend", sound: "lead", scale: [62, 64, 66, 69, 71, 74], text: [EAR, PRIVATE] },
    last("Mit ARP einen D-Dur-Akkord laufen lassen"),
  ] },
  { id: "s3", title: "party 4 u", artist: "charli xcx", minutes: 14, bpm: 79, steps: [
    { type: "info", title: "party 4 u", text: ["Charli xcx, Des-Dur, etwa 79 BPM. Ein langsames, verträumtes Stück mit vier Akkorden, die immer weiterkreisen.",
      "Du lernst sie zuerst in einer leichten Lage, danach in der Tonart des Originals."] },
    { type: "tap", title: "der puls", bpm: 79, beats: 12, text: ["Langsam ist schwerer, als es klingt. Zähl zwischen den Schlägen leise „und“ mit."] },
    { type: "grid", title: "viel platz", bpm: 79, rows: { kick: [0, 10], snare: [8], hat: [0, 4, 8, 12] }, text: ["Wenige Schläge, viel Luft. Die snare kommt nur einmal in der Mitte."] },
    { type: "chord", title: "leichte lage", chords: partyEasy, hints: true, text: ["Dieselbe Folge, nur einen Halbton tiefer: F, G, a-Moll, C. Alles auf den unteren Tasten."] },
    { type: "band", title: "leicht mit band", goal: "follow", bpm: 79, start: 60, bars: 2, rows: { kick: [0, 10], snare: [8], hat: [0, 4, 8, 12] }, chords: partyEasy, text: ["Wechsle mit dem orangen Feld. Klappt es, geh auf 79 BPM."] },
    { type: "chord", title: "wie im original", chords: party, hints: true, text: ["Alles einen Halbton höher. Ges ist dieselbe Taste wie Fis, As wie Gis, Des wie Cis."] },
    { type: "band", title: "original mit band", goal: "follow", bpm: 79, start: 60, bars: 2, rows: { kick: [0, 10], snare: [8], hat: [0, 4, 8, 12] }, chords: party, text: ["Beim letzten Akkord liegt das Gis unten. So bleibt deine Hand fast stehen."] },
    { type: "band", title: "nur obere tasten", goal: "jam", bpm: 79, start: 79, bars: 1, rows: { kick: [0, 10], snare: [8], hat: [0, 4, 8, 12] }, chords: party, scale: [54, 56, 58, 61, 63, 66, 68, 70, 73, 75, 78], sound: "glocke", text: ["In Des-Dur passen alle oberen Tasten zusammen. Spiel nur dort und lass viele Pausen."] },
    { type: "shape", title: "weich und weit", sound: "glocke", controls: ["attack", "release", "delay", "reverb"], need: ["release", "delay", "reverb"], text: ["Viel reverb und etwas delay schieben den Sound in die Ferne. release lässt ihn ausklingen."] },
    { type: "ear", title: "nach gehör", id: "party", sound: "glocke", scale: [61, 63, 66, 68, 70, 73], text: [EAR, PRIVATE] },
    last("Mit FX Hall und Echo dazugeben"),
  ] },
  { id: "s4", title: "fuck my computer", artist: "ninajirachi", minutes: 13, bpm: 136, steps: [
    { type: "info", title: "fuck my computer", text: ["Ninajirachi, 2025, etwa 136 BPM. Laute, helle Sägezahn-Sounds und viel Tempo.",
      "Die Akkorde stammen aus dem Instrumentalteil und sind vereinfacht. Bei der Tonart sind sich die Quellen nicht einig."] },
    { type: "tap", title: "der puls", bpm: 136, beats: 16, text: ["Das ist schnell. Bleib locker im Handgelenk und tippe klein."] },
    { type: "grid", title: "druck machen", bpm: 136, rows: { kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 3, 6, 7, 10, 11, 14, 15] }, given: ["kick"], text: ["Die kick läuft schon auf jeden Schlag. Setz snare und die doppelte hat dazwischen."] },
    { type: "chord", title: "vier griffe", chords: computer, hints: true, text: ["As beginnt auf dem Gis, B auf dem Ais. F-Dur und C-Dur kennst du schon."] },
    { type: "chord", title: "ohne markierung", chords: computer, text: ["Von As zu B rutscht der ganze Griff zwei Tasten nach rechts, obere mitgezählt."] },
    { type: "band", title: "mit band", goal: "follow", bpm: 136, start: 80, bars: 2, rows: FLOOR, chords: computer, text: ["Wechsle mit dem orangen Feld. 136 BPM sind sportlich, steigere dich in kleinen Schritten."] },
    { type: "band", title: "drüber spielen", goal: "jam", bpm: 136, start: 136, bars: 1, rows: FLOOR, chords: computer, scale: [53, 55, 58, 60, 65, 67, 70, 72, 77, 79], sound: "lead", text: ["F, G, B und C passen gut zu allen vier Akkorden. Spiel kurze, abgehackte Töne."] },
    { type: "shape", title: "laut und hell", sound: "lead", controls: ["sustain", "release", "cutoff", "drive"], need: ["release", "cutoff", "drive"], text: ["release kurz, gain hoch. Dreh cutoff langsam auf, während du spielst: So bauen viele Tanzstücke Spannung auf."] },
    { type: "ear", title: "nach gehör", id: "computer", sound: "lead", scale: [58, 60, 65, 67, 70, 72], text: [EAR, PRIVATE] },
    last("Das Tempo auf 136 BPM stellen"),
  ] },
];
