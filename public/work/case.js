// Scroll reveals + click-to-enlarge for the case-study pages.
(function () {
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

  // Lightbox for any button.frame[data-full]
  var lb = document.createElement('div');
  lb.className = 'lb';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.innerHTML = '<button type="button">Close (Esc)</button><figure><img alt=""><p></p></figure>';
  document.body.appendChild(lb);
  var img = lb.querySelector('img'), cap = lb.querySelector('p'), closeBtn = lb.querySelector('button');
  var last = null;

  function open(src, label) {
    img.src = src; img.alt = label || ''; cap.textContent = label || '';
    lb.classList.add('open'); document.body.style.overflow = 'hidden'; closeBtn.focus();
  }
  function close() {
    lb.classList.remove('open'); document.body.style.overflow = '';
    if (last) last.focus();
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-full]');
    if (t) { last = t; open(t.getAttribute('data-full'), t.getAttribute('data-label')); }
  });
  lb.addEventListener('click', function (e) { if (e.target !== img) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lb.classList.contains('open')) close(); });

  // Set how far each browser mockup scrolls on hover, based on the screenshot height.
  document.querySelectorAll('.viewport img').forEach(function (im) {
    function set() {
      var vp = im.parentElement;
      var d = im.offsetHeight - vp.offsetHeight;
      if (d > 0) im.style.setProperty('--scroll', '-' + d + 'px');
    }
    if (im.complete) set(); else im.addEventListener('load', set);
    window.addEventListener('resize', set);
  });
})();
