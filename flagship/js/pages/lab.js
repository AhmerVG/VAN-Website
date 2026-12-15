/* The VAN form engine and the Lab page's booking form, 30 Nov 2026.
   A plain JavaScript port of the published VanForm (source/src/components/VanForm.tsx, lib/forms.ts, data/formSpecs.ts):
   the same fields, labels, checks, messages and the same WhatsApp and email links. As on the published site the form
   endpoint is switched off (FORMS.enabled = false), so the form sends nothing: the main button opens WhatsApp with the
   message already written, and the email link carries the same message. The Verify page uses the same engine
   (js/pages/verify.js) for its report-a-bag form. */
(function () {
  'use strict';
  var WA_DIGITS = '923005003041', WA_SHOWN = '+92 300 5003041';
  var wa = function (text) { return 'https://wa.me/' + WA_DIGITS + '?text=' + encodeURIComponent(text); };

  function normalisePkPhone(raw) {
    var d = String(raw).replace(/[^\d+]/g, '').replace(/^\+/, ''), n = d;
    if (n.indexOf('0092') === 0) n = n.slice(4);
    else if (n.indexOf('92') === 0) n = n.slice(2);
    else if (n.indexOf('0') === 0) n = n.slice(1);
    if (!/^3\d{9}$/.test(n)) return null;
    return '+92 ' + n.slice(0, 3) + ' ' + n.slice(3);
  }
  var looksLikeEmail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); };
  function asMessage(intro, fields, labels) {
    var lines = Object.keys(fields).filter(function (k) { return fields[k] && fields[k].trim(); })
      .map(function (k) { return (labels[k] != null ? labels[k] : k) + ': ' + fields[k].trim(); });
    return intro + '\n\n' + lines.join('\n');
  }

  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') e.textContent = v; else e.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }

  var WA_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 1.8a8.2 8.2 0 1 1-4.2 15.3l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 0 1 12 3.8zm-3.3 4.4c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.3s1 2.7 1.2 2.9c.1.2 2 3.1 4.9 4.2 2.4.9 2.9.8 3.4.7.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3l-2-1c-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.3.2-.6.1-.3-.2-1.2-.5-2.3-1.5-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.5-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.2c-.2-.5-.4-.5-.6-.5h-.5z"></path></svg>';

  /* opts: form, fields, intro, submitLabel, to, subject, success, initial, compact. Returns the element (form, or the sent panel). */
  function VanForm(opts) {
    var fields = opts.fields, initial = opts.initial || {}, vals = {}, touched = {}, hp = '', busy = false, res = null;
    var labels = {};
    fields.forEach(function (f) { vals[f.name] = initial[f.name] != null ? initial[f.name] : ''; labels[f.name] = f.label; });

    function errorFor(f) {
      var v = (vals[f.name] || '').trim();
      if (f.required && !v) return 'We need this to reply';
      if (!v) return null;
      if (f.type === 'email' && !looksLikeEmail(v)) return 'That does not look like an email address';
      if (f.type === 'tel' && !normalisePkPhone(v)) return 'Write it as 0300 1234567 or +92 300 1234567';
      return null;
    }
    function outgoing() {
      var o = {};
      fields.forEach(function (f) {
        var v = (vals[f.name] || '').trim();
        if (!v) return;
        o[f.name] = f.type === 'tel' ? (normalisePkPhone(v) || v) : v;
      });
      return o;
    }
    function hrefs() {
      var message = asMessage(opts.intro, outgoing(), labels);
      return { wa: wa(message), mail: 'mailto:' + opts.to + '?subject=' + encodeURIComponent(opts.subject) + '&body=' + encodeURIComponent(message) };
    }

    var form = el('form', { 'class': 'k-card lab-form' + (opts.compact ? ' lab-form--compact' : ''), novalidate: true, 'data-form': opts.form });
    var grid = el('div', { 'class': 'lab-fields' });
    var parts = {};
    fields.forEach(function (f) {
      var id = opts.form + '-' + f.name;
      var label = el('label', { 'class': 'lab-label', 'for': id }, [f.label, f.required ? null : el('span', { 'class': 'lab-opt', text: ' · optional' })]);
      var input;
      if (f.type === 'select') {
        input = el('select', { id: id, 'class': 'lab-input' }, [el('option', { value: '', text: 'Choose one' })].concat((f.options || []).map(function (o) { return el('option', { value: o, text: o }); })));
      } else if (f.type === 'textarea') {
        input = el('textarea', { id: id, 'class': 'lab-input', rows: '3', placeholder: f.placeholder });
      } else {
        input = el('input', { id: id, 'class': 'lab-input', type: f.type === 'email' ? 'email' : f.type === 'tel' ? 'tel' : 'text',
          inputmode: f.type === 'tel' ? 'tel' : null, autocomplete: f.autoComplete || (f.type === 'email' ? 'email' : f.type === 'tel' ? 'tel' : 'off'), placeholder: f.placeholder });
      }
      input.value = vals[f.name];
      var box = el('div', { 'class': f.half ? 'lab-field' : 'lab-field lab-field--full' }, [label, input]);
      var onChange = function () { vals[f.name] = input.value; if (f.type === 'textarea') input.defaultValue = input.value; update(); };
      input.addEventListener('input', onChange); input.addEventListener('change', onChange);
      input.addEventListener('blur', function () { touched[f.name] = true; update(); });
      parts[f.name] = { box: box, input: input, id: id, msgs: [] };
      grid.appendChild(box);
    });
    form.appendChild(grid);
    // the honeypot: off screen and out of the tab order; a person never fills it
    var hpInput = el('input', { id: opts.form + '-website', name: 'company_website', tabindex: '-1', autocomplete: 'off' });
    hpInput.addEventListener('input', function () { hp = hpInput.value; });
    form.appendChild(el('div', { 'class': 'lab-hp', 'aria-hidden': 'true' }, [el('label', { 'for': opts.form + '-website', text: 'Company website' }), hpInput]));
    var submit = el('button', { 'class': 'btn lab-submit', type: 'submit', text: opts.submitLabel });
    var mailAlt = el('a', { 'class': 'btn btn--ghost lab-alt', text: 'Send it by email instead' });
    form.appendChild(el('div', { 'class': 'lab-actions' }, [submit, mailAlt]));
    form.appendChild(el('p', { 'class': 'k-cap lab-formnote', text: 'The “' + opts.submitLabel + '” button opens WhatsApp with your message already written, addressed to VAN on ' + WA_SHOWN + ', so you can check it before you send it. You can also send the same message by email to ' + opts.to + '.' }));
    var offlineBox = null, offWa = null, offMail = null;

    function update() {
      fields.forEach(function (f) {
        var p = parts[f.name], err = touched[f.name] ? errorFor(f) : null, v = vals[f.name] || '';
        p.msgs.forEach(function (m) { m.remove(); }); p.msgs = [];
        p.input.setAttribute('aria-invalid', err ? 'true' : 'false');
        if (err) p.input.setAttribute('aria-describedby', p.id + '-err'); else p.input.removeAttribute('aria-describedby');
        if (f.type === 'tel' && !err && normalisePkPhone(v)) p.msgs.push(el('span', { 'class': 'k-cap lab-msg lab-msg--ok', text: 'Will be sent as ' + normalisePkPhone(v) }));
        if (f.help && !err) p.msgs.push(el('span', { 'class': 'k-cap lab-msg', text: f.help }));
        if (err) p.msgs.push(el('span', { id: p.id + '-err', 'class': 'k-cap lab-msg lab-msg--err', role: 'alert', text: err }));
        p.msgs.forEach(function (m) { p.box.appendChild(m); });
      });
      var h = hrefs();
      mailAlt.setAttribute('href', h.mail);
      submit.disabled = busy; submit.textContent = busy ? 'Sending…' : opts.submitLabel;
      if (res && !res.ok && res.reason === 'offline') {
        if (!offlineBox) {
          offWa = el('a', { 'class': 'btn btn--small btn--wa', target: '_blank', rel: 'noopener', text: 'Send on WhatsApp' });
          offMail = el('a', { 'class': 'btn btn--small btn--ghost', text: 'Send by email' });
          offlineBox = el('div', { 'class': 'k-card k-card--soft lab-ready', role: 'status' }, [
            el('p', { 'class': 'k-small' }, [el('b', { text: 'Your message is written and ready.' }), ' It has opened in WhatsApp. If WhatsApp did not open, send it from here, or send it by email to ' + opts.to + '. Both reach the same people.']),
            el('div', { 'class': 'lab-actions' }, [offWa, offMail])]);
          form.appendChild(offlineBox);
        }
        offWa.setAttribute('href', h.wa); offMail.setAttribute('href', h.mail);
      }
    }

    function sentPanel() {
      return el('div', { 'class': 'k-card lab-sent' }, [
        el('div', { 'class': 'lab-sent__head' }, [el('span', { 'class': 'lab-mark lab-mark--pass', 'aria-hidden': 'true', text: '✓' }),
          el('div', null, [el('div', { 'class': 'lab-result__title', text: 'Sent.' })])]),
        el('p', { 'class': 'k-small', text: opts.success }),
        el('p', { 'class': 'k-cap', text: 'It went to ' + opts.to + '.' })]);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      fields.forEach(function (f) { touched[f.name] = true; });
      update();
      if (busy) return;
      var bad = fields.filter(function (f) { return errorFor(f); });
      var canSend = bad.length === 0 && fields.some(function (f) { return (vals[f.name] || '').trim(); });
      if (!canSend) {
        if (bad.length) {
          var x = document.getElementById(opts.form + '-' + bad[0].name);
          if (x) { x.scrollIntoView({ block: 'center', behavior: 'smooth' }); x.focus({ preventScroll: true }); }
        }
        return;
      }
      if (hp.trim() === '') {
        // the endpoint is switched off, as on the published site: open the written message in WhatsApp, inside the click
        window.open(hrefs().wa, '_blank', 'noopener');
        res = { ok: false, reason: 'offline' };
        update();
        return;
      }
      // a filled honeypot is a bot: it is told "sent" and nothing is sent
      busy = true; update();
      Promise.resolve().then(function () { busy = false; res = { ok: true, ref: null }; form.replaceWith(sentPanel()); });
    });
    update();
    return form;
  }

  window.VanLab = { VanForm: VanForm, wa: wa, WA_ICON: WA_ICON, el: el, normalisePkPhone: normalisePkPhone };

  /* The Lab page: the booking form (data/formSpecs.ts, LAB_TEST_FORM; pages/Lab.tsx) */
  var LAB_TEST_FORM = [
    { name: 'name', label: 'Your name', required: true, half: true },
    { name: 'phone', label: 'Phone', type: 'tel', required: true, half: true, placeholder: '0300 1234567', autoComplete: 'tel' },
    { name: 'email', label: 'Email', type: 'email', half: true },
    { name: 'company', label: 'Company', half: true },
    { name: 'product', label: 'What you want tested', required: true, half: true, placeholder: 'Any fertiliser of any brand, or soil' },
    { name: 'samples', label: 'How many samples', half: true, placeholder: 'e.g. 3' },
    { name: 'tests', label: 'Which parameters, if you know', type: 'textarea', placeholder: 'Leave it blank and Sample Reception will tell you what applies.' }
  ];
  var stat = document.querySelector('form[data-form="lab-test"]');
  if (stat) stat.replaceWith(VanForm({
    form: 'lab-test', fields: LAB_TEST_FORM,
    intro: 'Hello VAN Sample Reception. I would like to book a sample test.',
    submitLabel: 'Book the test', to: 'kisan@van.com.pk', subject: 'Test booking from van.com.pk',
    success: 'Sample Reception confirms what applies, what it costs and where to send the sample. Nothing is charged until you have agreed the price.'
  }));
})();
