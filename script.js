(function(){
  var works = window.WORKS || [];
  var grid = document.getElementById('grid');
  var filters = document.getElementById('filters');
  var modal = document.getElementById('modal');
  var inner = document.getElementById('modal-inner');
  var mtitle = document.getElementById('modal-title');
  var count = document.getElementById('count');
  document.getElementById('year').textContent = new Date().getFullYear();

  function clock(){
    var d = new Date();
    document.getElementById('clock').textContent =
      ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);
  }
  clock(); setInterval(clock, 15000);

  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

  function render(cat){
    grid.innerHTML = '';
    var n = 0;
    works.forEach(function(w){
      if(cat !== 'All' && [].concat(w.category).indexOf(cat) < 0) return;
      n++;
      var a = document.createElement('a');
      a.className = 'card'; a.href = '#munkak';
      var media = w.image
        ? '<img src="'+esc(w.image)+'" alt="'+esc(w.title)+'" loading="lazy">'
        : '<div class="ph" style="--c1:'+esc(w.c1||'#222')+';--c2:'+esc(w.c2||'#000')+'"></div>';
      a.innerHTML = '<div class="thumb">'+media+'</div><h3>'+esc(w.title)+'</h3>'+
        '<div class="info"><span>'+esc(w.role)+'</span><span>'+esc(w.year)+'</span></div>';
      a.addEventListener('click', function(e){e.preventDefault(); open(w);});
      grid.appendChild(a);
    });
    count.textContent = n + (n === 1 ? ' ITEM' : ' ITEMS');
  }

  var used = [];
  works.forEach(function(w){ [].concat(w.category).forEach(function(k){ if(used.indexOf(k) < 0) used.push(k); }); });
  var cats = ['All'];
  (window.CATEGORIES || []).concat(used).forEach(function(k){ if(used.indexOf(k) >= 0 && cats.indexOf(k) < 0) cats.push(k); }); // csak a használt kategóriák, a megadott sorrendben
  cats.forEach(function(c,i){
    var b = document.createElement('button');
    var m = document.createElement('span'); m.className = 'm'; m.textContent = c; b.appendChild(m);
    if(i===0) b.className = 'on';
    b.addEventListener('click', function(){
      Array.prototype.forEach.call(filters.children,function(x){x.classList.remove('on')});
      b.classList.add('on'); render(c);
    });
    filters.appendChild(b);
  });

  function credits(w){
    if(!w.credits) return '';
    var h = '<dl class="credits">';
    w.credits.forEach(function(c){ h += '<dt>'+esc(c[0])+'</dt><dd>'+esc(c[1])+'</dd>'; });
    h += '</dl>';
    if(w.note) h += '<p class="note">'+esc(w.note)+'</p>';
    return h;
  }

  function open(w){
    var body = w.video
      ? '<iframe src="'+esc(w.video)+'" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>'
      : 'VIDEO COMING SOON';
    mtitle.textContent = '▶ ' + w.title;
    inner.innerHTML = '<div class="frame">'+body+'</div><div class="meta">'+esc(w.role)+(w.year ? ' · '+esc(w.year) : '')+'</div>'+credits(w);
    modal.hidden = false; document.body.style.overflow = 'hidden';
  }
  function close(){ modal.hidden = true; inner.innerHTML = ''; document.body.style.overflow = ''; }
  document.getElementById('close').addEventListener('click', close);
  modal.addEventListener('click', function(e){ if(e.target === modal) close(); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') close(); });

  render('All');
})();

/* ABLAKKEZELŐ: húzás, kicsinyítés, nagyítás, bezárás, tálca */
(function(){
  var wins = {}, tasks = {}, order = [], Z0 = 10;
  document.querySelectorAll('.win:not(.modal-win)').forEach(function(w){
    if(w.id){ wins[w.id] = w; order.push(w); w._x = 0; w._y = 0; }
  });
  document.querySelectorAll('.task').forEach(function(t){
    var id = (t.getAttribute('href')||'').slice(1);
    if(wins[id]) tasks[id] = t;
  });
  if(wins.hero){ order = order.filter(function(w){return w !== wins.hero}); order.push(wins.hero); }

  function refresh(){
    var top = null;
    for(var i=order.length-1;i>=0;i--){ if(!order[i].classList.contains('hidden')){ top = order[i]; break; } }
    order.forEach(function(w,i){
      w.style.zIndex = Z0 + i;
      w.classList.toggle('focus', w === top);
      if(tasks[w.id]) tasks[w.id].classList.toggle('on', w === top);
    });
  }
  function focus(w){
    if(order[order.length-1] !== w){ order = order.filter(function(x){return x !== w}); order.push(w); }
    refresh();
  }
  function show(w, scroll){
    w.classList.remove('hidden'); focus(w);
    if(scroll && !w.classList.contains('max')) w.scrollIntoView({behavior:'smooth', block:'start'});
  }
  function place(w){ w.style.transform = 'translate('+w._x+'px,'+w._y+'px)'; }
  function minimize(w){ w.classList.add('hidden'); refresh(); }
  function close(w){ w.classList.remove('max'); w._x = 0; w._y = 0; place(w); minimize(w); }
  function toggleMax(w){ w.classList.toggle('max'); focus(w); }

  var acts = ['min','max','close'], labels = ['Minimize','Maximize','Close'];
  Object.keys(wins).forEach(function(id){
    var w = wins[id];
    var btns = w.querySelectorAll('.btns i');
    Array.prototype.forEach.call(btns, function(b,i){
      b.setAttribute('role','button'); b.setAttribute('aria-label', labels[i]); b.dataset.act = acts[i];
    });
    w.addEventListener('pointerdown', function(){ if(!w.classList.contains('hidden')) focus(w); });
    var bar = w.querySelector('.titlebar');
    bar.addEventListener('click', function(e){
      var b = e.target.closest('[data-act]'); if(!b) return;
      if(b.dataset.act === 'min') minimize(w);
      else if(b.dataset.act === 'max') toggleMax(w);
      else close(w);
    });
    bar.addEventListener('dblclick', function(e){ if(!e.target.closest('.btns')) toggleMax(w); });
    bar.addEventListener('pointerdown', function(e){
      if(e.target.closest('.btns') || w.classList.contains('max') || window.innerWidth <= 760 || e.button > 0) return;
      var sx = e.clientX, sy = e.clientY, ox = w._x, oy = w._y, r = w.getBoundingClientRect();
      try{ bar.setPointerCapture(e.pointerId); }catch(_){}
      function move(ev){
        var dx = ev.clientX - sx, dy = ev.clientY - sy;
        dx = Math.max(80-(r.left+r.width), Math.min(window.innerWidth-80-r.left, dx));
        dy = Math.max(-r.top, Math.min(window.innerHeight-90-r.top, dy));
        w._x = ox+dx; w._y = oy+dy; place(w);
      }
      function up(){ bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); bar.removeEventListener('pointercancel', up); }
      bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
      e.preventDefault();
    });
  });

  /* tálca gombok: váltás megjelenítés / kicsinyítés között */
  Object.keys(tasks).forEach(function(id){
    tasks[id].addEventListener('click', function(e){
      e.preventDefault();
      var w = wins[id];
      if(w.classList.contains('hidden')) show(w, true);
      else if(w.classList.contains('focus')) minimize(w);
      else show(w, true);
    });
  });

  /* menü- és egyéb linkek: ha az ablak el van rejtve, előhozza */
  document.addEventListener('click', function(e){
    if(e.defaultPrevented) return;
    var a = e.target.closest('a[href^="#"]'); if(!a) return;
    var id = a.getAttribute('href').slice(1);
    if(id === 'top'){
      e.preventDefault();
      Object.keys(wins).forEach(function(k){ wins[k].classList.remove('hidden','max'); });
      if(wins.hero) focus(wins.hero); else refresh();
      window.scrollTo({top:0, behavior:'smooth'}); return;
    }
    if(wins[id]){ e.preventDefault(); show(wins[id], true); }
  });

  refresh();
})();

/* SHOWREEL: háttérvideó + teljes lejátszó a gombra */
(function(){
  var show = document.getElementById('bgshow');
  if(show){
    var files = ['015','016','019','020','022','024','025','026','027','033','037','052','y02','y04','y07','y08','y09','y10','y11','y12','y13'];
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
               (navigator.connection && navigator.connection.saveData);
    for(var k = files.length - 1; k > 0; k--){ var j = Math.floor(Math.random() * (k + 1)), tmp = files[k]; files[k] = files[j]; files[j] = tmp; } // shuffle
    var cv = document.createElement('canvas'), ctx = cv.getContext('2d'), off = document.createElement('canvas'), octx = off.getContext('2d');
    show.appendChild(cv);
    var imgs = files.map(function(n){ var im = new Image(); im.src = 'stills/' + (n.charAt(0) === 'y' ? '' : 's') + n + '.jpg'; return im; });
    var cur = 0, W = 0, H = 0, CELL = 18, busy = false;
    function cover(c, im){
      var r = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * r, h = im.naturalHeight * r;
      c.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
    }
    function size(){
      W = cv.width = off.width = show.clientWidth; H = cv.height = off.height = show.clientHeight;
      if(imgs[cur].complete && imgs[cur].naturalWidth) cover(ctx, imgs[cur]);
    }
    window.addEventListener('resize', size);
    imgs[0].onload = size; size();
    function next(){
      var nx = (cur + 1) % imgs.length, im = imgs[nx];
      if(busy || !(im.complete && im.naturalWidth)) return;
      cover(octx, im);
      var cols = Math.ceil(W / CELL), rows = Math.ceil(H / CELL), T = 650, t0 = performance.now(), cells = [];
      for(var y = 0; y < rows; y++) for(var x = 0; x < cols; x++) cells.push({x: x, y: y, at: (y / rows) * 0.7 + Math.random() * 0.3, d: false});
      busy = true;
      (function step(now){
        var p = Math.min(1, (now - t0) / T);
        cells.forEach(function(c){ if(!c.d && c.at <= p){ c.d = true; ctx.drawImage(off, c.x*CELL, c.y*CELL, CELL, CELL, c.x*CELL, c.y*CELL, CELL, CELL); } });
        if(p < 1) requestAnimationFrame(step); else { cur = nx; busy = false; }
      })(t0);
    }
    if(!calm) setInterval(next, 3000);
  }

  var btn = document.getElementById('reel-btn');
  var modal = document.getElementById('modal');
  var inner = document.getElementById('modal-inner');
  var title = document.getElementById('modal-title');
  if(!btn || !modal) return;
  btn.addEventListener('click', function(e){
    e.preventDefault();
    title.textContent = '▶ SHOWREEL';
    inner.innerHTML = '<div class="frame reel-frame"><video controls autoplay playsinline preload="auto" src="video/showreel.mp4"></video></div>' +
      '<div class="meta">GÉZA VADAS – SHOWREEL</div>';
    modal.hidden = false; document.body.style.overflow = 'hidden';
  });
})();

/* PIXEL KARD: a nyitókép fölött kard a kurzor helyén, szikrák és hasadás mozgatáskor */
(function(){
  var body = document.querySelector('#hero .hero-body');
  if(!body) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.matchMedia('(pointer: coarse)').matches) return;

  var S = 3;                                   // egy "pixel" = 3 képernyőpixel
  var cv = document.createElement('canvas'); cv.className = 'fx'; cv.setAttribute('aria-hidden', 'true');
  var g = cv.getContext('2d'); body.appendChild(cv);
  var W = 0, H = 0;
  function size(){ W = cv.width = Math.ceil(body.clientWidth / S); H = cv.height = Math.ceil(body.clientHeight / S); }
  size(); window.addEventListener('resize', size);

  // kard sprite: a hegye a (0,0), a penge jobbra-lefelé nyúlik, ott a markolat
  var spr = [], i, k;
  for(i = 0; i <= 10; i++){ spr.push([i, i, '#f4fbff']); if(i > 0) spr.push([i + 1, i, '#8fa6ba']); }
  for(k = -3; k <= 3; k++){ spr.push([12 + k, 12 - k, '#f0c030']); spr.push([13 + k, 12 - k, '#a87c10']); }
  spr.push([13, 13, '#7a3b1e'], [14, 14, '#7a3b1e'], [15, 15, '#7a3b1e'], [14, 15, '#52250f'], [16, 16, '#f0c030'], [17, 17, '#a87c10']);
  function px(x, y, c, a){ g.globalAlpha = a == null ? 1 : a; g.fillStyle = c; g.fillRect(x | 0, y | 0, 1, 1); }
  function drawSword(x, y){
    var n, dx, dy, s;
    for(n = 0; n < spr.length; n++){ s = spr[n];                       // fekete kontúr
      for(dx = -1; dx <= 1; dx++) for(dy = -1; dy <= 1; dy++) px(x + s[0] + dx, y + s[1] + dy, '#000');
    }
    for(n = 0; n < spr.length; n++){ s = spr[n]; px(x + s[0], y + s[1], s[2]); }
  }

  var mx = 0, my = 0, inside = false, lastX = null, lastY = null, running = false;
  var sparks = [], trail = [];
  var COLORS = ['#ffffff', '#fff2a0', '#ffd23a', '#ff9a1f', '#ff5a1f'];

  function line(x0, y0, x1, y1, fn){                                   // Bresenham, pixelesen
    var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, er = dx + dy, e2;
    for(var n = 0; n < 400; n++){ fn(x0, y0); if(x0 === x1 && y0 === y1) break; e2 = 2 * er;
      if(e2 >= dy){ er += dy; x0 += sx; } if(e2 <= dx){ er += dx; y0 += sy; } }
  }
  function burst(x, y, n, power){
    for(var j = 0; j < n; j++) sparks.push({ x: x, y: y, vx: (Math.random() - .5) * power, vy: -Math.random() * power * .8 - .2,
      life: 16 + Math.random() * 22, age: 0, c: COLORS[(Math.random() * COLORS.length) | 0] });
  }
  function frame(now){
    g.clearRect(0, 0, W, H);
    var n, p, t, a;
    // hasadás: a kard útja, törött, vékony fehér repedés sötét széllel; gyorsan elhalványul
    for(n = 1; n < trail.length; n++){
      t = trail[n]; p = trail[n - 1]; a = 1 - (now - t.t) / 520;
      if(a <= 0 || t.brk) continue;
      (function(t, p, a){ line(p.x, p.y, t.x, t.y, function(x, y){
        px(x + 1, y + 1, '#1a0f08', a * .9); px(x, y, a > .45 ? '#fff' : '#ffd58a', a);
      }); })(t, p, a);
    }
    while(trail.length && now - trail[0].t > 520) trail.shift();
    // szikrák
    for(n = sparks.length - 1; n >= 0; n--){
      p = sparks[n]; p.age++; p.vy += .09; p.x += p.vx; p.y += p.vy;
      if(p.age > p.life){ sparks.splice(n, 1); continue; }
      a = 1 - p.age / p.life; px(p.x, p.y, p.c, a); px(p.x + 1, p.y, p.c, a); px(p.x, p.y + 1, p.c, a); px(p.x + 1, p.y + 1, p.c, a * .7);
    }
    g.globalAlpha = 1;
    if(inside) drawSword(mx, my);
    if(inside || sparks.length || trail.length) requestAnimationFrame(frame); else running = false;
  }
  function kick(){ if(!running){ running = true; requestAnimationFrame(frame); } }

  function onLink(e){ return e.target.closest && e.target.closest('a,button'); }
  body.addEventListener('pointermove', function(e){
    if(e.pointerType && e.pointerType !== 'mouse') return;
    var r = body.getBoundingClientRect();
    mx = Math.floor((e.clientX - r.left) / S); my = Math.floor((e.clientY - r.top) / S);
    inside = !onLink(e);
    body.classList.toggle('sword', inside);
    if(inside){
      if(lastX != null){
        var d = Math.hypot(mx - lastX, my - lastY);
        if(d > 2){
          trail.push({ x: mx, y: my, t: performance.now(), brk: false });
          burst(mx, my, Math.min(4, 1 + (d / 6 | 0)), 1.6 + Math.min(d / 8, 2));
        }
      }
      lastX = mx; lastY = my;
    } else { lastX = lastY = null; if(trail.length) trail[trail.length - 1].brk = true; }
    kick();
  });
  body.addEventListener('pointerleave', function(){
    inside = false; lastX = lastY = null; body.classList.remove('sword'); if(trail.length) trail[trail.length - 1].brk = true;
  });
  body.addEventListener('pointerdown', function(e){                    // kattintás: nagy vágás + szikraeső
    if(onLink(e) || (e.pointerType && e.pointerType !== 'mouse')) return;
    var now = performance.now(), len = 14;
    for(var q = 0; q <= len; q++) trail.push({ x: mx - 7 + q, y: my - 7 + q, t: now + q * 8, brk: q === 0 });
    burst(mx, my, 22, 3.4); kick();
  });
})();
