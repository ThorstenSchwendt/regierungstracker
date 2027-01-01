// Gesamtbild der Bundesländer: Vergleich mit dem Stand vor N Jahren (1 bis 5).
// Es zählen nur gewertete Kennzahlen, die für den ganzen Zeitraum Daten haben. Damals und heute werden aus genau denselben Kennzahlen gerechnet.
// Wird von der Seite (bundeslaender.html) und vom Daten-Update (bundeslaender.js) benutzt.
(function(root){
  var runden1 = function(v){ return Math.round(v*10)/10; }, mittel = function(a){ return a.reduce(function(t,x){ return t+x; },0)/a.length; };
  // Wertepaare [damals, heute] je Land oder null, wenn der Zeitraum nicht abgedeckt ist
  function paare(i, N, codes){
    var R = i.reihe, o = {}, n = 0;
    if(R && R.einheitText) return null;
    if(R){ var e = R.jahre.length-1, a = R.jahre.indexOf(String(+R.jahre[e]-N)); if(a<0) return null;
      codes.forEach(function(c){ var z = R.laender[c]||[]; if(z[e]!=null && z[a]!=null){ o[c] = [z[a], z[e]]; n++; } }); }
    else { if(!i.vorPeriode || +i.periode - +i.vorPeriode !== N) return null;
      (i.laender||[]).forEach(function(z){ if(z.wert!=null && z.wertVor!=null){ o[z.code] = [z.wertVor, z.wert]; n++; } }); }
    return n>=8 ? {o:o, bis:+(R ? R.jahre[R.jahre.length-1] : i.periode)} : null;
  }
  // Urteil nach denselben Regeln wie bei der einzelnen Kennzahl (Einkommen und Schulden: nach Abzug der Teuerung, Produktivität: gegen den Schnitt aller Länder)
  function urteile(i, p, N, inflation){
    var u = {}, codes = Object.keys(p.o), wort = function(d, s){ return d>s ? "besser" : d<-s ? "schlechter" : "unverändert"; };
    if(i.regel==="real"){ var f = 1; for(var y=p.bis-N+1; y<=p.bis; y++){ if(!inflation || inflation[y]==null) return null; f *= 1+inflation[y]/100; }
      codes.forEach(function(c){ var d = (p.o[c][1]/p.o[c][0]/f-1)*100; u[c] = wort(i.typ==="hoch" ? d : -d, 3); }); return u; }
    if(i.regel==="schnitt"){ var w = {}; codes.forEach(function(c){ w[c] = (p.o[c][1]/p.o[c][0]-1)*100; }); var m = mittel(codes.map(function(c){ return w[c]; }));
      codes.forEach(function(c){ u[c] = wort(w[c]-m, 2); }); return u; }
    codes.forEach(function(c){ var a = p.o[c][0], d = p.o[c][1]-a, s = i.relativ ? Math.abs(a)*.03 : i.schwelle; u[c] = wort(i.typ==="hoch" ? d : -d, s); });
    return u;
  }
  function raenge(i, p, k){ var codes = Object.keys(p.o), r = {}; codes.forEach(function(c){ r[c] = 1 + codes.filter(function(z){ return i.typ==="hoch" ? p.o[z][k]>p.o[c][k] : p.o[z][k]<p.o[c][k]; }).length; }); return r; }
  // Schreibt besser, schlechter, platzVor, platzJetzt … in die Liste „bilanz“ und gibt zurück, welche Kennzahlen zählen
  function blVergleich(B, erg, bilanz, N){
    var codes = B.laender.map(function(l){ return l.code; }), einheiten = {}, reihenfolge = [], dabei = [], fehlt = [];
    erg.forEach(function(i){
      if(!i.typ || i.typ==="neutral" || i.ausgeblendet || i.sichtAus) return;
      var p = paare(i, N, codes), u = p && urteile(i, p, N, B.inflation); if(!u){ fehlt.push({id:i.id, name:i.name}); return; }
      dabei.push({id:i.id, name:i.name});
      var g = (B.zusammen||[]).filter(function(z){ return z.ids.indexOf(i.id)>=0; })[0], n = g ? g.name : i.name;
      if(!einheiten[n]){ einheiten[n] = []; reihenfolge.push(n); }
      einheiten[n].push({id:i.id, u:u, a:raenge(i,p,0), b:raenge(i,p,1)});
    });
    var punkte = {besser:1, schlechter:-1}, x = {};
    codes.forEach(function(c){ var e = x[c] = {besser:[], schlechter:[], gleich:[], a:[], b:[]};
      reihenfolge.forEach(function(n){ var m = einheiten[n].filter(function(z){ return z.u[c]; }); if(!m.length) return;
        e.a.push(mittel(m.map(function(z){ return z.a[c]; }))); e.b.push(mittel(m.map(function(z){ return z.b[c]; })));
        var s = m.reduce(function(t,z){ return t+(punkte[z.u[c]]||0); },0); (s>0 ? e.besser : s<0 ? e.schlechter : e.gleich).push({id:m[0].id, name:n}); });
      e.va = e.a.length ? runden1(mittel(e.a)) : null; e.vb = e.b.length ? runden1(mittel(e.b)) : null; });
    var platz = function(c, k){ return x[c][k]==null ? null : 1 + codes.filter(function(z){ return x[z][k]!=null && x[z][k]<x[c][k]; }).length; };
    bilanz.forEach(function(b){ var e = x[b.code]; b.besser = e.besser.length; b.schlechter = e.schlechter.length; b.unveraendert = e.gleich.length; b.besserListe = e.besser; b.schlechterListe = e.schlechter;
      b.platzVor = platz(b.code,"va"); b.platzJetzt = platz(b.code,"vb"); b.durchschnittsrangVor = e.va; b.durchschnittsrangJetzt = e.vb; b.nVergleich = e.a.length; });
    return {jahre:N, dabei:dabei, fehlt:fehlt, einheiten:reihenfolge.length};
  }
  if(typeof module !== "undefined" && module.exports) module.exports = {blVergleich:blVergleich}; else root.blVergleich = blVergleich;
})(typeof window !== "undefined" ? window : this);
