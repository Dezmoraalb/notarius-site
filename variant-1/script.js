(function () {
  var d = document, root = d.documentElement, b = d.body, IO = 'IntersectionObserver' in window;

  // Графік (дублює контакти): [день 0=Нд] -> [відкриття, закриття] у хвилинах
  var OPEN_HOURS = { 1: [540, 1140], 2: [540, 1140], 3: [540, 1140], 4: [540, 1140], 5: [540, 1140], 6: [600, 900] };

  // Статус за київським часом
  var el = d.querySelector('[data-status]');
  if (el) {
    try {
      var m = {};
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Kyiv', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
        .formatToParts(new Date()).forEach(function (p) { m[p.type] = p.value; });
      var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(m.weekday);
      var t = (+m.hour) * 60 + (+m.minute), h = OPEN_HOURS[day], txt, closed = true;
      if (h && t >= h[0] && t < h[1]) {
        closed = false;
        var left = h[1] - t;
        txt = left <= 30 ? 'Відчинено ще ' + left + ' хв' : 'Зараз відчинено · до ' + (h[1] / 60) + ':00';
      } else if (day === 0) {
        txt = 'Сьогодні — за попереднім записом';
      } else {
        txt = 'Зачинено · напишіть у Telegram, відповімо зранку';
      }
      el.textContent = txt;
      if (closed) el.classList.add('is-closed');
      el.hidden = false;
    } catch (e) {}
  }

  var y = d.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();

  // Мобільна панель дзвінка: ховаємо, поки на екрані кнопки першого екрана
  var cta = d.querySelector('[data-hero-cta]');
  if (IO && cta) {
    b.classList.add('callbar-js');
    new IntersectionObserver(function (e) {
      b.classList.toggle('callbar-on', !e[0].isIntersecting && e[0].boundingClientRect.top < 0);
    }).observe(cta);
  }

  // Делікатна поява при скролі — лише нижче першого екрана
  if (!IO || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.classList.add('js');
  var items = d.querySelectorAll('.section-head, .service, .portrait, .about-head, .about-copy, .step, .doc-card, .price-note, .faq-head, .qa, .contacts-card');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  var vh = innerHeight;
  items.forEach(function (it) {
    if (it.getBoundingClientRect().top > vh) { it.classList.add('reveal'); io.observe(it); }
  });
})();
