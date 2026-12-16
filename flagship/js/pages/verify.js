/* The Verify page, 30 Nov 2026. A plain JavaScript port of the published check (source/src/components/VerifyPanel.tsx,
   components/lab/BatchVerify.tsx, lib/o2s.ts): number in, lab report out.
   The check asks the same O2S address as the published page: the local VAN-OP (localhost:3000) when the page is open on
   this computer, the live server anywhere else. The batch records and the PDFs stay on that server; nothing is stored here.
   The 4 answers: found (200), not found (404, empty body), too many (429), and no answer (anything else). */
(function () {
  'use strict';
  var V = window.VanLab; if (!V) return;
  var el = V.el, wa = V.wa;
  var EMAIL = 'info@van.com.pk';

  /* ---- lib/o2s.ts ---- */
  var IS_LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  var O2S = { enabled: true, base: IS_LOCAL ? 'http://localhost:3000/api/public' : 'https://van-control-tower.onrender.com/api/public', timeoutMs: 30000 };
  var normaliseBatch = function (s) { return s.trim().toUpperCase().replace(/\s+/g, ''); };
  function lookupBatch(raw) {
    var batch = normaliseBatch(raw);
    if (!batch || !O2S.enabled) return Promise.resolve({ ok: false, reason: 'offline' });
    var ctrl = new AbortController(), t = setTimeout(function () { ctrl.abort(); }, O2S.timeoutMs);
    return fetch(O2S.base + '/batch/' + encodeURIComponent(batch), { signal: ctrl.signal, headers: { Accept: 'application/json' } })
      .then(function (res) {
        if (res.status === 404) return res.text().then(function (b) { return b.trim() ? { ok: false, reason: 'offline' } : { ok: false, reason: 'not-found' }; });
        if (res.status === 429) return { ok: false, reason: 'too-many' };
        if (!res.ok) return { ok: false, reason: 'offline' };
        return res.json().then(function (j) {
          var url = j && typeof j.report_url === 'string' ? j.report_url : '';
          if (!(IS_LOCAL ? /^https?:\/\//i : /^https:\/\//i).test(url)) return { ok: false, reason: 'offline' };
          return { ok: true, report: { batch: String(j.batch != null ? j.batch : batch), approvedOn: typeof j.approved_on === 'string' ? j.approved_on : '', reportUrl: url } };
        });
      })
      .catch(function () { return { ok: false, reason: 'offline' }; })
      .then(function (r) { clearTimeout(t); return r; });
  }
  function fmtDate(iso) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
    var p = iso.split('-').map(Number);
    if (p[1] < 1 || p[1] > 12 || p[2] < 1 || p[2] > 31) return iso;
    return p[2] + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][p[1] - 1] + ' ' + p[0];
  }
  var waVerify = function (b) { return wa('Hello VAN. Please send me the lab report for batch number ' + (b || '____')); };
  var waReportBag = function (b) { return wa('Hello VAN. I checked a batch number on van.com.pk and it is not in your records. The number on the bag is ' + (b || '____') + '. I am attaching a photo of the bag. I bought it from:'); };
  function waButton(href, label, lg) {
    var a = el('a', { 'class': 'btn btn--wa' + (lg ? '' : ' btn--small'), href: href, target: '_blank', rel: 'noopener' });
    a.innerHTML = V.WA_ICON; a.appendChild(document.createTextNode(label)); return a;
  }

  /* ---- the 4 answers (BatchVerify.tsx) ---- */
  var wideQ = window.matchMedia('(min-width: 768px)');
  function found(r) {
    // 3 Dec 2026 (Tahir): a neutral line. It is true whether the service's date is the test date or the approval date.
    var title = r.approvedOn ? 'The lab report for batch ' + r.batch + ' is dated ' + fmtDate(r.approvedOn) + '.' : 'The lab report for batch ' + r.batch + ' is approved.';
    var seal = el('span', { 'class': 'vf-seal', 'aria-hidden': 'true' });
    seal.innerHTML = '<svg viewBox="57 190 229 193" width="72" height="61" focusable="false"><use href="img/brand/van-mark.svg?v=20261216c#surface1"></use></svg>';
    var box = el('div', { 'class': 'k-card vf-ans vf-ans--found' }, [seal,
      el('div', { 'class': 'vf-ans__head' }, [el('span', { 'class': 'lab-mark lab-mark--pass', 'aria-hidden': 'true', text: '✓' }),
        el('div', { 'class': 'lab-result__title', text: title })]),
      el('div', { 'class': 'lab-actions' }, [el('a', { 'class': 'btn', href: r.reportUrl, target: '_blank', rel: 'noopener noreferrer', text: 'Open the report' })])]);
    var frame = null;
    function wide() {
      // on a wide screen the report is shown inside the page too; on a phone the button is enough
      if (wideQ.matches && !frame) { frame = el('iframe', { src: r.reportUrl, title: 'Lab report for batch ' + r.batch, 'class': 'vf-frame' }); box.appendChild(frame); }
      else if (!wideQ.matches && frame) { frame.remove(); frame = null; }
    }
    wide(); wideQ.addEventListener('change', wide);
    box._off = function () { wideQ.removeEventListener('change', wide); };
    return box;
  }
  function notFound(batch) {
    var open = false, formBox = null;
    var toggle = el('button', { 'class': 'btn btn--small', type: 'button', 'aria-expanded': 'false', text: 'Report this bag to VAN' });
    var box = el('div', { 'class': 'k-card vf-ans vf-ans--rust' }, [
      el('div', { 'class': 'vf-ans__head' }, [el('span', { 'class': 'lab-mark lab-mark--fail', 'aria-hidden': 'true', text: '✕' }),
        el('div', { 'class': 'lab-result__title', text: 'This batch number is not in VAN\'s records, or its lab report is not approved yet.' })]),
      el('p', { 'class': 'k-small' }, [el('b', { text: 'Check the batch number printed on the bag.' })]),
      el('p', { 'class': 'k-small' }, ['If the number is right, we would like to see the bag, and above all ', el('b', { text: 'where you bought it' }), '.']),
      el('div', { 'class': 'lab-actions' }, [toggle, waButton(waReportBag(batch), 'Send a photo on WhatsApp'),
        el('a', { 'class': 'btn btn--small btn--ghost', href: 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Batch number not in records: ' + batch), text: 'or email ' + EMAIL })])]);
    toggle.addEventListener('click', function () {
      open = !open;
      toggle.setAttribute('aria-expanded', String(open)); toggle.textContent = open ? 'Close the form' : 'Report this bag to VAN';
      if (open) {
        formBox = el('div', { 'class': 'vf-formbox' }, [V.VanForm({
          form: 'report-bag', fields: REPORT_BAG_FORM, initial: { batch: batch },
          intro: 'Hello VAN. I checked a batch number on van.com.pk and it is not in your records.',
          submitLabel: 'Send the report', to: EMAIL, subject: 'Batch number not in records: ' + batch,
          success: 'It goes to the quality team, who trace it back to the district and the shop. If you have a photograph of the bag, send it on the WhatsApp number above and quote the batch number, since this form cannot carry a picture.',
          compact: true })]);
        box.appendChild(formBox);
      } else if (formBox) { formBox.remove(); formBox = null; }
    });
    return box;
  }
  function tooMany() {
    return el('div', { 'class': 'k-card vf-ans vf-ans--gold' }, [el('div', { 'class': 'lab-result__title', text: 'Too many checks have been made. Please try again in 10 minutes.' })]);
  }
  function offline(batch) {
    return el('div', { 'class': 'k-card vf-ans vf-ans--gold' }, [
      el('div', { 'class': 'vf-ans__row' }, [el('div', { 'class': 'lab-result__title', text: 'The lab report cannot be fetched at the moment.' })]),
      el('p', { 'class': 'k-small', text: 'Send the number and someone will look it up in the plant\'s records and answer you today.' }),
      el('div', { 'class': 'lab-actions' }, [waButton(waVerify(batch), 'Send ' + (batch || 'the number') + ' on WhatsApp', true),
        el('a', { 'class': 'btn btn--ghost', href: 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Lab report for VAN batch number ' + (batch || '____')), text: 'or email' })])]);
  }

  /* data/formSpecs.ts, REPORT_BAG_FORM */
  var REPORT_BAG_FORM = [
    { name: 'batch', label: 'Batch number on the bag', required: true, half: true },
    { name: 'product', label: 'What the bag says it is', half: true },
    { name: 'dealer', label: 'Where you bought it', required: true, half: true, placeholder: 'Shop or dealer name' },
    { name: 'district', label: 'District', half: true, placeholder: 'e.g. Sahiwal', autoComplete: 'address-level2' },
    { name: 'name', label: 'Your name', half: true },
    { name: 'phone', label: 'Phone', type: 'tel', required: true, half: true, placeholder: '0300 1234567', autoComplete: 'tel' },
    { name: 'note', label: 'Anything else about the bag', type: 'textarea', placeholder: 'How it looked, what it cost, whether the stitching or printing seemed wrong' }
  ];

  /* ---- the box (VerifyPanel.tsx, useBatchCheck) ---- */
  var form = document.querySelector('form[data-vf]');
  if (!form) return;
  var input = form.querySelector('input'), btn = form.querySelector('button[type=submit]'), out = document.querySelector('.vf-result');
  var svg = document.querySelector('.vf-bagsvg'), txt = svg && svg.querySelector('[data-vf=batch]'), slot = svg && svg.querySelector('[data-vf=slot]'), pop = svg && svg.querySelector('.a-pop');
  var busy = false, asked = '';
  function bag() {
    // the drawn bag: the number appears on it, and the tick draws itself
    var b = input.value, has = b.trim().length > 0;
    if (!svg) return;
    svg.classList.toggle('tick-on', has);
    txt.textContent = has ? b.slice(0, 14) : '________';
    slot.setAttribute('stroke-dasharray', has ? '0' : '6 4');
    if (has) pop.style.removeProperty('opacity'); else pop.style.opacity = '0';
  }
  function state() {
    btn.disabled = !normaliseBatch(input.value) || busy;
    btn.textContent = busy ? 'Checking…' : 'Get the lab report';
  }
  function show(node) {
    [].forEach.call(out.children, function (c) { if (c._off) c._off(); });
    out.innerHTML = ''; if (node) out.appendChild(node);
  }
  input.addEventListener('input', function () { bag(); state(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var clean = normaliseBatch(input.value);
    if (!clean || busy) return;
    busy = true; asked = clean; state();
    show(el('p', { 'class': 'k-small k-muted', text: 'Checking ' + asked + '…' }));
    lookupBatch(clean).then(function (r) {
      busy = false; state();
      show(r.ok ? found(r.report) : r.reason === 'not-found' ? notFound(asked) : r.reason === 'too-many' ? tooMany() : offline(asked));
    });
  });
  bag(); state();
})();
