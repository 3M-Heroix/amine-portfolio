/* Portfolio shared UI. No dependencies; loaded before the first paint. */
(function(){
  'use strict';
  var root=document.documentElement, labels={"fr":["Cas d'étude","Reporting & data","Acquisition automatisée","Screening & recrutement","Simulateur","Contact","Langue","Activer le thème clair","Activer le thème sombre","Menu","Le contenu et les paramètres du simulateur sont actuellement disponibles en français."],"en":["Case studies","Reporting & data","Automated acquisition","Screening & recruitment","Simulator","Contact","Language","Switch to light theme","Switch to dark theme","Menu","Simulator content and parameters are currently available in French."],"it":["Casi di studio","Reporting e dati","Acquisizione automatizzata","Screening e selezione","Simulatore","Contatti","Lingua","Attiva tema chiaro","Attiva tema scuro","Menu","I contenuti e i parametri del simulatore sono attualmente disponibili in francese."],"es":["Casos de estudio","Reporting y datos","Captación automatizada","Cribado y selección","Simulador","Contacto","Idioma","Activar tema claro","Activar tema oscuro","Menú","El contenido y los parámetros del simulador están disponibles actualmente en francés."],"ar":["دراسات الحالة","التقارير والبيانات","اكتساب العملاء آلياً","الفرز والتوظيف","المحاكي","تواصل","اللغة","تفعيل المظهر الفاتح","تفعيل المظهر الداكن","القائمة","محتوى المحاكي ومعلماته متاحان حالياً باللغة الفرنسية."]};
  function get(key){try{return localStorage.getItem(key)}catch(e){return null}}
  function save(key,value){try{localStorage.setItem(key,value)}catch(e){}}
  function validTheme(v){return v==='light'||v==='dark'}
  function setTheme(v){root.dataset.theme=validTheme(v)?v:'dark';}
  setTheme(get('site-theme'));
  function init(){
    var menus=[].slice.call(document.querySelectorAll('.case-dropdown,.lang-switch'));
    function trigger(m){return m.querySelector('.case-dropdown-trigger,.lang-trigger')}
    function close(m,focus){var t=trigger(m);m.removeAttribute('data-open');if(t){t.setAttribute('aria-expanded','false');if(focus)t.focus()}}
    function sync(){
      var lang=labels[root.lang]?root.lang:'fr', l=labels[lang], light=root.dataset.theme==='light';
      document.querySelectorAll('.theme-toggle').forEach(function(b){b.setAttribute('aria-pressed',String(light));b.setAttribute('aria-label',l[light?8:7]);b.title=l[light?8:7]});
      document.querySelectorAll('.lang-trigger').forEach(function(b){b.setAttribute('aria-label',l[6]);var c=b.querySelector('.lang-current');if(c)c.textContent=lang.toUpperCase()});
      document.querySelectorAll('.lang-btn').forEach(function(b){var on=b.dataset.lang===lang;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
      document.querySelectorAll('[data-shared-label]').forEach(function(n){n.textContent=l[Number(n.dataset.sharedLabel)]});
      var note=document.getElementById('sim-language-note');if(note){note.hidden=lang==='fr';note.textContent=l[10];note.lang=lang;note.dir=lang==='ar'?'rtl':'ltr'}
      var partial=document.getElementById('partial-language-note');if(partial){partial.hidden=lang==='fr';partial.textContent=({"fr":"Certains passages sont actuellement disponibles en français.","en":"Some passages are currently available in French.","it":"Alcuni passaggi sono attualmente disponibili in francese.","es":"Algunos pasajes están disponibles actualmente en francés.","ar":"بعض المقاطع متاحة حالياً باللغة الفرنسية."})[lang];partial.lang=lang;partial.dir=lang==='ar'?'rtl':'ltr'}
    }
    menus.forEach(function(m){
      var t=trigger(m);if(!t)return;
      t.addEventListener('click',function(e){e.stopPropagation();var open=m.getAttribute('data-open')==='true';menus.forEach(function(x){close(x,false)});if(!open){m.setAttribute('data-open','true');t.setAttribute('aria-expanded','true')}});
      m.querySelectorAll('a,.lang-btn').forEach(function(n){n.addEventListener('click',function(){close(m,false);sync()})});
    });
    document.addEventListener('click',function(e){menus.forEach(function(m){if(!m.contains(e.target))close(m,false)})});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'){var opened=menus.filter(function(m){return m.getAttribute('data-open')==='true'});opened.forEach(function(m){close(m,true)});if(!opened.length){['nav-check','stack-nav-check'].forEach(function(id){var c=document.getElementById(id);if(c)c.checked=false})}}});
    document.querySelectorAll('.theme-toggle').forEach(function(b){b.addEventListener('click',function(){setTheme(root.dataset.theme==='light'?'dark':'light');save('site-theme',root.dataset.theme);sync()})});
    window.addEventListener('storage',function(e){if(e.key==='site-theme'){setTheme(e.newValue);sync()}});
    if(window.MutationObserver)new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['lang','data-theme']});
    sync();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
