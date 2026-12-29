// Song-Tutorials: Tempo, Tonart, vereinfachte Akkorde und ein Beat im Stil des Songs.
// Bewusst ohne Originalmelodien, Riffs und Songtexte: Die sind geschützt, und diese Seite ist öffentlich.
// Die Melodie findet man in der Übung „ear“ selbst nach Gehör; sie bleibt auf dem Gerät.
// Tempo und Akkorde nach den Analysen auf hooktheory.com, bei „Dancing On My Own“ und dem Takt von „Electric Feel“ nach Wikipedia (Stand Dezember 2026).
const FLOOR = { kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14] };
const EAR = "Hör den Song in deiner Musik-App und summ eine kurze Stelle. Such den ersten Ton, dann geh in kleinen Schritten weiter.";
const PRIVATE = "Die markierten Tasten sind ein guter Anfang. Deine Aufnahme bleibt nur auf diesem Gerät.";
const last = (task) => ({ type: "check", title: "am fm-1", tasks: ["Einen ähnlichen Sound suchen", task, "Die Akkorde zum Original mitspielen", "Deine Melodie dazu aufnehmen"],
  text: ["Für später am echten Gerät. Bis dahin kannst du die Punkte einfach abhaken."] });

// Der letzte Schritt spielt alles zusammen; end ist der Akkord, auf dem der Song schließt
const song = (end) => ({ type: "final", title: "dein fertiger song", end, text: ["Alles, was du hier gemacht hast, in einem Stück. Schicht für Schicht kommt dazu."] });

// DARE pendelt nach Hooktheory vor allem auf G mit einem Ausflug nach B. Hier als Schleife aus vier Takten
const DARE = { bpm: 120, bars: [67, 67, 70, 67], chords: { 67: { root: 43, notes: [55, 62, 67] }, 70: { root: 46, notes: [58, 65, 70] } },
  scale: [65, 67, 70, 72, 74, 77], hints: { kick: [0, 4, 8, 12], clap: [4, 12], hat: [2, 6, 10, 14], bass: [0, 3, 6, 10] },
  sounds: { glocke: "glocke", tasten: "weich", lead: "scharf" } };
const pretend = [["D-Dur", [62, 66, 69], 50], ["A-Dur", [57, 61, 64], 45], ["G-Dur", [55, 59, 62], 43], ["A-Dur", [57, 61, 64], 45]];
const partyEasy = [["F-Dur", [53, 57, 60], 53], ["G-Dur", [55, 59, 62], 55], ["a-Moll", [57, 60, 64], 45], ["C-Dur", [60, 64, 67], 48]];
const party = [["Ges-Dur", [54, 58, 61], 54], ["As-Dur", [56, 60, 63], 56], ["b-Moll", [58, 61, 65], 46], ["Des-Dur", [56, 61, 65], 49]];
const computer = [["As-Dur", [56, 60, 63], 44], ["B-Dur", [58, 62, 65], 46], ["F-Dur", [53, 57, 60], 41], ["C-Dur", [60, 64, 67], 48]];

const kids = [["fis-Moll", [54, 57, 61], 42], ["D-Dur", [54, 57, 62], 50], ["A-Dur", [57, 61, 64], 45], ["E-Dur", [56, 59, 64], 40]];
const electric = [["c-Moll", [60, 63, 67], 48], ["g-Moll", [55, 58, 62], 43], ["As-Dur", [56, 60, 63], 44], ["B-Dur", [58, 62, 65], 46]];
const hill = [["D-Dur", [62, 66, 69], 50], ["A-Dur", [57, 61, 64], 45], ["h-Moll", [59, 62, 66], 47], ["G-Dur", [55, 59, 62], 43]];
const dancing = [["Fis5", [54, 61], 42], ["Cis5", [56, 61], 49], ["H5", [54, 59], 47], ["H5", [54, 59], 47]];
const EVEN = { kick: [0, 8], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] };
const SOFT = { kick: [0, 6, 8], snare: [4, 12], hat: [0, 4, 8, 12] };
// Sechsertakt: zwölf Felder, zwei pro Schlag
const SIX = { steps: 12, div: 2, rows: { kick: [0, 4, 8], snare: [2, 6, 10], hat: [1, 3, 5, 7, 9, 11] } };

export default [
  // Neues Muster: Spur für Spur selbst bauen. key: eigener Fortschritt, weil die Schritte andere sind als früher
  { id: "s1", key: "s1-bau", title: "dare", artist: "gorillaz", note: "neu: bau ihn selbst", minutes: 10, bpm: 120, steps: [
    { type: "build", part: "kick", kit: DARE, title: "spur 1: die kick", good: "Dein Beat läuft. Weiter zur nächsten Spur.", text: ["Du baust einen Song im Stil von „DARE“, Spur für Spur. Los geht’s mit dem Herzschlag."] },
    { type: "build", part: "clap", kit: DARE, title: "spur 2: der clap", good: "Jetzt klatscht es. Weiter geht’s.", text: ["Deine kick läuft weiter. Der clap kommt auf jeden zweiten Schlag."] },
    { type: "build", part: "hat", kit: DARE, title: "spur 3: die hat", good: "Dein Beat ist fertig.", text: ["Die hat zischt genau zwischen den kicks. Damit wird es tanzbar."] },
    { type: "build", part: "bass", kit: DARE, title: "spur 4: der bass", good: "Das groovt. Dein Fundament steht.", text: ["Du setzt den Rhythmus, die Tonhöhe sucht die App passend aus."] },
    { type: "build", part: "chords", kit: DARE, keys: true, title: "spur 5: akkorde", good: "Deine Akkorde laufen mit.", text: ["Ein Finger reicht. Was du drückst, bleibt in der Schleife."] },
    { type: "build", part: "melody", kit: DARE, keys: true, title: "spur 6: deine melodie", good: "Das ist deine eigene Melodie.", text: ["Vier Töne genügen. Sie wiederholen sich von allein."] },
    { type: "build", part: "sound", kit: DARE, title: "welcher klang?", text: ["Dieselbe Melodie, drei Klänge. Was gefällt dir?"] },
    { type: "build", part: "arrange", kit: DARE, title: "vom loop zum song", text: ["Ein Song lebt davon, dass Spuren kommen und gehen. Schwarz heißt: spielt mit."] },
    { type: "build", part: "song", kit: DARE, title: "dein song", text: ["Sechs Spuren, dein Ablauf. Hör ihn dir ganz an."] },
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
    song(0),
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
    song(3),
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
    song(2),
  ] },
  { id: "s5", title: "kids", artist: "mgmt", minutes: 13, bpm: 123, steps: [
    { type: "info", title: "kids", text: ["MGMT, A-Dur, etwa 123 BPM. Vier Akkorde laufen fast den ganzen Song im Kreis, darüber liegen einfache Synthesizer-Linien.",
      "Die Akkorde sind hier zum Üben vereinfacht."] },
    { type: "tap", title: "der puls", bpm: 123, beats: 16, text: ["Etwas mehr als zwei Schläge pro Sekunde. Hör vier Schläge zu, dann tippe mit."] },
    { type: "grid", title: "tanzbarer beat", bpm: 123, rows: FLOOR, given: ["snare"], text: ["Die snare steht schon. Setz die kick auf jeden Schlag und die hat genau dazwischen."] },
    { type: "chord", title: "vier griffe", chords: kids, hints: true, text: ["D-Dur und E-Dur sind umgedreht: Nicht der Grundton liegt unten. So wandert die Hand kaum."] },
    { type: "chord", title: "ohne markierung", chords: kids, text: ["Von fis-Moll zu D-Dur bewegt sich nur ein Finger: vom Cis zum D."] },
    { type: "band", title: "mit band", goal: "follow", bpm: 123, start: 80, bars: 2, rows: FLOOR, chords: kids, text: ["Wechsle mit dem orangen Feld. Klappt es, geh auf 123 BPM."] },
    { type: "band", title: "drüber spielen", goal: "jam", bpm: 123, start: 123, bars: 1, rows: FLOOR, chords: kids, scale: [54, 57, 59, 61, 64, 66, 69, 71, 73, 76, 78], sound: "lead", text: ["Erfinde eine Linie, die ein Kind nachsingen könnte. Wenige Töne, viel Wiederholung."] },
    { type: "shape", title: "heller synthesizer", sound: "lead", controls: ["attack", "release", "cutoff", "delay"], need: ["release", "cutoff", "delay"], text: ["Lass attack auf 0. Nimm cutoff etwas zurück und gib release und wenig delay dazu."] },
    { type: "ear", title: "nach gehör", id: "kids", sound: "lead", scale: [57, 59, 61, 64, 66, 69], text: [EAR, PRIVATE] },
    last("Einen Beat mit 123 BPM dazu laufen lassen"),
    song(2),
  ] },
  { id: "s6", title: "electric feel", artist: "mgmt", minutes: 14, bpm: 103, steps: [
    { type: "info", title: "electric feel", text: ["MGMT, c-Moll, etwa 103 BPM. Das Besondere ist der Takt: Du zählst bis sechs statt bis vier.",
      "Dadurch wirkt der Groove, als würde er immer ein Stück weiterlaufen. Die Akkorde sind vereinfacht."] },
    { type: "tap", title: "bis sechs zählen", bpm: 103, beats: 18, meter: 6, text: ["Hör sechs Schläge zu, dann tippe mit. Zähl laut: eins, zwei, drei, vier, fünf, sechs."] },
    { type: "grid", title: "ein beat in sechs", bpm: 103, ...SIX, given: ["hat"], text: ["Zwölf Felder, zwei pro Schlag. kick und snare wechseln sich ab, die hat läuft schon dazwischen."] },
    { type: "chord", title: "vier griffe", chords: electric, hints: true, text: ["Das Es in c-Moll ist dieselbe Taste wie Dis. As liegt auf dem Gis, B auf dem Ais."] },
    { type: "chord", title: "ohne markierung", chords: electric, text: ["Von g-Moll über As-Dur zu B-Dur wandert der Griff Stück für Stück nach rechts."] },
    { type: "band", title: "mit band", goal: "follow", bpm: 103, start: 70, bars: 1, ...SIX, chords: electric, text: ["Jeder Akkord dauert sechs Schläge. Klappt es, geh auf 103 BPM."] },
    { type: "band", title: "drüber spielen", goal: "jam", bpm: 103, start: 103, bars: 1, ...SIX, chords: electric, scale: [55, 58, 60, 63, 65, 67, 70, 72, 75, 77, 79], sound: "bass", text: ["Spiel kurze, federnde Töne. Lass auf den Schlägen fünf und sechs auch mal Platz."] },
    { type: "shape", title: "ein runder bass", sound: "bass", controls: ["decay", "sustain", "cutoff", "drive"], need: ["decay", "sustain", "cutoff"], text: ["Dreh sustain herunter und decay auf etwa 3. Mit cutoff unter 1000 hz wird es rund und warm."] },
    { type: "ear", title: "nach gehör", id: "electric", sound: "bass", scale: [55, 58, 60, 63, 65, 67], text: [EAR, PRIVATE] },
    last("Eine Figur über sechs Schläge üben"),
    song(0),
  ] },
  { id: "s7", title: "on melancholy hill", artist: "gorillaz", minutes: 13, bpm: 120, steps: [
    { type: "info", title: "on melancholy hill", text: ["Gorillaz, 2010, D-Dur, etwa 120 BPM. Weiche Flächen und ein ruhiger Beat. Trotz des Tempos wirkt alles entspannt.",
      "Die Akkorde sind hier auf einfache Dreiklänge gekürzt."] },
    { type: "tap", title: "der puls", bpm: 120, beats: 16, text: ["Genau zwei Schläge pro Sekunde. Hör vier Schläge zu, dann tippe mit."] },
    { type: "grid", title: "ruhiger beat", bpm: 120, rows: SOFT, text: ["Die hat spielt nur auf den Schlägen. Der frühe kick auf Schritt 7 gibt einen kleinen Schubs."] },
    { type: "chord", title: "vier griffe", chords: hill, hints: true, text: ["Drei davon kennst du vielleicht aus „time to pretend“. Neu ist h-Moll: H, D und Fis."] },
    { type: "chord", title: "ohne markierung", chords: hill, text: ["h-Moll und D-Dur teilen sich zwei Töne, D und Fis. Deshalb klingen sie so verwandt."] },
    { type: "band", title: "mit band", goal: "follow", bpm: 120, start: 80, bars: 2, rows: SOFT, chords: hill, text: ["Wechsle mit dem orangen Feld. Klappt es, geh auf 120 BPM."] },
    { type: "band", title: "drüber spielen", goal: "jam", bpm: 120, start: 120, bars: 2, rows: SOFT, chords: hill, scale: [54, 57, 59, 62, 64, 66, 69, 71, 74, 76, 78], sound: "glocke", text: ["Spiel lange Töne und lass sie ausklingen. Zwei oder drei pro Akkord reichen."] },
    { type: "shape", title: "weiche fläche", sound: "orgel", controls: ["attack", "release", "cutoff", "reverb"], need: ["attack", "release", "reverb"], text: ["Mit attack auf 3 blendet der Ton langsam ein. release und reverb machen ihn weich."] },
    { type: "ear", title: "nach gehör", id: "hill", sound: "glocke", scale: [62, 64, 66, 69, 71, 74], text: [EAR, PRIVATE] },
    last("Einen Flächenklang mit langem attack bauen"),
    song(0),
  ] },
  { id: "s8", title: "dancing on my own", artist: "robyn", minutes: 13, bpm: 117, steps: [
    { type: "info", title: "dancing on my own", text: ["Robyn, 2010, Ges-Dur, 117 BPM. Der Motor ist ein pulsierender Synthesizer-Bass, darüber liegen nur drei Griffe.",
      "Noten schreiben hier Ges und Des. Die App nennt dieselben Tasten Fis und Cis."] },
    { type: "tap", title: "der puls", bpm: 117, beats: 16, text: ["Knapp zwei Schläge pro Sekunde. Hör vier Schläge zu, dann tippe mit."] },
    { type: "grid", title: "kick und snare im wechsel", bpm: 117, rows: EVEN, given: ["hat"], text: ["Die hat läuft schon. Setz die kick auf Schlag 1 und 3, die snare auf 2 und 4."] },
    { type: "chord", title: "drei griffe, zwei töne", chords: dancing.slice(0, 3), hints: true, text: ["Jeder Griff hat nur zwei Töne. Ohne den mittleren klingen sie offen, weder fröhlich noch traurig."] },
    { type: "chord", title: "ohne markierung", chords: dancing.slice(0, 3), text: ["Das Cis bleibt bei den ersten beiden liegen, das Fis kommt beim dritten zurück."] },
    { type: "band", title: "mit band", goal: "follow", bpm: 117, start: 80, bars: 2, rows: EVEN, chords: dancing, text: ["H5 kommt hier zweimal hintereinander, spiel ihn beide Male neu. Danach geh auf 117 BPM."] },
    { type: "band", title: "nur obere tasten", goal: "jam", bpm: 117, start: 117, bars: 1, rows: EVEN, chords: dancing, scale: [54, 56, 58, 61, 63, 66, 68, 70, 73, 75, 78], sound: "tasten", text: ["Alle oberen Tasten passen. Fang leise und tief an und wandere langsam nach oben."] },
    { type: "shape", title: "pulsierender bass", sound: "bass", controls: ["decay", "sustain", "cutoff", "drive"], need: ["sustain", "cutoff", "drive"], text: ["sustain auf 0, cutoff um 800 hz, etwas gain. Dann tippe eine tiefe Taste ganz gleichmäßig."] },
    { type: "ear", title: "nach gehör", id: "dancing", sound: "tasten", scale: [58, 61, 63, 65, 66, 68], text: [EAR, PRIVATE] },
    last("Mit SEQ einen gleichmäßigen Basston laufen lassen"),
    song(0),
  ] },
];
