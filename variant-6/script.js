/* Нотаріус Євгенія Татаринцева — поведінка сторінки. Без бібліотек. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ---------- графік (київський час) ---------- */
  // Пн–Пт 9:00–19:00; Сб–Нд — за попередньою домовленістю. Змінювати тут і в HTML.
  var OPEN = 9, CLOSE = 19;
  var TZ = 'Europe/Kyiv';
  try { new Intl.DateTimeFormat('uk-UA', { timeZone: TZ }); } catch (e) { TZ = 'Europe/Kiev'; }

  function kyivNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit',
        day: 'numeric', month: 'numeric', year: 'numeric', hour12: false
      }).formatToParts(new Date());
      var o = {};
      parts.forEach(function (p) { o[p.type] = p.value; });
      var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday];
      return { wd: wd, h: +o.hour % 24, m: +o.minute, d: +o.day, mo: +o.month, y: +o.year };
    } catch (e) {
      var n = new Date();
      return { wd: n.getDay(), h: n.getHours(), m: n.getMinutes(), d: n.getDate(), mo: n.getMonth() + 1, y: n.getFullYear() };
    }
  }

  function paintStatus() {
    var now = kyivNow();
    var weekday = now.wd >= 1 && now.wd <= 5;
    var mins = now.h * 60 + now.m;
    var isOpen = weekday && mins >= OPEN * 60 && mins < CLOSE * 60;
    var text;
    if (isOpen) text = 'Зараз відчинено · до 19:00';
    else if (weekday && mins < OPEN * 60) text = 'Сьогодні з 9:00 до 19:00';
    else if (now.wd >= 1 && now.wd <= 4) text = 'Завтра з 9:00 · Пн–Пт 9:00–19:00';
    else text = 'Вихідні — прийом за домовленістю';
    $$('[data-status]').forEach(function (el) {
      var t = $('[data-status-text]', el);
      if (t) t.textContent = text;
      el.classList.toggle('is-open', isOpen);
    });
    $$('[data-hours] [data-days]').forEach(function (row) {
      row.classList.toggle('is-today', row.getAttribute('data-days') === '1-5' ? weekday : !weekday);
    });
    $$('[data-clock]').forEach(function (el) {
      el.textContent = (now.h < 10 ? '0' : '') + now.h + ':' + (now.m < 10 ? '0' : '') + now.m;
    });
    return now;
  }
  var today = paintStatus();
  setInterval(paintStatus, 20000);

  /* ---------- дата словами, як у посвідчувальному написі ---------- */
  var ORD = ['', 'першого', 'другого', 'третього', 'четвертого', 'пʼятого', 'шостого', 'сьомого', 'восьмого', 'девʼятого',
    'десятого', 'одинадцятого', 'дванадцятого', 'тринадцятого', 'чотирнадцятого', 'пʼятнадцятого', 'шістнадцятого',
    'сімнадцятого', 'вісімнадцятого', 'девʼятнадцятого', 'двадцятого'];
  var TENS = { 2: 'двадцять', 3: 'тридцять', 4: 'сорок', 5: 'пʼятдесят', 6: 'шістдесят', 7: 'сімдесят', 8: 'вісімдесят', 9: 'девʼяносто' };
  var TENS_ORD = { 2: 'двадцятого', 3: 'тридцятого', 4: 'сорокового', 5: 'пʼятдесятого', 6: 'шістдесятого', 7: 'сімдесятого', 8: 'вісімдесятого', 9: 'девʼяностого' };
  var MONTHS = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
  function ordinal(n) {
    if (n <= 20) return ORD[n];
    var t = Math.floor(n / 10), u = n % 10;
    return u === 0 ? TENS_ORD[t] : TENS[t] + ' ' + ORD[u];
  }
  function yearWords(y) { return (y < 2001 || y > 2099) ? y + ' року' : 'дві тисячі ' + ordinal(y - 2000) + ' року'; }
  var deed = 'Місто Київ, ' + ordinal(today.d) + ' ' + MONTHS[today.mo - 1] + ' ' + yearWords(today.y);
  $$('[data-deed]').forEach(function (el) { el.textContent = deed; });
  $$('[data-year]').forEach(function (el) { el.textContent = today.y; });

  /* ---------- розбити слово на літери ---------- */
  $$('[data-split]').forEach(function (el) {
    var t = el.textContent;
    el.setAttribute('aria-label', t);
    el.textContent = '';
    Array.prototype.forEach.call(t, function (c, i) {
      var s = document.createElement('span');
      s.className = 'ch'; s.style.setProperty('--i', i);
      s.textContent = c;
      s.setAttribute('aria-hidden', 'true');
      el.appendChild(s);
    });
    el.classList.add('is-split');
  });

  /* ---------- великі слова під ширину ---------- */
  var cover = $('.cover');
  var word = $('.cover__word');
  var frame = $('.cover__frame');
  var mark = $('.footer__mark');
  function fit() {
    var vw = document.documentElement.clientWidth;
    var gut = parseFloat(getComputedStyle($('.wrap')).paddingLeft) || 20;
    if (word && frame) {
      word.style.setProperty('--mast-fs', '100px');
      var w = word.scrollWidth;
      var target = vw > 1180 ? Math.min(frame.offsetWidth * 0.8, vw - gut * 2) : vw - gut * 2;
      word.style.setProperty('--mast-fs', (100 * target / w).toFixed(2) + 'px');
    }
    if (mark) {
      var span = mark.firstElementChild;
      mark.style.setProperty('--mark-fs', '100px');
      var mw = span.scrollWidth;
      mark.style.setProperty('--mark-fs', (100 * (vw - gut * 1.2) / mw).toFixed(2) + 'px');
    }
  }

  /* ---------- перший екран ---------- */
  // Вступ стартує, коли готові шрифт, фото і фон (не довше 1,4 с).
  // Якщо людина гортає раніше — вступ не чекає й прискорюється, щоб обкладинка не їхала порожньою.
  var hero = cover || $('.page-hero');
  var readyAt = 0, hurried = false, started = false;
  function ready() {
    if (!hero || started) return;
    started = true; fit();
    hero.classList.add('is-ready'); readyAt = Date.now();
  }
  function hurry() {
    if (hurried || reduce || !hero) return;
    if (!started) ready();
    hurried = true;
    if (Date.now() - readyAt > 2200 || !hero.getAnimations) return;
    hero.getAnimations({ subtree: true }).forEach(function (a) {
      if (a.timeline === document.timeline && a.playState !== 'finished') { try { a.updatePlaybackRate(4); } catch (e) {} }
    });
  }
  function whenReady() {
    var waits = [];
    if (document.fonts && document.fonts.ready) waits.push(document.fonts.ready);
    $$('.cover__fg img, .cover__bg img').forEach(function (img) {
      if (img.decode) waits.push(img.decode().catch(function () {}));
    });
    Promise.all(waits).then(ready, ready);
    setTimeout(ready, 1400);
  }
  fit();
  if (reduce) ready(); else whenReady();
  var relayout = function () { fit(); measure(); onScroll(); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { relayout(); });
  window.addEventListener('load', function () { relayout(); });
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { fit(); measure(); onScroll(); }, 120); });

  /* ---------- шапка: колір секції під нею, ховається при прокрутці вниз ---------- */
  var header = $('[data-header]') || $('.header');
  var darkZones = $$('[data-theme="dark"]');
  var sheet = document.getElementById('sheet');
  var lastY = window.scrollY;
  function headerTick(y) {
    if (!header) return;
    var hh = header.offsetHeight;
    var open = sheet && sheet.classList.contains('is-open');
    var dark = open;
    if (!dark) {
      for (var i = 0; i < darkZones.length; i++) {
        var r = darkZones[i].getBoundingClientRect();
        if (r.top <= hh * 0.5 && r.bottom > hh * 0.5) { dark = true; break; }
      }
    }
    header.classList.toggle('is-dark', dark);
    header.classList.toggle('is-scrolled', y > 8 && !open);
    var away = !open && y > hh * 3 && y > lastY + 2 && !(document.activeElement && header.contains(document.activeElement));
    if (y < lastY - 2 || y < hh * 3 || open) away = false;
    if (Math.abs(y - lastY) > 2) header.classList.toggle('is-away', away);
    lastY = y;
  }

  /* ---------- мобільне меню ---------- */
  var burger = $('.burger');
  function setMenu(open) {
    if (!burger || !sheet) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    sheet.classList.toggle('is-open', open);
    document.body.classList.toggle('is-locked', open);
    headerTick(window.scrollY);
  }
  if (burger && sheet) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    sheet.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 720) setMenu(false); });
  }

  /* ---------- вступ: слова проявляються під час читання ---------- */
  var words = [];
  var statement = $('[data-words]');
  if (statement && !reduce) {
    (function wrap(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            var s = document.createElement('span'); s.className = 'w'; s.textContent = p;
            frag.appendChild(s); words.push(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) wrap(n);
      });
    })(statement);
  }

  /* ---------- кроки: горизонтальна прокрутка на широких екранах ---------- */
  var steps = $('.steps');
  var track = steps && $('.steps__track', steps);
  var stepNow = steps && $('[data-step-now]', steps);
  var travel = 0;
  function measure() {
    if (!steps || !track) return;
    var wide = window.innerWidth >= 1100 && window.innerHeight >= 640 && !reduce;
    steps.classList.toggle('is-pin', wide);
    if (wide) {
      travel = Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
      steps.style.setProperty('--travel', travel + 'px');
    } else {
      travel = 0;
      steps.style.removeProperty('--travel');
      track.style.removeProperty('--sx');
    }
  }
  measure();

  /* ---------- фото «Про мене» ---------- */
  var aboutFrame = $('[data-clip] .about__frame');

  /* ---------- один цикл прокрутки на все ---------- */
  // Ефект обкладинки: у сучасних браузерах — чистим CSS (scroll-driven animations), тут лише запасний варіант.
  var wideCover = window.matchMedia('(min-width: 1181px)');
  var coverCp = !!cover && !reduce && !(window.CSS && CSS.supports && CSS.supports('animation-timeline: view()'));
  if (coverCp) cover.classList.add('is-cp');
  function onScroll() {
    var y = window.scrollY, vh = window.innerHeight;
    headerTick(y);
    if (coverCp && wideCover.matches) {
      cover.style.setProperty('--cp', clamp(y / cover.offsetHeight, 0, 1).toFixed(4));
    }
    if (words.length) {
      var r = statement.getBoundingClientRect();
      var p = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.3), 0, 1);
      var n = words.length, k = p * (n + 6);
      for (var i = 0; i < n; i++) words[i].style.setProperty('--o', clamp(k - i, 0, 1).toFixed(3));
    }
    if (aboutFrame && !reduce) {
      var ar = aboutFrame.getBoundingClientRect();
      var q = clamp((vh - ar.top) / (vh * 0.75), 0, 1);
      aboutFrame.style.setProperty('--ci', ((1 - q) * 9).toFixed(2) + '%');
      aboutFrame.style.setProperty('--cs', ((1 - q) * 0.14).toFixed(4));
    }
    if (steps && travel > 0) {
      var sr = steps.getBoundingClientRect();
      var sp = clamp(-sr.top / travel, 0, 1);
      track.style.setProperty('--sx', (sp * travel).toFixed(1));
      steps.style.setProperty('--sp', sp.toFixed(4));
      if (stepNow) { var idx = Math.min(4, Math.floor(sp * 4.2) + 1); stepNow.textContent = '0' + idx; }
    }
  }
  // Подія scroll і так приходить раз на кадр — обробляємо одразу, без зайвого кадру затримки.
  window.addEventListener('scroll', function () { if (window.scrollY > 0) hurry(); onScroll(); }, { passive: true });
  onScroll();

  /* ---------- поява при прокрутці ---------- */
  var items = $$('[data-reveal]');
  if (mark) items.push(mark);
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- лічильники ---------- */
  var counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !reduce) {
    counters.forEach(function (el) { el.textContent = '0'; });
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        var el = en.target, to = +el.getAttribute('data-count'), t0 = null, dur = 1500;
        (function step(t) {
          if (!t0) t0 = t;
          var k = clamp((t - t0) / dur, 0, 1);
          el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(step);
        })(performance.now());
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- живий реєстр послуг ---------- */
  var panel = $('[data-panel]');
  if (panel) {
    var pin = $('.reg__panel-in', panel);
    var pn = $('[data-p-n]', panel), pt = $('[data-p-t]', panel), pf = $('[data-p-f]', panel);
    var current = null, swapT;
    var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var show = function (row, instant) {
      if (row === current) return;
      current = row;
      var fill = function () {
        pn.textContent = $('.reg__n', row).textContent;
        pt.textContent = $('.reg__t', row).textContent;
        var facts = [];
        try { facts = JSON.parse(row.getAttribute('data-facts') || '[]'); } catch (e) {}
        pf.innerHTML = facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('');
        pin.classList.remove('is-swap');
      };
      if (instant || reduce) { fill(); return; }
      pin.classList.add('is-swap');
      clearTimeout(swapT);
      swapT = setTimeout(fill, 220);
    };
    var rows = $$('.reg__row');
    rows.forEach(function (row) {
      row.addEventListener('mouseenter', function () { show(row); });
      row.addEventListener('focus', function () { show(row); });
    });
    if (rows[0]) show(rows[0], true);
  }

  /* ---------- нижня панель дзвінка (телефон) ---------- */
  var bar = $('.callbar');
  var anchor = $('.cover') || $('.page-hero__actions');
  var footer = $('.footer');
  if (bar) {
    if (!anchor || !('IntersectionObserver' in window)) bar.classList.remove('is-hidden');
    else {
      var heroVisible = true, footVisible = false;
      var sync = function () { bar.classList.toggle('is-hidden', heroVisible || footVisible); };
      new IntersectionObserver(function (en) { heroVisible = en[0].isIntersecting; sync(); }).observe(anchor);
      if (footer) new IntersectionObserver(function (en) { footVisible = en[0].isIntersecting; sync(); }, { rootMargin: '0px 0px -40% 0px' }).observe(footer);
    }
  }

  /* ---------- зміст на сторінках послуг ---------- */
  var toc = $$('.article__toc a');
  if (toc.length && 'IntersectionObserver' in window) {
    var map = {};
    toc.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var tio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          toc.forEach(function (a) { a.classList.remove('is-active'); });
          var a = map[en.target.id];
          if (a) a.classList.add('is-active');
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) tio.observe(s); });
  }
})();
