/* ==========================================================================
   navigation.js — Fixed studio nav, mobile drawer, and section-matched header
   ========================================================================== */

(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.site-header');
    const toggle = document.querySelector('.nav-toggle');
    const drawer = document.querySelector('.mobile-drawer');

    // Highlight active route in desktop nav and mobile drawer
    const current = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('.nav-links a[href], .mobile-drawer-links a[href]').forEach((link) => {
      const href = (link.getAttribute('href') || '').toLowerCase();
      if (href === current || (current === '' && href === 'index.html')) {
        link.classList.add('is-active');
        link.setAttribute('aria-current', 'page');
      }
    });

    // Mobile full-screen drawer toggle
    function setDrawer(open) {
      if (!toggle || !drawer) return;
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('drawer-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    }

    if (toggle && drawer) {
      toggle.addEventListener('click', () => {
        setDrawer(!drawer.classList.contains('is-open'));
      });

      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setDrawer(false));
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
          setDrawer(false);
        }
      });
    }

    // Dynamic Header Polarity & Color Sync (matches exact section behind nav)
    if (header) {
      const sections = Array.from(document.querySelectorAll('[data-header-polarity]'));

      function defaultBgFor(sec, polarity) {
        const explicit = sec.getAttribute('data-header-bg');
        if (explicit) return explicit;
        if (sec.hasAttribute('data-header-cream')) return 'rgba(250, 240, 225, 0.96)';
        if (polarity === 'light-ink') return 'rgba(22, 17, 31, 0.92)';
        return 'rgba(242, 92, 36, 0.94)';
      }

      function syncHeader() {
        const y = window.scrollY || document.documentElement.scrollTop || 0;
        header.classList.toggle('is-scrolled', y > 20);

        if (!sections.length) return;
        const probeY = 64; // bottom zone of fixed nav bar
        let matched = sections[0];
        for (const sec of sections) {
          const rect = sec.getBoundingClientRect();
          if (rect.top <= probeY) {
            matched = sec;
          }
        }
        if (matched) {
          const polarity = matched.getAttribute('data-header-polarity') || 'dark-ink';
          header.setAttribute('data-polarity', polarity);
          if (!document.body.classList.contains('is-home')) {
            header.style.setProperty('--header-bg', defaultBgFor(matched, polarity));
          }
        }
      }

      let rafPending = false;
      function scheduleSync() {
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(() => {
          rafPending = false;
          syncHeader();
        });
      }

      syncHeader();
      window.addEventListener('scroll', scheduleSync, { passive: true });
      window.addEventListener('resize', scheduleSync, { passive: true });
      window.addEventListener('showcase:polarity', syncHeader);
    }
  });
})();
