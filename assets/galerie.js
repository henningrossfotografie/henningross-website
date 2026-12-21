(function(){
  // Raster: Zeilen gleicher Hoehe ueber die volle Breite, gleiche Abstaende in jeder Fensterbreite
  var raster=document.querySelector('.raster'), modus=null;
  // Zeilen so aufteilen, dass jede Zeile die volle Breite fuellt und alle Zeilen moeglichst gleich hoch sind.
  // Die Breiten werden als Anteile gesetzt: Das Raster skaliert danach stufenlos mit dem Fenster, ohne umzubrechen.
  function ordnen(){
    if(!raster||!raster.offsetParent||raster.classList.contains('frei')) return;   // freie Anordnung regelt das CSS
    var W=raster.clientWidth, schmal=W<600;
    // Zielhoehe einer Zeile: 35 % der Breite, mindestens ca. 340 px; Zeilen unter 280 px Hoehe werden vermieden. Wird das Fenster schmaler, rutschen Bilder in die naechste Zeile.
    var ziel=Math.round(Math.max(0.35,340/W)*200)/200, maxN=5, mind=Math.min(280,0.45*W)/W;
    if(modus===ziel+'|'+schmal) return; modus=ziel+'|'+schmal;
    var k=[].slice.call(raster.children), ar=k.map(function(el){return parseFloat(el.dataset.ar)||1.5;}), n=k.length;
    var kosten=[0], schnitt=[0];
    for(var j=1;j<=n;j++){ kosten[j]=Infinity; var sum=0;
      for(var i=j-1;i>=0&&j-i<=maxN;i--){ sum+=ar[i]; var d=1/sum-ziel, c=kosten[i]+d*d*(d>0?1:2.2)+(1/sum<mind?5+(mind-1/sum)*20:0);
        if(c<kosten[j]){kosten[j]=c; schnitt[j]=i;} } }
    var zeilen=[], e=n; while(e>0){ zeilen.unshift([schnitt[e],e]); e=schnitt[e]; }
    zeilen.forEach(function(z){ var sum=0,i; for(i=z[0];i<z[1];i++) sum+=ar[i]; var m=z[1]-z[0], f=(n===1&&!schmal)?Math.min(1,0.5*sum):1;
      for(i=z[0];i<z[1];i++){ var el=k[i];
        el.style.flex='0 0 calc((100% - '+(m-1)+' * var(--abstand)) * '+(f*ar[i]/sum).toFixed(6)+' - 0.02px)';
        el.style.aspectRatio=String(ar[i]); el.style.height='auto'; } });
  }
  if(raster){ ordnen(); window.addEventListener('resize',ordnen); window.addEventListener('load',ordnen); }
  // Einzelbild-Ansicht einer Galerie
  var e=document.querySelector('.einzel');
  if(e){
    var bilder=[].slice.call(document.querySelectorAll('.uebersicht .kachel img')), gross=e.querySelector('.buehne img'), z=e.querySelector('.zaehler'), i=0;
    function zeig(){
      var m=/^#bild-(\d+)$/.exec(location.hash);
      if(!m){ document.documentElement.classList.remove('vollbild-an'); document.body.classList.remove('einzelansicht'); e.hidden=true; modus=null; ordnen(); return; }
      i=(parseInt(m[1],10)-1+bilder.length)%bilder.length; var q=bilder[i];
      gross.removeAttribute('srcset'); gross.src='';
      if(q.srcset){ gross.sizes='100vw'; gross.srcset=q.srcset; }
      gross.src=q.currentSrc||q.src; gross.alt=q.alt; gross.style.maxWidth='min(100%,'+q.getAttribute('width')+'px)';
      z.textContent=(i+1)+' of '+bilder.length;
      document.body.classList.add('einzelansicht'); e.hidden=false; window.scrollTo(0,0); if(e.classList.contains('vollbild')){ e.style.background=getComputedStyle(document.body).backgroundColor; gross.style.maxWidth=''; document.documentElement.classList.add('vollbild-an'); }
    }
    function geh(d){ location.replace('#bild-'+(((i+d+bilder.length)%bilder.length)+1)); zeig(); }
    e.querySelector('.vor').onclick=function(){geh(1)}; e.querySelector('.zurueck').onclick=function(){geh(-1)}; var mi=e.querySelector('.mitte'); if(mi) mi.onclick=function(){ location.hash=''; };
    // Wischen auf dem Handy: nach links = naechstes Bild, nach rechts = vorheriges Bild
    var tx=null, ty=0;
    e.addEventListener('touchstart',function(ev){ if(ev.touches.length!==1){tx=null;return;} tx=ev.touches[0].clientX; ty=ev.touches[0].clientY; },{passive:true});
    e.addEventListener('touchmove',function(ev){ if(tx===null)return; var dx=ev.touches[0].clientX-tx, dy=ev.touches[0].clientY-ty; if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)) ev.preventDefault(); },{passive:false});   // verhindert, dass der Browser die Wischbewegung als 'Zurueck' deutet
    e.addEventListener('touchend',function(ev){ if(tx===null||e.hidden)return; var dx=ev.changedTouches[0].clientX-tx, dy=ev.changedTouches[0].clientY-ty; tx=null;
      if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3){ ev.preventDefault(); geh(dx<0?1:-1); } },{passive:false});
    document.addEventListener('keydown',function(ev){ if(e.hidden)return; if(ev.key==='ArrowRight')geh(1); if(ev.key==='ArrowLeft')geh(-1); if(ev.key==='Escape')location.hash=''; });
    // Vollbild-Ansicht wie auf der alten photofolio-Seite: gruener Mauszeiger, links Pfeil zurueck, rechts Pfeil vor, in der Mitte vier Kaestchen = zurueck zur Galerie-Uebersicht
    var pf=e.querySelector('.pfeil');
    if(pf){
      e.addEventListener('mousemove',function(ev){ var x=ev.clientX/innerWidth, zone=x<1/3?'links':(x>2/3?'rechts':'mitte'); pf.dataset.zone=zone; pf.style.transform='translate('+(ev.clientX-20)+'px,'+(ev.clientY-20)+'px)'; pf.classList.add('an'); });
      e.addEventListener('mouseleave',function(){ pf.classList.remove('an'); });
    }
    window.addEventListener('hashchange',zeig); zeig();
  }
})();

/* Bildschutz: Rechtsklick und Ziehen auf Bildern unterbinden */
(function(){
  function aufBild(e){var t=e.target;return t&&(t.tagName==='IMG'||t.tagName==='PICTURE'||(t.closest&&t.closest('picture,.kachel,.auftakt,.vollbild')));}
  document.addEventListener('contextmenu',function(e){if(aufBild(e))e.preventDefault();});
  document.addEventListener('dragstart',function(e){if(aufBild(e))e.preventDefault();});
})();
