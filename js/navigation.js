/* ==========================================================================
   navigation.js — sticky nav: mobile menu toggle + animated active indicator
   ========================================================================== */

(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('.nav-toggle');
    const links = document.querySelector('.nav-links');

    // Mobile menu toggle
    if (toggle && links) {
      toggle.addEventListener('click', () => {
        const isOpen = links.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        document.body.style.overflow = isOpen ? 'hidden' : '';
      });

      // Close mobile menu when a nav link is chosen
      links.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          links.classList.remove('is-open');
          toggle.setAttribute('aria-expanded', 'false');
          document.body.style.overflow = '';
        });
      });
    }

    // Highlight current page in nav based on filename
    const current = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const navAnchors = document.querySelectorAll('.nav-links a[href]');
    let activeLink = null;

    navAnchors.forEach((link) => {
      const href = link.getAttribute('href').toLowerCase();
      if (href === current || (current === '' && href === 'index.html')) {
        link.classList.add('is-active');
        link.setAttribute('aria-current', 'page');
        activeLink = link;
      }
    });

    // Animated sliding nav indicator (desktop / tablet)
    if (links && window.matchMedia('(min-width: 721px)').matches) {
      let indicator = links.querySelector('.nav-indicator');
      if (!indicator) {
        indicator = document.createElement('div');
        indicator.className = 'nav-indicator';
        links.appendChild(indicator);
      }

      function moveIndicator(target) {
        if (!target || !indicator) {
          if (indicator) indicator.style.opacity = '0';
          return;
        }
        const linksRect = links.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const left = targetRect.left - linksRect.left + 12;
        const width = targetRect.width - 24;

        indicator.style.transform = `translateX(${left}px)`;
        indicator.style.width = `${Math.max(16, width)}px`;
        indicator.style.opacity = '1';
      }

      // Initial position
      if (activeLink) {
        // Small delay to ensure fonts and layout have settled
        setTimeout(() => moveIndicator(activeLink), 60);
      }

      navAnchors.forEach((link) => {
        link.addEventListener('mouseenter', () => moveIndicator(link));
        link.addEventListener('mouseleave', () => moveIndicator(activeLink));
      });

      window.addEventListener('resize', () => {
        if (activeLink) moveIndicator(activeLink);
      });
    }
  });
})();
