/* Zusätzliche Ziele im Suchfeld „Thema suchen“ (Österreich und Bundesländer): passende Seiten, Abschnitte und Beschlüsse als Knöpfe über den Kacheln.
   Die Kennzahlen filtert weiterhin die jeweilige Seite. Beschlüsse werden erst beim ersten Tippen nachgeladen. */
(function(){
  var en = window.LANG === "en", MAX = 3;
  // [Beschriftung, englisch, Ziel, Stichwörter]
  var Z = [
    ["Alle Beschlüsse","All decisions","massnahmen.html","beschluss beschlüsse beschlossen gesetz gesetze maßnahmen massnahmen abstimmung abstimmungen parlament nationalrat decisions laws votes parliament"],
    ["Daten und Quellen","Data and sources","daten.html","quelle quellen daten datenquelle datenquellen eurostat oecd download herunterladen csv export source sources data"],
    ["Methodik","Methodology","methodik.html","methodik methode berechnung berechnet erklärung methodology method"],
    ["Regeln für die Wertung","Rating rules","methodik.html#regeln","wertung bewertung gewertet regeln neutral neutralität kriterien auswahl rating rules"],
    ["Einfluss von Bund und Ländern","Influence of federal and state level","methodik.html#zustaendigkeit","einfluss zuständigkeit zuständig bundeseinfluss landeseinfluss influence"],
    ["Durchschnittsranking","Average ranking","index.html#durchschnittsranking","ranking rangliste durchschnittsranking gesamtranking platzierung average"],
    ["Aufsteiger, Absteiger, Trendwenden","Climbers, fallers, turnarounds","index.html#bewegt","aufsteiger absteiger trendwende trendwenden bewegt turnaround climbers fallers"],
    ["Meine Sicht festlegen","Set my view","index.html#sichtbox","sicht meine siehst eigene view"],
    ["Erklärvideo","Explainer video","index.html#erklaervideo","video erklärvideo anleitung hilfe help"],
    ["Quiz","Quiz","index.html#qstart","quiz spiel game"],
    ["Alle Bundesländer","All federal states","bundeslaender.html","bundesland bundesländer länder ländervergleich landesregierung states"],
    ["Impressum und Kontakt","Legal notice and contact","impressum.html","impressum kontakt fehler melden email e-mail betreiber datenschutz contact privacy imprint"]
  ];
  [["AT11","Burgenland"],["AT12","Niederösterreich"],["AT13","Wien"],["AT21","Kärnten"],["AT22","Steiermark"],["AT31","Oberösterreich"],["AT32","Salzburg"],["AT33","Tirol"],["AT34","Vorarlberg"]].forEach(function(l){
    Z.push(["Bundesland "+l[1],"Federal state "+l[1],"land.html?code="+l[0],l[1]+(l[0]==="AT13"?" vienna":"")]); });
  function klein(t){ return t.toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss"); }
  Z.forEach(function(z){ z[3] = klein(z[3]).split(" "); });
  function treffer(q){
    var w = klein(q).split(/[\s,.?!]+/).filter(function(x){ return x.length >= 3; });
    return Z.map(function(z,i){ var p = 0; w.forEach(function(x){ var g = 0; z[3].forEach(function(s){ if(s === x) g = 3; else if(s.indexOf(x) === 0 && (x.length >= 6 || x.length*2 >= s.length)) g = Math.max(g, x.length >= 4 ? 2 : 1); }); p += g; }); return {z:z,p:p,i:i}; })
      .filter(function(t){ return t.p; }).sort(function(a,b){ return b.p-a.p || a.i-b.i; }).map(function(t){ return t.z; });
  }
  var geladen = null;
  function ladeBeschluesse(){ if(geladen) return geladen; var s = function(u){ return new Promise(function(f){ var x = document.createElement("script"); x.src = u; x.onload = x.onerror = f; document.head.appendChild(x); }); };
    return geladen = Promise.all([window.BESCHLUESSE ? 0 : s("beschluesse.js"), window.kurzTitel ? 0 : s("kurztitel.js")]); }
  // gleiche Regel wie das Suchfeld auf der Seite Beschlüsse: Stichwort im Kurztitel oder amtlichen Titel, ab dem Amtsantritt
  function zaehle(q){ q = q.toLowerCase(); return window.BESCHLUESSE && window.kurzTitel ? window.BESCHLUESSE.liste.filter(function(b){ return b.d >= "2025-03-03" && (window.kurzTitel(b)+" "+b.t).toLowerCase().indexOf(q) >= 0; }).length : 0; }
  // Ziel auf derselben Seite öffnen und hinscrollen
  function gehe(id){ if(id === "sichtbox" && window.sichtOeffnen){ window.sichtOeffnen(); var s = document.getElementById("sichtbox"); if(s) s.scrollIntoView({behavior:"smooth",block:"start"}); return true; }
    var e = document.getElementById(id); if(!e) return false; if(id === "suche"){ e.scrollIntoView({block:"center"}); e.focus({preventScroll:true}); return true; } if(e.tagName === "DETAILS") e.open = true; e.scrollIntoView({behavior:"smooth",block:"start"}); return true; }
  window.sucheZusatz = function(){
    var inp = document.getElementById("suche"), l = inp && inp.closest(".leiste"); if(!l) return;
    var box = document.createElement("div"); box.className = "suchziele"; box.hidden = true; box.setAttribute("aria-live","polite"); l.parentNode.insertBefore(box, l.nextSibling);
    function zeige(){ var q = inp.value.trim(); if(q.length < 3){ box.hidden = true; box.textContent = ""; return; }
      var t = treffer(q), n = t.some(function(z){ return z[2] === "massnahmen.html"; }) ? 0 : zaehle(q);
      box.textContent = ""; var neu = function(txt, href){ var a = document.createElement("a"); a.href = href; a.textContent = txt; box.appendChild(a); };
      t.slice(0, n ? MAX-1 : MAX).forEach(function(z){ neu(en ? z[1] : z[0], z[2]); });
      if(n) neu(en ? n+(n===1?" decision on “":" decisions on “")+q+"”" : n+(n===1?" Beschluss zu „":" Beschlüsse zu „")+q+"“", "massnahmen.html?q="+encodeURIComponent(q));
      box.hidden = !box.children.length; }
    inp.addEventListener("focus", ladeBeschluesse, {once:true});
    inp.addEventListener("input", function(){ zeige(); ladeBeschluesse().then(zeige); });
    box.addEventListener("click", function(e){ var a = e.target.closest("a"); if(!a) return; var h = a.getAttribute("href").split("#"); if(h[1] && h[0] === "index.html" && document.getElementById("durchschnittsranking") && gehe(h[1])) e.preventDefault(); });
    if(inp.value.trim()){ zeige(); ladeBeschluesse().then(zeige); }
  };
  // Lupe in der Kopfzeile: gibt es hier ein Suchfeld, direkt hinein, sonst zur Startseite (Link)
  document.addEventListener("click", function(e){ var a = e.target.closest && e.target.closest("#lupe"); if(a && document.getElementById("suche")){ e.preventDefault(); gehe("suche"); } });
  // Sprung von der Bundesländer-Seite zu einer Stelle der Startseite
  window.addEventListener("load", function(){ var h = location.hash.slice(1); if(/^(sichtbox|bewegt|durchschnittsranking|erklaervideo|qstart|suche)$/.test(h)) setTimeout(function(){ gehe(h); }, 300); });
})();
