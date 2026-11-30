// Michael Boutin site: tabs and contact form.
(function () {
  // ---- Tabs: keep the current tab in view on narrow screens; fade cue when more are off-screen.
  var wrap = document.querySelector('.tabs-wrap');
  var tabs = wrap && wrap.querySelector('.tabs');
  if (tabs) {
    var current = tabs.querySelector('[aria-current="page"]');
    if (current && current.parentElement.offsetLeft + current.offsetWidth > tabs.clientWidth) {
      tabs.scrollLeft = current.parentElement.offsetLeft - 16;
    }
    var update = function () {
      wrap.classList.toggle('has-more', tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - 4);
    };
    tabs.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // ---- Contact form: inline validation, sending, success and error states.
  var form = document.getElementById('contact-form');
  if (!form) return;
  var note = document.getElementById('form-note');
  var button = form.querySelector('button[type="submit"]');
  var buttonText = button.textContent;
  var phone = form.dataset.phone || 'my phone number';

  var rules = [
    { id: 'f-name', test: function (v) { return v.trim().length > 0; }, msg: 'Enter your name.' },
    { id: 'f-email', test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }, msg: 'Enter an email address like name@company.com.' }
  ];

  function setError(input, msg) {
    var err = document.getElementById(input.id + '-err');
    if (msg) { input.setAttribute('aria-invalid', 'true'); err.textContent = msg; }
    else { input.removeAttribute('aria-invalid'); err.textContent = ''; }
  }

  rules.forEach(function (r) {
    var input = document.getElementById(r.id);
    // Clear an error as soon as the person fixes it.
    input.addEventListener('input', function () {
      if (input.getAttribute('aria-invalid') === 'true' && r.test(input.value)) setError(input, '');
    });
  });

  function showNote(kind, text) {
    note.className = 'form-note is-' + kind;
    note.textContent = text;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    rules.forEach(function (r) {
      var input = document.getElementById(r.id);
      var ok = r.test(input.value);
      setError(input, ok ? '' : r.msg);
      if (!ok && !firstBad) firstBad = input;
    });
    if (firstBad) { firstBad.focus(); return; }

    if (form.getAttribute('action').indexOf('YOUR_FORM_ID') !== -1) {
      showNote('error', 'This form isn’t connected yet. Please call or text ' + phone + ', or send an email instead.');
      return;
    }

    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.textContent = 'Sending…';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (res) {
        if (!res.ok) throw new Error('bad status');
        form.reset();
        showNote('success', 'Request sent. I’ll get back to you within one business day.');
      })
      .catch(function () {
        showNote('error', 'Your request didn’t go through. Check your connection and try again, or call ' + phone + '.');
      })
      .finally(function () {
        button.disabled = false;
        button.removeAttribute('aria-busy');
        button.textContent = buttonText;
      });
  });
})();
