// Detailansicht: Europakarte und Aufteilung in Kurzübersicht und „Für Profis“
(function(){
  if(!window.ind || !document.getElementById("app")) return;
  var app = document.getElementById("app"), i = window.ind;
  var istProfi = !i.art; // alle Standard-Kennzahlen; Sonderseiten (Rating, nur Österreich, Verläufe …) bleiben wie sie sind
  // Umriss von Malta und Gozo (Natural Earth 1:10 Mio., gemeinfrei), vergrößert und an der richtigen Stelle
  var MALTA = "M237.7,368.7L238.3,369.8L238.5,371.1L238.2,371.9L237.7,371.6L236.9,372.3L236.8,372.8L236.8,373.5L236,373.2L235.8,373.1L234.4,372.9L232.1,372.3L230.2,371.2L229.4,370L229.3,369.8L228.6,369.4L228.6,369.1L228.6,367.5L228.3,365.5L228.2,364.7L227.7,364.2L228.2,363.6L228.8,363.2L229.4,363.1L230.1,363L230.1,363.4L229.8,363.5L229.4,363.6L228.8,364.2L232.3,364.5L233.1,364.8L234.5,366.1L235.8,366.6L236.1,367L236.1,367.5L236.1,368L236.4,368.1L237.7,368.7ZM224.8,358.5L225.9,358.9L227.4,359.8L228.2,360.8L227.7,361.2L226.9,361.2L225.6,361.8L225,362L224,361.9L223.2,361.6L222.3,361.2L221.7,360.8L221.8,360.2L221.7,359.6L221.5,359.1L222.1,358.9L224.8,358.5Z";
  var KLEIN = { MT:1, LU:1, CY:1 };
  function lerp(a,b,t){ return Math.round(a+(b-a)*t); }
  function mix(c1,c2,t){ return "rgb("+lerp(c1[0],c2[0],t)+","+lerp(c1[1],c2[1],t)+","+lerp(c1[2],c2[2],t)+")"; }
  function farbe(t, neutral){
    if(neutral) return mix([200,218,255],[36,71,214],t);
    var g=[47,163,122], m=[232,210,106], s=[217,83,79];
    return t<.5 ? mix(g,m,t*2) : mix(m,s,(t-.5)*2);
  }
  function fw(v){ var d = i.dez!=null ? i.dez : 1; return v.toLocaleString("de-DE",{minimumFractionDigits:d,maximumFractionDigits:d})+(i.suffix||"").replace(/ /g,"\u00a0"); }
  function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"); }
  function karte(){
    var K = window.EUKARTE, L = i.laender;
    if(!K || i.art || !L || L.length<15) return null;
    var neutral = i.typ==="neutral", n = L.length, by = {};
    L.forEach(function(x){ by[x.code]=x; });
    var paths = "", rest = K.rest.map(function(d){ return '<path d="'+d+'"/>'; }).join("");
    Object.keys(K.eu).forEach(function(c){
      var x = by[c], col = x ? farbe(n>1 ? (x.rank-1)/(n-1) : 0, neutral) : "var(--line)";
      var st = KLEIN[c] && c!=="MT" && x ? ' stroke="'+col+'" stroke-width="3"' : '';
      var d0 = c==="MT" ? MALTA : K.eu[c]; // Malta wäre im Maßstab der Karte unsichtbar, deshalb vergrößert
      paths += '<path class="ek" data-c="'+c+'" d="'+d0+'" fill="'+col+'"'+st+(x?' tabindex="0" role="button" aria-label="'+esc(x.name+": Platz "+x.rank+", "+fw(x.value))+'"':'')+'/>';
    });
    var h = '<div class="card ekarte"><h2>Europakarte'+(typeof infoIcon==="function"?infoIcon('Jedes EU-Land ist nach seinem Platz bei dieser Kennzahl eingefärbt'+(neutral?' (ohne Wertung: dunkler = höherer Platz in der Reihenfolge, nicht „besser“)':' (grün = vorne, rot = hinten)')+'. Ein Tipp auf ein Land zeigt Platz und Wert. Länder außerhalb der EU sind grau. Malta ist zur besseren Sichtbarkeit vergrößert.'):'')+'</h2>'
      + '<svg viewBox="0 0 '+K.W+' '+K.H+'" role="group" aria-label="Europakarte mit den EU-Ländern nach Platz" class="eusvg"><g class="ekr">'+rest+'</g><g>'+paths+'</g></svg>'
      + '<div class="ekl"><span>Platz 1</span><i style="background:linear-gradient(90deg,'+farbe(0,neutral)+','+(neutral?'':farbe(.5,neutral)+',')+farbe(1,neutral)+')"></i><span>Platz '+n+'</span></div>'
      + (function(){ var a=L.slice().sort(function(x,y){ return x.rank-y.rank; }), f=a[0], l=a[a.length-1];
          return '<div class="ekfl"><span>Platz 1: '+esc(f.name)+' <b>'+fw(f.value)+'</b></span><span>Letzter: '+esc(l.name)+' <b>'+fw(l.value)+'</b></span>'
            + (i.eu!=null ? '<span class="eus">EU-Schnitt <b>'+fw(i.eu)+'</b>'+(i.euMittelwert?' <small>(ungewichtet)</small>':'')+'</span>' : '')+'</div>'; })()
      + '<p class="note ekinfo" aria-live="polite"></p></div>';
    return h;
  }
  function wire(card){
    var info = card.querySelector(".ekinfo"), by = {}; i.laender.forEach(function(x){ by[x.code]=x; });
    // Schraffur hervorgehobener Länder (sehr kleine bekommen stattdessen eine Kontur, dort wäre sie nicht zu erkennen) liegt als eigene Ebene über allen Flächen, sonst überdecken die hellen Ränder der Nachbarn sie
    var svg = card.querySelector(".eusvg"), ebene = document.createElementNS("http://www.w3.org/2000/svg","g"), rand = []; ebene.setAttribute("class","ekum"); svg.appendChild(ebene);
    ebene.insertAdjacentHTML("beforebegin", '<defs><pattern id="ekschr" patternUnits="userSpaceOnUse" width="4.5" height="4.5" patternTransform="rotate(45)"><rect width="1.5" height="4.5" fill="#16203a"/></pattern></defs>');
    function umriss(l){ ebene.textContent = ""; l.forEach(function(e,k){ if(l.indexOf(e)!==k) return; var q = document.createElementNS("http://www.w3.org/2000/svg","path"); q.setAttribute("d", e.getAttribute("d")); ebene.appendChild(q); var bb = e.getBBox(); if(Math.max(bb.width,bb.height) < 18) q.setAttribute("class","klein"); }); }
    function zeige(c, start){ var x = by[c]; card.querySelectorAll(".ek.sel").forEach(function(e){ e.classList.remove("sel"); }); var el = card.querySelector('.ek[data-c="'+c+'"]'); if(el && !start){ el.classList.add("sel"); umriss([el].concat(rand)); } info.innerHTML = x ? '<b>'+esc(x.name)+'</b>: Platz '+x.rank+' von '+i.laender.length+', Wert '+fw(x.value)+(window.einhAT&&einhAT(i)?' '+einhAT(i):'') : ''; }
    card.querySelectorAll(".ek").forEach(function(e){ var c=e.getAttribute("data-c"); e.addEventListener("click",function(){ zeige(c); }); e.addEventListener("keydown",function(ev){ if(ev.key==="Enter"||ev.key===" "){ ev.preventDefault(); zeige(c); } }); });
    zeige("AT", true); // Text zu Österreich, ohne Umrandung
    // Erster und letzter Platz: dezent umrandet
    var srt = i.laender.slice().sort(function(x,y){ return x.rank-y.rank; });
    [srt[0], srt[srt.length-1]].forEach(function(m){ var el = card.querySelector('.ek[data-c="'+m.code+'"]'); if(el) rand.push(el); });
    umriss(rand);
  }
  var busy = false;
  var obs = new MutationObserver(function(){ lauf(); });
  // Karten über data-k finden (gesetzt in indikator.html), nicht über den Titel: der ist auf Englisch schon übersetzt
  function art(c){ return c.getAttribute ? c.getAttribute("data-k") : null; }
  function lauf(){
    if(busy) return; busy = true; obs.disconnect();
    try{
      var kids = Array.prototype.slice.call(app.children);
      var main = kids.filter(function(c){ return c.classList && c.classList.contains("card"); })[0];
      if(!main || !main.querySelector("h2")){ return; }
      var alle = kids.filter(function(c){ return art(c)==="alle"; })[0];
      var verlauf = kids.filter(function(c){ return art(c)==="verlauf"; })[0];
      // Karte einmalig einfügen
      if(!app.querySelector(".ekarte") && alle){
        var kh = karte();
        if(kh){ var t = document.createElement("div"); t.innerHTML = kh; var kc = t.firstChild; (istProfi && verlauf ? verlauf.nextSibling : alle).parentNode.insertBefore(kc, istProfi && verlauf ? verlauf.nextSibling : alle); wire(kc); }
      }
      if(!istProfi) return;
      var seit = kids.filter(function(c){ return art(c)==="seit"; })[0];
      var kc2 = app.querySelector(".ekarte");
      var extra = kids.filter(function(c){ return art(c)==="extra"; });
      var hcn = app.querySelector(".profihinw"); var keep = [main, seit, verlauf, kc2, hcn].concat(extra).filter(Boolean);
      var box = app.querySelector(".profi");
      if(!box){ box = document.createElement("section"); box.className = "profi"; box.id = "profi"; box.innerHTML = '<h2 class="profih">Für Profis <small>Daten, Methodik und Quellen im Detail</small></h2>'; app.appendChild(box);
      }
      // Hinweise aus der Hauptkarte in den Profi-Bereich
      if(!app.querySelector(".profihinw")){
        var ps = Array.prototype.slice.call(main.querySelectorAll(":scope > p.note, :scope > p.altdaten, :scope > p.umfr, :scope > .umfr"));
        ps = ps.filter(function(p){ return !/^(Stand|As of):/.test(p.textContent.trim()); });
        if(ps.length){ var hc = document.createElement("div"); hc.className = "card profihinw"; hc.innerHTML = '<h2>Zu dieser Kennzahl</h2>';
          // Kurz und für alle oben: die ersten Hinweise bis ca. 300 Zeichen; längere technische Hinweise bleiben im Profi-Bereich
          var len = 0, rest = []; ps.forEach(function(p, k){ var l = p.textContent.trim().length; if(k===0 || len + l <= 300){ hc.appendChild(p); len += l; } else rest.push(p); });
          app.insertBefore(hc, box);
          if(rest.length){ var hr = document.createElement("div"); hr.className = "card profihinw2"; hr.innerHTML = '<h2>Weitere Hinweise zur Kennzahl</h2>'; rest.forEach(function(p){ hr.appendChild(p); }); box.appendChild(hr); } }
      }
      var idx = kids.indexOf(main);
      kids.forEach(function(c, k){
        if(c===box || keep.indexOf(c)>=0 || k<idx) return;
        box.appendChild(c);
      });
      // Reihenfolge oben: Hauptkarte, Seit Amtsantritt, Verlauf, Karte
      var cur = box;
      [app.querySelector(".profihinw"), seit, verlauf, kc2].filter(Boolean).reverse().forEach(function(c){ if(cur.previousElementSibling!==c) app.insertBefore(c, cur); cur = c; });
    } finally { busy = false; obs.takeRecords(); obs.observe(app,{childList:true}); }
  }
  lauf();
  obs.observe(app,{childList:true});
  window.addEventListener("load", lauf);
})();
