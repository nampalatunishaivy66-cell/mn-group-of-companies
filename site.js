(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu
  var mb = document.querySelector('.menu-btn'), nav = document.querySelector('nav.main');
  if(mb && nav){
    mb.addEventListener('click', function(){
      var open = nav.classList.toggle('open');
      mb.setAttribute('aria-expanded', String(open));
      mb.textContent = open ? 'Close' : 'Menu';
    });
  }

  // Videos: background and inline videos play only while on screen; none autoplay for reduced motion.
  var vids = document.querySelectorAll('video[data-bg], video[data-lazy]');
  vids.forEach(function(v){ if(reduce){ v.removeAttribute('autoplay'); v.pause(); } });
  if('IntersectionObserver' in window && !reduce){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        var v = e.target;
        if(e.isIntersecting){ var p = v.play(); if(p && p.catch) p.catch(function(){}); }
        else v.pause();
      });
    },{threshold:.25});
    vids.forEach(function(v){ io.observe(v); });
  }

  // Sound toggles: <button data-sound="videoId">
  document.querySelectorAll('[data-sound]').forEach(function(b){
    var s = document.getElementById(b.getAttribute('data-sound'));
    if(!s) return;
    b.addEventListener('click', function(){
      s.muted = !s.muted;
      b.textContent = s.muted ? 'Turn sound on' : 'Turn sound off';
      b.setAttribute('aria-pressed', String(!s.muted));
      if(!s.muted){ var p = s.play(); if(p && p.catch) p.catch(function(){}); }
    });
  });

  // Video lightbox for tiles: <button class="vtile" data-video="x.mp4">
  var lb = document.querySelector('.lb');
  if(lb){
    var lv = lb.querySelector('video'), close = lb.querySelector('button'), last = null;
    function shut(){ lv.pause(); lv.removeAttribute('src'); lv.load(); lb.classList.remove('open'); if(last) last.focus(); }
    document.querySelectorAll('[data-video]').forEach(function(t){
      t.addEventListener('click', function(){
        last = t;
        lv.src = t.getAttribute('data-video');
        lb.classList.add('open');
        close.focus();
        var p = lv.play(); if(p && p.catch) p.catch(function(){});
      });
    });
    close.addEventListener('click', shut);
    lb.addEventListener('click', function(e){ if(e.target === lb) shut(); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && lb.classList.contains('open')) shut(); });
  }

  // Project filters
  var fbtns = document.querySelectorAll('[data-filter]');
  fbtns.forEach(function(b){
    b.addEventListener('click', function(){
      var f = b.getAttribute('data-filter');
      fbtns.forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); });
      document.querySelectorAll('[data-cat]').forEach(function(t){
        t.hidden = !(f === 'all' || t.getAttribute('data-cat') === f);
      });
    });
  });

  // Tabs (commitments)
  document.querySelectorAll('[role=tablist]').forEach(function(list){
    var tabs = list.querySelectorAll('[role=tab]');
    function pick(t){
      tabs.forEach(function(x){
        var on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
    }
    tabs.forEach(function(t, i){
      t.addEventListener('click', function(){ pick(t); });
      t.addEventListener('keydown', function(e){
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if(!d) return;
        var n = tabs[(i + d + tabs.length) % tabs.length]; pick(n); n.focus();
      });
    });
  });

  // WhatsApp quote form: builds the wa.me link as the visitor types.
  var SERVICES = {
    construction: ['4-inch hollow blocks','5-inch hollow blocks','6-inch hollow blocks','9-inch hollow blocks','6-inch solid blocks','9-inch solid blocks','Paving blocks (pavers)','Kerbstones','On-site block production','Custom concrete solution'],
    cleaning: ['Post-construction cleaning','Home cleaning','Office cleaning','Garbage management','Compound maintenance','Car wash']
  };
  var form = document.querySelector('form.q');
  if(form){
    var nm = form.querySelector('[name=nm]'), sv = form.querySelector('[name=sv]'),
        qt = form.querySelector('[name=qt]'), loc = form.querySelector('[name=loc]'),
        to = form.querySelector('[name=to]'), a = form.querySelector('.send'),
        divs = form.querySelectorAll('[name=div]'), preview = form.querySelector('.preview');
    function division(){ var d = 'construction'; divs.forEach(function(r){ if(r.checked) d = r.value; }); return d; }
    function fill(){
      var d = division(), keep = sv.value;
      sv.innerHTML = '';
      SERVICES[d].forEach(function(s){ var o = document.createElement('option'); o.textContent = s; sv.appendChild(o); });
      if(SERVICES[d].indexOf(keep) > -1) sv.value = keep;
      form.classList.toggle('pe', d === 'cleaning');
    }
    function upd(){
      var d = division();
      var t = 'Hello ' + (d === 'cleaning' ? 'MN Cleaning Services' : 'Hood Concretes') + ', I would like a quote.' +
        '\nName: ' + (nm.value.trim() || '-') +
        '\nService: ' + sv.value +
        '\nQuantity / size: ' + (qt.value.trim() || '-') +
        (loc ? '\nLocation: ' + (loc.value.trim() || '-') : '');
      a.href = 'https://wa.me/' + to.value + '?text=' + encodeURIComponent(t);
      if(preview) preview.textContent = t;
    }
    var start = new URLSearchParams(location.search).get('d') || (location.hash === '#cleaning' ? 'cleaning' : null);
    if(start) divs.forEach(function(r){ r.checked = r.value === start; });
    divs.forEach(function(r){ r.addEventListener('change', function(){ fill(); upd(); }); });
    [nm,sv,qt,loc,to].forEach(function(el){ if(el){ el.addEventListener('input', upd); el.addEventListener('change', upd); } });
    form.addEventListener('submit', function(e){ e.preventDefault(); });
    fill(); upd();
  }
})();
