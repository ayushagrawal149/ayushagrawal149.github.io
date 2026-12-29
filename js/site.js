/* Menu, dark mode, clips, expertise loop, About window, details window, filters and "show more". */
(function () {
  'use strict';
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.from((el || document).querySelectorAll(s)); };
  var root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Dark mode. The choice is remembered in this browser. */
  var mode = $('[data-dark]');
  function setMode(dark) {
    root.dataset.mode = dark ? 'dark' : 'light';
    mode.setAttribute('aria-pressed', String(dark));
  }
  var saved = null;
  try { saved = localStorage.getItem('mode'); } catch (e) { /* storage blocked */ }
  setMode(saved === 'dark');
  mode.addEventListener('click', function () {
    var dark = root.dataset.mode !== 'dark';
    setMode(dark);
    try { localStorage.setItem('mode', dark ? 'dark' : 'light'); } catch (e) { /* storage blocked */ }
  });

  /* Menu on small screens, and the highlighted link */
  var menu = $('[data-menu]'), nav = $('.bar nav');
  function openMenu(v) { nav.classList.toggle('open', v); menu.setAttribute('aria-expanded', String(v)); }
  menu.addEventListener('click', function () { openMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function () { openMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') openMenu(false); });
  var links = {};
  $$('a', nav).forEach(function (a) { links[a.hash.slice(1)] = a; });
  var spy = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
      if (links[e.target.id]) links[e.target.id].setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-30% 0px -65% 0px' });
  $$('main > section[id]').forEach(function (s) { spy.observe(s); });

  /* Clips play only while they are on screen */
  var clips = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting && !v.dataset.held) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause();
    });
  }, { threshold: 0.25 });
  function wire(el) {
    $$('video', el).forEach(function (v) {
      var b = $('[data-toggle]', v.parentNode);
      if (still) v.dataset.held = '1';
      function label() { b.textContent = v.dataset.held ? 'Play' : 'Pause'; }
      label();
      b.addEventListener('click', function () {
        if (v.dataset.held) { delete v.dataset.held; v.play(); } else { v.dataset.held = '1'; v.pause(); }
        label();
      });
      clips.observe(v);
    });
    $$('.anim [data-toggle]', el).forEach(function (b) {
      var box = b.closest('.anim');
      if (still) { box.classList.add('held'); b.textContent = 'Play'; }
      b.addEventListener('click', function () { b.textContent = box.classList.toggle('held') ? 'Play' : 'Pause'; });
    });
  }
  wire(document);

  /* Expertise loop: lights up each step in turn, then starts again */
  var loop = $('[data-loop]'), steps = $$('.discs button', loop), panes = $$('.pane', loop), hold = $('[data-toggle]', loop);
  var EVERY = 5000, step = 0, running = !still, inView = false, over = false, since = 0;
  function light(i) {
    step = (i + steps.length) % steps.length; since = 0;
    steps.forEach(function (b, k) { b.setAttribute('aria-selected', String(k === step)); b.tabIndex = k === step ? 0 : -1; });
    panes.forEach(function (d, k) { d.classList.toggle('on', k === step); });
  }
  function run(v) { running = v; since = 0; hold.textContent = v ? 'Pause' : 'Play'; }
  run(running);
  hold.addEventListener('click', function () { run(!running); });
  steps.forEach(function (b, i) { b.addEventListener('click', function () { light(i); run(false); }); });
  $('.discs', loop).addEventListener('keydown', function (e) {
    var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    e.preventDefault(); light(step + d); run(false); steps[step].focus();
  });
  $('.panes', loop).addEventListener('mouseenter', function () { over = true; });
  $('.panes', loop).addEventListener('mouseleave', function () { over = false; });
  new IntersectionObserver(function (es) { inView = es[es.length - 1].isIntersecting; }, { threshold: 0.3 }).observe(loop);
  setInterval(function () {
    if (!running || !inView || over || document.hidden) return;
    since += 250;
    if (since >= EVERY) light(step + 1);
  }, 250);

  /* About window: fades in and out. Keep FADE in step with .fade in the style sheet. */
  var FADE = still ? 0 : 400, about = $('#about'), fading;
  function openAbout() {
    clearTimeout(fading);
    if (!about.open) about.showModal();
    about.scrollTop = 0;
    void about.offsetWidth; /* start from transparent */
    about.classList.add('in');
  }
  function closeAbout() {
    about.classList.remove('in');
    clearTimeout(fading);
    fading = setTimeout(function () { about.close(); }, FADE);
  }
  $$('[data-about]').forEach(function (b) { b.addEventListener('click', openAbout); });
  $('[data-close]', about).addEventListener('click', closeAbout);
  about.addEventListener('click', function (e) { if (e.target === about) closeAbout(); });
  about.addEventListener('cancel', function (e) { e.preventDefault(); closeAbout(); });
  about.addEventListener('close', function () { about.classList.remove('in'); });

  /* Details window with previous and next */
  var win = $('#details'), body = $('.win-body', win), count = $('[data-count]', win), ids = [], now = 0;
  function show(i) {
    now = i;
    body.replaceChildren($('#full-' + ids[i]).content.cloneNode(true));
    count.textContent = (i + 1) + ' of ' + ids.length;
    $('[data-prev]', win).disabled = i === 0;
    $('[data-next]', win).disabled = i === ids.length - 1;
    wire(body);
    win.scrollTop = 0;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-open]');
    if (!b) return;
    ids = $$('[data-open]', b.closest('section')).filter(function (o) { return !o.closest('[hidden]'); }).map(function (o) { return o.dataset.open; });
    show(ids.indexOf(b.dataset.open));
    win.showModal();
  });
  $('[data-prev]', win).addEventListener('click', function () { show(now - 1); });
  $('[data-next]', win).addEventListener('click', function () { show(now + 1); });
  $('[data-close]', win).addEventListener('click', function () { win.close(); });
  win.addEventListener('click', function (e) { if (e.target === win || e.target.closest('a[href^="#"]')) win.close(); });
  win.addEventListener('close', function () { body.replaceChildren(); });
  win.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft' && now > 0) show(now - 1);
    if (e.key === 'ArrowRight' && now < ids.length - 1) show(now + 1);
  });

  /* Project filter and "show more" */
  var cards = $$('#projects .card'), more = $('#projects [data-more]'), FIRST = 6, area = 'all', all = false;
  function list() {
    var hit = cards.filter(function (c) { return area === 'all' || c.dataset.area.split(' ').indexOf(area) >= 0; });
    cards.forEach(function (c) { c.hidden = hit.indexOf(c) < 0 || (area === 'all' && !all && hit.indexOf(c) >= FIRST); });
    more.hidden = area !== 'all';
    more.textContent = all ? 'Show fewer projects' : 'View all ' + cards.length + ' projects';
    more.setAttribute('aria-expanded', String(all));
  }
  $$('[data-filter]').forEach(function (b) {
    b.addEventListener('click', function () {
      area = b.dataset.filter;
      $$('[data-filter]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      list();
    });
  });
  more.addEventListener('click', function () { all = !all; list(); });
  list();

  var rows = $$('.timeline li'), early = $('#timeline [data-more]'), full = false;
  function trim() {
    rows.forEach(function (r, i) { r.hidden = !full && i >= 6; });
    early.textContent = full ? 'Show recent milestones only' : 'View the full timeline';
    early.setAttribute('aria-expanded', String(full));
  }
  early.addEventListener('click', function () { full = !full; trim(); });
  trim();
})();
