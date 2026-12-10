/* Opening: tap the wax seal -> seal breaks -> closed scroll slips away -> scroll unfurls */
(function () {
  'use strict';

  var root  = document.documentElement;
  var stage = document.getElementById('stage');
  var seal  = document.getElementById('seal');
  var closed = document.getElementById('closed');
  var heading = document.getElementById('couple-names');
  if (!stage || !seal) return;

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var opened = false;

  function finish() {
    stage.classList.add('is-done');          // closed layer no longer needed
    root.classList.remove('sealed');          // page can scroll now
    if (closed) closed.setAttribute('aria-hidden', 'true');
    try { heading.focus({ preventScroll: true }); } catch (e) {}
  }

  function open() {
    if (opened) return;
    opened = true;
    stage.classList.add('is-open');
    seal.disabled = true;
    // wait for the closed scroll to leave and the open scroll to unfurl
    setTimeout(finish, reduce ? 50 : 3500);
  }

  seal.addEventListener('click', open);
})();

/* Add to calendar: builds a small .ics file for one event (title, description, start time).
   Start time comes from the card's data-start (IST). No end time is added on purpose. */
(function () {
  'use strict';

  // Venue comes from <body data-place>, so each version of the site can set its own
  var PLACE = document.body.getAttribute('data-place') || 'Mewar Bhavan, Near Kamli Ghat, Deogarh, Rajasthan';

  function esc(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
  function utc(d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''); }   // 20270117T014500Z

  function build(card) {
    var start = new Date(card.getAttribute('data-start'));
    var title = card.querySelector('h4').textContent.trim();
    var descEl = card.querySelector('.desc');
    var lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Monil and Arpita//Wedding//EN', 'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:' + utc(start) + '-' + title.replace(/\W+/g, '').toLowerCase() + '@monil-arpita-wedding',
      'DTSTAMP:' + utc(new Date()),
      'DTSTART:' + utc(start),
      'SUMMARY:' + esc(title + ' · Monil & Arpita'),
      'LOCATION:' + esc(PLACE)
    ];
    if (descEl) lines.push('DESCRIPTION:' + esc(descEl.textContent.trim()));
    lines.push('END:VEVENT', 'END:VCALENDAR');
    return lines.join('\r\n');
  }

  function download(card) {
    var title = card.querySelector('h4').textContent.trim();
    var url = URL.createObjectURL(new Blob([build(card)], { type: 'text/calendar;charset=utf-8' }));
    var a = document.createElement('a');
    a.href = url;
    a.download = title.replace(/\W+/g, '-').replace(/^-|-$/g, '').toLowerCase() + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  var cards = document.querySelectorAll('.event[data-start]');
  for (var i = 0; i < cards.length; i++) {
    (function (card) {
      var btn = card.querySelector('.cal');
      if (btn) btn.addEventListener('click', function () { download(card); });
    })(cards[i]);
  }
})();

/* Countdown to the wedding: Varmala & Phere, 18 Jan 2027, 1:15 PM IST.
   Uses a fixed point in time, so it is correct for guests in any timezone. */
(function () {
  'use strict';

  // Target comes from <body data-countdown> (an ISO time with +05:30 = IST)
  var TARGET = new Date(document.body.getAttribute('data-countdown') || '2027-01-18T13:15:00+05:30').getTime();
  var box  = document.querySelector('.countdown');
  var note = document.getElementById('cd-note');
  var out  = {
    d: document.getElementById('cd-d'), h: document.getElementById('cd-h'),
    m: document.getElementById('cd-m'), s: document.getElementById('cd-s')
  };
  if (!box || !out.d) return;

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function tick() {
    var left = Math.floor((TARGET - Date.now()) / 1000);   // recomputed every time: no drift
    if (left <= 0) {                                       // graceful message, never negative numbers
      box.classList.add('is-over');
      note.textContent = 'The celebrations have begun';
      return;
    }
    out.d.textContent = Math.floor(left / 86400);
    out.h.textContent = pad(Math.floor(left % 86400 / 3600));
    out.m.textContent = pad(Math.floor(left % 3600 / 60));
    out.s.textContent = pad(left % 60);
    setTimeout(tick, 1000 - (Date.now() % 1000));          // wake on the next whole second
  }

  tick();
})();

/* Background life: falling petals + animation only while a band is on screen */
(function () {
  'use strict';

  var bands = document.querySelectorAll('.band');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Petals: a handful of small spans; each gets its own size, speed and drift through CSS variables
  var holders = document.querySelectorAll('.petals');
  var count = window.innerWidth < 480 ? 5 : 8;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  if (!reduce) {
    for (var i = 0; i < holders.length; i++) {
      var frag = document.createDocumentFragment();
      for (var n = 0; n < count; n++) {
        var p = document.createElement('i');
        p.style.setProperty('--x', rnd(2, 96).toFixed(1) + '%');
        p.style.setProperty('--s', rnd(12, 22).toFixed(0) + 'px');
        p.style.setProperty('--d', rnd(11, 19).toFixed(1) + 's');
        p.style.setProperty('--delay', (-rnd(0, 18)).toFixed(1) + 's');
        p.style.setProperty('--dx', rnd(-70, 70).toFixed(0) + 'px');
        frag.appendChild(p);
      }
      holders[i].appendChild(frag);
    }
  }
  function sizePetals() {                  // petals fall the full height of their band
    for (var k = 0; k < holders.length; k++) {
      holders[k].style.setProperty('--h', (holders[k].parentNode.offsetHeight + 40) + 'px');
    }
  }
  sizePetals();
  window.addEventListener('resize', sizePetals);
  window.addEventListener('load', sizePetals);

  if (!('IntersectionObserver' in window)) {   // very old browsers: just run everything
    for (var j = 0; j < bands.length; j++) bands[j].classList.add('live');
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { e.target.classList.toggle('live', e.isIntersecting); });
  }, { rootMargin: '80px 0px' });
  for (var b = 0; b < bands.length; b++) io.observe(bands[b]);
})();

/* Sticky menu: highlight the section you are in (links themselves are plain #anchors) */
(function () {
  'use strict';

  var links = document.querySelectorAll('.nav a[href^="#"]');
  var items = [];
  for (var i = 0; i < links.length; i++) {
    var target = document.getElementById(links[i].getAttribute('href').slice(1));
    if (target) items.push({ link: links[i], el: target });
  }
  if (!items.length) return;

  var queued = false;
  function update() {
    queued = false;
    var current = items[0];
    for (var k = 0; k < items.length; k++) {
      if (items[k].el.getBoundingClientRect().top <= 120) current = items[k];
    }
    for (var m = 0; m < items.length; m++) items[m].link.classList.toggle('on', items[m] === current);
  }
  window.addEventListener('scroll', function () {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();

/* RSVP: shows a button only when a contact is filled in on the <section class="rsvp"> (data-whatsapp / data-form).
   With nothing filled in, only the "details soon" note is shown, so there is never a dead button. */
(function () {
  'use strict';

  var box = document.querySelector('.rsvp');
  if (!box) return;
  var wa = (box.getAttribute('data-whatsapp') || '').replace(/\D/g, '');
  var form = (box.getAttribute('data-form') || '').trim();
  var by = (box.getAttribute('data-deadline') || '').trim();
  var shown = false;

  if (wa) {
    var a = document.getElementById('rsvp-wa');
    var nameIn = document.getElementById('rsvp-name');
    var guestsIn = document.getElementById('rsvp-guests');
    var days = box.querySelectorAll('.rsvp-day');
    var chosen = 'Both days (17th & 18th Jan)';
    function setWaLink() {
      var nm = nameIn ? nameIn.value.trim() : '';
      var gs = guestsIn ? guestsIn.value.trim() : '';
      a.href = 'https://wa.me/' + wa + '?text=' + encodeURIComponent(
        'Hi! Excited to share my plans for the celebrations.\n\n' +
        'Name: ' + nm + '\n' +
        'Number of guests: ' + gs + '\n' +
        'Joining on: \u2705 ' + chosen
      );
    }
    if (nameIn) nameIn.addEventListener('input', setWaLink);
    if (guestsIn) guestsIn.addEventListener('input', setWaLink);
    days.forEach(function (btn) {
      btn.addEventListener('click', function () {
        chosen = btn.getAttribute('data-day') || chosen;
        days.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
          var raw = b.textContent.replace(/^✓\s*/, '');
          b.textContent = (on ? '✓ ' : '') + raw;
        });
        setWaLink();
      });
    });
    setWaLink();
    a.hidden = false; shown = true;
  }
  if (form) {
    var f = document.getElementById('rsvp-form');
    f.href = form; f.hidden = false; shown = true;
  }
  if (by) {
    var p = document.getElementById('rsvp-by');
    p.textContent = 'Kindly reply by ' + by;
    p.hidden = false;
  }
  if (shown) document.getElementById('rsvp-note').hidden = true;
})();

/* Gallery: tap a photo to view it large (native <dialog>; Esc closes). Frames without a photo do nothing. */
(function () {
  'use strict';

  var frames = document.querySelectorAll('.album button.frame[data-full]');
  if (!frames.length || typeof HTMLDialogElement === 'undefined') return;

  var dlg, big, idx = 0;
  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.setAttribute('aria-label', 'Photo viewer');
    dlg.innerHTML = '<img alt=""><div class="lb-bar"><button type="button" data-d="-1" aria-label="Previous photo">&larr;</button>' +
      '<button type="button" data-d="0">Close</button><button type="button" data-d="1" aria-label="Next photo">&rarr;</button></div>';
    big = dlg.querySelector('img');
    dlg.addEventListener('click', function (e) {
      var d = e.target.getAttribute && e.target.getAttribute('data-d');
      if (d === '0' || e.target === dlg) dlg.close();
      else if (d) show(idx + parseInt(d, 10));
    });
    document.body.appendChild(dlg);
  }
  function show(i) {
    idx = (i + frames.length) % frames.length;
    var src = frames[idx].querySelector('img');
    big.src = frames[idx].getAttribute('data-full');
    big.alt = src ? src.alt : '';
  }
  for (var i = 0; i < frames.length; i++) {
    (function (n) {
      frames[n].addEventListener('click', function () {
        if (!dlg) build();
        show(n);
        dlg.showModal();
      });
    })(i);
  }
})();


/* Background music: starts when the seal is tapped. A button toggles play and pause.
   If the file fails to load, the button stays hidden. */
(function () {
  'use strict';

  var seal = document.getElementById('seal');
  var au   = document.getElementById('bgm');
  var dock = document.getElementById('music');
  var btn  = dock && dock.querySelector('.music');
  if (!seal || !au || !btn) return;

  function setOn(on) {
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
  }

  au.addEventListener('error', function () { dock.hidden = true; });

  seal.addEventListener('click', function () {
    au.play().then(function () {
      dock.hidden = false;
      setOn(true);
    }).catch(function () {});
  });

  btn.addEventListener('click', function () {
    if (au.paused) {
      au.play().then(function () { setOn(true); }).catch(function () {});
    } else {
      au.pause();
      setOn(false);
    }
  });
})();
