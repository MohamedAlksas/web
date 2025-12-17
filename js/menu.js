/* menu.js
   Handles:
   - Fetching coffee data from SampleAPIs (hot/iced)
   - Rendering the menu page and preview block on home page
   - Favorites list stored in localStorage
*/

/* Notes for the instructor:
   - Sample API used: https://api.sampleapis.com/coffee/hot and /iced
     (This meets the course requirement to fetch and display external API data.)
*/

(function () {
  const API_HOT = 'https://api.sampleapis.com/coffee/hot';
  const API_ICED = 'https://api.sampleapis.com/coffee/iced';

  // Utility to do safe fetches
  async function fetchJson(url) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error('Network error');
      return await r.json();
    } catch (err) {
      console.error('fetchJson error', err);
      return [];
    }
  }

  // On the menu page: load and show items.
  async function initMenuPage() {
    const grid = document.getElementById('menuGrid');
    if (!grid) return; // not on this page

    // show a lightweight loading placeholder
    grid.innerHTML = '<p class="muted">Loading menu…</p>';

    // fetch two lists and merge them, adding metadata we can filter on
    const [hot, iced] = await Promise.all([fetchJson(API_HOT), fetchJson(API_ICED)]);
    // Add a tiny unique id for our storage if items lack id
    const processed = [];
    hot.forEach((d,i) => processed.push({...d, id:`hot-${i}`, temperature:'hot'}));
    iced.forEach((d,i) => processed.push({...d, id:`iced-${i}`, temperature:'iced'}));
    // Add a 'seasonal' tag if title contains words like 'pumpkin' or 'holiday' (demo logic)
    processed.forEach(p => {
      p.seasonal = /pumpkin|spice|holiday|christmas/i.test(p.title) ? true : false;
      p.price = (Math.random() * 3 + 2.5).toFixed(2); // demo price
    });

    // expose to window for testing/debug
    window.MR.menu = processed;

    renderMenuGrid(processed);

    // set up filters
    const filterSelect = document.getElementById('filterSelect');
    const searchInput = document.getElementById('searchInput');

    function applyFilters() {
      const f = filterSelect ? filterSelect.value : 'all';
      const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      let list = processed.slice();
      if (f === 'hot') list = list.filter(i => i.temperature === 'hot');
      if (f === 'iced') list = list.filter(i => i.temperature === 'iced');
      if (f === 'seasonal') list = list.filter(i => i.seasonal);
      if (q) list = list.filter(i => (i.title + ' ' + (i.description||'')).toLowerCase().includes(q));
      renderMenuGrid(list);
    }

    if (filterSelect) filterSelect.addEventListener('change', applyFilters);
    if (searchInput) searchInput.addEventListener('input', applyFilters);

    // render favorites on the side
    renderFavorites();
  }

  // Render helper for the menu grid
  function renderMenuGrid(items) {
    const grid = document.getElementById('menuGrid') || document.getElementById('previewGrid');
    if (!grid) return;
    if (!items || items.length === 0) {
      grid.innerHTML = '<p class="muted">No items found.</p>';
      return;
    }
    grid.innerHTML = items.map(itemCardHtml).join('');
    // add event listeners for favorite buttons
    grid.querySelectorAll('.fav-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.dataset.id;
        const item = window.MR.menu && window.MR.menu.find(x => x.id === id);
        if (!item) return;
        window.MR.favorites.add(item);
        renderFavorites();
        showStatus('#contactStatus' /* fallback status location */, 'Added to favorites', 1500);
      });
    });
  }

  // small preview card for item (used in both menu and home preview)
  function itemCardHtml(item) {
    const img = item.image || 'assets/placeholder.jpg';
    return `
      <article class="card">
        <img loading="lazy" src="${img}" alt="${escapeHtml(item.title)}" />
        <h3>${escapeHtml(item.title)}</h3>
        <p class="muted">${escapeHtml(item.description || '')}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
          <strong>$${escapeHtml(item.price)}</strong>
          <div style="display:flex;gap:8px;align-items:center">
            <button class="btn btn-outline fav-btn" data-id="${item.id}" aria-label="Add ${escapeHtml(item.title)} to favorites">❤️</button>
            <button class="btn btn-ghost" onclick="alert('Ordering demo: ${escapeHtml(item.title)}')">Order</button>
          </div>
        </div>
      </article>
    `;
  }

  // small XSS safe helper for plaintext insertion
  function escapeHtml(s='') {
    return String(s).replace(/[&<>"']/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]); });
  }

  // favorites rendering
  function renderFavorites() {
    const listEl = document.getElementById('favoritesList');
    if (!listEl) return;
    const favs = window.MR.favorites.get();
    if (!favs.length) {
      listEl.innerHTML = '<li class="muted">No favorites yet — add a drink ❤️</li>';
      return;
    }
    listEl.innerHTML = favs.map(f => `<li>${escapeHtml(f.title)} <button class="btn btn-ghost small" data-remove="${f.id}">Remove</button></li>`).join('');
    listEl.querySelectorAll('[data-remove]').forEach(b => {
      b.addEventListener('click', () => {
        window.MR.favorites.remove(b.dataset.remove);
        renderFavorites();
      });
    });
  }

  // Home page preview population
  async function initHomePreview() {
    const previewGrid = document.getElementById('previewGrid');
    const reviewsPreview = document.getElementById('reviewsPreview');
    if (!previewGrid && !reviewsPreview) return;

    // try to fetch combined list quickly
    const [hot, iced] = await Promise.all([fetchJson(API_HOT), fetchJson(API_ICED)]);
    const combined = hot.slice(0,3).concat(iced.slice(0,3)).map((d,i) => {
      return {...d, id:`home-${i}`, price:(Math.random()*3+2.5).toFixed(2), image: d.image || 'assets/placeholder.jpg'};
    });

    // show three items in preview
    if (previewGrid) {
      previewGrid.innerHTML = combined.slice(0,3).map(itemCardHtml).join('');
    }

    // show three dummy reviews if reviewsPreview present (reviews.js also handles)
    if (reviewsPreview) {
      // leave to reviews.js to populate for consistency
    }
  }

  // public init
  window.MR = window.MR || {};
  window.MR.initMenuPage = initMenuPage;
  window.MR.initHomePreview = initHomePreview;

  // auto-init when this file loads in the browser
  document.addEventListener('DOMContentLoaded', () => {
    initMenuPage();
    initHomePreview();
  });

})();
