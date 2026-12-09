(function(){
  var works = window.WORKS || [];
  // Minden betöltéskor más a sorrend, de a két TELEHOLD klip mindig az első öt között van valahol
  (function(){
    var tel = works.filter(function(w){ return /^TELEHOLD/i.test(w.title); });
    var rest = works.filter(function(w){ return !/^TELEHOLD/i.test(w.title); });
    for(var i = rest.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)), t = rest[i]; rest[i] = rest[j]; rest[j] = t; }
    var slots = [0, 1, 2, 3, 4].sort(function(){ return Math.random() - .5; }).slice(0, tel.length).sort(function(a, b){ return a - b; });
    tel.sort(function(){ return Math.random() - .5; });
    slots.forEach(function(p, k){ rest.splice(Math.min(p, rest.length), 0, tel[k]); });
    works = rest;
  })();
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
    paint();
  }

  // Kártyaszínek: visszafogott piros / kék / narancs / zöld / lila árnyalatok, véletlenül,
  // de egymás mellett és egymás alatt soha nem ugyanaz a színcsalád
  var FAM = [
    ['#8e3a3a', '#a04640', '#7a3036'],   // piros
    ['#36598f', '#40659c', '#2e4a78'],   // kék
    ['#ab6229', '#b86e33', '#945222'],   // narancs
    ['#4a7647', '#557f50', '#3d6240'],   // zöld
    ['#664887', '#71519a', '#553a72']    // lila
  ];
  window.GV_FAM = FAM;
  function mix(hex, t){ // t>0 világosít, t<0 sötétít
    var r = parseInt(hex.substr(1, 2), 16), g = parseInt(hex.substr(3, 2), 16), b = parseInt(hex.substr(5, 2), 16), to = t > 0 ? 255 : 0, k = Math.abs(t);
    return 'rgb(' + Math.round(r + (to - r) * k) + ',' + Math.round(g + (to - g) * k) + ',' + Math.round(b + (to - b) * k) + ')';
  }
  var lastCols = 0;
  function paint(){
    var cards = grid.children, cols = 0, fam = [], i, j;
    if(!cards.length) return;
    for(i = 0; i < cards.length && cards[i].offsetTop === cards[0].offsetTop; i++) cols++;
    lastCols = cols;
    for(i = 0; i < cards.length; i++){
      var col = i % cols, ban = [];
      if(col > 0) ban.push(fam[i - 1]);                                  // bal szomszéd
      if(i >= cols){ ban.push(fam[i - cols]);                            // fölötte
        if(col > 0) ban.push(fam[i - cols - 1]); if(col < cols - 1) ban.push(fam[i - cols + 1]); }
      var ok = []; for(j = 0; j < FAM.length; j++) if(ban.indexOf(j) < 0) ok.push(j);
      fam[i] = ok[Math.floor(Math.random() * ok.length)];
      var base = FAM[fam[i]][Math.floor(Math.random() * 3)], c = cards[i];
      c.style.setProperty('--cb', base); c.style.setProperty('--chi', mix(base, .45)); c.style.setProperty('--cdk', mix(base, -.55));
    }
  }
  var rt; window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(function(){
    var cards = grid.children, cols = 0;
    for(var i = 0; i < cards.length && cards[i].offsetTop === cards[0].offsetTop; i++) cols++;
    if(cols !== lastCols) paint();                                      // csak ha változott az oszlopszám
  }, 150); });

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
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var S = 3;                                   // egy "pixel" = 3 képernyőpixel
  var cv = document.createElement('canvas'); cv.className = 'fx'; cv.setAttribute('aria-hidden', 'true');
  var g = cv.getContext('2d'); body.appendChild(cv);
  var W = 0, H = 0;
  function size(){ W = cv.width = Math.ceil(body.clientWidth / S); H = cv.height = Math.ceil(body.clientHeight / S); }
  size(); window.addEventListener('resize', function(){ size(); if(fall){ fall.rest = false; fall.done = false; } kick(); });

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
  var sparks = [], trail = [], pvx = 0, pvy = 0;
  var COLORS = ['#ffffff', '#fff2a0', '#ffd23a', '#ff9a1f', '#ff5a1f'];

  // a kard sprite egy külön vásznon, hogy forgatható legyen (pixeles, nem simított)
  var sc = document.createElement('canvas'); sc.width = sc.height = 24;
  (function(){ var c = sc.getContext('2d'), n, dx, dy, q;
    for(n = 0; n < spr.length; n++){ q = spr[n]; c.fillStyle = '#000';
      for(dx = -1; dx <= 1; dx++) for(dy = -1; dy <= 1; dy++) c.fillRect(3 + q[0] + dx, 3 + q[1] + dy, 1, 1); }
    for(n = 0; n < spr.length; n++){ q = spr[n]; c.fillStyle = q[2]; c.fillRect(3 + q[0], 3 + q[1], 1, 1); }
  })();
  var fall = null, FLAT = [-Math.PI / 4, Math.PI * 3 / 4];
  function platforms(){
    var r = body.getBoundingClientRect(), out = [];
    Array.prototype.forEach.call(body.querySelectorAll('.row .btn'), function(b){
      var q = b.getBoundingClientRect();
      out.push({ el: b, l: (q.left - r.left) / S, r: (q.right - r.left) / S, t: (q.top - r.top) / S });
    });
    return out;
  }
  function hit(el){ el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); setTimeout(function(){ el.classList.remove('hit'); }, 520); }
  function stepFall(){
    var f = fall, R = 6, i, p, ground = H - 2, prevBottom = f.y + R;
    if(!f.rest){
      f.vy += .32; f.vx *= .995; f.x += f.vx; f.y += f.vy; f.ang += f.va;
      if(f.x < R){ f.x = R; f.vx = Math.abs(f.vx) * .5; } if(f.x > W - R){ f.x = W - R; f.vx = -Math.abs(f.vx) * .5; }
      var surf = null, ps = platforms();
      for(i = 0; i < ps.length; i++){ p = ps[i];
        if(f.vy > 0 && f.x > p.l - 2 && f.x < p.r + 2 && prevBottom <= p.t + 3 && f.y + R >= p.t){ surf = p; break; } }
      var top = surf ? surf.t : ground;
      if(surf || f.y + R >= ground){
        f.y = top - R; f.ground = top;
        if(surf) hit(surf.el);
        var v = Math.abs(f.vy);
        burst(f.x, top - 1, Math.min(18, 4 + (v * 2.5 | 0)), 2 + Math.min(v * .5, 3));
        if(v > 1.6){ f.vy = -v * .38; f.vx *= .7; f.va = (Math.random() - .5) * .5; } else { f.rest = true; f.vy = f.vx = f.va = 0; }
      }
    } else {
      var best = FLAT[0], bd = 9, d, k;
      for(k = 0; k < 2; k++){ d = ((FLAT[k] - f.ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI; if(Math.abs(d) < Math.abs(bd)) { bd = d; best = FLAT[k]; } }
      f.ang += bd * .22; f.y += ((f.ground - 3) - f.y) * .3;
      if(Math.abs(bd) < .02 && Math.abs((f.ground - 3) - f.y) < .3){ f.ang = f.ang + bd; f.y = f.ground - 3; f.done = true; }
    }
  }
  function drawFall(){
    g.save(); g.translate(Math.round(fall.x), Math.round(fall.y)); g.rotate(fall.ang);
    g.imageSmoothingEnabled = false; g.drawImage(sc, -12, -12); g.restore();
  }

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
    if(fall){ if(!fall.done) stepFall(); drawFall(); }
    if(inside) drawSword(mx, my);
    if(inside || sparks.length || trail.length || (fall && !fall.done)) requestAnimationFrame(frame); else running = false;
  }
  function kick(){ if(!running){ running = true; requestAnimationFrame(frame); } }

  function onLink(e){ return e.target.closest && e.target.closest('a,button'); }
  function track(e){                                                  // egér: a hegy a kurzoron; érintés: kicsit az ujj fölött, hogy látsszon
    var r = body.getBoundingClientRect();
    mx = Math.floor((e.clientX - r.left) / S); my = Math.floor((e.clientY - r.top) / S);
    if(e.pointerType === 'touch'){ mx -= 3; my -= 14; }
  }
  function release(){                                                 // elhagytad a játékteret / felemelted az ujjad: a kard leesik
    if(inside){
      fall = { x: Math.max(7, Math.min(W - 7, mx + 9)), y: Math.max(7, Math.min(H - 7, my + 9)),
               vx: Math.max(-4, Math.min(4, pvx * .4)), vy: Math.max(-5, Math.min(2, pvy * .3)),
               ang: 0, va: (pvx >= 0 ? 1 : -1) * (.08 + Math.random() * .12), rest: false, done: false, ground: H - 2 };
    }
    inside = false; lastX = lastY = null; body.classList.remove('sword'); if(trail.length) trail[trail.length - 1].brk = true;
    kick();
  }
  body.addEventListener('pointermove', function(e){
    track(e);
    inside = !onLink(e);
    if(inside && fall){ burst(fall.x, fall.y, 14, 2.6); fall = null; }       // újra felvetted a kardot
    if(lastX != null){ pvx = mx - lastX; pvy = my - lastY; }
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
  body.addEventListener('pointerleave', release);
  body.addEventListener('pointerup', function(e){ if(e.pointerType === 'touch') release(); });
  body.addEventListener('pointercancel', release);
  body.addEventListener('pointerdown', function(e){                    // kattintás / érintés: nagy vágás + szikraeső
    if(onLink(e)) return;
    track(e);
    if(e.pointerType === 'touch'){ inside = true; lastX = mx; lastY = my; pvx = pvy = 0; body.classList.add('sword');
      if(fall){ burst(fall.x, fall.y, 14, 2.6); fall = null; } }
    var now = performance.now(), len = 14;
    for(var q = 0; q <= len; q++) trail.push({ x: mx - 7 + q, y: my - 7 + q, t: now + q * 8, brk: q === 0 });
    burst(mx, my, 22, 3.4); kick();
  });
})();

/* NÉVFELIRAT: pixel art króm (alacsony felbontású vászon, éles pixelek, kontúr, dithering) */
(function(){
  var h = document.querySelector('#hero h1'), sp = h && h.querySelector('span');
  if(!sp || !document.createElement('canvas').getContext) return;
  var cv = document.createElement('canvas'); cv.className = 'namefx'; cv.setAttribute('aria-hidden', 'true'); h.appendChild(cv);
  // króm sávok fentről lefelé; a 4. és 5. sor között éles "horizont"
  // króm sávok fentről lefelé, a munkakártyák színcsaládjainak egyikével árnyalva (minden betöltéskor más);
  // a 4. és 5. sáv között éles "horizont"
  var FAMS = window.GV_FAM || [['#8e3a3a'], ['#36598f'], ['#ab6229'], ['#4a7647'], ['#664887']];
  var fam = FAMS[Math.floor(Math.random() * FAMS.length)], base = fam[Math.floor(Math.random() * fam.length)];
  var LUM = [1, .95, .89, .82, .73, .63, .52, .2, .38, .6, .82], HORIZON = 7;   // a sötét csík a betűk alsó harmadában
  function hx(h){ return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  var B = hx(base);
  var RGB = LUM.map(function(l){                      // sötét → szín → (nem teljesen) fehér
    if(l <= .5){ var k = l / .5; return [B[0] * k, B[1] * k, B[2] * k].map(Math.round); }
    var t = (l - .5) / .5 * .82; return [B[0] + (255 - B[0]) * t, B[1] + (255 - B[1]) * t, B[2] + (255 - B[2]) * t].map(Math.round);
  });
  var PAL = RGB;
  var BAYER = [[0, 2], [3, 1]], P = 3;

  function draw(){
    var cs = getComputedStyle(sp), fpx = parseFloat(cs.fontSize), w0 = sp.offsetWidth, h0 = sp.offsetHeight;
    if(!w0 || !h0) return;
    var S = Math.max(2, Math.round(fpx / 32.5)), w = Math.ceil(w0 / S) + P * 2, hh = Math.ceil(h0 / S) + P * 2;
    var m = document.createElement('canvas'); m.width = w; m.height = hh; var c = m.getContext('2d');
    c.font = (fpx / S) + 'px ' + cs.fontFamily; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#000';
    var txt = sp.textContent.trim(), asc = c.measureText('H').actualBoundingBoxAscent || fpx / S * .7, tw = c.measureText(txt).width;
    // betűköz kézzel, betűnként (a CSS letter-spacing alapján), hogy a betűk ne nyúljanak meg
    var ls = (parseFloat(cs.letterSpacing) || 0) / S, chars = Array.from(txt), cw = chars.map(function(ch){ return c.measureText(ch).width; });
    var total = cw.reduce(function(a, b){ return a + b; }, 0) + ls * (chars.length - 1);
    var sx = Math.max(.9, Math.min(1.1, (w0 / S) / total)), cx = -total / 2;
    c.save(); c.translate(w / 2, hh / 2 + asc / 2); c.scale(sx, 1); c.textAlign = 'left';
    chars.forEach(function(ch, k){ c.fillText(ch, cx, 0); cx += cw[k] + ls; }); c.restore();
    var src = c.getImageData(0, 0, w, hh).data, mask = new Uint8Array(w * hh), x, y, i, top = hh, bot = 0;
    for(y = 0; y < hh; y++) for(x = 0; x < w; x++){ if(src[(y * w + x) * 4 + 3] > 110){ mask[y * w + x] = 1; if(y < top) top = y; if(y > bot) bot = y; } }
    cv.width = w; cv.height = hh;
    cv.style.width = (w * S) + 'px'; cv.style.height = (hh * S) + 'px';
    cv.style.left = (sp.offsetLeft - P * S) + 'px'; cv.style.top = (sp.offsetTop - P * S) + 'px';
    var g = cv.getContext('2d'), out = g.createImageData(w, hh), o = out.data, dx, dy, nx, ny;
    function put(px, py, r, gg, b, a){ if(px < 0 || py < 0 || px >= w || py >= hh) return; var k = (py * w + px) * 4; o[k] = r; o[k + 1] = gg; o[k + 2] = b; o[k + 3] = a; }
    for(y = 0; y < hh; y++) for(x = 0; x < w; x++){ if(!mask[y * w + x]) continue;      // kontúr + lecsúszó árnyék
      for(dy = -1; dy <= 1; dy++) for(dx = -1; dx <= 1; dx++){ nx = x + dx; ny = y + dy; if(nx >= 0 && ny >= 0 && nx < w && ny < hh && !mask[ny * w + nx]) put(nx, ny, 5, 8, 11, 255); }
      put(x + 2, y + 2, 5, 8, 11, 150);
    }
    for(y = 0; y < hh; y++) for(x = 0; x < w; x++){ if(!mask[y * w + x]) continue;
      var f = (y - top) / (bot - top + 1) * PAL.length, idx = Math.floor(f), fr = f - idx;
      if(fr > .5 && idx + 1 < PAL.length && idx + 1 !== HORIZON && (fr - .5) * 2 > (BAYER[y % 2][x % 2] + .5) / 4) idx++;   // dither a sávhatáron
      idx = Math.max(0, Math.min(PAL.length - 1, idx)); put(x, y, RGB[idx][0], RGB[idx][1], RGB[idx][2], 255);
    }
    g.putImageData(out, 0, 0);
    h.classList.add('px');
  }
  var t; window.addEventListener('resize', function(){ clearTimeout(t); t = setTimeout(draw, 120); });
  var go = function(){ draw(); };
  if(document.fonts && document.fonts.load) document.fonts.load('40px "Pirata One"', 'GÉZA VADAS').then(go, go); else go();
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(go);
})();
