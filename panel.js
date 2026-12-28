// Schematische Zeichnung der Bedienfläche. Anordnung und Beschriftung wie am FM-1, Farben und Form sind eigene.
const KNOBS = [
  ["master", 52, 56, 26], ["select", 146, 56, 26], ["presets", 52, 146, 26], ["algorithm", 146, 146, 26],
  ["knob1", 416, 56, 23, "blue"], ["knob2", 478, 56, 23, "green"], ["knob3", 540, 56, 23, "white"], ["knob4", 602, 56, 23, "orange"],
];
const BUTTONS = [["fx", "sel", "env", "lfo", "edit", "glo"], ["home", "save", "arp", "seq", "play", "rec"]];

export function panel(marked = [], display = "") {
  const on = (id) => (marked.includes(id) ? " on" : "");
  const knobs = KNOBS.map(([id, x, y, r, color = ""]) => `<g class="ctl${on(id)}" data-ctl="${id}">
    <rect class="hit" x="${x - r - 8}" y="${y - r - 24}" width="${2 * r + 16}" height="${2 * r + 34}"/>
    <text x="${x}" y="${y - r - 8}">${id}</text><circle class="knob ${color}" cx="${x}" cy="${y}" r="${r}"/>
    <line x1="${x}" y1="${y - r + 4}" x2="${x}" y2="${y - r + 13}"/></g>`).join("");
  const box = (id, x, y, w, label = id) => `<g class="ctl${on(id)}" data-ctl="${id}"><rect class="btn" x="${x}" y="${y}" width="${w}" height="36" rx="5"/>
    <text x="${x + w / 2}" y="${y + 23}">${label}</text></g>`;
  const buttons = BUTTONS.map((row, j) => row.map((id, i) => box(id, 388 + 41.5 * i, 112 + 42 * j, 38)).join("")).join("");
  const lower = Array.from({ length: 16 }, (_, i) => `<rect class="key" x="${17 + 38 * i}" y="300" width="32" height="56" rx="16"/>`).join("");
  const upper = [0, 1, 2, 4, 5, 7, 8, 9, 11, 12, 14].map((i) => `<rect class="key" x="${36 + 38 * i}" y="236" width="32" height="56" rx="16"/>`).join("");
  return `<svg class="panel" viewBox="0 0 640 368" role="img" aria-label="Bedienfläche des FM-1">
    <rect class="body" x="1" y="1" width="638" height="366" rx="14"/>${knobs}
    ${box("oct-", 14, 182, 82, "oct−")}${box("oct+", 102, 182, 82, "oct+")}
    <g class="ctl${on("display")}" data-ctl="display"><rect class="screen" x="200" y="14" width="172" height="196" rx="4"/>
    <text class="lcd" x="286" y="118">${display}</text></g>${buttons}
    <g class="ctl${on("keys")}" data-ctl="keys">${upper}${lower}</g></svg>`;
}
