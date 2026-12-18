// Interactive hero for the case-study pages (Deen's, Menus, Websites).
//  - headline words rise in one by one
//  - the Figma selection box follows the hovered word (with a W x H tag)
//    and glides back to the key phrase
//  - the dot grid glows around the cursor in the page accent
//  - floating project "layers" (from data-floats on .hero) drift with the
//    mouse and can be dragged around
(function () {
  var hero = document.querySelector('.hero');
  var h1 = hero && hero.querySelector('h1');
  if (!hero || !h1) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  hero.classList.add('hx');

  // ── 1. split the headline into word spans ──
  var key = h1.querySelector('.select');
  var parts = [];
  Array.prototype.slice.call(h1.childNodes).forEach(function (node) {
    if (node === key) {
      key.classList.add('w', 'hx-key');
      parts.push(key);
      return;
    }
    if (node.nodeType !== 3) return;
    var frag = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach(function (bit) {
      if (!bit) return;
      if (/^\s+$/.test(bit)) { frag.appendChild(document.createTextNode(' ')); return; }
      var s = document.createElement('span');
      s.className = 'w';
      s.textContent = bit;
      frag.appendChild(s);
      parts.push(s);
    });
    h1.replaceChild(frag, node);
  });
  // keep DOM order for the stagger
  parts = Array.prototype.slice.call(h1.querySelectorAll('.w'));
  parts.forEach(function (w, i) {
    w.style.setProperty('--d', 120 + i * 55 + 'ms');
  });
  requestAnimationFrame(function () { h1.classList.add('hx-in'); });
  // safety: if frames are paused (background tab), still show the words
  setTimeout(function () { h1.classList.add('hx-in'); }, 400);

  // ── 2. moving selection box ──
  var box = document.createElement('span');
  box.className = 'hx-box';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<i></i><i></i><i></i><i></i><b class="hx-size"></b>';
  h1.appendChild(box);
  var sizeTag = box.querySelector('.hx-size');

  function placeOn(el) {
    if (!el) return;
    // layout offsets (relative to the h1), so running animations don't skew it
    var x = el.offsetLeft, y = el.offsetTop, w = el.offsetWidth, h = el.offsetHeight;
    var pad = 6;
    box.style.width = w + pad * 2 + 'px';
    box.style.height = h + pad * 2 + 'px';
    box.style.transform = 'translate(' + (x - pad) + 'px,' + (y - pad) + 'px)';
    sizeTag.textContent = w + ' × ' + h;
  }
  var target = key || parts[parts.length - 1];
  function home() { box.classList.remove('hx-hover'); placeOn(target); }

  if (fine) {
    parts.forEach(function (w) {
      w.addEventListener('mouseenter', function () { box.classList.add('hx-hover'); placeOn(w); });
    });
    h1.addEventListener('mouseleave', home);
  }
  window.addEventListener('resize', home);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(home);
  setTimeout(function () { home(); box.classList.add('hx-ready'); }, 120 + parts.length * 55 + 350);
  home();

  // ── 3. cursor glow on the dot grid ──
  var glow = document.createElement('div');
  glow.className = 'hx-glow';
  glow.setAttribute('aria-hidden', 'true');
  hero.insertBefore(glow, hero.firstChild);

  // ── 4. floating project layers ──
  var floats = [];
  var spec = (hero.getAttribute('data-floats') || '').split(',').filter(Boolean);
  if (spec.length) {
    var layer = document.createElement('div');
    layer.className = 'hx-floats';
    layer.setAttribute('aria-hidden', 'true');
    var SLOTS = [
      { side: 'left', x: 3, y: 70, rot: -7, depth: 26 },
      { side: 'right', x: 3, y: 40, rot: 6, depth: 18 },
      { side: 'left', x: 9, y: 360, rot: 5, depth: 14 },
      { side: 'right', x: 8, y: 330, rot: -5, depth: 30 },
    ];
    spec.slice(0, SLOTS.length).forEach(function (s, i) {
      var bits = s.split('|');
      var slot = SLOTS[i];
      var el = document.createElement('figure');
      el.className = 'hx-float';
      el.style[slot.side] = slot.x + '%';
      el.style.top = slot.y + 'px';
      el.style.setProperty('--fd', 500 + i * 140 + 'ms');
      el.innerHTML = '<span class="hx-name">' + (bits[1] || '') + '</span><img alt="" draggable="false" src="' + bits[0] + '">';
      layer.appendChild(el);
      floats.push({ el: el, rot: slot.rot, depth: slot.depth, dx: 0, dy: 0, px: 0, py: 0 });
    });
    hero.insertBefore(layer, hero.firstChild.nextSibling);
  }

  function paint(f) {
    f.el.style.transform =
      'translate(' + (f.dx + f.px) + 'px,' + (f.dy + f.py) + 'px) rotate(' + (f.dragging ? 0 : f.rot) + 'deg)';
  }
  floats.forEach(paint);

  if (!fine || reduce) return;

  var raf = 0, mx = 0.5, my = 0.5;
  hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect();
    hero.style.setProperty('--mx', e.clientX - r.left + 'px');
    hero.style.setProperty('--my', e.clientY - r.top + 'px');
    hero.classList.add('hx-lit');
    mx = (e.clientX - r.left) / r.width;
    my = (e.clientY - r.top) / r.height;
    if (!raf) raf = requestAnimationFrame(function () {
      raf = 0;
      floats.forEach(function (f) {
        if (f.dragging) return;
        f.px = (0.5 - mx) * f.depth;
        f.py = (0.5 - my) * f.depth;
        paint(f);
      });
    });
  });
  hero.addEventListener('pointerleave', function () { hero.classList.remove('hx-lit'); });

  // drag a layer
  floats.forEach(function (f) {
    var sx, sy, ox, oy;
    f.el.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      f.el.setPointerCapture(e.pointerId);
      f.dragging = true;
      f.el.classList.add('hx-drag');
      sx = e.clientX; sy = e.clientY; ox = f.dx; oy = f.dy;
      paint(f);
    });
    f.el.addEventListener('pointermove', function (e) {
      if (!f.dragging) return;
      f.dx = ox + e.clientX - sx;
      f.dy = oy + e.clientY - sy;
      paint(f);
    });
    function drop() {
      if (!f.dragging) return;
      f.dragging = false;
      f.el.classList.remove('hx-drag');
      paint(f);
    }
    f.el.addEventListener('pointerup', drop);
    f.el.addEventListener('pointercancel', drop);
  });
})();
