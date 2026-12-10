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

  // ---- saját, Win98-stílusú lejátszó a YouTube vezérlői helyett (YouTube IFrame API)
  var ytReady = null, player = null, tick = null;
  function loadYT(){
    if(!ytReady) ytReady = new Promise(function(res){
      if(window.YT && window.YT.Player) return res();
      var prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function(){ if(prev) prev(); res(); };
      var sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc);
    });
    return ytReady;
  }
  function ytId(u){ var m = /embed\/([\w-]{11})/.exec(u || '') || /[?&]v=([\w-]{11})/.exec(u || '') || /youtu\.be\/([\w-]{11})/.exec(u || ''); return m && m[1]; }
  function fmt(t){ t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  function stopPlayer(){ clearInterval(tick); tick = null; if(player && player.destroy){ try{ player.destroy(); }catch(e){} } player = null; }

  // teljes képernyő: valódi fullscreen, ahol a böngésző engedi; iPhone-on kitölti a képernyőt (álteljes képernyő)
  function fsEl(){ return document.fullscreenElement || document.webkitFullscreenElement; }
  function toggleFS(){
    var box = inner.querySelector('.vbox'); if(!box) return;
    if(fsEl()){ (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    if(box.classList.contains('fakefs')){ box.classList.remove('fakefs'); document.documentElement.classList.remove('fakefs-on'); return; }
    var req = box.requestFullscreen || box.webkitRequestFullscreen;
    if(req){ try{ var r = req.call(box); if(r && r.catch) r.catch(fake); return; }catch(e){} }
    fake();
    function fake(){ box.classList.add('fakefs'); document.documentElement.classList.add('fakefs-on'); }
  }
  var maxBtn = modal.querySelector('.titlebar .btns i:nth-child(2)');       // a munka ablakának □ gombja
  if(maxBtn){ maxBtn.setAttribute('role', 'button'); maxBtn.setAttribute('aria-label', 'Fullscreen'); maxBtn.style.cursor = 'pointer';
    maxBtn.addEventListener('click', function(e){ e.stopPropagation(); toggleFS(); }); }

  function mountPlayer(id){
    var fr = inner.querySelector('.frame'), bar = inner.querySelector('.vbar');
    var bPlay = bar.querySelector('.vplay'), bMute = bar.querySelector('.vmute'), bFull = bar.querySelector('.vfull');
    var seek = bar.querySelector('.vseek'), vol = bar.querySelector('.vvol'), tm = bar.querySelector('.vtime'), shield = fr.querySelector('.vshield');
    var dragging = false;
    loadYT().then(function(){
      if(!inner.contains(fr)) return;                                   // közben bezárták
      player = new YT.Player(fr.querySelector('.vslot'), {
        videoId: id, host: 'https://www.youtube-nocookie.com',
        playerVars: { autoplay: 1, controls: 0, rel: 0, playsinline: 1, modestbranding: 1, iv_load_policy: 3, disablekb: 1, fs: 0, cc_load_policy: 0, origin: location.origin },
        events: {
          onReady: function(){ vol.value = player.getVolume(); noCC(); player.playVideo(); upd(); },
          onStateChange: function(e){ if(e.data === 1) noCC(); upd(); }
        }
      });
      tick = setInterval(upd, 250);
    });
    function noCC(){ try{ player.unloadModule('captions'); player.unloadModule('cc'); }catch(e){} }   // a felirat ne kapcsoljon be magától
    function playing(){ return player && player.getPlayerState && player.getPlayerState() === 1; }
    function upd(){
      if(!player || !player.getDuration) return;
      var d = player.getDuration() || 0, c = player.getCurrentTime() || 0;
      bPlay.textContent = playing() ? '❚❚' : '▶';
      bMute.textContent = player.isMuted() ? 'MUTED' : 'SOUND';
      if(!dragging){ seek.max = d || 1; seek.value = c; }
      seek.style.setProperty('--p', (d ? (seek.value / d) * 100 : 0) + '%');
      tm.textContent = fmt(dragging ? seek.value : c) + ' / ' + fmt(d);
      var st = player.getPlayerState ? player.getPlayerState() : -1;
      fr.classList.toggle('paused', st !== 1 && st !== 3);           // szünetnél / elején / végén a borítókép takarja a YouTube feliratait
    }
    function toggle(){ if(!player || !player.playVideo) return; if(playing()) player.pauseVideo(); else player.playVideo(); setTimeout(upd, 60); }
    shield.addEventListener('click', toggle);
    bPlay.addEventListener('click', toggle);
    bMute.addEventListener('click', function(){ if(!player) return; if(player.isMuted()) player.unMute(); else player.mute(); setTimeout(upd, 60); });
    vol.addEventListener('input', function(){ if(!player) return; player.setVolume(+vol.value); if(+vol.value > 0) player.unMute(); upd(); });
    seek.addEventListener('input', function(){ dragging = true; upd(); });
    seek.addEventListener('change', function(){ dragging = false; if(player) player.seekTo(+seek.value, true); setTimeout(upd, 120); });
    bFull.addEventListener('click', toggleFS);
    shield.addEventListener('dblclick', function(){ bFull.click(); });
  }

  function open(w){
    stopPlayer();
    var id = ytId(w.video), html;
    if(id){
      html = '<div class="vbox"><div class="frame vframe paused"><div class="vslot"></div><div class="vshield" title="Play / Pause" style="--thumb:url(https://i.ytimg.com/vi/'+id+'/maxresdefault.jpg),url(https://i.ytimg.com/vi/'+id+'/hqdefault.jpg)"></div></div>' +
        '<div class="vbar"><button class="btn vplay" type="button" aria-label="Play / Pause">▶</button>' +
        '<input class="vseek" type="range" min="0" max="1" step="0.1" value="0" aria-label="Seek">' +
        '<span class="vtime">0:00 / 0:00</span>' +
        '<button class="btn vmute" type="button" aria-label="Mute">SOUND</button>' +
        '<input class="vvol" type="range" min="0" max="100" value="100" aria-label="Volume">' +
        '<button class="btn vfull" type="button" aria-label="Fullscreen">⛶</button>' +
        '<a class="btn vyt" href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener">▶ WATCH ON YOUTUBE</a></div></div>';
    } else {
      html = '<div class="frame">' + (w.video
        ? '<iframe src="'+esc(w.video)+'" title="'+esc(w.title)+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>'
        : 'VIDEO COMING SOON') + '</div>';
    }
    mtitle.textContent = '▶ ' + w.title;
    inner.innerHTML = html + '<div class="meta">'+esc(w.role)+(w.year ? ' · '+esc(w.year) : '')+'</div>'+credits(w);
    modal.hidden = false; document.body.style.overflow = 'hidden';
    if(id) mountPlayer(id);
  }
  // kardos játék ajándéka: véletlen munka
  window.GV_GIFT = function(){
    var w = works[Math.floor(Math.random() * works.length)];
    open(w); mtitle.textContent = '🎁 GIFT · ' + w.title;
    var mw = modal.querySelector('.modal-win');                          // nyitóanimáció: váltakozó szín, 5 lépcsőben nő
    mw.classList.remove('gift-pop'); void mw.offsetWidth; mw.classList.add('gift-pop');
    setTimeout(function(){ mw.classList.remove('gift-pop'); }, 2100);
    inner.insertAdjacentHTML('afterbegin', '<div class="gift">✂ 4 CUTS! HERE’S A RANDOM WORK FOR YOU</div>');
  };
  function close(){ stopPlayer(); document.documentElement.classList.remove('fakefs-on'); modal.hidden = true; inner.innerHTML = ''; document.body.style.overflow = ''; }
  document.getElementById('close').addEventListener('click', close);
  modal.addEventListener('click', function(e){ if(e.target === modal) close(); });
  document.addEventListener('keydown', function(e){
    if(e.key !== 'Escape') return;
    var fb = inner.querySelector('.vbox.fakefs'); if(fb){ toggleFS(); return; }   // előbb az álteljes képernyőből lép ki
    close();
  });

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
    window.GV_CLIPS = ['c01','c02','c03','c04','c05','c06','c07','c08','c09','c10','c11','c12','c13','c14','c15','c16','c17','c18','c19','c20','c21','c22','c23','c24','c25','c26','c27'];   // 7 mp-es részletek a munkákból (clips/)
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
    // videórészletek (clips/); adatspórolásnál / kevesebb mozgásnál maradnak a stillek
    var useVideo = !calm && window.GV_CLIPS && window.GV_CLIPS.length > 1;
    if(useVideo) videoShow(); else if(!calm) setInterval(next, 3000);

    function videoShow(){
      var list = window.GV_CLIPS.slice();
      // véletlen sorrend, de ugyanabból a munkából két részlet között legalább 5 másik jön (körbeérve is)
      var FRONT = [[2, 4], [8, 9]];   // TELEHOLD (Hallucinálok, Kánikula), Csinszka (két klip)
      var SRC = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14], GAP = 5;
      function src(c){ return SRC[parseInt(c.slice(1), 10) - 1]; }
      function ok(seq){ for(var i = 0; i < seq.length; i++) for(var d = 1; d <= GAP; d++) if(src(seq[i]) === src(seq[(i + d) % seq.length])) return false; return true; }
      for(var tries = 0; tries < 400; tries++){
        var pool = list.slice(), seq = [];
        while(pool.length){
          var cand = pool.filter(function(c){ return seq.slice(-GAP).every(function(q){ return src(q) !== src(c); }); });
          var miss = FRONT.filter(function(fam){ return !seq.some(function(q){ return fam.indexOf(src(q)) >= 0; }); });
          if(seq.length < 3 && miss.length && miss.length >= 3 - seq.length)              // a TELEHOLD és a Csinszka mindig az első háromban
            cand = cand.filter(function(c){ return miss.some(function(fam){ return fam.indexOf(src(c)) >= 0; }); });
          if(!cand.length) break;
          var pick = cand[Math.floor(Math.random() * cand.length)]; seq.push(pick); pool.splice(pool.indexOf(pick), 1);
        }
        if(!pool.length && ok(seq)){ list = seq; break; }
      }
      var pos = 0, vids = [mk(), mk()], a = 0, onScreen = true, started = false, swapAt = 0, trans = null, HOLD = 7000;
      function mk(){ var v = document.createElement('video'); v.muted = true; v.playsInline = true; v.loop = true; v.preload = 'auto';
        v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
        v.className = 'srcvid'; v.setAttribute('aria-hidden', 'true'); show.appendChild(v); return v; }
      function load(v){ v.src = 'clips/' + list[pos % list.length] + '.mp4'; pos++; v.load(); }
      function vcover(v){
        var vw = v.videoWidth, vh = v.videoHeight; if(!vw) return false;
        var r = Math.max(W / vw, H / vh), w = vw * r, h = vh * r;
        octx.drawImage(v, (W - w) / 2, (H - h) / 2, w, h); return true;
      }
      load(vids[0]); load(vids[1]);
      vids[0].addEventListener('playing', function(){ if(!started){ started = true; swapAt = performance.now() + HOLD; } }, { once: true });
      vids[0].play().catch(function(){});
      if('IntersectionObserver' in window) new IntersectionObserver(function(es){ onScreen = es[0].isIntersecting;
        vids.forEach(function(v, i){ if(onScreen && (i === a || trans)) v.play().catch(function(){}); else v.pause(); }); }).observe(show);
      (function loop(now){
        requestAnimationFrame(loop);
        if(!onScreen || document.hidden) return;
        var A = vids[a], B = vids[1 - a];
        if(!trans && started && now >= swapAt && B.readyState >= 3){                    // indul az áttűnés a következő részletre
          B.currentTime = 0; B.play().catch(function(){});
          var cols = Math.ceil(W / CELL), rows = Math.ceil(H / CELL), cells = [];
          for(var y = 0; y < rows; y++) for(var x = 0; x < cols; x++) cells.push({x: x, y: y, at: (y / rows) * 0.7 + Math.random() * 0.3});
          trans = { t0: now, cells: cells };
        }
        if(!A.videoWidth) return;
        vcover(A); ctx.drawImage(off, 0, 0);
        if(trans){
          var p = Math.min(1, (now - trans.t0) / 650);
          if(B.videoWidth && vcover(B)) trans.cells.forEach(function(c){ if(c.at <= p) ctx.drawImage(off, c.x*CELL, c.y*CELL, CELL, CELL, c.x*CELL, c.y*CELL, CELL, CELL); });
          if(p >= 1){ trans = null; A.pause(); a = 1 - a; swapAt = now + HOLD; load(A); }      // a régi videóba töltjük a következőt
        }
      })(performance.now());
    }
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

/* PIXEL KARD MINIJÁTÉK: kard a kurzor helyén, szikrák, hasadás; ha kilépsz, leesik.
   Néha lezuhan egy pixel kamera / filmkocka / csapó: lenyomott gombbal (vagy ujjal) áthúzva kettévágod.
   Minden 4. sikeres vágás után ajándékba felugrik egy véletlen munka. A gombok akadályok. */
(function(){
  var body = document.querySelector('#hero .hero-body');
  if(!body) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var S = 3;                                   // egy "pixel" = 3 képernyőpixel
  var cv = document.createElement('canvas'); cv.className = 'fx'; cv.setAttribute('aria-hidden', 'true');
  var g = cv.getContext('2d'); body.appendChild(cv);
  var W = 0, H = 0;
  function size(){ W = cv.width = Math.ceil(body.clientWidth / S); H = cv.height = Math.ceil(body.clientHeight / S); }
  size();
  window.addEventListener('resize', function(){ size(); bodies().forEach(function(o){ o.rest = false; o.done = false; }); kick(); });

  // ---- kard sprite: a hegye a (0,0), a penge jobbra-lefelé nyúlik, ott a markolat
  var spr = [], i, k;
  for(i = 0; i <= 10; i++){ spr.push([i, i, '#f4fbff']); if(i > 0) spr.push([i + 1, i, '#8fa6ba']); }
  for(k = -3; k <= 3; k++){ spr.push([12 + k, 12 - k, '#f0c030']); spr.push([13 + k, 12 - k, '#a87c10']); }
  spr.push([13, 13, '#7a3b1e'], [14, 14, '#7a3b1e'], [15, 15, '#7a3b1e'], [14, 15, '#52250f'], [16, 16, '#f0c030'], [17, 17, '#a87c10']);
  function px(x, y, c, a){ g.globalAlpha = a == null ? 1 : a; g.fillStyle = c; g.fillRect(x | 0, y | 0, 1, 1); }
  function drawSword(x, y){
    var n, dx, dy, s;
    for(n = 0; n < spr.length; n++){ s = spr[n]; for(dx = -1; dx <= 1; dx++) for(dy = -1; dy <= 1; dy++) px(x + s[0] + dx, y + s[1] + dy, '#000'); }
    for(n = 0; n < spr.length; n++){ s = spr[n]; px(x + s[0], y + s[1], s[2]); }
  }
  var sc = document.createElement('canvas'); sc.width = sc.height = 24;        // forgatható kard
  (function(){ var c = sc.getContext('2d'), n, dx, dy, q;
    for(n = 0; n < spr.length; n++){ q = spr[n]; c.fillStyle = '#000'; for(dx = -1; dx <= 1; dx++) for(dy = -1; dy <= 1; dy++) c.fillRect(3 + q[0] + dx, 3 + q[1] + dy, 1, 1); }
    for(n = 0; n < spr.length; n++){ q = spr[n]; c.fillStyle = q[2]; c.fillRect(3 + q[0], 3 + q[1], 1, 1); }
  })();

  // ---- lezuhanó tárgyak pixel art sprite-jai
  var DEFS = {
    camera: { pal: { K: '#0b0d10', D: '#3d434c', G: '#737b86', L: '#3a7cc0', W: '#eaf6ff', R: '#e5392a' }, rows: [
      '....KKKKK.......', '...KGGGGGK......', 'KKKKKKKKKKKKKK..', 'KDDDDDDDDDDDRK..', 'KDDKKKKKDDDDDKKK', 'KDKLLLLLKDDDDKLK',
      'KDKLWLLLKDDDDKLK', 'KDKLLLLLKDDDDKLK', 'KDDKKKKKDDDDDKKK', 'KDDDDDDDDDDDDK..', 'KKKKKKKKKKKKKK..'] },
    film: { pal: { K: '#0b0d10', W: '#e8e2d0', O: '#6b3d1c', Y: '#e0a63a' }, rows: [
      'KKKKKKKKKKKK', 'KWKOOOOOOKWK', 'KKKOYYYYOKKK', 'KWKOYYYYOKWK', 'KKKOYYYYOKKK', 'KWKOOOOOOKWK', 'KKKKKKKKKKKK',
      'KWKOOOOOOKWK', 'KKKOYYYYOKKK', 'KWKOYYYYOKWK', 'KKKOYYYYOKKK', 'KWKOOOOOOKWK', 'KKKKKKKKKKKK'] },
    clap: { pal: { K: '#0b0d10', W: '#f2f2ee', B: '#2a2e36' }, rows: [
      'KKKKKKKKKKKKKKKK', 'KWWKKWWKKWWKKWWK', 'KWWKKWWKKWWKKWWK', 'KKKKKKKKKKKKKKKK', 'KKKKKKKKKKKKKKKK', 'KWWKKWWKKWWKKWWK',
      'KKKKKKKKKKKKKKKK', 'KBBBBBBBBBBBBBBK', 'KBWWWBBBBWWWWBBK', 'KBBBBBBBBBBBBBBK', 'KBWWWWBBBWWWBBBK', 'KBBBBBBBBBBBBBBK',
      'KBWWBBBBBBWWWWBK', 'KKKKKKKKKKKKKKKK'] }
  };
  var SPR = {};
  Object.keys(DEFS).forEach(function(key){
    var d = DEFS[key], h = d.rows.length, w = 0, y, x, c, cc;
    d.rows.forEach(function(r){ w = Math.max(w, r.length); });
    c = document.createElement('canvas'); c.width = w; c.height = h; cc = c.getContext('2d');
    for(y = 0; y < h; y++) for(x = 0; x < d.rows[y].length; x++){ var ch = d.rows[y][x]; if(d.pal[ch]){ cc.fillStyle = d.pal[ch]; cc.fillRect(x, y, 1, 1); } }
    SPR[key] = { c: c, w: w, h: h };
  });
  function half(sp, left){                                           // a sprite bal vagy jobb fele (a vágáshoz)
    var hw = Math.ceil(sp.w / 2), c = document.createElement('canvas'); c.width = hw; c.height = sp.h;
    c.getContext('2d').drawImage(sp.c, left ? 0 : sp.w - hw, 0, hw, sp.h, 0, 0, hw, sp.h); return c;
  }

  var mx = 0, my = 0, inside = false, pressed = false, lastX = null, lastY = null, running = false;
  var sparks = [], trail = [], pieces = [], items = [], pvx = 0, pvy = 0, fall = null, cuts = 0;
  var COLORS = ['#ffffff', '#fff2a0', '#ffd23a', '#ff9a1f', '#ff5a1f'];
  function bodies(){ var a = items.slice(); if(fall) a.push(fall); return a; }

  // ---- számláló a kép jobb felső sarkában
  var hud = document.createElement('div'); hud.className = 'hud'; hud.setAttribute('aria-hidden', 'true'); body.appendChild(hud);
  var hint = document.createElement('div'); hint.className = 'hud hint'; hint.setAttribute('aria-hidden', 'true');
  hint.textContent = 'CUT WITH THE SWORD TO WIN!'; body.appendChild(hint);   // bal felső sarok, a számlálóval együtt jelenik meg
  function hudText(){ hud.textContent = '✂ CUTS ' + (cuts % 4) + '/4'; }
  hudText();

  // ---- akadályok: a két gomb teteje és a kép alja
  var BR = null, PL = [];
  function refresh(){
    BR = body.getBoundingClientRect();
    PL = [];
    Array.prototype.forEach.call(body.querySelectorAll('.row .btn'), function(b){
      var q = b.getBoundingClientRect();
      PL.push({ el: b, l: (q.left - BR.left) / S, r: (q.right - BR.left) / S, t: (q.top - BR.top) / S });
    });
  }
  function hit(el){ el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); setTimeout(function(){ el.classList.remove('hit'); }, 520); }

  function stepBody(o){
    var R = o.R, j, p;
    if(!o.rest){
      var prevBottom = o.y + R;
      if(o.kind === 'item'){ o.vy = Math.min(o.vy + .07, 1.6); o.vx *= .99; }   // a tárgyak harmad olyan gyorsan esnek
      else { o.vy += .32; o.vx *= .995; }
      o.x += o.vx; o.y += o.vy; o.ang += o.kind === 'item' ? o.va * .4 : o.va;
      if(o.x < R){ o.x = R; o.vx = Math.abs(o.vx) * .5; } if(o.x > W - R){ o.x = W - R; o.vx = -Math.abs(o.vx) * .5; }
      if(o.kind === 'item') return;                                      // a tárgyak nem érnek földet: kiesnek a képből
      var top = null, el = null;
      for(j = 0; j < PL.length; j++){ p = PL[j];
        if(o.vy > 0 && o.x > p.l - 2 && o.x < p.r + 2 && prevBottom <= p.t + 3 && o.y + R >= p.t){ top = p.t; el = p.el; break; } }
      if(top === null && o.y + R >= H - 2) top = H - 2;
      if(top !== null){
        o.y = top - R; o.ground = top;
        if(el) hit(el);
        var v = Math.abs(o.vy);
        burst(o.x, top - 1, Math.min(18, 4 + (v * 2.5 | 0)), 2 + Math.min(v * .5, 3));
        if(v > (o.kind === 'item' ? 1.1 : 1.6)){ o.vy = -v * .4; o.vx = o.vx * .7 + (Math.random() - .5) * .8; o.va = (Math.random() - .5) * .5; }
        else { o.rest = true; o.vy = o.vx = o.va = 0; o.restAt = performance.now(); if(o.kind === 'item') setTimeout(kick, o.ttl + 50); }
      }
    } else if(!o.done){
      var bd = 9, d;
      for(j = 0; j < o.flat.length; j++){ d = ((o.flat[j] - o.ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI; if(Math.abs(d) < Math.abs(bd)) bd = d; }
      o.ang += bd * .22; o.y += ((o.ground - o.half) - o.y) * .3;
      if(Math.abs(bd) < .02 && Math.abs((o.ground - o.half) - o.y) < .3){ o.ang += bd; o.y = o.ground - o.half; o.done = true; }
    }
  }
  function drawImg(img, x, y, ang, a){
    g.save(); g.globalAlpha = a == null ? 1 : a; g.translate(Math.round(x), Math.round(y)); g.rotate(ang);
    g.imageSmoothingEnabled = false; g.drawImage(img, -Math.floor(img.width / 2), -Math.floor(img.height / 2)); g.restore();
  }

  // ---- tárgyak: időnként lezuhan egy
  var visible = true;
  if('IntersectionObserver' in window) new IntersectionObserver(function(es){ visible = es[0].isIntersecting; }).observe(body);
  function spawn(){
    if(visible && !document.hidden && items.length < 3 && W > 40){
      var keys = Object.keys(SPR), key = keys[Math.floor(Math.random() * keys.length)], sp = SPR[key];
      items.push({ kind: 'item', key: key, img: sp.c, sp: sp, R: Math.round(sp.h / 2) + 1, half: Math.round(sp.h / 2) + 1, flat: [0],
        x: 16 + Math.random() * (W - 32), y: -sp.h, vx: (Math.random() - .5) * 1.4, vy: 0, ang: (Math.random() - .5) * .8,
        va: (Math.random() - .5) * .14, rest: false, done: false, ttl: 9000 });
      hud.classList.add('on'); hint.classList.add('on'); kick();
    }
    setTimeout(spawn, 6000 + Math.random() * 6000);
  }
  setTimeout(spawn, 2500);

  // ---- vágás
  function segDist(px0, py0, x0, y0, x1, y1){
    var dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy, t = l2 ? Math.max(0, Math.min(1, ((px0 - x0) * dx + (py0 - y0) * dy) / l2)) : 0;
    return Math.hypot(px0 - (x0 + t * dx), py0 - (y0 + t * dy));
  }
  function tryCut(x0, y0, x1, y1){
    var len = Math.hypot(x1 - x0, y1 - y0), ux = len > .5 ? (x1 - x0) / len : 1, uy = len > .5 ? (y1 - y0) / len : 0;
    for(var n = items.length - 1; n >= 0; n--){
      var o = items[n], r = Math.max(o.sp.w, o.sp.h) / 2;
      if(segDist(o.x, o.y, x0, y0, x1, y1) > r * .85) continue;
      items.splice(n, 1);
      var ca = Math.cos(o.ang), sa = Math.sin(o.ang), off = o.sp.w / 4, nx = -uy, ny = ux;
      [true, false].forEach(function(left){
        var s = left ? -1 : 1;
        pieces.push({ img: half(o.sp, left), x: o.x + s * off * ca, y: o.y + s * off * sa, ang: o.ang,
          vx: s * (1.2 + Math.random()) * ca + nx * s * .6 + ux * .8, vy: -1.8 - Math.random() * 1.5 + s * sa,
          va: s * (.12 + Math.random() * .1), age: 0, life: 60 });
      });
      burst(o.x, o.y, 26, 3.6);
      cuts++; hudText(); hint.classList.add('on'); hud.classList.add('on', 'pop'); setTimeout(function(){ hud.classList.remove('pop'); }, 300);
      if(cuts % 4 === 0) setTimeout(function(){ burst(W / 2, H / 2, 60, 5); kick(); if(window.GV_GIFT) window.GV_GIFT(); }, 650);
    }
  }

  // ---- a név is vágható: lenyomott gombbal végighúzva kettéesik, lehullik, 7 mp múlva kék szellemként visszatér
  var GHOST = ['#e8f6ff', '#9fdcff', '#4fb4ff', '#2f7dff', '#7ae0ff'];
  var nameGone = false, nIn = null, nOut = null;
  function nameRect(){                                                  // a név vásznának téglalapja a játék (alacsony felbontású) koordinátáiban
    var nc = document.querySelector('#hero h1 .namefx'); if(!nc || !nc.width) return null;
    var r = nc.getBoundingClientRect(), b = body.getBoundingClientRect();
    return { el: nc, l: (r.left - b.left) / S, t: (r.top - b.top) / S, r: (r.right - b.left) / S, b: (r.bottom - b.top) / S, R: r, B: b };
  }
  function clipSeg(x0, y0, x1, y1, q){                                  // Liang–Barsky: a szakasz téglalapon belüli része
    var dx = x1 - x0, dy = y1 - y0, t0 = 0, t1 = 1, P = [-dx, dx, -dy, dy], Q = [x0 - q.l, q.r - x0, y0 - q.t, q.b - y0];
    for(var i = 0; i < 4; i++){
      if(P[i] === 0){ if(Q[i] < 0) return null; continue; }
      var t = Q[i] / P[i];
      if(P[i] < 0){ if(t > t1) return null; if(t > t0) t0 = t; } else { if(t < t0) return null; if(t < t1) t1 = t; }
    }
    return [x0 + t0 * dx, y0 + t0 * dy, x0 + t1 * dx, y0 + t1 * dy];
  }
  function nameStroke(x0, y0, x1, y1){
    if(nameGone) return;
    var q = nameRect(); if(!q) return;
    var c = clipSeg(x0, y0, x1, y1, q);
    if(c){ if(!nIn) nIn = [c[0], c[1]]; nOut = [c[2], c[3]]; }
    var outside = x1 < q.l || x1 > q.r || y1 < q.t || y1 > q.b;
    if(nIn && outside){
      chopName(q, nIn, nOut);                                         // a kisebbik darab leesik, a többi marad
      nIn = nOut = null;
    }
  }
  function clipPoly(pts, ax, ay, bx, by, sign){                         // konvex sokszög egyik fele a vágóegyenes mentén
    var out = [];
    function side(p){ return ((bx - ax) * (p[1] - ay) - (by - ay) * (p[0] - ax)) * sign; }
    for(var i = 0; i < pts.length; i++){
      var P = pts[i], Q = pts[(i + 1) % pts.length], sp = side(P), sq = side(Q);
      if(sp >= 0) out.push(P);
      if((sp >= 0) !== (sq >= 0)){ var t = sp / (sp - sq); out.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]); }
    }
    return out;
  }
  function polyCss(poly){ return 'polygon(' + poly.map(function(p){ return (p[0] * 100).toFixed(2) + '% ' + (p[1] * 100).toFixed(2) + '%'; }).join(',') + ')'; }
  function centroid(poly){ var x = 0, y = 0; poly.forEach(function(p){ x += p[0]; y += p[1]; }); return [x / poly.length, y / poly.length]; }
  function area(poly){ var A = 0; for(var i = 0; i < poly.length; i++){ var P = poly[i], Q = poly[(i + 1) % poly.length]; A += P[0] * Q[1] - Q[0] * P[1]; } return Math.abs(A) / 2; }
  var RED = ['#ffffff', '#ffb3a8', '#ff5a4a', '#e5392a', '#a8160c'];
  function hurtName(q, a, b){                                            // kis vágás: pirosan felvillan, megremeg
    var nc = q.el; nc.classList.remove('hurt'); void nc.offsetWidth; nc.classList.add('hurt');
    setTimeout(function(){ nc.classList.remove('hurt'); }, 500);
    burst((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 16, 3, RED); kick();
  }
  function dropKicker(){                                                 // a DIRECTING AND CAPTURING MOTION felirat is lezuhan
    var k = body.querySelector('.kicker'); if(!k) return;
    var base = getComputedStyle(k).transform; base = base === 'none' ? '' : base + ' ';
    var o = { y: 0, x: 0, a: 0, vy: -1.5, vx: (Math.random() - .5) * 2, va: (Math.random() - .5) * 1.4 }, last = performance.now(), top = k.offsetTop;
    k.style.transition = 'none';
    (function step(now){
      var dt = Math.min(3, (now - last) / 16.7); last = now;
      o.vy += .3 * dt; o.y += o.vy * dt; o.x += o.vx * dt; o.a += o.va * dt;
      k.style.transform = base + 'translate(' + o.x.toFixed(1) + 'px,' + o.y.toFixed(1) + 'px) rotate(' + o.a.toFixed(1) + 'deg)';
      if(top + o.y < body.clientHeight + 30) requestAnimationFrame(step); else { k.style.visibility = 'hidden'; k.style.transform = ''; }
    })(last);
  }
  var namePoly = null;                                                  // a névből még megmaradt rész (0..1 koordinátákban)
  function spawnPiece(q, poly, dx, dy){                                 // egy levágott darab, ami lehullik
    var nc = q.el, Wc = q.R.width, Hc = q.R.height, c = centroid(poly);
    var pc = document.createElement('canvas'); pc.width = nc.width; pc.height = nc.height; pc.getContext('2d').drawImage(nc, 0, 0);
    pc.setAttribute('aria-hidden', 'true');
    pc.style.cssText = 'position:absolute;z-index:2;pointer-events:none;image-rendering:pixelated;left:' + (q.R.left - q.B.left) + 'px;top:' + (q.R.top - q.B.top) +
      'px;width:' + Wc + 'px;height:' + Hc + 'px;transform-origin:' + (c[0] * 100) + '% ' + (c[1] * 100) + '%;clip-path:' + polyCss(poly);
    body.appendChild(pc);
    var o = { x: 0, y: 0, a: 0, vx: dx * (1.5 + Math.random()) + (Math.random() - .5), vy: dy * 1.5 - 2.2 - Math.random() * 1.8, va: (dx >= 0 ? 1 : -1) * (.6 + Math.random() * .8) };
    var last = performance.now();
    (function fallStep(now){
      var k = Math.min(3, ((now || performance.now()) - last) / 16.7); last = now || performance.now();   // időalapú: 60 és 120 Hz-en is ugyanolyan gyors
      o.vy += .3 * k; o.x += o.vx * k; o.y += o.vy * k; o.a += o.va * k;
      pc.style.transform = 'translate(' + o.x.toFixed(1) + 'px,' + o.y.toFixed(1) + 'px) rotate(' + o.a.toFixed(1) + 'deg)';
      if(q.R.top - q.B.top + o.y < body.clientHeight + 20) requestAnimationFrame(fallStep); else pc.remove();
    })();
  }
  function chopName(q, a, b){
    var nc = q.el, w = q.r - q.l, h = q.b - q.t;
    var au = (a[0] - q.l) / w, av = (a[1] - q.t) / h, bu = (b[0] - q.l) / w, bv = (b[1] - q.t) / h;
    var cur = namePoly || [[0, 0], [1, 0], [1, 1], [0, 1]];
    var A = clipPoly(cur, au, av, bu, bv, 1), B = clipPoly(cur, au, av, bu, bv, -1), aA = A.length > 2 ? area(A) : 0, aB = B.length > 2 ? area(B) : 0;
    if(Math.hypot(b[0] - a[0], b[1] - a[1]) < 2 || aA < .004 || aB < .004){ hurtName(q, a, b); return; }   // nem vágott le semmit: csak találat
    var small = aA < aB ? A : B, big = small === A ? B : A, cs = centroid(small), cb = centroid(big);
    var dx = (cs[0] - cb[0]) * w, dy = (cs[1] - cb[1]) * h, dl = Math.hypot(dx, dy) || 1;
    spawnPiece(q, small, dx / dl, dy / dl);                                 // mindig a kisebbik darab esik le
    for(var t = 0; t <= 1; t += .1) burst(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 2, 2.6);
    if(1 - area(big) >= .3){                                                // már legalább 30% lekerült: a maradék is lezuhan a felirattal
      nameGone = true; namePoly = null;
      spawnPiece(q, big, -dx / dl * .5, 0);
      nc.style.visibility = 'hidden'; nc.style.clipPath = ''; setTimeout(dropKicker, 90);
      burst((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 30, 4.5);
      setTimeout(respawnName, 7000);
    } else {
      namePoly = big; nc.style.clipPath = polyCss(big);
      hurtName(q, a, b);
    }
    kick();
  }
  function respawnName(){
    var nc = document.querySelector('#hero h1 .namefx'); if(!nc){ nameGone = false; return; }
    nc.style.visibility = ''; nc.classList.remove('ghost'); void nc.offsetWidth; nc.classList.add('ghost');
    var kk = body.querySelector('.kicker');
    if(kk){ kk.style.transform = ''; kk.style.visibility = ''; kk.classList.remove('ghost'); void kk.offsetWidth; kk.classList.add('ghost');
      setTimeout(function(){ kk.classList.remove('ghost'); kk.style.transition = ''; }, 1900); }
    var q = nameRect();
    if(q) for(var i = 0; i < 14; i++) burst(q.l + Math.random() * (q.r - q.l), q.t + Math.random() * (q.b - q.t), 3, 1.6, GHOST);
    kick();
    setTimeout(function(){ nc.classList.remove('ghost'); nameGone = false; }, 1900);
  }

  function line(x0, y0, x1, y1, fn){                                   // Bresenham, pixelesen
    var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, er = dx + dy, e2;
    for(var n = 0; n < 400; n++){ fn(x0, y0); if(x0 === x1 && y0 === y1) break; e2 = 2 * er;
      if(e2 >= dy){ er += dy; x0 += sx; } if(e2 <= dx){ er += dx; y0 += sy; } }
  }
  function burst(x, y, n, power, pal){
    pal = pal || COLORS;
    for(var j = 0; j < n; j++) sparks.push({ x: x, y: y, vx: (Math.random() - .5) * power, vy: -Math.random() * power * .8 - .2,
      life: 16 + Math.random() * 22, age: 0, c: pal[(Math.random() * pal.length) | 0] });
  }

  function frame(now){
    refresh();
    g.clearRect(0, 0, W, H);
    var n, p, t, a;
    for(n = 1; n < trail.length; n++){                                 // hasadás
      t = trail[n]; p = trail[n - 1]; a = 1 - (now - t.t) / 520;
      if(a <= 0 || t.brk) continue;
      (function(t, p, a){ line(p.x, p.y, t.x, t.y, function(x, y){ px(x + 1, y + 1, '#1a0f08', a * .9); px(x, y, a > .45 ? '#fff' : '#ffd58a', a); }); })(t, p, a);
    }
    while(trail.length && now - trail[0].t > 520) trail.shift();
    for(n = items.length - 1; n >= 0; n--){                            // tárgyak
      p = items[n]; stepBody(p);
      if(p.y - p.R > H + 4){ items.splice(n, 1); continue; }           // kiesett a kép aljáról
      drawImg(p.img, p.x, p.y, p.ang);
    }
    for(n = pieces.length - 1; n >= 0; n--){                           // kettévágott darabok
      p = pieces[n]; p.age++; p.vy += .3; p.x += p.vx; p.y += p.vy; p.ang += p.va;
      if(p.age > p.life){ pieces.splice(n, 1); continue; }
      drawImg(p.img, p.x, p.y, p.ang, Math.min(1, (p.life - p.age) / 20));
    }
    if(fall){ stepBody(fall); drawImg(sc, fall.x, fall.y, fall.ang); }
    for(n = sparks.length - 1; n >= 0; n--){                           // szikrák
      p = sparks[n]; p.age++; p.vy += .09; p.x += p.vx; p.y += p.vy;
      if(p.age > p.life){ sparks.splice(n, 1); continue; }
      a = 1 - p.age / p.life; px(p.x, p.y, p.c, a); px(p.x + 1, p.y, p.c, a); px(p.x, p.y + 1, p.c, a); px(p.x + 1, p.y + 1, p.c, a * .7);
    }
    g.globalAlpha = 1;
    if(pressed && inside) tryCut(mx, my, mx, my);                      // amíg nyomva a gomb, a penge mindig vág (mozgás nélkül is)
    if(inside) drawSword(mx, my);
    var busy = inside || sparks.length || trail.length || pieces.length || (fall && !fall.done) || items.length;
    if(busy) requestAnimationFrame(frame); else running = false;
  }
  function kick(){ if(!running){ running = true; requestAnimationFrame(frame); } }

  function onLink(e){ return e.target.closest && e.target.closest('a,button'); }
  function track(e){                                                  // egér: a hegy a kurzoron; érintés: kicsit az ujj fölött
    var r = body.getBoundingClientRect();
    mx = Math.floor((e.clientX - r.left) / S); my = Math.floor((e.clientY - r.top) / S);
    if(e.pointerType === 'touch'){ mx -= 3; my -= 14; }
  }
  function release(){                                                 // elhagytad a játékteret / felemelted az ujjad: a kard leesik
    if(inside){
      fall = { kind: 'sword', R: 6, half: 3, flat: [-Math.PI / 4, Math.PI * 3 / 4],
               x: Math.max(7, Math.min(W - 7, mx + 9)), y: Math.max(7, Math.min(H - 7, my + 9)),
               vx: Math.max(-4, Math.min(4, pvx * .4)), vy: Math.max(-5, Math.min(2, pvy * .3)),
               ang: 0, va: (pvx >= 0 ? 1 : -1) * (.08 + Math.random() * .12), rest: false, done: false, ground: H - 2 };
    }
    inside = false; pressed = false; lastX = lastY = null; body.classList.remove('sword'); if(trail.length) trail[trail.length - 1].brk = true;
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
        if(pressed){ tryCut(lastX, lastY, mx, my); nameStroke(lastX, lastY, mx, my); }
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
  body.addEventListener('pointerup', function(e){ pressed = false; nIn = nOut = null; if(e.pointerType === 'touch') release(); });
  window.addEventListener('pointerup', function(){ pressed = false; nIn = nOut = null; });
  body.addEventListener('pointercancel', release);
  body.addEventListener('pointerdown', function(e){                    // kattintás / érintés: nagy vágás + szikraeső
    if(onLink(e)) return;
    if(e.pointerType === 'mouse' && e.button !== 0) return;
    if(e.pointerType === 'mouse') e.preventDefault();                  // ne induljon szövegkijelölés / húzás, ami megszakítaná a vágást
    track(e); pressed = true;
    if(e.pointerType === 'touch'){ inside = true; lastX = mx; lastY = my; pvx = pvy = 0; body.classList.add('sword');
      if(fall){ burst(fall.x, fall.y, 14, 2.6); fall = null; } }
    var now = performance.now(), len = 14;
    for(var q = 0; q <= len; q++) trail.push({ x: mx - 7 + q, y: my - 7 + q, t: now + q * 8, brk: q === 0 });
    tryCut(mx - 7, my - 7, mx + 7, my + 7);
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
