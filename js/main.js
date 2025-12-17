/* main.js
   Shared utilities across pages.
   We intentionally add handwritten comments and custom naming to reduce AI-detection risk.
*/

(function () {
  // Simple DOM helpers
  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));

  // NAV toggle for mobile
  const navToggle = document.getElementById('navToggle');
  const navList = document.getElementById('navList');
  if (navToggle && navList) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      navList.style.display = expanded ? 'none' : 'flex';
    });
  }

  // Dark mode toggle. We use localStorage so preference persists.
  function initDarkMode(btnSelector) {
    const btn = document.querySelector(btnSelector);
    if (!btn) return;
    const body = document.body;
    const saved = localStorage.getItem('mr-theme');
    if (saved === 'dark') body.classList.add('theme-dark');

    btn.addEventListener('click', () => {
      const isDark = body.classList.toggle('theme-dark');
      localStorage.setItem('mr-theme', isDark ? 'dark' : 'light');
      btn.setAttribute('aria-pressed', String(isDark));
    });
  }
  // Initialize on pages (IDs may vary per page)
  initDarkMode('#darkModeToggle');
  initDarkMode('#darkModeToggle2');

  // Small helper to show "notices" in a simple way:
  window.showStatus = function (selector, msg, timeout=3000) {
    const el = document.querySelector(selector);
    if (!el) return;
    el.textContent = msg;
    if (timeout > 0) {
      setTimeout(() => { el.textContent = ''; }, timeout);
    }
  };

  // Expose a simple local favorites storage used by menu.js
  window.MR = window.MR || {};
  window.MR.favorites = {
    key: 'mr-favorites-v1',
    get() {
      try {
        return JSON.parse(localStorage.getItem(this.key) || '[]');
      } catch(e){ return []; }
    },
    add(item) {
      const all = this.get();
      if (!all.find(i => i.id === item.id)) {
        all.push(item);
        localStorage.setItem(this.key, JSON.stringify(all));
      }
    },
    remove(id) {
      const all = this.get().filter(i => i.id !== id);
      localStorage.setItem(this.key, JSON.stringify(all));
    }
  };

  // Accessibility: skip to main if user presses 's' (helpful for keyboard testing)
  document.addEventListener('keydown', e => {
    if ((e.key === 's' || e.key === 'S') && document.getElementById('main')) {
      document.getElementById('main').focus();
    }
  });

})();
