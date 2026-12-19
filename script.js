(function () {
  var root = document.documentElement;
  var header = document.getElementById('site-header');
  var themeToggle = document.getElementById('theme-toggle');
  var menuToggle = document.getElementById('menu-toggle');
  var nav = document.getElementById('site-nav');
  var toTop = document.getElementById('to-top');
  var copyBtn = document.getElementById('copy-email');
  var yearEl = document.getElementById('year');

  /* Theme */
  function syncThemeColor() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', root.dataset.theme === 'dark' ? '#191613' : '#FCFBF8');
  }
  syncThemeColor();

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      localStorage.setItem('theme', next);
      syncThemeColor();
    });
  }

  /* Mobile menu */
  function closeMenu() {
    if (!nav) return;
    nav.classList.remove('is-open');
    if (menuToggle) {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', '打开导航菜单');
    }
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = nav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });

    document.addEventListener('click', function (e) {
      if (nav.classList.contains('is-open') && !nav.contains(e.target) && !menuToggle.contains(e.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* Header + back-to-top on scroll */
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (toTop) toTop.classList.toggle('is-shown', y > 520);
    if (y < 260) {
      document.querySelectorAll('.nav a.is-active').forEach(function (link) {
        link.classList.remove('is-active');
      });
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* Reveal on scroll */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });

    /* Active nav link */
    var navLinks = document.querySelectorAll('.nav a[data-nav]');
    var sections = [];
    navLinks.forEach(function (link) {
      var sec = document.getElementById(link.dataset.nav);
      if (sec) sections.push(sec);
    });

    if (sections.length) {
      var navObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            link.classList.toggle('is-active', link.dataset.nav === entry.target.id);
          });
        });
      }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

      sections.forEach(function (sec) { navObserver.observe(sec); });
    }
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* Copy email */
  if (copyBtn) {
    var label = copyBtn.querySelector('.copy-label');
    var timer = null;
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.dataset.email;
      function done() {
        copyBtn.classList.add('is-copied');
        if (label) label.textContent = '已复制 ✓';
        clearTimeout(timer);
        timer = setTimeout(function () {
          copyBtn.classList.remove('is-copied');
          if (label) label.textContent = '复制邮箱';
        }, 2000);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(done, function () { fallbackCopy(email, done); });
      } else {
        fallbackCopy(email, done);
      }
    });
  }

  function fallbackCopy(text, onDone) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); onDone(); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
