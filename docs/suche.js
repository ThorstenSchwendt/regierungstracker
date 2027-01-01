/* Suche in der Kopfzeile (alle Seiten) und zusätzliche Ziele im Suchfeld „Thema suchen“ (Österreich und Bundesländer): passende Seiten, Abschnitte und Beschlüsse.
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
  function skript(u){ return new Promise(function(f){ var x = document.createElement("script"); x.src = u; x.onload = x.onerror = f; document.head.appendChild(x); }); }
  var geladen = null;
  function ladeBeschluesse(){ if(geladen) return geladen; var s = skript;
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
  // ---- Suche in der Kopfzeile (alle Seiten): Die Lupe öffnet ein Feld, die Treffer stehen direkt darunter ----
  var IDX = null, ladeIdx = null;
  function indexLaden(){ return ladeIdx || (ladeIdx = (window.SUCHINDEX ? Promise.resolve() : skript("suchindex.js?d="+new Date().toISOString().slice(0,10))).then(function(){ var S = window.SUCHINDEX || {at:[],bl:[]};
    var mk = function(l, href){ return l.map(function(x){ var n = en && window.TR ? window.TR(x[1]) : x[1]; return { n:n, k:klein(n+" "+x[1]), s:klein(n+" "+x[1]+" "+x[2]+(en && window.TR ? " "+x[2].split(" ").map(window.TR).join(" ") : "")), u:href+"?id="+encodeURIComponent(x[0]) }; }); };
    IDX = { at: mk(S.at, "indikator.html"), bl: mk(S.bl, "bundesland.html") }; })); }
  // Alle Wörter müssen vorkommen. Zuerst Treffer am Namensanfang, dann im Namen, dann über Stichwörter
  function kennzahlen(l, q){ var w = klein(q).split(/\s+/).filter(Boolean);
    return l.map(function(x,i){ var p = 0; for(var j=0;j<w.length;j++){ var a = x.k.indexOf(w[j]); if(a === 0) p += 4; else if(a > 0) p += /[\s(-]/.test(x.k[a-1]) ? 3 : 2; else if(x.s.indexOf(w[j]) >= 0) p += 1; else return null; } return {x:x,p:p,i:i}; })
      .filter(Boolean).sort(function(a,b){ return b.p-a.p || a.i-b.i; }).map(function(t){ return t.x; }); }
  function kopfsuche(){
    var k = document.getElementById("oben"), lupe = document.getElementById("lupe"); if(!k || !lupe) return;
    var f = document.createElement("form"); f.className = "ksuche"; f.hidden = true; f.setAttribute("role","search"); f.action = "index.html";
    f.innerHTML = '<input type="search" id="ksq" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="'+(en?"Search the whole site":"Ganze Seite durchsuchen")+'" aria-label="'+(en?"Search the whole site":"Ganze Seite durchsuchen")+'" aria-controls="kstreffer"><button type="button" class="kszu" aria-label="'+(en?"Close search":"Suche schließen")+'">✕</button>';
    var box = document.createElement("div"); box.className = "kstreffer"; box.id = "kstreffer"; box.hidden = true; box.setAttribute("aria-live","polite");
    k.querySelector(".obeni").insertBefore(f, lupe); f.appendChild(box);
    var inp = f.querySelector("input"); lupe.setAttribute("role","button"); lupe.setAttribute("aria-expanded","false");
    function gruppe(titel, l){ if(!l.length) return; var h = document.createElement("p"); h.className = "kst"; h.textContent = titel; box.appendChild(h);
      l.forEach(function(z){ var a = document.createElement("a"); a.href = z.u; a.textContent = z.n; box.appendChild(a); }); }
    function zeige(){ var q = inp.value.trim(); box.textContent = "";
      if(q.length < 2){ gruppe(en?"Go to":"Direkt zu", ["massnahmen.html","bundeslaender.html","index.html#durchschnittsranking","daten.html","methodik.html"].map(function(u){ var z = Z.filter(function(x){ return x[2] === u; })[0]; return { n: en?z[1]:z[0], u:u }; })); return; }
      var at = IDX ? kennzahlen(IDX.at, q) : [], bl = IDX ? kennzahlen(IDX.bl, q) : [], t = treffer(q), n = q.length >= 3 && !t.some(function(z){ return z[2] === "massnahmen.html"; }) ? zaehle(q) : 0;
      gruppe(en?"Pages":"Seiten", t.slice(0,3).map(function(z){ return { n: en?z[1]:z[0], u:z[2] }; }));
      gruppe(en?"Indicators for Austria":"Kennzahlen Österreich", at.slice(0,6));
      gruppe(en?"Indicators for the federal states":"Kennzahlen Bundesländer", bl.slice(0,4));
      if(n) gruppe(en?"Decisions":"Beschlüsse", [{ n: en ? n+(n===1?" decision on “":" decisions on “")+q+"”" : n+(n===1?" Beschluss zu „":" Beschlüsse zu „")+q+"“", u:"massnahmen.html?q="+encodeURIComponent(q) }]);
      if(!box.children.length && IDX){ var p = document.createElement("p"); p.className = "kst leer"; p.textContent = en?"Nothing found. Try another word.":"Nichts gefunden. Versuch es mit einem anderen Wort."; box.appendChild(p); } }
    function auf(){ f.hidden = false; box.hidden = false; k.classList.add("sucht"); document.documentElement.classList.remove("kopfweg"); lupe.setAttribute("aria-expanded","true"); zeige(); inp.focus({preventScroll:true}); indexLaden().then(zeige); ladeBeschluesse().then(zeige); }
    function zu(zurueck){ if(f.hidden) return; f.hidden = true; box.hidden = true; k.classList.remove("sucht"); lupe.setAttribute("aria-expanded","false"); if(zurueck) lupe.focus({preventScroll:true}); }
    lupe.addEventListener("click", function(e){ if(e.ctrlKey || e.metaKey) return; e.preventDefault(); if(f.hidden) auf(); else zu(true); });
    f.querySelector(".kszu").addEventListener("click", function(){ zu(true); });
    inp.addEventListener("input", zeige);
    f.addEventListener("submit", function(e){ e.preventDefault(); var a = box.querySelector("a"); if(a && inp.value.trim().length >= 2) a.click(); });
    k.addEventListener("keydown", function(e){ if(f.hidden) return; if(e.key === "Escape"){ e.preventDefault(); zu(true); return; }
      if(e.key !== "ArrowDown" && e.key !== "ArrowUp") return; var l = [inp].concat([].slice.call(box.querySelectorAll("a"))), i = l.indexOf(document.activeElement); if(i < 0) return; e.preventDefault(); l[Math.max(0, Math.min(l.length-1, i+(e.key==="ArrowDown"?1:-1)))].focus(); });
    document.addEventListener("click", function(e){ if(!f.hidden && e.target.isConnected && !k.contains(e.target)) zu(false); });
    box.addEventListener("click", function(e){ var a = e.target.closest("a"); if(!a) return; var h = a.getAttribute("href").split("#"); if(h[1] && h[0] === "index.html" && document.getElementById("durchschnittsranking")){ e.preventDefault(); zu(false); gehe(h[1]); } else if(a.href.split("#")[0] === location.href.split("#")[0]) setTimeout(function(){ zu(false); }, 0); });
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", kopfsuche); else kopfsuche();
  // Sprung von der Bundesländer-Seite zu einer Stelle der Startseite
  window.addEventListener("load", function(){ var h = location.hash.slice(1); if(/^(sichtbox|bewegt|durchschnittsranking|erklaervideo|qstart|suche)$/.test(h)) setTimeout(function(){ gehe(h); }, 300); });
})();
