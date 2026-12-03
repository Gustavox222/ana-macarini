/* Macarini Face & Sorriso · interações
   GSAP: entrada do hero (SplitText), títulos que sobem palavra a palavra, biografia que acende com a rolagem,
         números que contam, brilho que passa nos dentes, passos do tratamento, parallax leve da galeria.
   Motion: molas nos botões, botões magnéticos, troca de tom dos dentes, acordeão com mola.
   Sem bibliotecas: menu, vídeo, "aberto agora" no fuso de São Paulo, holofote dos cartões, carrossel. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = doc.classList.contains('reduce');
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var G = window.gsap || null;
  var ST = window.ScrollTrigger || null;
  var M = window.Motion || null;
  var spring = function (k, d) { return { type: 'spring', stiffness: k, damping: d }; };
  if (G && ST) G.registerPlugin(ST);
  if (G && window.SplitText) G.registerPlugin(window.SplitText);
  var split = function (el, type) { try { return window.SplitText ? window.SplitText.create(el, { type: type, wordsClass: 'wd', charsClass: 'ch', linesClass: 'ln' }) : null; } catch (e) { return null; } };

  /* ------------------------------------------------------------ topo: fica opaco ao rolar e some ao descer */
  var top = $('[data-top]');
  var lastY = window.scrollY;
  var fab = $('[data-fab]');
  function onScroll() {
    var y = window.scrollY;
    if (top) {
      top.classList.toggle('is-solid', y > 40);
      top.classList.toggle('is-hidden', y > 500 && y > lastY + 4 && !document.body.classList.contains('menu-open'));
      if (y < lastY - 4) top.classList.remove('is-hidden');
    }
    if (fab) fab.classList.toggle('is-on', y > window.innerHeight * 0.8);
    lastY = y;
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ------------------------------------------------------------ menu do celular */
  var burger = $('[data-burger]');
  var menu = $('[data-menu]');
  function setMenu(open) {
    if (!menu || !burger) return;
    burger.setAttribute('aria-expanded', String(open));
    $('.sr', burger).textContent = open ? 'Fechar menu' : 'Abrir menu';
    document.body.classList.toggle('menu-open', open);
    if (open) {
      menu.hidden = false;
      if (top) top.classList.remove('is-hidden');
      if (G && !reduce) G.fromTo($$('nav a, .btn, .menu__meta', menu), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' });
      var first = $('a', menu); if (first) first.focus({ preventScroll: true });
    } else {
      menu.hidden = true;
    }
  }
  if (burger) burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth > 1100 && document.body.classList.contains('menu-open')) setMenu(false); });

  /* ------------------------------------------------------------ vídeo do hero: versão em pé no celular, tenta tocar de novo, botão de pausa */
  var video = $('[data-hero-video]');
  var vbtn = $('[data-video-toggle]');
  var userPaused = false;
  if (video) {
    var portrait = window.matchMedia('(max-aspect-ratio: 4/5) and (max-width: 600px)').matches;
    var want = portrait ? 'video/hero-m.mp4?v=1' : 'video/hero.mp4?v=1';
    if (video.currentSrc && video.currentSrc.indexOf(want.split('?')[0]) === -1) {
      video.src = want;
      if (portrait) video.poster = 'video/hero-poster-m.webp?v=1';
    } else if (portrait) video.poster = 'video/hero-poster-m.webp?v=1';
    var tryPlay = function () { if (userPaused) return; var p = video.play(); if (p && p.catch) p.catch(function () {}); };
    tryPlay();
    ['loadeddata', 'canplay'].forEach(function (ev) { video.addEventListener(ev, tryPlay); });
    ['touchstart', 'scroll', 'keydown', 'pointerdown'].forEach(function (ev) { window.addEventListener(ev, tryPlay, { once: true, passive: true }); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tryPlay(); });
    var syncBtn = function () {
      if (!vbtn) return;
      var paused = video.paused;
      vbtn.setAttribute('aria-pressed', String(paused));
      vbtn.setAttribute('aria-label', paused ? 'Tocar o vídeo de fundo' : 'Pausar o vídeo de fundo');
    };
    video.addEventListener('play', syncBtn);
    video.addEventListener('pause', syncBtn);
    if (vbtn) vbtn.addEventListener('click', function () {
      if (video.paused) { userPaused = false; tryPlay(); } else { userPaused = true; video.pause(); }
    });
  }

  /* ------------------------------------------------------------ "aberto agora" no fuso de São Paulo */
  var openTag = $('[data-open]');
  function spNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
      return { day: day, min: parseInt(o.hour, 10) * 60 + parseInt(o.minute, 10) };
    } catch (e) { var d = new Date(); return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() }; }
  }
  (function () {
    var n = spNow();
    var row = $('.hours tr[data-day="' + n.day + '"]');
    if (row) row.classList.add('is-today');
    if (!openTag) return;
    var weekday = n.day >= 1 && n.day <= 5;
    var isOpen = weekday && n.min >= 510 && n.min < 1110;
    openTag.textContent = isOpen ? 'Aberto agora' : 'Fechado agora';
    openTag.classList.toggle('is-closed', !isOpen);
    openTag.hidden = false;
  })();

  /* ------------------------------------------------------------ escolha do tom (Motion na troca) */
  var shades = $('[data-shades]');
  var teeth = $('[data-teeth]');
  var note = $('[data-shade-note]');
  var tag = $('[data-shade-tag]');
  if (shades && teeth) {
    var btns = $$('button', shades);
    btns.forEach(function (b) { b.style.setProperty('--sw', b.getAttribute('data-shade')); });
    var pick = function (b, focus) {
      btns.forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); x.tabIndex = x === b ? 0 : -1; });
      teeth.style.setProperty('--shade', b.getAttribute('data-shade'));
      if (note) note.textContent = b.getAttribute('data-note');
      if (tag) tag.textContent = b.textContent.trim();
      if (focus) b.focus();
      if (M && !reduce) {
        M.animate(b, { scale: [0.92, 1] }, spring(500, 15));
        if (tag) M.animate(tag, { opacity: [0, 0.9], y: [14, 0] }, spring(260, 22));
        if (note) M.animate(note, { opacity: [0, 1], y: [8, 0] }, { duration: 0.45 });
        M.animate(teeth, { scale: [0.985, 1] }, spring(300, 12));
      }
      if (G && !reduce) sweep();
    };
    btns.forEach(function (b, i) {
      b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1;
      b.addEventListener('click', function () { pick(b); });
      b.addEventListener('keydown', function (e) {
        var k = e.key, j = i;
        if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % btns.length;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i - 1 + btns.length) % btns.length;
        else return;
        e.preventDefault(); pick(btns[j], true);
      });
    });
    var start = btns.filter(function (b) { return b.getAttribute('aria-checked') === 'true'; })[0] || btns[0];
    teeth.style.setProperty('--shade', start.getAttribute('data-shade'));
  }
  var sweepEl = $('[data-sweep]');
  var sweepTw = null;
  function sweep() {
    if (!G || !sweepEl) return;
    if (sweepTw) sweepTw.kill();
    sweepTw = G.fromTo(sweepEl, { attr: { x: -160 } }, { attr: { x: 640 }, duration: 1.3, ease: 'power2.inOut' });
  }

  /* ------------------------------------------------------------ mapa do Google só depois do clique (privacidade)
     sem JS, o botão é um link comum para o Google Maps */
  var mapLoad = $('[data-map-load]');
  var mapTpl = $('[data-map-tpl]');
  if (mapLoad && mapTpl && mapTpl.content) {
    mapLoad.addEventListener('click', function (e) {
      e.preventDefault();
      var frame = mapTpl.content.firstElementChild.cloneNode(true);
      var box = mapTpl.parentNode;
      var ph = $('[data-map-ph]', box);
      box.appendChild(frame);
      if (ph) ph.remove();
      box.classList.add('is-live');
      frame.focus();
    });
  }

  /* ------------------------------------------------------------ carrossel das avaliações */
  var track = $('[data-track]');
  if (track) {
    var step = function (dir) {
      var card = $('.rc', track);
      var w = card ? card.getBoundingClientRect().width + 16 : track.clientWidth * 0.8;
      track.scrollBy({ left: dir * w, behavior: reduce ? 'auto' : 'smooth' });
    };
    var prev = $('[data-prev]'), next = $('[data-next]');
    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });
    track.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });
  }

  /* ------------------------------------------------------------ holofote dos cartões */
  if (fine) $$('[data-spot]').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--x', (e.clientX - r.left) + 'px');
      c.style.setProperty('--y', (e.clientY - r.top) + 'px');
    });
  });

  /* ------------------------------------------------------------ acordeão com mola (Motion) */
  $$('[data-acc] details').forEach(function (d) {
    var sum = $('summary', d), body = $('.acc__b', d);
    sum.addEventListener('click', function (e) {
      if (!M || reduce) return;
      e.preventDefault();
      if (d.open) {
        var h = body.offsetHeight;
        M.animate(body, { height: [h + 'px', '0px'], opacity: [1, 0] }, { duration: 0.3 }).finished.then(function () { d.open = false; body.style.height = ''; body.style.opacity = ''; });
      } else {
        d.open = true;
        var full = body.offsetHeight;
        M.animate(body, { height: ['0px', full + 'px'], opacity: [0, 1] }, spring(300, 30)).finished.then(function () { body.style.height = ''; });
      }
    });
  });

  /* ------------------------------------------------------------ Motion: molas e ímã */
  if (M && !reduce) {
    $$('.btn, .round, .hero__pause, .social a, .fab').forEach(function (el) {
      el.addEventListener('pointerdown', function () { M.animate(el, { scale: 0.95 }, spring(600, 30)); });
      var up = function () { M.animate(el, { scale: 1 }, spring(420, 14)); };
      el.addEventListener('pointerup', up);
      el.addEventListener('pointerleave', up);
    });
    if (fine) $$('[data-magnet]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        M.animate(el, { x: (e.clientX - r.left - r.width / 2) * 0.2, y: (e.clientY - r.top - r.height / 2) * 0.3 }, spring(260, 18));
      });
      el.addEventListener('pointerleave', function () { M.animate(el, { x: 0, y: 0 }, spring(260, 14)); });
    });
  }

  /* ------------------------------------------------------------ passos: imagem do lado troca com o passo da vez (sem GSAP também) */
  var steps = $$('[data-step]');
  var stepImgs = $$('[data-step-img]');
  var stepNum = $('[data-step-num]');
  function setStep(i) {
    steps.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
    stepImgs.forEach(function (im, k) { im.classList.toggle('is-on', k === i); });
    if (stepNum) stepNum.textContent = '0' + (i + 1);
  }
  if (steps.length && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) setStep(steps.indexOf(x.target)); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { so.observe(s); });
    setStep(0);
  }

  /* ------------------------------------------------------------ GSAP */
  if (!G || reduce) { doc.classList.add('ready'); return; }

  // entrada do hero
  var heroTitle = $('[data-hero-title]');
  var heroIn = $$('[data-hero-in]');
  var tl = G.timeline({ defaults: { ease: 'power4.out' }, onComplete: function () { doc.classList.add('ready'); } });
  var hs = heroTitle ? split(heroTitle, 'words') : null;
  if (heroTitle) {
    // o brilho dourado vai para a palavra já separada (background-clip precisa estar no próprio span)
    var gl = $('.gleam', heroTitle);
    if (gl && hs) { var w = $('.wd', gl); if (w) { gl.classList.remove('gleam'); w.classList.add('gleam'); } }
    G.set(heroTitle, { opacity: 1 });
    if (hs && hs.words.length) {
      tl.fromTo(hs.words, { yPercent: 110, opacity: 0, rotate: 4 }, { yPercent: 0, opacity: 1, rotate: 0, duration: 1.2, stagger: 0.08, clearProps: 'transform' }, 0.2);
    } else tl.fromTo(heroTitle, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 0.2);
  }
  tl.fromTo(heroIn, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.1, clearProps: 'transform' }, 0.55);
  var hv = $('.hero__media');
  if (hv) tl.fromTo(hv, { scale: 1.12 }, { scale: 1, duration: 2.4, ease: 'power2.out', clearProps: 'transform' }, 0);

  if (!ST) { doc.classList.add('ready'); return; }

  // vídeo afasta e escurece ao sair do hero
  if (hv) G.to('.hero__video', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // títulos: palavras sobem
  $$('[data-split]').forEach(function (h) {
    var s = split(h, 'words');
    if (!s) return;
    G.fromTo(s.words, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, stagger: 0.06, ease: 'power3.out', clearProps: 'transform',
      scrollTrigger: { trigger: h, start: 'top 85%', once: true } });
  });

  // biografia acende palavra por palavra
  var bio = $('[data-bio]');
  if (bio) {
    var bs = split(bio, 'words');
    if (bs) G.fromTo(bs.words, { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: bio, start: 'top 80%', end: 'bottom 45%', scrub: true } });
    G.fromTo('.bio__logo', { rotate: -40, opacity: 0, scale: 0.8 }, { rotate: 0, opacity: 1, scale: 1, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.bio', start: 'top 80%', once: true } });
  }

  // números contam
  $$('[data-count]').forEach(function (el) {
    var end = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
    var o = { v: 0 };
    el.textContent = dec ? (0).toFixed(dec).replace('.', ',') : '0';
    G.to(o, { v: end, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: function () { el.textContent = dec ? o.v.toFixed(dec).replace('.', ',') : String(Math.round(o.v)); } });
  });

  // revelações (só opacity + y: nada de visibility, para não tirar da ordem do Tab)
  $$('[data-reveal]').forEach(function (el) {
    G.fromTo(el, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  $$('[data-reveal-list]').forEach(function (list) {
    G.fromTo(list.children, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: list, start: 'top 88%', once: true } });
  });

  // imagens com zoom suave dentro da moldura
  $$('.lentes__fig img, .dra__fig img').forEach(function (im) {
    G.fromTo(im, { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: im, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // dentes: entram e o brilho passa quando a seção aparece, e de novo a cada 6 s
  if (teeth) {
    G.fromTo('#t-row path', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: { each: 0.07, from: 'center' }, ease: 'back.out(1.6)',
      scrollTrigger: { trigger: teeth, start: 'top 80%', once: true, onEnter: function () { G.delayedCall(0.9, sweep); } } });
    G.fromTo('.teeth .gum', { opacity: 0 }, { opacity: 1, duration: 1, scrollTrigger: { trigger: teeth, start: 'top 80%', once: true } });
    var loop = G.timeline({ repeat: -1, repeatDelay: 6, paused: true });
    loop.add(sweep, 6);
    ST.create({ trigger: '.cor', start: 'top bottom', end: 'bottom top', onToggle: function (s) { s.isActive ? loop.play() : loop.pause(); } });
  }

  // galeria: parallax leve só no computador
  G.matchMedia().add('(min-width: 901px)', function () {
    $$('.gal__i img').forEach(function (im, i) {
      G.fromTo(im, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });

  // nav ativo
  $$('.nav a').forEach(function (a) {
    var id = a.getAttribute('href');
    var sec = id && id.charAt(0) === '#' ? $(id) : null;
    if (sec) ST.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: function (s) { a.classList.toggle('is-active', s.isActive); } });
  });

  window.addEventListener('load', function () { ST.refresh(); });
})();
