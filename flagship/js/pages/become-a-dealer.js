/* Become a dealer, 1 January 2027: Urdu first with an English button, and a short form that opens WhatsApp. */
(function () {
  'use strict';
  var main = document.getElementById('main'), btn = main && main.querySelector('.dl-lang');
  if (!main) return;
  function set(l) {
    main.setAttribute('data-l', l); main.setAttribute('dir', l === 'ur' ? 'rtl' : 'ltr');
    btn.textContent = l === 'ur' ? 'English' : 'اردو';
    var old = main.querySelector('.after'); if (old) old.hidden = true;
    try { sessionStorage.setItem('van-dealer-lang', l); } catch (e) {}
  }
  btn.addEventListener('click', function () { set(main.getAttribute('data-l') === 'ur' ? 'en' : 'ur'); });
  var saved = null; try { saved = sessionStorage.getItem('van-dealer-lang'); } catch (e) {}
  if (/[?&]lang=en/.test(location.search)) saved = 'en';
  if (saved === 'en') set('en');

  var form = document.getElementById('dealerForm'), err = form.querySelector('.err');
  form.addEventListener('input', function (e) {
    form.querySelector('.after').hidden = true;
    if (e.target.value.trim()) e.target.removeAttribute('aria-invalid');
    if (form.elements.name.value.trim() && form.elements.district.value.trim()) err.hidden = true;
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.elements.name.value.trim(), district = form.elements.district.value.trim(), shop = form.elements.shop.value.trim();
    var missing = [!name && form.elements.name, !district && form.elements.district].filter(Boolean);
    [form.elements.name, form.elements.district].forEach(function (f) { f.setAttribute('aria-invalid', String(!f.value.trim())); });
    err.hidden = !missing.length;
    if (missing.length) { missing[0].focus(); return; }
    var lines = main.getAttribute('data-l') === 'ur'
      ? ['السلام علیکم! میں VAN کا ڈیلر بننے کے بارے میں بات کرنا چاہتا ہوں۔', 'نام: ' + name, 'ضلع: ' + district].concat(shop ? ['دکان: ' + shop] : [])
      : ['Hello VAN. I would like to talk about becoming a dealer.', 'Name: ' + name, 'District: ' + district].concat(shop ? ['Shop: ' + shop] : []);
    var msg = lines.join('\n'), url = 'https://wa.me/923005003041?text=' + encodeURIComponent(msg);
    var after = form.querySelector('.after');
    after.querySelector('.after-wa').href = url;
    after.querySelector('.after-em').href = 'mailto:partner@van.com.pk?subject=' + encodeURIComponent('Dealer enquiry from van.com.pk') + '&body=' + encodeURIComponent(msg);
    after.hidden = false;
    after.scrollIntoView({ block: 'center' });
    window.open(url, '_blank', 'noopener'); /* returns nothing with noopener, so the second route is always shown */
  });
})();
