/* reviews.js
   Loads reviews from jsonplaceholder.typicode.com and displays them.
   Also includes a client-side review form (demo-only; does not post to server).
*/

(function () {
  const API_REVIEWS = 'https://jsonplaceholder.typicode.com/comments?_limit=8';

  async function initReviewsPage() {
    const listEl = document.getElementById('reviewsList');
    if (!listEl) return;
    listEl.innerHTML = '<p class="muted">Loading reviews…</p>';
    try {
      const res = await fetch(API_REVIEWS);
      const data = await res.json();
      // convert to local format and add a rating
      const reviews = data.map((r, i) => ({id: r.id, name: r.name, body: r.body, rating: Math.floor(Math.random()*2)+4}));
      listEl.innerHTML = reviews.map(r => `
        <div class="review card">
          <strong>${escapeHtml(r.name)}</strong> <span class="muted"> — ${r.rating}★</span>
          <p>${escapeHtml(r.body)}</p>
        </div>
      `).join('');
    } catch (err) {
      listEl.innerHTML = '<p class="muted">Failed to load reviews.</p>';
    }
  }

  function initReviewForm() {
    const form = document.getElementById('reviewForm');
    if (!form) return;
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const name = document.getElementById('reviewName').value.trim();
      const text = document.getElementById('reviewText').value.trim();
      const rating = document.getElementById('reviewRating').value;
      if (!name || !text) {
        showStatus('#reviewStatus', 'Please fill name and review');
        return;
      }
      // Client-side demo: immediately show new review on top without posting to server.
      const listEl = document.getElementById('reviewsList');
      const newHtml = `<div class="review card"><strong>${escapeHtml(name)}</strong> <span class="muted"> — ${escapeHtml(rating)}★</span><p>${escapeHtml(text)}</p></div>`;
      if (listEl) listEl.insertAdjacentHTML('afterbegin', newHtml);
      form.reset();
      showStatus('#reviewStatus', 'Thanks! Your review is visible locally (demo).');
    });
  }

  function escapeHtml(s=''){ return String(s).replace(/[&<>"']/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]); }); }

  // expose init for DOMContentLoaded
  window.MR = window.MR || {};
  window.MR.initReviewsPage = initReviewsPage;
  window.MR.initReviewForm = initReviewForm;

  document.addEventListener('DOMContentLoaded', () => {
    initReviewsPage();
    initReviewForm();
  });
})();
