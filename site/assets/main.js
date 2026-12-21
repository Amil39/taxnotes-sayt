// TaxNotes.az — mobil menyu və WhatsApp müraciət forması
(function () {
  'use strict';
  var WA_NUMBER = '994993038060';
  var EN = document.documentElement.lang === 'en', RU = document.documentElement.lang === 'ru';

  // Ölçmə: Google Analytics hadisələri (zəng, WhatsApp, Instagram klikləri)
  function track(name, params) {
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (err) {}
  }
  window.tnTrack = track;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href'), where = location.pathname;
    if (h.indexOf('tel:') === 0) track('phone_click', { link_url: h, page_path: where });
    else if (h.indexOf('wa.me') !== -1) track('whatsapp_click', { page_path: where });
    else if (h.indexOf('instagram.com') !== -1) track('instagram_click', { page_path: where });
  }, true);
  var yr = document.getElementById('il');
  if (yr) yr.textContent = new Date().getFullYear();

  // Mobil menyu
  var menuBtn = document.getElementById('menu-btn');
  var mnav = document.getElementById('mobil-menyu');
  function setMenu(open) {
    mnav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? (EN ? 'Close menu' : RU ? 'Закрыть меню' : 'Menyunu bağla') : (EN ? 'Open menu' : RU ? 'Открыть меню' : 'Menyunu aç'));
  }
  menuBtn.addEventListener('click', function () { setMenu(!mnav.classList.contains('open')); });
  mnav.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mnav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });

  // Açılan menyular (Xidmətlər, Alətlər)
  var dds = Array.prototype.slice.call(document.querySelectorAll('.nav .dd'));
  function closeDd(except) {
    dds.forEach(function (d) {
      if (d === except) return;
      d.classList.remove('open');
      d.querySelector('.dd-btn').setAttribute('aria-expanded', 'false');
    });
  }
  dds.forEach(function (d) {
    var b = d.querySelector('.dd-btn');
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !d.classList.contains('open');
      closeDd(d);
      d.classList.toggle('open', open);
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.dd')) closeDd(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var o = document.querySelector('.nav .dd.open');
    if (o) { closeDd(); o.querySelector('.dd-btn').focus(); }
  });

  // Suallar səhifəsi: "Sualınızı göndərin"
  var sForm = document.getElementById('sual-form');
  if (sForm) {
    sForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var t = document.getElementById('sq-text'), ad = document.getElementById('sq-ad').value.trim();
      var err = document.getElementById('sq-err'), q = t.value.trim();
      if (!q) { err.hidden = false; t.setAttribute('aria-invalid', 'true'); t.focus(); return; }
      err.hidden = true; t.removeAttribute('aria-invalid');
      var msg = (EN ? 'Hello! I have a question from the TaxNotes.az website:\n\n' : RU ? 'Здравствуйте! У меня вопрос с сайта TaxNotes.az:\n\n' : 'Salam! TaxNotes.az saytından sualım var:\n\n') + q + (ad ? '\n\n' + ad : '');
      track('generate_lead', { method: 'question_whatsapp' });
      window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  }

  // Forma elementləri
  var form = document.getElementById('muraciet');
  if (!form) return;
  var nameEl = document.getElementById('f-ad');
  var telEl = document.getElementById('f-tel');
  var svcEl = document.getElementById('f-xidmet');
  var msgEl = document.getElementById('f-qeyd');
  var nameErr = document.getElementById('err-ad');
  var telErr = document.getElementById('err-tel');
  var status = document.getElementById('status');
  var fallback = document.getElementById('wa-fallback');

  function showErr(input, el, on) {
    el.hidden = !on;
    input.setAttribute('aria-invalid', on ? 'true' : 'false');
  }
  function reset() {
    showErr(nameEl, nameErr, false);
    showErr(telEl, telErr, false);
    status.hidden = true;
  }

  // Paket / xidmət seçən düymələr formadakı seçimi doldurur
  document.querySelectorAll('[data-pick]').forEach(function (a) {
    a.addEventListener('click', function () {
      svcEl.value = a.getAttribute('data-pick');
      reset();
    });
  });

  // Başqa səhifədən gələn seçim: elaqe.html?xidmet=BİZNES%20paketi
  try {
    var pre = new URLSearchParams(location.search).get('xidmet');
    if (pre && [].some.call(svcEl.options, function (o) { return o.value === pre || o.text === pre; })) svcEl.value = pre;
  } catch (e) {}

  nameEl.addEventListener('input', function () { showErr(nameEl, nameErr, false); status.hidden = true; });
  telEl.addEventListener('input', function () { showErr(telEl, telErr, false); status.hidden = true; });
  [svcEl, msgEl].forEach(function (el) { el.addEventListener('input', function () { status.hidden = true; }); });

  function buildLink() {
    var L = EN ? ['Hello! Enquiry from the website (English):', 'Name', 'Phone', 'Service', 'Note'] : RU ? ['Здравствуйте! Заявка с сайта (русский):', 'Имя', 'Телефон', 'Услуга', 'Примечание'] : ['Salam! Saytdan müraciət:', 'Ad', 'Telefon', 'Xidmət', 'Qeyd'];
    var text = L[0] +
      '\n' + L[1] + ': ' + nameEl.value.trim() +
      '\n' + L[2] + ': ' + telEl.value.trim() +
      '\n' + L[3] + ': ' + svcEl.value +
      (msgEl.value.trim() ? '\n' + L[4] + ': ' + msgEl.value.trim() : '');
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
  }

  var okBox = document.getElementById('status-ok'), errBox = document.getElementById('status-err');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var kanal = (e.submitter && e.submitter.getAttribute('data-kanal')) || 'wa';
    var digits = telEl.value.replace(/\D/g, '');
    var badName = nameEl.value.trim().length < 2;
    var badTel = digits.length < 9 || digits.length > 12;
    showErr(nameEl, nameErr, badName);
    showErr(telEl, telErr, badTel);
    status.hidden = true; if (okBox) okBox.hidden = true; if (errBox) errBox.hidden = true;
    if (badName || badTel) {
      (badName ? nameEl : telEl).focus();
      return;
    }
    if (kanal === 'sayt') {
      var btn = e.submitter; if (btn) btn.disabled = true;
      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          track('generate_lead', { method: 'site_form', service: svcEl.value });
          form.reset(); okBox.hidden = false;
        })
        .catch(function () { errBox.hidden = false; })
        .then(function () { if (btn) btn.disabled = false; });
      return;
    }
    var link = buildLink();
    fallback.href = link;
    status.hidden = false;
    track('generate_lead', { method: 'whatsapp_form', service: svcEl.value });
    window.open(link, '_blank', 'noopener,noreferrer');
  });

})();
