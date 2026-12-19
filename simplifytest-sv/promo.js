// Tala carousel: buttons, dots and arrow keys over a scroll-snap track.
// Moves on every 5 s; holds while hovered, focused or the tab is hidden, stops with the
// pause button, and never moves by itself when the visitor asks for reduced motion.
(function () {
  var root = document.querySelector('.promo');
  if (!root) return;
  var track = root.querySelector('.promo-track');
  var slides = Array.prototype.slice.call(track.querySelectorAll('.slide'));
  var prev = root.querySelector('[data-prev]');
  var next = root.querySelector('[data-next]');
  var play = root.querySelector('[data-play]');
  var dots = root.querySelector('.promo-dots');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var DELAY = 5000;
  var current = 0;
  var stopped = reduce.matches; // the visitor's choice (pause button or reduced motion)
  var held = false;             // hover or focus inside
  var timer = null;

  slides.forEach(function (slide, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Bild ' + (i + 1) + ' av ' + slides.length);
    b.addEventListener('click', function () { go(i); });
    dots.appendChild(b);
  });

  function go(i) {
    current = (i + slides.length) % slides.length;
    track.scrollTo({ left: slides[current].offsetLeft - slides[0].offsetLeft });
    mark();
    schedule();
  }

  // After a swipe or a resize: which slide is showing now.
  function update() {
    var i = Math.round(track.scrollLeft / track.clientWidth);
    current = Math.max(0, Math.min(slides.length - 1, i));
    mark();
  }

  function mark() {
    Array.prototype.forEach.call(dots.children, function (d, j) {
      d.setAttribute('aria-current', j === current ? 'true' : 'false');
    });
    slides.forEach(function (s, j) { s.setAttribute('aria-hidden', j === current ? 'false' : 'true'); });
  }

  function schedule() {
    clearTimeout(timer);
    timer = null;
    var running = !stopped && !held && !document.hidden;
    track.setAttribute('aria-live', running ? 'off' : 'polite');
    if (running) timer = setTimeout(function () { go(current + 1); }, DELAY);
  }

  function setStopped(v) {
    stopped = v;
    play.setAttribute('aria-label', stopped ? 'Spela bildspelet' : 'Pausa bildspelet');
    play.querySelector('[data-icon="pause"]').style.display = stopped ? 'none' : '';
    play.querySelector('[data-icon="play"]').style.display = stopped ? '' : 'none';
    schedule();
  }

  prev.addEventListener('click', function () { go(current - 1); });
  next.addEventListener('click', function () { go(current + 1); });
  play.addEventListener('click', function () { setStopped(!stopped); });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
  });
  track.addEventListener('mouseenter', function () { held = true; schedule(); });
  track.addEventListener('mouseleave', function () { held = false; schedule(); });
  track.addEventListener('focusin', function () { held = true; schedule(); });
  track.addEventListener('focusout', function () { held = false; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  var onReduce = function () { setStopped(reduce.matches); };
  if (reduce.addEventListener) reduce.addEventListener('change', onReduce); else reduce.addListener(onReduce);

  var t;
  track.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(function () { update(); schedule(); }, 60); });
  window.addEventListener('resize', function () { go(current); });
  update();
  setStopped(stopped);
})();
