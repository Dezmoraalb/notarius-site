// Графік (Europe/Kyiv): HOURS[день 0=Нд..6=Сб] = [відкриття, закриття] у хвилинах
(function () {
var d = document, w = window;
w.__rv = 1;
var HOURS = { 1: [540, 1140], 2: [540, 1140], 3: [540, 1140], 4: [540, 1140], 5: [540, 1140], 6: [600, 900] };
var TG = '<a href="https://t.me/example" rel="noopener">Telegram</a>';

function kyivNow() {
try {
var o = {};
new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Kyiv', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false })
.formatToParts(new Date()).forEach(function (x) { o[x.type] = x.value; });
return { day: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(o.weekday), min: (+o.hour % 24) * 60 + +o.minute };
} catch (e) { var n = new Date(); return { day: n.getDay(), min: n.getHours() * 60 + n.getMinutes() }; }
}
function fmt(m) { return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); }

var chip = d.querySelector('[data-status]');
if (chip) {
var n = kyivNow(), h = HOURS[n.day], txt = chip.querySelector('.status__text'), i, k, next;
var names = ['у неділю','у понеділок','у вівторок','у середу','у четвер','у п’ятницю','у суботу'];
if (h && n.min >= h[0] && n.min < h[1]) {
chip.classList.add('is-open');
txt.innerHTML = '<strong>Зараз відчинено</strong> · до ' + fmt(h[1]);
} else {
chip.classList.add('is-closed');
if (h && n.min < h[0]) next = 'сьогодні';
else for (i = 1; i < 8; i++) { k = (n.day + i) % 7; if (HOURS[k]) { next = i === 1 ? 'завтра' : names[k]; h = HOURS[k]; break; } }
txt.innerHTML = n.day === 0
? '<strong>Неділя — за домовленістю</strong> · напишіть у ' + TG + ', узгодимо час'
: '<strong>Приймаємо ' + next + ' з ' + fmt(h[0]) + '</strong> · напишіть у ' + TG + ' — запишемо на зручний час';
}
}

var y = d.querySelector('[data-year]');
if (y) y.textContent = new Date().getFullYear();

var header = d.querySelector('.header');
function onScroll() { header.classList.toggle('is-scrolled', w.scrollY > 8); }
w.addEventListener('scroll', onScroll, { passive: true }); onScroll();
var menu = d.querySelector('.menu');
if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.open = false; });

if (!('IntersectionObserver' in w)) return;
var bar = d.querySelector('.callbar'), acts = d.querySelector('.hero__actions');
if (bar && acts) new IntersectionObserver(function (es) {
bar.classList.toggle('callbar--hidden', es[0].isIntersecting);
}).observe(acts);

if (d.documentElement.classList.contains('rv')) {
var io = new IntersectionObserver(function (es) {
es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
}, { rootMargin: '0px 0px 10% 0px' });
d.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
}
})();
