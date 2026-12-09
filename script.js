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
      if(cat !== 'All' && w.category !== cat) return;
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

  var cats = ['All'];
  works.forEach(function(w){ if(cats.indexOf(w.category) < 0) cats.push(w.category); });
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

  function open(w){
    var body = w.video
      ? '<iframe src="'+esc(w.video)+'" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>'
      : 'VIDEO COMING SOON';
    mtitle.textContent = '▶ ' + w.title;
    inner.innerHTML = '<div class="frame">'+body+'</div><div class="meta">'+esc(w.role)+' · '+esc(w.year)+'</div>';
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

/* PIXEL ART HÁTTÉR: éjszakai kastély, holddal és csillagokkal */
(function(){
  var c = document.getElementById('pixel'); if(!c) return;
  var W = 200, H = 120, OY = 44; c.width = W; c.height = 150;
  var g = c.getContext('2d');
  var base = document.createElement('canvas'); base.width = W; base.height = H;
  var b = base.getContext('2d');

  function px(x,y,col){ b.fillStyle = col; b.fillRect(x|0,y|0,1,1); }
  function rect(x,y,w,h,col){ b.fillStyle = col; b.fillRect(x,y,w,h); }
  var seed = 11; function rnd(){ seed = (seed*16807) % 2147483647; return seed/2147483647; }
  var bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  /* ég: dithereltt színátmenet */
  var sky = ['#05080d','#0a1520','#0f2434','#17394d','#2a5a70','#5f98ab'];
  for(var y=0;y<H;y++){
    var v = Math.min(y/(H*0.8),1)*(sky.length-1), i = Math.floor(v), f = v-i;
    for(var x=0;x<W;x++){
      var hi = (i < sky.length-1) && f > bayer[y%4][x%4]/16;
      px(x,y, sky[hi ? i+1 : i]);
    }
  }

  /* hold + dithered fényudvar */
  var mx = 168, my = 12, R = 9;
  for(var dy=-R-7; dy<=R+7; dy++) for(var dx=-R-7; dx<=R+7; dx++){
    var d = Math.sqrt(dx*dx+dy*dy);
    if(d <= R) px(mx+dx,my+dy,'#e8f0f5');
    else if(d < R+7 && (R+7-d)/7 > bayer[(my+dy)&3][(mx+dx)&3]/16) px(mx+dx,my+dy,'#3d6f85');
  }
  [[-3,-3],[2,-4],[3,2],[-4,3],[0,5],[-1,0]].forEach(function(p){ px(mx+p[0],my+p[1],'#b4c6d3'); });

  /* dombok */
  for(var x2=0;x2<W;x2++){
    var yf = Math.round(86 + Math.sin(x2*.05)*5 + Math.sin(x2*.13)*2);
    rect(x2,yf,1,H-yf,'#0d1f2c');
    var yn = Math.round(100 + Math.sin(x2*.07+2)*4);
    rect(x2,yn,1,H-yn,'#07121a');
  }

  /* kastély */
  var K = '#04080c';
  function cren(x,y,w){ for(var i=0;i<w;i+=2) rect(x+i,y-2,1,2,K); }
  function roof(x,y,w,h){
    var half = w/2;
    for(var r=0;r<h;r++){ var inset = Math.floor(r*half/h); rect(x+inset,y-1-r,w-2*inset,1,K); }
  }
  rect(36,86,34,16,K);  cren(36,86,34);   /* bal fal */
  rect(130,84,36,18,K); cren(130,84,36); /* jobb fal */
  rect(84,62,32,40,K);  cren(84,62,32);  /* donjon */
  rect(66,70,14,32,K);  roof(65,70,16,8);
  rect(120,66,14,36,K); roof(119,66,16,8);
  rect(96,44,8,18,K);   roof(94,44,12,9);
  /* zászló */
  rect(100,26,1,8,K); px(101,26,'#d4ff3a'); px(102,27,'#d4ff3a'); px(101,28,'#d4ff3a');
  /* kapu */
  rect(96,88,8,14,'#0a1c28'); rect(97,87,6,1,'#0a1c28'); rect(98,92,4,10,'#6e4f1c');
  /* világító ablakok */
  [[90,72],[110,72],[100,52],[72,80],[127,78],[100,70],[144,92],[50,94]].forEach(function(p){ px(p[0],p[1],'#ffd76a'); });
  px(100,51,'#ffd76a');

  /* talaj és köd */
  rect(0,102,W,H-102,'#050d13');
  for(var fy=94; fy<106; fy++) for(var fx=0; fx<W; fx++){
    var t = 1-Math.abs(fy-100)/6;
    if(t > bayer[fy&3][fx&3]/16) px(fx,fy,'#1a3a4b');
  }

  /* csillagok */
  var stars = [];
  for(var s=0;s<48;s++){
    var sx = Math.floor(rnd()*W), sy = Math.floor(rnd()*(OY+58));
    if(Math.hypot(sx-mx,sy-(my+OY)) < R+9) continue;
    if(sx>88 && sx<114 && sy>24+OY) continue;
    stars.push({x:sx,y:sy,on:rnd()>.35});
  }
  function draw(){
    g.fillStyle = '#05080d'; g.fillRect(0,0,W,OY);
    g.drawImage(base,0,OY);
    stars.forEach(function(s){
      g.fillStyle = s.on ? '#e6eef5' : '#4f7f94';
      g.fillRect(s.x,s.y,1,1);
    });
  }
  draw();
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    setInterval(function(){
      for(var k=0;k<5;k++){ var st = stars[Math.floor(Math.random()*stars.length)]; if(st) st.on = !st.on; }
      draw();
    }, 700);
  }
})();
