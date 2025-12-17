/* contact.js
   Simple client-side contact form validation. Demo only (doesn't send email).
*/

(function () {
  const form = document.getElementById('contactForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const message = document.getElementById('contactMessage').value.trim();
    if (!name || !email || !message) {
      showStatus('#contactStatus','Please complete the form.');
      return;
    }
    // Basic email pattern
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      showStatus('#contactStatus','Please provide a valid email.');
      return;
    }
    // Demo response: show a friendly message and clear form
    showStatus('#contactStatus','Thanks — we received your message (demo).');
    form.reset();
  });
})();
