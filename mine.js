// Was man in einem Song-Tutorial selbst erarbeitet: { s1: { jam, shape } }. Bleibt auf dem Gerät.
// Die Melodien nach Gehör liegen unter einem eigenen Schlüssel, nach dem Namen des Songs.
const read = (key) => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
const write = (key, all) => { try { localStorage.setItem(key, JSON.stringify(all)); } catch { /* privater Modus */ } };
const SONGS = "fm1-companion-mine", EAR = "fm1-companion-ear";
export const mine = (song) => read(SONGS)[song] || {};
export function keep(song, part) { const all = read(SONGS); all[song] = { ...all[song], ...part }; write(SONGS, all); }
export const melody = (id) => read(EAR)[id] || [];
export function keepMelody(id, notes) { const all = read(EAR); all[id] = notes; write(EAR, all); }
