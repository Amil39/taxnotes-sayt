/* TaxNotes.az — Vergi risk testi interfeysi.
   Cavablar yalnız bu səhifənin yaddaşında saxlanılır: serverə, ünvan sətrinə,
   brauzer yaddaşına və statistikaya yazılmır. */
(function () {
  'use strict';
  var R = window.tnRisk;
  var app = document.getElementById('rt-app');
  if (!R || !app) return;

  var LETTERS = ['A', 'B', 'C', 'D', 'U'];
  var LEVELS = ['Aşağı', 'Orta', 'Yüksək', 'Çox yüksək', 'Kritik'];
  var TITLE = {};
  R.data.questions.forEach(function (q) { TITLE[q.id] = q.title; });

  var st = { step: 'intro', filters: {}, questions: [], answers: {}, i: 0, started: false };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ev(name) { // yalnız hadisə adı; cavab və nəticə göndərilmir
    try { if (window.gtag) window.gtag('event', name); } catch (e) {}
  }
  function lvlClass(level) { return 'rt-l' + (LEVELS.indexOf(level) + 1); }
  function titles(ids) {
    return (ids || []).map(function (i) { return TITLE[String(i)] || ''; }).filter(Boolean).join(', ');
  }
  function focusHead() {
    var h = app.querySelector('h2, legend');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    var top = app.getBoundingClientRect().top + window.pageYOffset - 100;
    if (window.pageYOffset > top) window.scrollTo({ top: top, behavior: 'smooth' });
  }

  /* 1. Giriş: 4 ilkin sual */
  function renderIntro() {
    var keys = Object.keys(R.filters);
    var html = '<form class="rt-card" id="rt-filters" novalidate>' +
      '<p class="rt-kick">Addım 1 / 2 · Biznesiniz haqqında</p>' +
      '<h2>Əvvəlcə 4 qısa sual</h2>' +
      '<p class="rt-help">Cavablarınıza görə sizə aid olmayan suallar çıxarılacaq.</p>';
    keys.forEach(function (k, n) {
      var v = st.filters[k];
      html += '<fieldset class="rt-yn"><legend>' + esc(R.filters[k]) + '</legend><div>' +
        '<label><input type="radio" name="f-' + k + '" value="1"' + (v === true ? ' checked' : '') + ' required> Bəli</label>' +
        '<label><input type="radio" name="f-' + k + '" value="0"' + (v === false ? ' checked' : '') + '> Xeyr</label>' +
        '</div></fieldset>';
    });
    html += '<p class="rt-err" id="rt-ferr" role="alert" hidden>Zəhmət olmasa, hər 4 suala cavab verin.</p>' +
      '<div class="rt-nav"><button class="btn btn-primary" type="submit">Testə başla →</button></div></form>';
    app.innerHTML = html;
    document.getElementById('rt-filters').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = {}, missing = false;
      keys.forEach(function (k) {
        var c = app.querySelector('input[name="f-' + k + '"]:checked');
        if (!c) missing = true; else f[k] = c.value === '1';
      });
      if (missing) { document.getElementById('rt-ferr').hidden = false; return; }
      var changed = JSON.stringify(f) !== JSON.stringify(st.filters);
      st.filters = f;
      st.questions = R.form(f);
      if (changed) {
        var keep = {};
        st.questions.forEach(function (q) { if (st.answers[q.id]) keep[q.id] = st.answers[q.id]; });
        st.answers = keep;
      }
      st.i = 0; st.step = 'q';
      if (!st.started) { st.started = true; ev('risk_test_start'); }
      render();
    });
  }

  /* 2. Suallar: bir ekranda bir sual */
  function renderQuestion() {
    var q = st.questions[st.i], n = st.questions.length, cur = st.answers[q.id];
    var pct = Math.round(100 * st.i / n);
    var html = '<form class="rt-card" id="rt-q" novalidate>' +
      '<div class="rt-prog"><span>Sual ' + (st.i + 1) + ' / ' + n + ' · ' + esc(TITLE[q.id]) + '</span>' +
      '<div class="rt-bar" role="progressbar" aria-label="Testin gedişi" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + st.i + '"><i style="width:' + pct + '%"></i></div></div>' +
      '<fieldset class="rt-opts"><legend>' + esc(q.text) + '</legend>';
    LETTERS.forEach(function (L) {
      if (!q.options[L]) return;
      html += '<label class="rt-opt' + (L === 'U' ? ' rt-u' : '') + '"><input type="radio" name="a" value="' + L + '"' + (cur === L ? ' checked' : '') + '>' +
        '<span>' + esc(q.options[L]) + '</span></label>';
    });
    html += '</fieldset><p class="rt-err" id="rt-qerr" role="alert" hidden>Bir variant seçin (bilmirsinizsə, «Bilmirəm»).</p>' +
      '<div class="rt-nav"><button class="btn btn-outline" type="button" id="rt-back">← Geri</button>' +
      '<button class="btn btn-primary" type="submit">' + (st.i === n - 1 ? 'Nəticəni göstər' : 'Növbəti →') + '</button></div></form>';
    app.innerHTML = html;
    var form = document.getElementById('rt-q');
    form.addEventListener('change', function () { document.getElementById('rt-qerr').hidden = true; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var c = form.querySelector('input[name="a"]:checked');
      if (!c) { document.getElementById('rt-qerr').hidden = false; return; }
      st.answers[q.id] = c.value;
      if (st.i < n - 1) { st.i++; } else { st.step = 'result'; ev('risk_test_complete'); }
      render();
    });
    document.getElementById('rt-back').addEventListener('click', function () {
      var c = form.querySelector('input[name="a"]:checked');
      if (c) st.answers[q.id] = c.value;
      if (st.i > 0) st.i--; else st.step = 'intro';
      render();
    });
  }

  /* 3. Nəticə */
  function renderResult() {
    var r;
    try {
      r = R.evaluate({ version: R.version, filters: st.filters, answers: st.answers });
    } catch (e) {
      app.innerHTML = '<div class="rt-card"><h2>Nəticəni hesablamaq alınmadı</h2><p>Testi yenidən başladın.</p>' +
        '<div class="rt-nav"><button class="btn btn-primary" type="button" id="rt-again">Yenidən başla</button></div></div>';
      document.getElementById('rt-again').addEventListener('click', reset);
      return;
    }
    var t = r.total;
    var html = '<div class="rt-card rt-res">' +
      '<p class="rt-kick">Fərdi risk portretiniz</p>' +
      '<h2>Ümumi risk səviyyəsi: <span class="rt-lvl ' + lvlClass(t.level) + '">' + esc(t.level) + '</span></h2>' +
      scale(t.level) +
      '<p class="rt-sub">' + t.count + ' sual üzrə' + (t.unknown ? ', ' + t.unknown + ' sualda «Bilmirəm» seçilib' : '') + '.</p>';

    if (r.limited) {
      html += '<p class="rt-box rt-warn"><b>Məlumat yetərli deyil.</b> Sualların ən azı üçdə birinə «Bilmirəm» cavabı verilib — nəticəni ehtiyatla qiymətləndirin və bu sualları məsul şəxslə dəqiqləşdirin: ' + esc(titles(r.unknown)) + '.</p>';
    }

    if (r.portraits.length) {
      html += '<h3>Portret</h3><div class="rt-port">';
      r.portraits.forEach(function (p) {
        html += '<div><b>' + esc(p.name) + '</b>' + (p.ids && p.ids.length ? '<span>' + esc(titles(p.ids)) + '</span>' : '') + '</div>';
      });
      html += '</div>';
    }

    if (r.warnings.length) {
      html += '<h3>Təcili diqqət</h3><ul class="rt-list rt-alert">';
      r.warnings.forEach(function (w) { html += '<li>' + esc(w.text) + '</li>'; });
      html += '</ul>';
    }

    html += '<h3>Sahələr üzrə</h3><ul class="rt-areas">';
    r.areas.forEach(function (a) {
      var k = LEVELS.indexOf(a.level) + 1;
      html += '<li><span class="rt-an">' + esc(a.name) + '</span>' +
        '<span class="rt-meter" aria-hidden="true">' + [1, 2, 3, 4, 5].map(function (x) { return '<i' + (x <= k ? ' class="on ' + lvlClass(a.level) + '"' : '') + '></i>'; }).join('') + '</span>' +
        '<span class="rt-lvl ' + lvlClass(a.level) + '">' + esc(a.level) + '</span></li>';
    });
    html += '</ul>';

    if (r.links.length) {
      html += '<h3>Əlaqəli risklər</h3><ul class="rt-list">';
      r.links.forEach(function (l) { html += '<li>' + esc(l.text) + ' <span class="rt-src">(' + esc(titles(l.ids)) + ')</span></li>'; });
      html += '</ul>';
    }

    html += '<h3>İlk addımlar</h3><ol class="rt-steps">';
    r.steps.forEach(function (s) {
      html += '<li><b>' + esc(s.title) + '</b>' + (s.reason ? '<span class="rt-src">Cavabınız: ' + esc(s.reason) + '</span>' : '') + '<span>' + esc(s.action) + '</span></li>';
    });
    html += '</ol>';

    html += '<div class="rt-box rt-cta"><p class="rt-kick">Tövsiyə olunan növbəti addım</p><p class="rt-svc">' + esc(r.service) + '</p>' +
      '<p>Nəticəni mütəxəssislə müzakirə etmək istəyirsinizsə, bizə yazın. Test cavablarınız bizə avtomatik göndərilmir — istəsəniz, müraciətdə özünüz qeyd edə bilərsiniz.</p>' +
      '<div class="rt-nav"><a class="btn btn-primary" href="elaqe.html?xidmet=Vergi%20Check-Up">Check-Up üçün müraciət edin</a>' +
      '<button class="btn btn-outline" type="button" id="rt-print">Nəticəni çap et / PDF</button>' +
      '<button class="btn btn-outline" type="button" id="rt-again">Testi yenidən keç</button></div></div>' +
      '<p class="rt-note">' + esc(r.note.replace('İndeks pozuntu', 'Risk səviyyəsi pozuntu')) + '</p></div>';

    app.innerHTML = html;
    document.getElementById('rt-again').addEventListener('click', reset);
    document.getElementById('rt-print').addEventListener('click', function () { window.print(); });
  }

  function scale(level) {
    var k = LEVELS.indexOf(level) + 1;
    return '<ol class="rt-scale" aria-label="Səviyyə şkalası">' + LEVELS.map(function (L, n) {
      return '<li class="' + (n + 1 === k ? 'cur ' + lvlClass(L) : '') + '"' + (n + 1 === k ? ' aria-current="true"' : '') + '>' + esc(L) + '</li>';
    }).join('') + '</ol>';
  }

  function reset() {
    st = { step: 'intro', filters: {}, questions: [], answers: {}, i: 0, started: st.started };
    render();
  }

  function render() {
    if (st.step === 'intro') renderIntro();
    else if (st.step === 'q') renderQuestion();
    else renderResult();
    focusHead();
  }

  // Səhifədən çıxanda yarımçıq test barədə xəbərdarlıq etmirik: məlumat onsuz da saxlanılmır.
  renderIntro();
})();
