/* invest.js · submit handling for the #invest form.
   - Validates required fields (the form uses novalidate so messages are consistent).
   - Submits with fetch to the FormSubmit AJAX endpoint (Accept: application/json)
     and shows the thank-you panel on success. Without JavaScript the form does a
     normal POST to the form action. */
(function () {
  var form = document.getElementById('invest-form');
  if (!form) return;
  var status = document.getElementById('invest-status');
  var thanks = document.getElementById('invest-thanks');
  var btn = form.querySelector('.inv-submit');

  function showStatus(msg) { status.textContent = msg; status.hidden = false; }
  function clearStatus() { status.textContent = ''; status.hidden = true; }

  function validate() {
    var ok = true, first = null;
    ['inv-name', 'inv-email', 'inv-message'].forEach(function (id) {
      var el = document.getElementById(id);
      var bad = !el.value.trim() || (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
      el.classList.toggle('inv-invalid', bad);
      el.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (bad) { ok = false; first = first || el; }
    });
    var consent = form.querySelector('input[name="consent"]');
    if (!consent.checked) { ok = false; first = first || consent; }
    if (!ok) {
      showStatus(!consent.checked && first === consent
        ? 'Please agree to be contacted about your inquiry.'
        : 'Please fill in your name, a valid email and a message.');
      if (first) first.focus();
    }
    return ok;
  }

  form.addEventListener('input', function (e) {
    if (e.target.classList) e.target.classList.remove('inv-invalid');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearStatus();
    if (!validate()) return;

    // Honeypot filled: silently act as if sent, send nothing.
    var hp = form.querySelector('input[name="_honey"]');
    if (hp && hp.value) { done(); return; }

    var action = form.getAttribute('action') || '';
    if (!action) {
      showStatus('Sorry, your message could not be sent. Please try again later.');
      return;
    }
    // Use FormSubmit's AJAX endpoint so the page can show the thank-you panel.
    var endpoint = action.replace('https://formsubmit.co/', 'https://formsubmit.co/ajax/');

    btn.disabled = true;
    var label = btn.textContent;
    btn.textContent = 'Sending…';
    fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          // FormSubmit answers { success: "true" | "false", message: "..." }.
          if (res.ok && String(data.success) === 'true') { done(); return; }
          showStatus('Sorry, your message could not be sent. Please try again later.');
        });
      })
      .catch(function () { showStatus('Sorry, your message could not be sent. Please check your connection and try again.'); })
      .then(function () { btn.disabled = false; btn.textContent = label; });
  });

  function done() {
    form.hidden = true;
    thanks.hidden = false;
    thanks.focus();
  }
})();
