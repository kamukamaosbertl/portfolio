/* Kamukama Osbert portfolio: interactions */
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Nav: shadow, active link, mobile menu */
  var nav = document.querySelector('.nav');
  var links = [].slice.call(document.querySelectorAll('.nav-link'));
  var burger = document.querySelector('.burger');
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  links.forEach(function (l) { l.addEventListener('click', function () { nav.classList.remove('open'); }); });

  var sections = links.map(function (l) { return document.querySelector(l.getAttribute('href')); }).filter(Boolean);
  var progress = document.querySelector('.progress');
  var toTop = document.querySelector('.to-top');
  var cssScroll = window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()');
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle('scrolled', y > 10);
    toTop.classList.toggle('show', y > 900);
    if (!cssScroll) {
      var max = doc.scrollHeight - window.innerHeight;
      progress.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    }
    var current = sections[0];
    sections.forEach(function (s) { if (s.getBoundingClientRect().top < 140) current = s; });
    links.forEach(function (l) { l.classList.toggle('on', l.getAttribute('href') === '#' + current.id); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Scroll reveals, staggered inside grids */
  var revealEls = document.querySelectorAll('.reveal, .from-l, .from-r');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) {
      var p = el.parentElement;
      if (p && p.hasAttribute('data-stagger')) {
        var i = [].indexOf.call(p.children, el);
        el.style.transitionDelay = (i % 4) * 0.1 + 's';
      }
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* Typed roles */
  var roleEl = document.getElementById('role');
  var roles = ['Software Engineer', 'RAG Systems Developer', 'Prompt Engineer', 'Ethical Hacker', 'Mobile App Developer', 'Graphic Designer', 'CEO of Virtual Room Beddings'];
  if (roleEl && !reduce) {
    var ri = 0, ci = roles[0].length, del = true;
    setTimeout(function tick() {
      var word = roles[ri];
      ci += del ? -1 : 1;
      roleEl.textContent = word.slice(0, ci);
      var wait = del ? 40 : 80;
      if (!del && ci === word.length) { del = true; wait = 1800; }
      else if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; wait = 300; }
      setTimeout(tick, wait);
    }, 2200);
  }

  /* Count-up numbers */
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, end = +el.getAttribute('data-count'), suffix = el.getAttribute('data-suffix') || '', t0 = null;
        function step(t) {
          if (!t0) t0 = t;
          var k = Math.min((t - t0) / 1200, 1);
          el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + suffix;
          if (k < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        co.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  /* Hero portrait tilts toward the mouse */
  var portrait = document.querySelector('.portrait');
  var panel = document.querySelector('.portrait-panel');
  if (portrait && !reduce && window.matchMedia('(hover: hover)').matches) {
    portrait.addEventListener('mousemove', function (e) {
      var r = portrait.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      panel.style.transform = 'rotateY(' + x * 10 + 'deg) rotateX(' + -y * 10 + 'deg)';
    });
    portrait.addEventListener('mouseleave', function () { panel.style.transform = ''; });
  }

  /* Project filter */
  var filters = document.querySelectorAll('.filter');
  var cards = document.querySelectorAll('.work-grid > *');
  filters.forEach(function (f) {
    f.addEventListener('click', function () {
      filters.forEach(function (x) { x.classList.remove('on'); });
      f.classList.add('on');
      var cat = f.getAttribute('data-filter');
      cards.forEach(function (c) {
        var show = cat === '*' || c.getAttribute('data-cat') === cat;
        c.classList.toggle('hide', !show);
        if (show) c.classList.add('in');
      });
    });
  });

  /* Bedding lightbox */
  var tiles = [].slice.call(document.querySelectorAll('.bz-tile'));
  var lb = document.querySelector('.lb');
  var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('p'), idx = 0;
  function show(i) {
    idx = (i + tiles.length) % tiles.length;
    var img = tiles[idx].querySelector('img');
    lbImg.src = img.src; lbImg.alt = img.alt;
    lbCap.textContent = (tiles[idx].querySelector('.bz-cap') || {}).textContent || '';
  }
  tiles.forEach(function (t, i) {
    t.addEventListener('click', function (e) { e.preventDefault(); show(i); lb.classList.add('open'); });
  });
  lb.querySelector('.x').addEventListener('click', function () { lb.classList.remove('open'); });
  lb.querySelector('.prev').addEventListener('click', function () { show(idx - 1); });
  lb.querySelector('.next').addEventListener('click', function () { show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.classList.remove('open'); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') lb.classList.remove('open');
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });

  /* Contact form via FormSubmit */
  var form = document.getElementById('contactForm');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = form.querySelector('button'), label = btn.querySelector('span');
    btn.disabled = true; label.textContent = 'Sending...';
    fetch('https://formsubmit.co/ajax/kamukamaosbert2023@gmail.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        name: document.getElementById('cName').value,
        email: document.getElementById('cEmail').value,
        _subject: document.getElementById('cSubject').value || 'New message from your portfolio',
        message: document.getElementById('cMessage').value,
        _template: 'table'
      })
    })
      .then(function (r) { return r.json(); })
      .then(function () { label.textContent = 'Message sent ✓'; form.reset(); })
      .catch(function () {
        btn.disabled = false; label.textContent = 'Send message';
        alert("Sorry, the message didn't send. Please try again or WhatsApp me.");
      });
  });
})();
