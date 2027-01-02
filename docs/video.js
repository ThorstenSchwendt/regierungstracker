// Erklärvideo in einem Fenster über der Seite: Ein Tipp startet es sofort mit Ton (play() muss direkt im Tipp aufgerufen werden, sonst blockiert der Browser).
// Klappt das nicht (am iPhone hat Safari das Video auf der großen Startseite einmal abgelehnt), öffnet sich die schlichte Seite video.html.
// Aufruf: videoAuf("kurz"|"detail"|"bl"|"gesetze") oder ein Knopf mit data-video="…". Bei neuen Videodateien STAND hier, in video.html und VSTAND in index.html erhöhen.
(function(){
  var STAND="7", KAP=[[0,"Einführung","Introduction"],[47.5,"Die Startseite","The start page"],[111.5,"Bewegungen, Stärken, Schwächen","Movements, strengths, weaknesses"],[142.9,"Durchschnittsranking","Average ranking"],[219.6,"Kennzahlen","Indicators"],[314,"Meine Sicht","My view"],[378.1,"Bundesländer","Federal states"],[408.7,"Beschlüsse","Decisions"],[432.4,"Methodik und Quellen","Methodology and sources"]];
  var CSS='#vf{position:fixed;inset:0;z-index:9999;background:#0b1020;color:#eef2ff;overflow:auto;padding:10px max(14px,env(safe-area-inset-left)) 24px;font-size:16px}#vf .o{display:flex;gap:8px;align-items:center;margin:0 auto 10px;max-width:1100px}#vf button{font:inherit;font-size:.9rem;color:#eef2ff;border:1px solid #33406e;border-radius:999px;background:#141c36;padding:8px 13px;min-height:40px;cursor:pointer}#vf .zu{margin-right:auto}#vf button.on{background:#2f4a94;border-color:#93acff}'
    +'#vf video{display:block;margin:0 auto;background:#000 center/cover no-repeat;border-radius:12px;width:min(100%,calc((100vh - 90px)*16/9));aspect-ratio:16/9}#vf video.h{width:min(100%,calc((100vh - 90px)*9/16));aspect-ratio:9/16}@supports(height:100dvh){#vf video{width:min(100%,calc((100dvh - 90px)*16/9))}#vf video.h{width:min(100%,calc((100dvh - 90px)*9/16))}}#vf .k{display:flex;flex-wrap:wrap;gap:7px;margin:12px auto 0;max-width:1100px}';
  var f=null, fokus=null, v=null, y=0;
  function en(){ try{ return localStorage.getItem("lang")==="en"; }catch(e){ return false; } }
  // Untertitel: auf Deutsch aus (über die Bedienleiste einschaltbar), in der englischen Fassung an
  window.videoSpuren=function(x, e){ var setze=function(){ for(var i=0;i<x.textTracks.length;i++) x.textTracks[i].mode=(e&&x.textTracks[i].language==="en")?"showing":"disabled"; }; setze(); x.addEventListener("loadedmetadata",setze,{once:true}); x.addEventListener("playing",function(){ setze(); setTimeout(setze,60); },{once:true}); };
  function spiele(wahl){
    var e=en(), hoch=window.matchMedia("(orientation:portrait)").matches, k=wahl==="detail"?"":"-"+wahl, datei="erklaervideo"+k+(hoch?"-mobil":""), q="?v="+STAND;
    if(v){ v.pause(); v.remove(); } var x=v=document.createElement("video"), laeuft=false; if(hoch) x.className="h"; x.playsInline=true; x.setAttribute("playsinline",""); x.style.backgroundImage="url("+datei+"-poster.jpg"+q+")"; x.src=datei+".mp4"+q;
    f.querySelector(".v").appendChild(x);
    var ersatz=function(){ if(x!==v||laeuft) return; location.href="video.html?v="+wahl; };
    x.addEventListener("error",ersatz);
    x.addEventListener("playing",function(){ if(laeuft) return; laeuft=true; x.controls=true;
      (e?[["en","English"]]:[["de","Deutsch"],["en","English"]]).forEach(function(l){ var t=document.createElement("track"); t.kind="subtitles"; t.srclang=l[0]; t.label=l[1]; t.src="untertitel"+k+"-"+l[0]+".vtt"+q; x.appendChild(t); }); window.videoSpuren(x,e); });
    var p=x.play(); if(p&&p.catch) p.catch(function(err){ if(x!==v||laeuft) return; if(err&&err.name==="NotAllowedError") x.controls=true; else if(!err||err.name!=="AbortError") ersatz(); });
    f.querySelectorAll("[data-w]").forEach(function(b){ b.classList.toggle("on",b.dataset.w===wahl); });
    var kb=f.querySelector(".k"); kb.hidden=wahl!=="detail"; kb.style.display=kb.hidden?"none":"";
  }
  function zu(ausVerlauf){ if(!f) return; if(v){ v.pause(); v.removeAttribute("src"); v.load(); v=null; } f.remove(); f=null; document.documentElement.style.overflow=""; window.scrollTo({top:y,behavior:"instant"}); if(fokus) fokus.focus({preventScroll:true}); if(!ausVerlauf && history.state && history.state.video) history.back(); }
  window.videoAuf=function(wahl){ if(f) return; var e=en(), eigen=wahl==="bl"||wahl==="gesetze"; fokus=document.activeElement; y=window.scrollY;
    if(!document.getElementById("vfcss")){ var s=document.createElement("style"); s.id="vfcss"; s.textContent=CSS; document.head.appendChild(s); }
    f=document.createElement("div"); f.id="vf"; f.setAttribute("role","dialog"); f.setAttribute("aria-modal","true"); f.setAttribute("aria-label",e?"Explainer video":"Erklärvideo");
    f.innerHTML='<div class="o"><button type="button" class="zu">✕ '+(e?"Close":"Schließen")+'</button>'+(eigen?'<button type="button" data-w="detail">'+(e?"Full video":"Ganzes Video")+'</button>':'<button type="button" data-w="kurz">'+(e?"In brief":"Kurz")+'</button><button type="button" data-w="detail">'+(e?"In detail":"Im Detail")+'</button>')+'</div><div class="v"></div><div class="k">'+KAP.map(function(z){ return '<button type="button" data-z="'+z[0]+'">'+z[e?2:1]+'</button>'; }).join("")+'</div>';
    document.body.appendChild(f); document.documentElement.style.overflow="hidden"; spiele(wahl); f.querySelector(".zu").focus({preventScroll:true});
    try{ history.pushState({video:1},""); }catch(x){}
    f.addEventListener("click",function(ev){ var b=ev.target.closest("button"); if(!b) return; if(b.classList.contains("zu")) zu(); else if(b.dataset.w) spiele(b.dataset.w); else if(b.dataset.z&&v){ v.currentTime=+b.dataset.z; v.play(); f.scrollTo(0,0); } }); };
  window.addEventListener("popstate",function(){ zu(true); });
  document.addEventListener("keydown",function(e){ if(!f) return; if(e.key==="Escape") zu(); else if(e.key==="Tab"){ var L=[].filter.call(f.querySelectorAll("button,video"),function(b){ return b.offsetParent; }), a=L.indexOf(document.activeElement); if(e.shiftKey&&a<=0){ e.preventDefault(); L[L.length-1].focus(); } else if(!e.shiftKey&&a===L.length-1){ e.preventDefault(); L[0].focus(); } } });
  document.addEventListener("click",function(e){ var b=e.target.closest&&e.target.closest("[data-video]"); if(b) window.videoAuf(b.getAttribute("data-video")); });
  // Knopf für die Seiten Bundesländer und Beschlüsse
  window.videoKnopf=function(wahl, sek){ var e=en(); return '<button type="button" class="qstart vstart" data-video="'+wahl+'" title="Video, '+sek+(e?" seconds":" Sekunden")+'"><svg class="qc" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg><span class="qt">'+(e?"In brief":"Kurz erklärt")+'</span></button>'; };
})();
