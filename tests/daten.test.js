// Einfache Datenprüfung ohne Abhängigkeiten: node tests/daten.test.js
// Prüft Grundregeln der Zählung auf docs/daten.json. Exit-Code 1 bei Fehlern.
const fs = require("fs");
const d = JSON.parse(fs.readFileSync(__dirname + "/../docs/daten.json", "utf8"));
const fehler = [];
const ok = (b, m) => { if (!b) fehler.push(m); };
const ids = new Set();
d.indikatoren.forEach(i => {
  ok(!ids.has(i.id), `doppelte id: ${i.id}`); ids.add(i.id);
  const o = i.oesterreich;
  ok(i.diffEinheit !== "%", `${i.id}: Unterschied zwischen Prozentwerten muss „Prozentpunkte“ heißen`);
  // Ohne Wertung darf nie besser oder schlechter vergeben sein
  if (i.typ === "neutral" && o && o.urteil) ok(!["besser", "schlechter"].includes(o.urteil), `${i.id}: ohne Wertung, aber urteil = ${o.urteil}`);
  if (i.typ === "neutral" && i.seitStart && i.seitStart.urteil && i.art !== "nurAT") ok(!["besser", "schlechter"].includes(i.seitStart.urteil), `${i.id}: ohne Wertung, aber Urteil seit Start = ${i.seitStart.urteil}`);
  if (o && o.rang != null && i.anzahlLaender) ok(o.rang >= 1 && o.rang <= i.anzahlLaender, `${i.id}: Platz ${o.rang} außerhalb 1..${i.anzahlLaender}`);
  if (i.beste && i.beste.rank != null) ok(i.beste.rank === 1, `${i.id}: beste Platzierung hat Rang ${i.beste.rank}`);
});
const { KARTE } = require("../einfluss.js");
ids.forEach(id => ok(KARTE[id], `${id}: kein Eintrag in einfluss.js`));
ok(ids.size > 100, `zu wenige Kennzahlen: ${ids.size}`);
// Bundesländer: Verläufe enden mit dem angezeigten Wert, Vergleich über 1 bis 5 Jahre ist in sich stimmig
const bl = JSON.parse(fs.readFileSync(__dirname + "/../docs/bl-daten.json", "utf8")), { blVergleich } = require("../docs/bl-vergleich.js");
bl.indikatoren.forEach(i => { const R = i.reihe; if (!R || R.einheitText) return;
  ok(R.jahre[R.jahre.length - 1] === String(i.periode), `Bundesländer ${i.id}: Verlauf endet ${R.jahre[R.jahre.length - 1]}, Stand ${i.periode}`);
  i.laender.forEach(z => { const v = (R.laender[z.code] || []).slice(-1)[0]; ok(v != null && Math.abs(v - z.wert) <= Math.pow(10, -i.dez), `Bundesländer ${i.id} ${z.code}: Verlauf ${v}, Wert ${z.wert}`);
    const k = R.jahre.indexOf(String(i.vorPeriode)); if (k >= 0 && z.wertVor != null && R.laender[z.code][k] != null) ok(Math.abs(R.laender[z.code][k] - z.wertVor) <= Math.pow(10, -i.dez), `Bundesländer ${i.id} ${z.code}: Vorwert ${z.wertVor}, Verlauf ${R.laender[z.code][k]}`); }); });
for (let n = 1; n <= 5; n++) { const b = JSON.parse(JSON.stringify(bl.bilanz)), v = blVergleich(bl, bl.indikatoren, b, n);
  ok(v.dabei.length >= 8, `Bundesländer: nur ${v.dabei.length} Kennzahlen im Vergleich über ${n} Jahre`);
  b.forEach(x => ok(x.besser + x.schlechter + x.unveraendert === x.nVergleich && x.platzVor >= 1 && x.platzJetzt >= 1, `Bundesländer ${x.code}: Vergleich über ${n} Jahre unstimmig`)); }
if (fehler.length) { console.error("FEHLER:\n- " + fehler.join("\n- ")); process.exit(1); }
console.log(`OK: ${ids.size} Kennzahlen geprüft`);
