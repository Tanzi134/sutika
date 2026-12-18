/* Sutika Gruha — vanilla JS */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var header = $('#header'), prog = $('#progress'), toTop = $('#toTop'), ticking = false;
  function onScroll() {
    var y = window.scrollY || 0, max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle('is-scrolled', y > 10);
    prog.style.width = (max > 0 ? y / max * 100 : 0) + '%';
    toTop.classList.toggle('is-visible', y > 700);
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  var page = document.body.getAttribute('data-page'), link = document.body.getAttribute('data-link') || page;
  $$('[data-spy]').forEach(function (el) { el.classList.toggle('is-active', el.getAttribute('data-spy') === page); });
  $$('.dropdown a, .sidebox a.sl').forEach(function (a) { if (a.getAttribute('data-page') === link) a.classList.add('is-active'); });
  var burger = $('#burger'), nav = $('#nav');
  function closeMenu() { nav.classList.remove('is-open'); burger.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
  burger.addEventListener('click', function (e) { e.stopPropagation(); var o = nav.classList.toggle('is-open'); burger.classList.toggle('is-open', o); burger.setAttribute('aria-expanded', String(o)); document.body.style.overflow = o ? 'hidden' : ''; });
  $$('.nav a').forEach(function (a) { a.addEventListener('click', closeMenu); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1100) closeMenu(); });
  $$('.has-dropdown').forEach(function (li) {
    var btn = $('.nav__toggle', li);
    btn.addEventListener('click', function (e) { e.stopPropagation(); var open = !li.classList.contains('is-open'); $$('.has-dropdown').forEach(function (o) { o.classList.remove('is-open'); }); li.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.has-dropdown')) $$('.has-dropdown').forEach(function (o) { o.classList.remove('is-open'); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); } });

  var rev = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } }); }, { threshold: .1, rootMargin: '0px 0px -40px 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else { rev.forEach(function (el) { el.classList.add('is-visible'); }); }

  /* hero poster slider */
  var slides = $$('.hero__slide'), dotsWrap = $('#heroDots'), cur = 0, timer;
  if (slides.length > 1 && dotsWrap) {
    var dots = slides.map(function (_, i) { var b = document.createElement('button'); b.type = 'button'; b.className = 'hero__dot'; b.setAttribute('aria-label', 'Slide ' + (i + 1)); b.addEventListener('click', function () { go(i); }); dotsWrap.appendChild(b); return b; });
    var go = function (i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === cur); });
      dots.forEach(function (d, k) { d.classList.remove('is-active'); if (k === cur) { void d.offsetWidth; d.classList.add('is-active'); } });
      clearTimeout(timer); if (!reduce) timer = setTimeout(function () { go(cur + 1); }, 6500);
    };
    $$('[data-hero]').forEach(function (b) { b.addEventListener('click', function () { go(cur + (b.getAttribute('data-hero') === 'next' ? 1 : -1)); }); });
    go(0);
  }

  /* slider arrows */
  $$('.slider').forEach(function (s) {
    var track = $('.slider__track', s);
    $$('.slider__btn', s).forEach(function (b) { b.addEventListener('click', function () { track.scrollBy({ left: (b.getAttribute('data-dir') === 'next' ? 1 : -1) * Math.min(track.clientWidth * .8, 540), behavior: reduce ? 'auto' : 'smooth' }); }); });
  });

  /* modal: images + videos */
  var lb = $('#lightbox'), host = $('#lightboxBody');
  function openModal(html) { host.innerHTML = html; if (lb.showModal) lb.showModal(); }
  lb.addEventListener('close', function () { host.innerHTML = ''; });
  document.addEventListener('click', function (e) {
    var img = e.target.closest('img[data-zoom]');
    if (img) { openModal('<img src="' + (img.currentSrc || img.src) + '" alt="">'); return; }
    var v = e.target.closest('[data-video]');
    if (v) {
      var src = v.getAttribute('data-video'), yt = src.match(/(?:youtube\.com\/(?:shorts\/|embed\/|watch\?v=)|youtu\.be\/)([\w-]{6,})/) || (/^[\w-]{9,12}$/.test(src) ? [0, src] : null);
      openModal(yt ? '<iframe src="https://www.youtube.com/embed/' + yt[1] + '?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="Video"></iframe>' : '<video src="' + src + '" controls autoplay playsinline></video>');
      return;
    }
    if (e.target === lb || e.target.closest('[data-close]')) lb.close();
  });

  /* contact form */
  var form = $('#contactForm');
  if (form) {
    var st = $('#formStatus');
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var ok = true;
      $$('.field', form).forEach(function (f) {
        var i = $('input,textarea', f), bad = i.hasAttribute('required') && !i.value.trim();
        if (!bad && i.type === 'email' && i.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value)) bad = true;
        f.classList.toggle('has-error', bad); if (bad) ok = false;
      });
      if (!ok) { st.textContent = ''; return; }
      var v = function (n) { return form.elements[n].value.trim(); };
      st.innerHTML = 'Thank you. Please call or WhatsApp us on <a href="https://wa.me/918928827127?text=' + encodeURIComponent('Name: ' + v('name') + '\nContact: ' + v('phone') + '\n' + v('subject') + '\n' + v('comment')) + '" target="_blank" rel="noopener">8928827127</a> to complete your request.';
    });
  }
})();
