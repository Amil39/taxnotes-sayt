// TaxNotes.az — İqtisadi xəbərlər: kateqoriya filtri və şərh forması
(function () {
  'use strict';
  var chips = document.querySelector('.xb-chips');
  if (chips) {
    var cards = [].slice.call(document.querySelectorAll('#xb-list .xb-card')), none = document.getElementById('xb-none');
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('.tq-chip'); if (!b) return;
      var k = b.getAttribute('data-k'), n = 0;
      [].forEach.call(chips.querySelectorAll('.tq-chip'), function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
      cards.forEach(function (c) { var ok = !k || c.getAttribute('data-kat') === k; c.hidden = !ok; if (ok) n++; });
      none.hidden = n > 0;
    });
  }
  [].forEach.call(document.querySelectorAll('.xb-form'), function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var st = f.querySelector('.xb-status'), btn = f.querySelector('button[type=submit]');
      btn.disabled = true;
      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(f)).toString() })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          f.reset(); st.textContent = 'Təşəkkür edirik! Şərhiniz moderasiyadan sonra dərc olunacaq.'; st.hidden = false;
        })
        .catch(function () { st.textContent = 'Şərh göndərilmədi. Bir az sonra yenidən cəhd edin.'; st.hidden = false; btn.disabled = false; });
    });
  });
})();
