/* The dealer enquiry, 30 Nov 2026. A plain JavaScript port of the published form (source/src/components/VanForm.tsx with
   DEALER_FORM, lib/forms.ts), with its same words and behaviour while the site's endpoint is switched off (FORMS.enabled false):
   - a field is checked once the reader has left it, or when Send is pressed; only the required company, the email and the phone are checked;
   - a phone number that can be read is shown as it will be sent (+92 3XX XXXXXXX);
   - Send opens WhatsApp with the message already written and shows the email route as well; nothing is lost if WhatsApp does not open;
   - the hidden field catches robots (a filled one is answered as sent, and nothing is sent). */
(function () {
  'use strict';
  var form = document.getElementById('dealerForm');
  if (!form) return;
  var TO = 'partner@van.com.pk', SUBJECT = 'Distributor enquiry from van.com.pk', WA_DIGITS = '923005003041';
  var INTRO = 'Hello VAN. I would like to carry your range.';
  var SUCCESS = 'Someone from the commercial team answers within 1 working day. If you would rather talk it through first, the WhatsApp number on this page reaches the same team.';
  var fields = [].map.call(form.querySelectorAll('.df-field'), function (box) {
    var ctl = box.querySelector('input, select, textarea');
    return { box: box, ctl: ctl, name: box.getAttribute('data-name'), label: box.querySelector('.df-label').firstChild.textContent,
      type: ctl.tagName === 'SELECT' ? 'select' : ctl.tagName === 'TEXTAREA' ? 'textarea' : ctl.getAttribute('type'),
      required: !box.querySelector('.df-opt'), touched: false };
  });
  var hp = document.getElementById('dealer-website');
  var mail = form.querySelector('.df-mail'), status = form.querySelector('.df-status');

  function phone(raw) {
    var d = raw.replace(/[^\d+]/g, '').replace(/^\+/, ''), n = d;
    if (n.indexOf('0092') === 0) n = n.slice(4); else if (n.indexOf('92') === 0) n = n.slice(2); else if (n.indexOf('0') === 0) n = n.slice(1);
    if (!/^3\d{9}$/.test(n)) return null;
    return '+92 ' + n.slice(0, 3) + ' ' + n.slice(3);
  }
  function email(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }
  function errorFor(f) {
    var v = f.ctl.value.trim();
    if (f.required && !v) return 'We need this to reply';
    if (!v) return null;
    if (f.type === 'email' && !email(v)) return 'That does not look like an email address';
    if (f.type === 'tel' && !phone(v)) return 'Write it as 0300 1234567 or +92 300 1234567';
    return null;
  }
  function message() {
    var lines = [];
    fields.forEach(function (f) {
      var v = f.ctl.value.trim();
      if (!v) return;
      lines.push(f.label + ': ' + (f.type === 'tel' ? (phone(v) || v) : v));
    });
    return INTRO + '\n\n' + lines.join('\n');
  }
  function waHref() { return 'https://wa.me/' + WA_DIGITS + '?text=' + encodeURIComponent(message()); }
  function mailHref() { return 'mailto:' + TO + '?subject=' + encodeURIComponent(SUBJECT) + '&body=' + encodeURIComponent(message()); }

  function paint() {
    fields.forEach(function (f) {
      var err = f.touched ? errorFor(f) : null;
      var e = f.box.querySelector('.df-err'), ok = f.box.querySelector('.df-ok'), help = f.box.querySelector('.df-help');
      var id = f.ctl.id;
      e.id = id + '-err';
      e.hidden = !err; e.textContent = err || '';
      if (f.type !== 'select') {
        if (err) { f.ctl.setAttribute('aria-invalid', 'true'); f.ctl.setAttribute('aria-describedby', id + '-err'); }
        else { f.ctl.setAttribute('aria-invalid', 'false'); f.ctl.removeAttribute('aria-describedby'); }
      }
      if (f.type === 'textarea' && f.ctl.textContent !== f.ctl.value) f.ctl.textContent = f.ctl.value;   // as the published form, the note is also the box's text
      var p = f.type === 'tel' && !err ? phone(f.ctl.value) : null;
      ok.hidden = !p; ok.textContent = p ? 'Will be sent as ' + p : '';
      if (help) { if (!help.dataset.t) help.dataset.t = help.textContent; help.hidden = !!err; help.textContent = err ? '' : help.dataset.t; }
    });
    mail.setAttribute('href', mailHref());
    status.querySelectorAll('a').forEach(function (a) { a.setAttribute('href', a.classList.contains('btn--wa') ? waHref() : mailHref()); });
  }
  fields.forEach(function (f) {
    f.ctl.addEventListener('input', paint);
    f.ctl.addEventListener('change', paint);
    f.ctl.addEventListener('blur', function () { f.touched = true; paint(); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    fields.forEach(function (f) { f.touched = true; });
    paint();
    var bad = fields.filter(function (f) { return errorFor(f); })[0];
    var any = fields.some(function (f) { return f.ctl.value.trim(); });
    if (bad || !any) {
      if (bad) { bad.ctl.scrollIntoView({ block: 'center', behavior: 'smooth' }); bad.ctl.focus({ preventScroll: true }); }
      return;
    }
    if (hp.value.trim() !== '') { sent(); return; }   // a robot: answered as sent, nothing is sent
    window.open(waHref(), '_blank', 'noopener');
    status.innerHTML = '<p class="k-small"><b>Your message is written and ready.</b> It has opened in WhatsApp. If WhatsApp did not open, send it from here, or send it by email to ' + TO + '. Both reach the same people.</p>' +
      '<div class="df-actions"><a class="btn btn--small btn--wa" target="_blank" rel="noopener">Send on WhatsApp</a><a class="btn btn--small btn--ghost">Send by email</a></div>';
    status.hidden = false;
    paint();
  });
  function sent() {
    var box = document.createElement('div');
    box.className = 'k-card df-sent';
    box.innerHTML = '<div class="df-sent__head"><span class="df-mark" aria-hidden="true">✓</span><div><div class="df-sent__h">Sent.</div></div></div>' +
      '<p class="k-small">' + SUCCESS + '</p><p class="k-cap">It went to ' + TO + '.</p>';
    form.parentNode.replaceChild(box, form);
  }
  paint();
})();
