/* Zurück zur Startseite oder zu den Bundesländern: Die Seite sieht wieder so aus, wie man sie verlassen hat (aufgeklappte Abschnitte, Auswahl, Scrollhöhe).
   Gilt für die Zurück-Taste, den Link „← Überblick“ und das automatische Neuladen bei neuen Daten. Gespeichert nur in diesem Tab (sessionStorage). */
(function(){
  var K = "zustand:" + location.pathname.replace(/\/$/, "/index.html") + location.search, AUS = "#raetsel,#sichtbox,#oben,#sichtband,.sichtteaser,.sicht";
  try{ history.scrollRestoration = "manual"; }catch(e){}
  var kurz = function(t){ return (t||"").replace(/[\d.,=±+−–▾▴▼▲]+/g,"").replace(/\s+/g," ").trim().slice(0,45); };
  function name(e){ if(e.id) return "#"+e.id; if(e.dataset.code) return "c:"+e.dataset.code; if(e.dataset.bg) return "b:"+e.dataset.bg; if(e.dataset.z) return "z:"+e.dataset.z; if(e.dataset.g) return "g:"+e.dataset.g;
    if(e.classList.contains("mehrbtn") || e.classList.contains("vbtn")) return e.className.split(" ")[0]; var s = e.tagName==="DETAILS" ? e.querySelector("summary") : e.querySelector(".n"), b = s && s.querySelector("b,h2,h3,h4,span"); return e.tagName.charAt(0)+":"+kurz((b||s||e).textContent); }
  function pfad(e){ var o = []; for(var p = e; p && p !== document.body; p = p.parentElement) if(p===e || p.matches("details,li.klick,li.bgk,section[data-g]")) o.unshift(name(p)); return o.join(" > "); }
  var AUF = 'li.klick[aria-expanded],li.bgk[aria-expanded],button.mehrbtn[aria-expanded],button.vbtn[aria-expanded],button.zbtn[aria-expanded],.gz[aria-expanded]';
  var liste = function(q){ return [].slice.call(document.querySelectorAll(q)).filter(function(e){ return !e.closest(AUS); }); };
  // gleich benannte Abschnitte werden durchnummeriert
  function mitPfad(q){ var z = {}; return liste(q).map(function(e){ var p = pfad(e); z[p] = (z[p]||0)+1; return { e:e, p:p+(z[p]>1 ? " ~"+z[p] : "") }; }); }
  function sichere(){ try{
    var s = { t:Date.now(), y:Math.round(window.scrollY), d:{}, x:[], f:{} }; mitPfad("details").forEach(function(x){ s.d[x.p] = x.e.open ? 1 : 0; });
    mitPfad(AUF).forEach(function(x){ if(x.e.getAttribute("aria-expanded")==="true") s.x.push(x.p); });
    ["fg","fw","fzu","fz","svl0","svl","kmind"].forEach(function(id){ var e = document.getElementById(id); if(e) s.f[id] = e.value; });
    var b = document.querySelector(".avgbasis button.on"), a = document.querySelector("#durchschnittsranking"); if(b) s.b = b.getAttribute("data-ab"); if(a && a.classList.contains("alle")) s.alle = 1;
    sessionStorage.setItem(K, JSON.stringify(s)); }catch(e){} }
  window.addEventListener("pagehide", sichere);
  document.addEventListener("click", function(e){ if(e.target.closest && e.target.closest("a[href]")) sichere(); }, true);
  var s = null, art = (performance.getEntriesByType("navigation")[0]||{}).type, zur = null;
  try{ s = JSON.parse(sessionStorage.getItem(K)||"null"); zur = sessionStorage.getItem("zurueck"); sessionStorage.removeItem("zurueck"); }catch(e){}
  if(!s || Date.now()-s.t > 6*36e5 || location.hash || !(art==="back_forward" || art==="reload" || (zur && Date.now()-zur < 15000))) return;
  function stelleHer(){
    // Auswahlfelder und Ansichten zuerst, dann von außen nach innen aufklappen (manches entsteht erst beim Aufklappen)
    Object.keys(s.f).forEach(function(id){ var e = document.getElementById(id); if(e && e.value !== s.f[id] && [].some.call(e.options, function(o){ return o.value===s.f[id]; })){ e.value = s.f[id]; e.dispatchEvent(new Event("change",{bubbles:true})); } });
    var b = s.b && document.querySelector('.avgbasis button[data-ab="'+s.b+'"]:not(.on)'); if(b) b.click();
    var a = document.getElementById("durchschnittsranking"), ab = a && a.querySelector(".avgalle button"); if(s.alle && ab && !a.classList.contains("alle")) ab.click();
    for(var r = 0; r < 4; r++){ var neu = 0;
      mitPfad("details").forEach(function(x){ var e = x.e, k = s.d[x.p]; if(k != null && !!k !== e.open){ e.open = !!k; neu++; } });
      s.x.slice().forEach(function(p){ mitPfad(AUF).some(function(x){ if(x.p!==p) return false; if(x.e.getAttribute("aria-expanded")==="true") return true; x.e.click(); neu++; return true; }); });
      if(!neu) break; } }
  var ende = false; ["wheel","touchstart","keydown","mousedown"].forEach(function(n){ window.addEventListener(n, function(){ ende = true; }, {passive:true, once:true}); }); // wer schon selbst scrollt, wird nicht zurückgeholt
  var los = function(){ try{ stelleHer(); }catch(e){} [0,60,200,500,1000].forEach(function(ms){ setTimeout(function(){ if(!ende) window.scrollTo({top:s.y, behavior:"instant"}); }, ms); }); };
  if(document.readyState === "complete") los(); else window.addEventListener("load", los);
})();
