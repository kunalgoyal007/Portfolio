// Shared motion for every inner (project) page.
//  1. soft page fade-in
//  2. thin reading-progress bar at the top
//  3. content below the fold rises in as it scrolls into view
// It never touches elements a page already animates itself, anything fixed or
// sticky, or anything when the visitor prefers reduced motion.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var css =
    '.pm-bar{position:fixed;top:0;left:0;right:0;height:3px;z-index:2147483000;pointer-events:none;' +
    'background:linear-gradient(90deg,#3b82f6,#8ab4ff);transform-origin:0 50%;transform:scaleX(0)}' +
    (reduce
      ? ''
      : '@keyframes pmEnter{from{opacity:0}to{opacity:1}}' +
        'body{animation:pmEnter .6s ease-out both}' +
        '.pm-hide{opacity:0;translate:0 28px;transition:opacity .8s cubic-bezier(.22,1,.36,1),translate .8s cubic-bezier(.22,1,.36,1),scale 1.1s cubic-bezier(.22,1,.36,1)}' +
        '.pm-hide.pm-img{translate:0 0;scale:1.04}' +
        '.pm-in{opacity:1;translate:0 0;scale:1}');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  // ── progress bar ──
  var bar = document.createElement('div');
  bar.className = 'pm-bar';
  bar.setAttribute('aria-hidden', 'true');
  function progress() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')';
  }

  function start() {
    document.body.appendChild(bar);
    progress();
    window.addEventListener('scroll', progress, { passive: true });
    window.addEventListener('resize', progress);
    if (reduce || !('IntersectionObserver' in window)) return;

    var SEL = 'h1,h2,h3,h4,h5,p,img,picture,figure,video,blockquote,li,table,canvas,svg,hr';
    var chosen = [];
    var vh = window.innerHeight;

    function skippable(el) {
      // the page (or case.js) already animates this, or it's UI chrome
      for (var n = el; n && n !== document.body; n = n.parentElement) {
        var cs = getComputedStyle(n);
        if (cs.position === 'fixed' || cs.position === 'sticky') return true;
        if (parseFloat(cs.opacity) < 1) return true;
        if (cs.animationName && cs.animationName !== 'none') return true;
        if (n.classList && (n.classList.contains('reveal') || n.classList.contains('lb'))) return true;
      }
      return false;
    }

    document.querySelectorAll(SEL).forEach(function (el) {
      // only the outermost match, so nested items don't double-animate
      for (var i = chosen.length - 1; i >= 0; i--) if (chosen[i].contains(el)) return;
      var r = el.getBoundingClientRect();
      if (r.width < 12 || r.height < 8) return;
      if (r.top < vh) return; // already on screen: the page fade-in covers it
      if (skippable(el)) return;
      chosen.push(el);
    });

    var io = new IntersectionObserver(
      function (entries) {
        var batch = entries.filter(function (e) { return e.isIntersecting; });
        batch.forEach(function (e, i) {
          var el = e.target;
          el.style.transitionDelay = Math.min(i * 70, 280) + 'ms';
          el.classList.add('pm-in');
          io.unobserve(el);
          // clean up afterwards so hover effects on the page work as before
          setTimeout(function () {
            el.classList.remove('pm-hide', 'pm-in', 'pm-img');
            el.style.transitionDelay = '';
          }, 1500 + Math.min(i * 70, 280));
        });
      },
      { rootMargin: '0px 0px -8% 0px' }
    );

    chosen.forEach(function (el) {
      el.classList.add('pm-hide');
      if (/^(IMG|PICTURE|FIGURE|VIDEO|CANVAS)$/.test(el.tagName)) el.classList.add('pm-img');
      io.observe(el);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
