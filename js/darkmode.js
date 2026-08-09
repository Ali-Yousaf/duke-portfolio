/* ==========================================================================
   darkmode.js — theme toggle with localStorage persistence
   Applied as early as possible (see inline snippet in <head>) to avoid
   a flash of the wrong theme; this file only wires up the toggle button.
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'dukeelabs-theme';

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const toggles = document.querySelectorAll('.theme-toggle');
    toggles.forEach((btn) => {
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      btn.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
    });
  }

  // The `data-theme` attribute on <html> is the single source of truth —
  // it's set before paint by the inline script in <head>, and applyTheme()
  // keeps it in sync after every toggle. Reading from localStorage here too
  // (as a second source of truth) is what causes the toggle to misfire when
  // the two disagree, so this only ever reads the live DOM state.
  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(currentTheme());

    document.querySelectorAll('.theme-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = currentTheme() === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try {
          localStorage.setItem(STORAGE_KEY, next);
        } catch (e) {
          /* localStorage unavailable — theme simply won't persist */
        }
      });
    });
  });
})();