// Laundry Lift case study: swinging screens, the travelling shirt, the pegged concept.
export default function start(root) {
  var ac = new AbortController(), watchers = [], timeouts = [];
  function on(t, ev, fn, o) { t.addEventListener(ev, fn, Object.assign({}, o, { signal: ac.signal })); }
  function later(fn, ms) { var id = setTimeout(fn, ms); timeouts.push(id); return id; }
  function watch(io, el) { watchers.push(io); io.observe(el); }
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); };
  function onSeen(el, fn, amount) {
    var io = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); fn(); }
    }, { threshold: amount || 0.35 });
    watch(io, el);
  }
  function swing(el, from) {
    if (reduce || !el.animate) return;
    el.animate([{ rotate: from + 'deg' }, { rotate: -from * 0.6 + 'deg' }, { rotate: from * 0.3 + 'deg' }, { rotate: -from * 0.12 + 'deg' }, { rotate: '0deg' }],
      { duration: 1500, easing: 'ease-in-out' });
  }

  // ── 1. hero washing line: each screen is a damped pendulum ──
  var line = root.querySelector('.line'), rope = line.querySelector('.rope path');
  var items = $('.hang', line).map(function (el, i) {
    return { el: el, x: Number(el.dataset.x), a: 0, v: 0, ax: 0, ay: 0, k: 13 + (i % 3) * 2 };
  });
  var sag = 0, sagV = 0, raf = 0, last = 0, visible = true, held = null;
  function place() {
    var W = line.clientWidth, s = 44 + sag;
    rope.setAttribute('d', 'M0 14 Q' + W / 2 + ' ' + (14 + 2 * s) + ' ' + W + ' 14');
    items.forEach(function (it) {
      it.ax = it.x * W;
      it.ay = 14 + 4 * s * it.x * (1 - it.x);
      it.el.style.transform = 'translate(' + (it.ax - it.el.offsetWidth / 2) + 'px,' + it.ay + 'px) rotate(' + it.a + 'rad)';
    });
  }
  function tick(t) {
    raf = 0;
    var dt = Math.min(0.032, (t - last) / 1000 || 0.016), moving = !!held;
    last = t;
    items.forEach(function (it) {
      if (it === held) return;
      it.v += (-it.k * it.a - 1.5 * it.v) * dt;
      it.a = Math.max(-0.7, Math.min(0.7, it.a + it.v * dt));
      if (Math.abs(it.a) > 0.0015 || Math.abs(it.v) > 0.004) moving = true; else { it.a = 0; it.v = 0; }
    });
    sagV += (-90 * sag - 7 * sagV) * dt;
    sag += sagV * dt;
    if (Math.abs(sag) > 0.1 || Math.abs(sagV) > 1) moving = true; else { sag = 0; sagV = 0; }
    place();
    if (moving) wake();
  }
  function wake() {
    if (raf || reduce || !visible) return;
    raf = requestAnimationFrame(tick);
  }
  place();
  on(window, 'resize', place);
  watch(new ResizeObserver(place), line);
  items.forEach(function (it, i) {
    later(function () {
      it.el.classList.add('up');
      if (reduce) return;
      it.v = (i % 2 ? 1 : -1) * 0.65; sagV += 70; last = performance.now(); wake();
    }, reduce ? 0 : 500 + i * 170);
  });
  if (!reduce) {
    watch(new IntersectionObserver(function (es) {
      visible = es[es.length - 1].isIntersecting;
      if (visible) { last = performance.now(); wake(); }
    }), line);
    var sy = window.scrollY;
    on(window, 'scroll', function () {
      var d = Math.max(-60, Math.min(60, window.scrollY - sy));
      sy = window.scrollY;
      if (!visible) return;
      items.forEach(function (it, i) { it.v += d * 0.003 * (i % 2 ? 1 : -0.8); });
      sagV -= d * 0.6; wake();
    }, { passive: true });
    var px = null;
    on(line, 'pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = line.getBoundingClientRect(), x = e.clientX - r.left;
      if (held) return;
      if (px !== null) items.forEach(function (it) {
        var near = Math.max(0, 1 - Math.abs(x - it.ax) / 190);
        it.v -= Math.max(-40, Math.min(40, x - px)) * near * 0.008;
      });
      px = x; wake();
    });
    on(line, 'pointerleave', function () { px = null; });
    items.forEach(function (it) {
      var sx, sy2, off, moved = false;
      function angle(e) {
        var r = line.getBoundingClientRect();
        return Math.atan2(-(e.clientX - r.left - it.ax), Math.max(40, e.clientY - r.top - it.ay));
      }
      on(it.el, 'pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button) return;
        it.el.setPointerCapture(e.pointerId);
        held = it; moved = false; sx = e.clientX; sy2 = e.clientY; off = it.a - angle(e); it.v = 0;
        it.el.classList.add('held'); wake();
      });
      on(it.el, 'pointermove', function (e) {
        if (held !== it) return;
        if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy2) > 6) moved = true;
        var a = Math.max(-0.7, Math.min(0.7, angle(e) + off));
        it.v = Math.max(-5, Math.min(5, (a - it.a) * 40));
        it.a = a;
      });
      function drop() {
        if (held !== it) return;
        held = null; it.el.classList.remove('held'); if (moved) sagV += 60; wake();
      }
      on(it.el, 'pointerup', drop);
      on(it.el, 'pointercancel', drop);
      // a swing is not a click, so don't open the enlarged view after one
      on(it.el, 'click', function (e) { if (moved) { e.preventDefault(); moved = false; } });
    });
  }

  // ── 2. things that start when they scroll into view ──
  $('.play').forEach(function (el) { onSeen(el, function () { el.classList.add('go'); }); });

  // ── 3. one shirt travels each option, its tag blank until the price is known ──
  var tracks = $('.track').map(function (el) {
    return { el: el, li: $('li', el), run: el.querySelector('.runner'), tag: el.querySelector('.tag'), price: Number(el.dataset.price), label: el.dataset.label, at: 3 };
  });
  function moveTo(t, i, jump) {
    var li = t.li[i], stacked = window.innerWidth <= 700;
    t.at = i;
    t.run.classList.toggle('jump', !!jump);
    t.run.style.transform = stacked
      ? 'translate(41px,' + (li.offsetTop + li.offsetHeight / 2) + 'px)'
      : 'translate(' + (li.offsetLeft + li.offsetWidth / 2) + 'px,0)';
    t.li.forEach(function (l, n) {
      l.classList.toggle('on', n <= i);
      l.classList.toggle('known', n <= i && n >= t.price);
    });
    var known = i >= t.price;
    if (known !== t.tag.classList.contains('known') || jump) {
      t.tag.classList.toggle('known', known);
      t.tag.textContent = known ? t.label : '₹ ?';
      if (known && !jump && !reduce && t.tag.animate) t.tag.animate([{ transform: 'scale(.4) rotate(-20deg)' }, { transform: 'scale(1.35) rotate(8deg)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
    }
    if (!jump) swing(t.run.firstElementChild, 16);
  }
  function run(t) {
    (t.timers || []).forEach(clearTimeout);
    if (reduce) { moveTo(t, 3, true); return; }
    moveTo(t, 0, true);
    t.timers = [1, 2, 3].map(function (i) { return later(function () { moveTo(t, i); }, i * 1250); });
  }
  function play() { tracks.forEach(run); }
  tracks.forEach(function (t) { moveTo(t, reduce ? 3 : 0, true); });
  on(window, 'resize', function () { tracks.forEach(function (t) { moveTo(t, t.at, true); }); });
  // side by side on desktop they run together; stacked on a phone, each waits its turn
  if (window.innerWidth > 700) onSeen(root.querySelector('.tracks'), play, 0.3);
  else tracks.forEach(function (t) { onSeen(t.el, function () { run(t); }, 0.6); });
  on(root.querySelector('[data-replay]'), 'click', play);

  // ── 4. swap the service, keep the price where it is ──
  var phone = root.querySelector('.stackp'), picks = $('.pick button'), touched = false;
  function pick(wash) {
    phone.classList.toggle('wash', wash);
    picks.forEach(function (b) { b.setAttribute('aria-pressed', (b.dataset.pick === 'wash') === wash); });
    var im = $('img', phone);
    im[0].setAttribute('aria-hidden', wash); im[1].setAttribute('aria-hidden', !wash);
  }
  picks.forEach(function (b) { on(b, 'click', function () { touched = true; pick(b.dataset.pick === 'wash'); }); });
  pick(false);
  if (!reduce) onSeen(phone, function () { later(function () { if (!touched) pick(true); }, 1100); }, 0.6);

  // ── 5. hovering a finding redraws its circle ──
  $('.findings li').forEach(function (li, i) {
    on(li, 'mouseenter', function () {
      var p = root.querySelector('[data-mark="' + (i + 1) + '"]');
      if (reduce || !p) return;
      p.classList.remove('again'); p.getBoundingClientRect(); p.classList.add('again');
    });
  });

  // ── 6. the new version: every item you add is pegged on the line ──
  var box = root.querySelector('[data-concept]'), mini = root.querySelector('.mini'), PRICE = 15, MAX = 12, shown = 0, roll = 0;
  var rows = $('.row', box);
  function qty(r) { return Number(r.querySelector('.step span').textContent); }
  function garment(kind, n) {
    var s = document.createElement('span');
    s.dataset.kind = kind;
    s.innerHTML = '<span><i class="peg"></i><svg viewBox="0 0 80 80" style="--c:' + (kind === 'shirt' ? ['#e3effd', '#7fb0ff', '#ffe28a'][n % 3] : '#8fa4c4') + '"><use href="#ll-' + kind + '"/></svg></span>';
    return s;
  }
  function hangUp(quiet) {
    rows.forEach(function (r) {
      var kind = r.dataset.one, have = $('[data-kind="' + kind + '"]', mini), want = qty(r);
      while (have.length > want) have.pop().remove();
      while (have.length < want) {
        var g = garment(kind, have.length), firstPant = mini.querySelector('[data-kind="pant"]');
        if (kind === 'shirt' && firstPant) mini.insertBefore(g, firstPant); else mini.appendChild(g);
        have.push(g);
        if (!quiet) swing(g.firstElementChild, 26);
      }
    });
  }
  function draw(quiet) {
    var total = 0, lines = [];
    rows.forEach(function (r) {
      var n = qty(r), b = $('button', r);
      b[0].setAttribute('aria-disabled', n === 0);
      b[1].setAttribute('aria-disabled', n === MAX);
      if (!n) return;
      total += n * PRICE;
      lines.push(n + ' ' + (n === 1 ? r.dataset.one : r.dataset.many) + ' × ₹' + PRICE + ' = ₹' + n * PRICE);
    });
    box.querySelector('.sum').innerHTML = lines.join('<br>') || 'Add an item to see your estimate.';
    box.querySelector('.said').textContent = 'Estimated price ₹' + total;
    var out = box.querySelector('.amount');
    clearInterval(roll);
    if (quiet || reduce) { shown = total; out.textContent = '₹' + total; }
    else roll = setInterval(function () {
      shown += shown < total ? 1 : shown > total ? -1 : 0;
      out.textContent = '₹' + shown;
      if (shown === total) clearInterval(roll);
    }, 18);
    hangUp(quiet);
  }
  on(box, 'click', function (e) {
    var b = e.target.closest('[data-d]');
    if (!b) return;
    var r = b.closest('.row');
    r.querySelector('.step span').textContent = Math.min(MAX, Math.max(0, qty(r) + Number(b.dataset.d)));
    draw();
  });
  draw(true);

  // ── 7. text rises in, and a screen can be enlarged ──
  $('.reveal').forEach(function (el) { onSeen(el, function () { el.classList.add('in'); }, 0.05); });
  var lb = root.querySelector('.zoom');
  items.forEach(function (it) {
    on(it.el, 'click', function (e) {
      if (e.defaultPrevented) return;
      lb.querySelector('img').src = it.el.dataset.full;
      lb.querySelector('img').alt = lb.querySelector('p').textContent = it.el.dataset.label;
      lb.showModal();
    });
  });
  on(lb, 'click', function (e) { if (e.target.tagName !== 'IMG') lb.close(); });

  return function stop() {
    ac.abort();
    watchers.forEach(function (w) { w.disconnect(); });
    timeouts.forEach(clearTimeout);
    clearInterval(roll);
    cancelAnimationFrame(raf); raf = 0; visible = false;
  };
}
