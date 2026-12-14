(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

  // mobile menu
  var burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', function(){
      var open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open);
    });
    $('.drawer a').forEach(function(a){ a.addEventListener('click', function(){ document.body.classList.remove('menu-open'); }); });
  }

  // reveal on scroll + count-up numbers
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      if (e.target.dataset.count) countUp(e.target);
      io.unobserve(e.target);
    });
  }, {threshold:.18});
  $('.reveal,.curtain,[data-count]').forEach(function(el){ io.observe(el); });

  function countUp(el){
    var end = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1]||'').length,
        suffix = el.dataset.suffix || '', t0 = null;
    if (reduce) { el.textContent = end.toFixed(dec) + suffix; return; }
    (function step(t){
      t0 = t0 || t;
      var p = Math.min((t - t0) / 1400, 1), v = end * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toFixed(dec) + suffix;
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  // gentle parallax
  var par = $('[data-parallax]');
  if (par.length && !reduce) {
    var ticking = false;
    var run = function(){
      var vh = innerHeight;
      par.forEach(function(box){
        var r = box.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var img = box.querySelector('img') || box;
        var k = ((r.top + r.height/2) - vh/2) / vh;           // -0.5..0.5
        img.style.transform = 'translate3d(0,' + (-k * 40).toFixed(1) + 'px,0)';
      });
      ticking = false;
    };
    addEventListener('scroll', function(){ if (!ticking) { ticking = true; requestAnimationFrame(run); } }, {passive:true});
    run();
  }

  // hero word rotator: Be Healthy / Younger / Gorgeous / a better you (the clinic's own pillars)
  var words = $('.rotator span');
  if (words.length) {
    var wi = 0; words[0].classList.add('on');
    if (!reduce) setInterval(function(){
      var cur = words[wi]; wi = (wi + 1) % words.length; var nxt = words[wi];
      cur.classList.remove('on'); cur.classList.add('off');
      nxt.classList.remove('off'); nxt.classList.add('on');
      setTimeout(function(){ cur.classList.remove('off'); }, 950);
    }, 2600);
  }

  // hero slider: crossfade + slow zoom, advances when the active progress bar finishes (so pausing the CSS animation pauses the slider)
  var hero = document.querySelector('.hero[aria-roledescription="carousel"]');
  if (hero) {
    var slides = $('.slide', hero), bars = $('.bar', hero), cur = 0;
    var go = function(n){
      cur = (n + slides.length) % slides.length;
      slides.forEach(function(s, i){ s.classList.toggle('on', i === cur); });
      bars.forEach(function(b, i){
        b.classList.remove('on'); void b.offsetWidth;          // restart the fill animation
        b.classList.toggle('done', i < cur);
        b.classList.toggle('on', i === cur);
      });
    };
    bars.forEach(function(b, i){
      b.addEventListener('click', function(){ go(i); });
      b.querySelector('i').addEventListener('animationend', function(){ if (i === cur) go(cur + 1); });
    });
    $('.arrows button', hero).forEach(function(b){ b.addEventListener('click', function(){ go(cur + (+b.dataset.dir)); }); });
    hero.addEventListener('mouseenter', function(){ hero.classList.add('paused'); });
    hero.addEventListener('mouseleave', function(){ hero.classList.remove('paused'); });
    var x0 = null;
    hero.addEventListener('touchstart', function(e){ x0 = e.touches[0].clientX; }, {passive:true});
    hero.addEventListener('touchend', function(e){
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1));
    });
  }

  // cursor spotlight on tiles
  $('.tile').forEach(function(t){
    t.addEventListener('pointermove', function(e){
      var r = t.getBoundingClientRect();
      t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      t.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  // open/closed status in Thailand time (Mon, Wed-Sun 11:00-20:00, closed Tuesday)
  var st = document.querySelector('[data-status]');
  var t = new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Bangkok'}));
  var day = t.getDay(), mins = t.getHours()*60 + t.getMinutes();
  var open = day !== 2 && mins >= 660 && mins < 1200;
  $('[data-days]').forEach(function(r){ if (r.dataset.days.split(',').indexOf(String(day)) > -1) r.classList.add('now'); });
  $('[data-status]').forEach(function(s){
    s.textContent = open ? 'Open now' : 'Closed now';
    s.classList.toggle('closed', !open);
  });

  // open the service section matching the #hash
  var target = location.hash && document.querySelector('details' + location.hash);
  if (target) { target.open = true; setTimeout(function(){ target.scrollIntoView({block:'start'}); }, 50); }

  // lightbox
  var lb = document.getElementById('lightbox');
  if (lb) {
    var big = lb.querySelector('img');
    $('.gallery button').forEach(function(b){
      b.addEventListener('click', function(){
        var im = b.querySelector('img');
        big.src = im.src; big.alt = im.alt; lb.showModal();
      });
    });
    lb.addEventListener('click', function(e){ if (e.target === lb || e.target === big) lb.close(); });
  }
  // demo expiry countdown (fixed deadline, 5 days after this version was made)
  var DEADLINE = new Date('2026-12-18T08:45:50Z').getTime();
  var bar = document.querySelector('.demo-bar'), cd = document.querySelector('[data-countdown]'), ex = document.querySelector('[data-expiry]');
  var pad = function(n){ return (n < 10 ? '0' : '') + n; };
  function tickExpiry(){
    var left = DEADLINE - Date.now();
    if (left <= 0) {
      bar.classList.add('expired');
      ex.innerHTML = 'เว็บไซต์นี้หมดอายุแล้ว · <a class="demo-contact" href="https://uzismas-portfolio.vercel.app/#contact">โปรดติดต่อผู้ดูแล</a>';
      var pt = document.querySelector('[data-pop-time]');
      if (pt) pt.textContent = 'เว็บไซต์นี้หมดอายุแล้ว';
      lockSite();
      return;
    }
    var s = Math.floor(left / 1000);
    var popTime = document.querySelector('[data-pop-time]');
    if (popTime) popTime.textContent = 'เหลือเวลาอีก ' + Math.floor(s / 86400) + ' วัน ' + Math.floor(s % 86400 / 3600) + ' ชั่วโมง ' + Math.floor(s % 3600 / 60) + ' นาที ' + (s % 60) + ' วินาที ก่อนเว็บไซต์จะปิด';
    cd.textContent = Math.floor(s / 86400) + ' วัน ' + pad(Math.floor(s % 86400 / 3600)) + ' ชม. ' + pad(Math.floor(s % 3600 / 60)) + ' น. ' + pad(s % 60) + ' วิ';
    setTimeout(tickExpiry, 1000);
  }
  if (bar && cd) {
    tickExpiry();
    var setBarH = function(){ document.documentElement.style.setProperty('--bar-h', bar.offsetHeight + 'px'); };
    setBarH(); addEventListener('resize', setBarH);
  }

  // credit watermark: thin white "uzismas" lines drifting diagonally across the screen
  var mark = document.createElement('div');
  mark.className = 'mark'; mark.setAttribute('aria-hidden', 'true');
  var inner = document.createElement('div'); inner.className = 'mark-inner';
  var word = '<span>uzismas</span>', half = new Array(41).join(word);
  for (var r = 0; r < 26; r++) {
    var row = document.createElement('div');
    row.className = 'mark-row';
    row.style.marginLeft = (r % 3) * -70 + 'px';
    row.innerHTML = half + half;               // two identical halves so the -50% loop is seamless
    inner.appendChild(row);
  }
  mark.appendChild(inner); document.body.appendChild(mark);
  // demo reminder popup: reappears every 30 seconds until closed (timer survives page changes in the same tab)
  var pop = document.createElement('div');
  pop.className = 'demo-pop'; pop.hidden = true;
  pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true'); pop.setAttribute('aria-labelledby', 'demo-pop-title');
  pop.innerHTML = '<div class="demo-pop-box"><h2 id="demo-pop-title">เว็บไซต์ตัวอย่าง (Demo)</h2>' +
    '<p>นี่เป็นเพียงเว็บไซต์ตัวอย่างเท่านั้น หากสนใจใช้งานจริง โปรดติดต่อผู้ดูแลหรือผู้จัดทำระบบ</p>' +
    '<p class="demo-pop-time" data-pop-time></p>' +
    '<div class="demo-pop-btns"><a class="btn btn-dark" href="https://uzismas-portfolio.vercel.app/#contact">ติดต่อผู้จัดทำเว็บไซต์</a>' +
    '<button class="btn btn-outline" type="button">ปิด</button></div></div>';
  document.body.appendChild(pop);
  var popBtn = pop.querySelector('button'), POP_MS = 30000, popTimer;
  function popSchedule(){
    var due = parseInt(sessionStorage.getItem('vieraPopDue'), 10);
    if (!due) { due = Date.now() + POP_MS; sessionStorage.setItem('vieraPopDue', due); }
    clearTimeout(popTimer);
    popTimer = setTimeout(popShow, Math.max(due - Date.now(), 0));
  }
  function popShow(){ if (document.querySelector(".demo-lock")) return; pop.hidden = false; popBtn.focus(); }
  function popClose(){
    pop.hidden = true;
    sessionStorage.setItem('vieraPopDue', Date.now() + POP_MS);
    popSchedule();
  }
  popBtn.addEventListener('click', popClose);
  addEventListener('keydown', function(e){ if (e.key === 'Escape' && !pop.hidden) popClose(); });
  popSchedule();

  // expired: lock the whole site behind a screen that cannot be closed, pointing to the maker's portfolio
  function lockSite(){
    if (document.querySelector(".demo-lock")) return;
    if (pop) pop.hidden = true;
    clearTimeout(popTimer);
    var lk = document.createElement('div');
    lk.className = 'demo-pop demo-lock';
    lk.setAttribute('role', 'alertdialog'); lk.setAttribute('aria-modal', 'true'); lk.setAttribute('aria-labelledby', 'demo-lock-title');
    lk.innerHTML = '<div class="demo-pop-box"><h2 id="demo-lock-title">เว็บไซต์นี้หมดอายุแล้ว</h2>' +
      '<p>โปรดติดต่อผู้ดูแลระบบหรือผู้จัดทำระบบ</p>' +
      '<a class="btn btn-dark" href="https://uzismas-portfolio.vercel.app/#contact">ติดต่อผู้ดูแลระบบ</a></div>';
    Array.prototype.forEach.call(document.body.children, function(el){ el.inert = true; });
    document.body.appendChild(lk);
    document.documentElement.style.overflow = 'hidden';
    lk.querySelector('a').focus();
  }
  if (/[?&]expired/.test(location.search)) lockSite();   // preview the locked screen
})();
