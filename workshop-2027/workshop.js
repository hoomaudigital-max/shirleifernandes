/* Workshop 2027 — interações leves, sem dependências. */
(function () {
  'use strict';

  /* Link do checkout da Hotmart: colar aqui quando estiver pronto.
     Enquanto estiver vazio, o botão de inscrição continua apontando para a própria seção. */
  var CHECKOUT_URL = 'https://pay.hotmart.com/G108734264C';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  // Repassa a origem da visita (UTMs) ao checkout da Hotmart
  function withUtm(url) {
    try {
      var u = new URL(url), src = {}, keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
      try { var at = JSON.parse(localStorage.getItem('sf_attribution_v1') || 'null'); if (at && at.last) src = at.last.params || {}; } catch (e) {}
      var q = new URLSearchParams(location.search);
      keys.forEach(function (k) { var v = q.get(k) || src[k]; if (v && !u.searchParams.has(k)) u.searchParams.set(k, v); });
      var s = u.searchParams.get('utm_source');
      if (s && !u.searchParams.has('src')) u.searchParams.set('src', s);
      return u.toString();
    } catch (e) { return url; }
  }

  if (CHECKOUT_URL) {
    $$('[data-checkout]').forEach(function (a) {
      a.href = withUtm(CHECKOUT_URL);
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  // Entrada da abertura
  var done = false;
  function loaded() { if (done) return; done = true; requestAnimationFrame(function () { root.classList.add('is-loaded'); }); }
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 700); })]).then(loaded);
  } else { loaded(); }
  setTimeout(loaded, 1200);

  // Revelação no scroll
  var items = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  // Topo com borda ao rolar e barra fixa de inscrição no celular
  var top = document.querySelector('.top');
  var bar = document.querySelector('.sticky-cta');
  var hero = document.querySelector('.hero');
  var offer = document.getElementById('inscricao');
  var ticking = false;
  function frame() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    if (top) top.classList.toggle('is-scrolled', y > 10);
    if (bar && hero && offer) {
      var vh = window.innerHeight;
      var pastHero = hero.getBoundingClientRect().bottom < 0;
      var o = offer.getBoundingClientRect();
      var atOffer = o.top < vh && o.bottom > 0;
      var show = pastHero && !atOffer;
      bar.classList.toggle('is-visible', show);
      bar.setAttribute('aria-hidden', show ? 'false' : 'true');
      var link = bar.querySelector('a');
      if (link) link.tabIndex = show ? 0 : -1;
    }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();
})();
