// Kleiner Suchindex für das Suchfeld in der Kopfzeile: docs/suchindex.js mit [id, Name, Stichwörter] je Kennzahl (Österreich und Bundesländer).
// So muss nicht jede Seite die großen Datendateien laden. Aufruf: node suchindex.js (läuft auch im Datenlauf und in cachebust.js).
const fs = require("fs");
const lies = f => fs.readFileSync(__dirname + "/docs/" + f, "utf8");
const hole = (f, name) => { const window = {}; new Function("window", lies(f))(window); return window[name]; };
// Stichwörter der zusammengelegten Kacheln stehen in common.js / bl-common.js
const paare = (f, name) => { const m = lies(f).match(new RegExp("var " + name + " = (\\[[\\s\\S]*?\\n\\])[;,]")); return new Function("return " + m[1])(); };
const index = (liste, P) => liste.map(i => { const p = P.find(x => x.ids.includes(i.id)); return [i.id, i.name, [i.gruppe, p && p.titel, p && p.labels[p.ids.indexOf(i.id)], p && p.suche].filter(Boolean).join(" ")]; });
const at = index(hole("daten.js", "DATEN").indikatoren, paare("common.js", "PAARE")), B = hole("bl-daten.js", "BL"), bl = index(B.indikatoren, paare("bl-common.js", "PAARE_BL"));
fs.writeFileSync(__dirname + "/docs/suchindex.js", "window.SUCHINDEX=" + JSON.stringify({ at, bl }) + ";\n");
console.log("Suchindex:", at.length, "Österreich,", bl.length, "Bundesländer");
