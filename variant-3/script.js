(function () {
  var d = document, h = d.querySelector('.header');
  function onScroll() { h && h.classList.toggle('is-scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var y = d.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();

  /* «Сьогодні»: текст за київським часом. HTML за замовчуванням — загальний графік */
  try {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Kyiv', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday),
        t = +p.hour + p.minute / 60, open = false, k = 'Сьогодні', v;
    if (wd >= 1 && wd <= 5) {
      if (t < 9) v = 'приймаю з 9:00 до 19:00';
      else if (t < 19) { open = true; v = 'приймаю до 19:00'; }
      else if (wd === 5) { k = 'Завтра, у суботу'; v = 'приймаю з 10:00'; }
      else { k = 'Завтра'; v = 'приймаю з 9:00'; }
    } else if (wd === 6) {
      if (t < 10) v = 'приймаю з 10:00 до 15:00';
      else if (t < 15) { open = true; v = 'приймаю до 15:00'; }
      else { k = 'Завтра'; v = 'за домовленістю'; }
    } else if (wd === 0) { v = 'за домовленістю'; }
    var kk = d.querySelector('[data-today-k]'), vv = d.querySelector('[data-today-v]');
    if (v && kk && vv) { kk.textContent = k; vv.textContent = v; }
    var f = d.querySelector('[data-open-flag]');
    if (f) f.classList.toggle('is-open', open);
  } catch (e) {}

  if (!('IntersectionObserver' in window)) {
    d.querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); });
    return;
  }

  /* Панель дзвінка з’являється, коли кнопки hero пішли за верхній край */
  var cb = d.querySelector('.callbar'), ha = d.querySelector('.hero__actions');
  if (cb && ha) {
    cb.classList.add('is-armed');
    new IntersectionObserver(function (e) {
      cb.classList.toggle('is-visible', !e[0].isIntersecting && e[0].boundingClientRect.top < 0);
    }).observe(ha);
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  d.querySelectorAll('[data-reveal]').forEach(function (el, i) {
    el.style.transitionDelay = (i % 3) * 60 + 'ms';
    io.observe(el);
  });
})();
