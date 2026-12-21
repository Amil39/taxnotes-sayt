// TaxNotes.az — Vergi kalkulyatorları
// Mənbə: taxes.gov.az (2026-cı il buklet və flayerləri: muzdlu işlə əlaqədar tutulmalar,
// sadələşdirilmiş vergi, ƏDV). Neft-qaz sahəsində fəaliyyəti olmayan qeyri-dövlət sektoru üçün.
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }
  function num(v) { var n = parseFloat(String(v).replace(/\s/g, '').replace(',', '.')); return isFinite(n) && n > 0 ? n : 0; }
  function r2(n) { return Math.round(n * 100) / 100; }
  function fmt(n) {
    var s = r2(n).toFixed(2).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return s.join(',') + ' ₼';
  }

  // ---------- Kalkulyator seçimi (qruplaşdırılmış siyahı + telefonda açılan menyu) ----------
  var tabs = [].slice.call(document.querySelectorAll('[role="tab"]'));
  var pick = $('calc-select');
  function selectTab(t, focusPanel) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
      $(x.getAttribute('aria-controls')).hidden = !on;
    });
    var key = t.id.replace('tab-', '');
    if (pick && pick.value !== key) pick.value = key;
    if (history.replaceState) history.replaceState(null, '', '#' + key);
    if (focusPanel) {
      var panel = $(t.getAttribute('aria-controls'));
      var top = panel.getBoundingClientRect().top + window.pageYOffset - 90;
      if (window.innerWidth < 861 && Math.abs(window.pageYOffset - top) > 40) window.scrollTo({ top: top, behavior: 'smooth' });
    }
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var d = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); selectTab(n);
    });
  });
  if (pick) pick.addEventListener('change', function () { var t = $('tab-' + pick.value); if (t) selectTab(t, true); });
  var hash = location.hash.replace('#', '');
  if (hash && $('tab-' + hash)) selectTab($('tab-' + hash));

  // ---------- 1. Əmək haqqı ----------
  function lowRate(y) { return y <= 2026 ? 0.03 : y === 2027 ? 0.05 : 0.07; }
  function incomeTax(g, y, mainJob) {
    var r = lowRate(y), base2 = r * 2500, base3 = base2 + 550;
    if (g <= 2500) return r * Math.max(0, g - (mainJob ? 200 : 0));
    if (g <= 8000) return base2 + 0.10 * (g - 2500);
    return base3 + 0.14 * (g - 8000);
  }
  function calcPay(g, y, mainJob) {
    var it = incomeTax(g, y, mainJob);
    var mdssE = g <= 200 ? 0.03 * g : 6 + 0.10 * (g - 200);
    var mdssR = g <= 200 ? 0.22 * g : 44 + 0.15 * (Math.min(g, 8000) - 200) + 0.11 * Math.max(0, g - 8000);
    var ui = 0.005 * g;
    var its = 0.02 * Math.min(g, 2500) + 0.005 * Math.max(0, g - 2500);
    var net = g - it - mdssE - ui - its;
    return { gross: g, it: it, mdssE: mdssE, uiE: ui, itsE: its, net: net, mdssR: mdssR, uiR: ui, itsR: its, cost: g + mdssR + ui + its };
  }
  function grossFromNet(n, y, mainJob) {
    var lo = n, hi = n * 2 + 1000;
    for (var i = 0; i < 80; i++) { var mid = (lo + hi) / 2; if (calcPay(mid, y, mainJob).net < n) lo = mid; else hi = mid; }
    return r2(hi);
  }

  var payForm = $('f-pay');
  if (payForm) {
    var yearSel = $('pay-year');
    var thisYear = new Date().getFullYear();
    yearSel.value = String(Math.min(Math.max(thisYear, 2026), 2028));
    function payRender() {
      var mode = payForm.querySelector('input[name="pay-mode"]:checked').value;
      var amt = num($('pay-amount').value), y = parseInt(yearSel.value, 10), mj = $('pay-main').checked;
      $('pay-label').textContent = mode === 'gross' ? 'Hesablanan əmək haqqı (vergilərdən əvvəl), ₼' : 'İşçinin əlinə çatacaq məbləğ, ₼';
      var out = $('pay-out');
      if (!amt) { out.hidden = true; return; }
      var g = mode === 'gross' ? amt : grossFromNet(amt, y, mj);
      var p = calcPay(g, y, mj);
      $('pay-gross').textContent = fmt(p.gross);
      $('pay-net').textContent = fmt(p.net);
      $('pay-cost').textContent = fmt(p.cost);
      $('pay-it').textContent = fmt(p.it);
      $('pay-mdss-e').textContent = fmt(p.mdssE);
      $('pay-ui-e').textContent = fmt(p.uiE);
      $('pay-its-e').textContent = fmt(p.itsE);
      $('pay-ded-e').textContent = fmt(p.it + p.mdssE + p.uiE + p.itsE);
      $('pay-mdss-r').textContent = fmt(p.mdssR);
      $('pay-ui-r').textContent = fmt(p.uiR);
      $('pay-its-r').textContent = fmt(p.itsR);
      $('pay-ded-r').textContent = fmt(p.mdssR + p.uiR + p.itsR);
      $('pay-yr').textContent = y;
      out.hidden = false;
    }
    payForm.addEventListener('input', payRender);
    payForm.addEventListener('change', payRender);
    payForm.addEventListener('submit', function (e) { e.preventDefault(); payRender(); });
    payRender();
  }

  // ---------- 2. Sadələşdirilmiş vergi ----------
  var sForm = $('f-sade');
  if (sForm) {
    function sRender() {
      var t = num($('sade-amount').value), out = $('sade-out');
      if (!t) { out.hidden = true; return; }
      $('sade-base').textContent = fmt(t);
      $('sade-tax').textContent = fmt(t * 0.02);
      $('sade-left').textContent = fmt(t - t * 0.02);
      out.hidden = false;
    }
    sForm.addEventListener('input', sRender);
    sForm.addEventListener('submit', function (e) { e.preventDefault(); sRender(); });
    sRender();
  }

  // ---------- 3. ƏDV ----------
  var vForm = $('f-edv');
  if (vForm) {
    function vRender() {
      var mode = vForm.querySelector('input[name="edv-mode"]:checked').value;
      var a = num($('edv-amount').value), out = $('edv-out');
      $('edv-label').textContent = mode === 'add' ? 'ƏDV-siz məbləğ, ₼' : 'ƏDV daxil olmaqla məbləğ, ₼';
      if (!a) { out.hidden = true; return; }
      var net = mode === 'add' ? a : a / 1.18, vat = net * 0.18;
      $('edv-net').textContent = fmt(net);
      $('edv-vat').textContent = fmt(vat);
      $('edv-total').textContent = fmt(net + vat);
      out.hidden = false;
    }
    vForm.addEventListener('input', vRender);
    vForm.addEventListener('change', vRender);
    vForm.addEventListener('submit', function (e) { e.preventDefault(); vRender(); });
    vRender();
  }

  // ---------- Ana səhifə: qısa əmək haqqı nümunəsi ----------
  var mini = $('kalk-mini');
  if (mini) {
    var y0 = Math.min(Math.max(new Date().getFullYear(), 2026), 2028);
    var p = calcPay(1000, y0, true);
    mini.textContent = fmt(p.net);
    var my = $('kalk-mini-yr'); if (my) my.textContent = y0;
  }

  // ---------- 4. Fərdi sahibkar: MDSS və İTS (2026) ----------
  var fForm = $('f-fs');
  if (fForm) {
    var MAE = 400; // minimum aylıq əməkhaqqı, ₼
    function fRender() {
      var g = num($('fs-amount').value), out = $('fs-out');
      if (!g) { out.hidden = true; return; }
      var raw = g * 0.02, lo = MAE * 0.15, hi = MAE;
      var mdss = Math.min(Math.max(raw, lo), hi), its = MAE * 0.04, tot = mdss + its;
      $('fs-mdss').textContent = fmt(mdss);
      $('fs-its').textContent = fmt(its);
      $('fs-total').textContent = fmt(tot);
      $('fs-q').textContent = fmt(tot * 3);
      $('fs-y').textContent = fmt(tot * 12);
      $('fs-why').textContent = raw < lo
        ? 'Gəlirin 2%-i (' + fmt(raw) + ') minimum həddən azdır, ona görə MDSS 60 ₼ götürülür.'
        : raw > hi ? 'Gəlirin 2%-i (' + fmt(raw) + ') maksimum həddən çoxdur, ona görə MDSS 400 ₼ götürülür.'
        : 'MDSS gəlirin 2%-i kimi hesablanıb.';
      out.hidden = false;
    }
    fForm.addEventListener('input', fRender);
    fForm.addEventListener('submit', function (e) { e.preventDefault(); fRender(); });
    fRender();
  }

  // ---------- 5. Məzuniyyət haqqı ----------
  var mForm = $('f-mez');
  if (mForm) {
    function mRender() {
      var sum = num($('mez-sum').value), mo = Math.min(Math.floor(num($('mez-months').value)), 12), d = Math.floor(num($('mez-days').value)), out = $('mez-out');
      if (!sum || !mo || !d) { out.hidden = true; return; }
      var avg = sum / mo, day = avg / 30.4;
      $('mez-avg').textContent = fmt(avg);
      $('mez-day').textContent = fmt(day);
      $('mez-pay').textContent = fmt(r2(day) * d);
      out.hidden = false;
    }
    mForm.addEventListener('input', mRender);
    mForm.addEventListener('submit', function (e) { e.preventDefault(); mRender(); });
    mRender();
  }

  // ---------- 6. Gecikmə faizi (VM 59) ----------
  var gForm = $('f-faiz');
  if (gForm) {
    var due0 = new Date(); due0.setMonth(due0.getMonth() - 1); due0.setDate(20);
    if (!$('faiz-due').value) $('faiz-due').value = due0.toISOString().slice(0, 10);
    if (!$('faiz-paid').value) { var t0 = new Date(); t0.setMinutes(t0.getMinutes() - t0.getTimezoneOffset()); $('faiz-paid').value = t0.toISOString().slice(0, 10); }
    function gRender() {
      var a = num($('faiz-sum').value), out = $('faiz-out');
      var du = $('faiz-due').value, pd = $('faiz-paid').value;
      if (!a || !du || !pd) { out.hidden = true; return; }
      var days = Math.round((Date.parse(pd) - Date.parse(du)) / 864e5);
      if (days <= 0) {
        $('faiz-days').textContent = '0 gün'; $('faiz-amt').textContent = fmt(0); $('faiz-total').textContent = fmt(a);
        $('faiz-why').textContent = 'Ödəmə son tarixdə və ya ondan əvvəl edildiyi üçün faiz hesablanmır.';
        out.hidden = false; return;
      }
      var used = Math.min(days, 365), f = r2(a * 0.001 * used);
      $('faiz-days').textContent = days + ' gün';
      $('faiz-amt').textContent = fmt(f);
      $('faiz-total').textContent = fmt(a + f);
      $('faiz-why').textContent = days > 365
        ? 'Gecikmə 1 ildən çox olduğu üçün faiz 365 gün üzrə hesablanıb.'
        : fmt(a) + ' × 0,1% × ' + days + ' gün.';
      out.hidden = false;
    }
    gForm.addEventListener('input', gRender);
    gForm.addEventListener('change', gRender);
    gForm.addEventListener('submit', function (e) { e.preventDefault(); gRender(); });
    gRender();
  }

  // ---------- 7. Ezamiyyə (ölkədaxili və xarici normalar) ----------
  var eForm = $('f-ezam');
  if (eForm) {
    var XR = window.EZAM_XARICI || [];
    function fmtC(n, c) {
      if (c === 'AZN') return fmt(n);
      var s = (Math.round(n * 100) / 100).toFixed(2).split('.');
      s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      return s.join(',') + ' ' + c;
    }
    function rateTxt(code) {
      var nom = FXNOM[code] || 1;
      return nom + ' ' + code + ' = ' + (FX[code] * nom).toFixed(4).replace('.', ',') + ' ₼';
    }
    var cSel = $('ezam-country'), ciSel = $('ezam-xcity'), curSel = $('ezam-cur');
    var FX = null, FXNAME = {}, FXNOM = {}, FXDATE = '';
    var dIn = $('ezam-date'), today = new Date(Date.now() + 4 * 3600e3).toISOString().slice(0, 10), fxReq = 0;
    dIn.max = today; if (!dIn.value) dIn.value = today;
    function selDate() { var v = dIn.value && dIn.value <= today ? dIn.value : today; return new Date(v + 'T00:00:00Z'); }
    function bakuDate(offsetDays) {
      var d = new Date(selDate().getTime() - offsetDays * 864e5);
      return ('0' + d.getUTCDate()).slice(-2) + '.' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '.' + d.getUTCFullYear();
    }
    function fillCur() {
      var keep = curSel.value, opts = '<option value="">Normanın öz valyutası</option><option value="AZN">AZN — Azərbaycan manatı</option>';
      Object.keys(FX).filter(function (k) { return k !== 'SDR'; }).sort(function (a, b) {
        var top = ['USD', 'EUR', 'GBP', 'TRY', 'RUB', 'GEL'], ia = top.indexOf(a), ib = top.indexOf(b);
        if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
        return FXNAME[a].localeCompare(FXNAME[b], 'az');
      }).forEach(function (k) { opts += '<option value="' + k + '">' + k + ' — ' + FXNAME[k] + '</option>'; });
      curSel.innerHTML = opts; curSel.value = keep;
    }
    function loadFx(tryN, req) {
      if (req === undefined) { req = ++fxReq; FX = null; $('ezam-fx').value = ''; $('ezam-fx').placeholder = 'Yüklənir…'; }
      var ds = bakuDate(tryN);
      fetch('/cbar/' + ds + '.xml', { cache: 'no-store' }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.text();
      }).then(function (t) {
        var x = new DOMParser().parseFromString(t, 'application/xml'), m = {}, nm = {}, no = {};
        [].forEach.call(x.getElementsByTagName('ValType'), function (vt) {
          if (vt.getAttribute('Type') !== 'Xarici valyutalar') return;
          [].forEach.call(vt.getElementsByTagName('Valute'), function (v) {
            var c = v.getAttribute('Code'), n = parseFloat(v.getElementsByTagName('Nominal')[0].textContent), val = parseFloat(v.getElementsByTagName('Value')[0].textContent);
            if (isFinite(n) && isFinite(val) && n > 0) { m[c] = val / n; no[c] = n; nm[c] = v.getElementsByTagName('Name')[0].textContent.replace(/^\s*\d+\s*/, ''); }
          });
        });
        if (!m.USD) throw new Error('parse');
        if (req !== fxReq) return;
        FX = m; FXNAME = nm; FXNOM = no; FXDATE = (x.documentElement.getAttribute('Date') || ds);
        fillCur(); eRender();
      }).catch(function () {
        if (req !== fxReq) return;
        if (tryN < 6) { loadFx(tryN + 1, req); return; }
        curSel.disabled = true;
        $('ezam-fx').value = '';
        $('ezam-fx').placeholder = 'Yüklənmədi';
        $('ezam-fx-note').textContent = 'Mərkəzi Bankın məzənnəsini yükləmək mümkün olmadı. Məbləğ normanın öz valyutası ilə göstərilir.';
      });
    }
    cSel.innerHTML = XR.map(function (r, i) { return '<option value="' + i + '">' + r[0] + ' — ' + fmtC(r[2], r[1]) + '/gün</option>'; }).join('');
    function fillCities() {
      var r = XR[+cSel.value] || XR[0];
      if (!r) return;
      $('ezam-xcity-l').hidden = !r[3].length;
      ciSel.innerHTML = '<option value="-1">Digər şəhərlər — ' + fmtC(r[2], r[1]) + '/gün</option>' +
        r[3].map(function (c, i) { return '<option value="' + i + '">' + c[0] + ' — ' + fmtC(c[1], r[1]) + '/gün</option>'; }).join('');
      curSel.options[0].textContent = 'Normanın öz valyutası (' + r[1] + ')';
    }
    function mode() { return eForm.querySelector('input[name="ezam-mode"]:checked').value; }
    function eRender() {
      var xar = mode() === 'xar', out = $('ezam-out');
      $('ezam-dax').hidden = xar; $('ezam-xar').hidden = !xar;
      var d = Math.floor(num($('ezam-days').value)), fact = num($('ezam-fact').value);
      if (!xar) {
        $('ezam-fact-l').textContent = 'Faktiki xərc (istəyə bağlı), ₼';
        var rateD = num($('ezam-city').value);
        if (!rateD || !d) { out.hidden = true; return; }
        var totD = rateD * d, overD = fact > totD ? fact - totD : 0;
        $('ezam-rate').textContent = fmt(rateD); $('ezam-total').textContent = fmt(totD);
        $('ezam-over').textContent = fact ? fmt(overD) : '—';
        $('ezam-why').textContent = fact ? (overD > 0 ? 'Faktiki xərc normadan ' + fmt(overD) + ' çoxdur.' : 'Faktiki xərc norma daxilindədir.') : fmt(rateD) + ' × ' + d + ' gün.';
        out.hidden = false; return;
      }
      var r = XR[+cSel.value]; if (!r || !d) { out.hidden = true; return; }
      var ci = +ciSel.value, rate = ci >= 0 && r[3][ci] ? r[3][ci][1] : r[2], nc = r[1];
      var sel = curSel.value || nc;
      if (!FX || (sel !== 'AZN' && !FX[sel]) || !FX[nc]) sel = FX && FX[nc] && curSel.value === 'AZN' ? 'AZN' : nc;
      // normanın valyutasından seçilmiş valyutaya
      var k = sel === nc ? 1 : FX[nc] / (sel === 'AZN' ? 1 : FX[sel]);
      var tot = rate * d, totS = tot * k, rateS = rate * k;
      var over = fact > totS ? fact - totS : 0;
      $('ezam-fact-l').textContent = 'Faktiki xərc (istəyə bağlı), ' + sel;
      if (FX && FX[nc]) {
        $('ezam-fx').value = sel === 'AZN' || sel === nc ? rateTxt(nc) : rateTxt(sel) + '  ·  ' + rateTxt(nc);
        var want = bakuDate(0);
        $('ezam-fx-note').textContent = 'Mərkəzi Bankın ' + FXDATE + ' tarixli rəsmi məzənnəsi avtomatik götürülüb.' + (FXDATE !== want ? ' ' + want + ' tarixi üçün bülleten olmadığından ondan əvvəlki son bülleten götürülüb.' : '');
      }
      $('ezam-rate').textContent = fmtC(rateS, sel);
      $('ezam-total').textContent = fmtC(totS, sel);
      $('ezam-over').textContent = fact ? fmtC(over, sel) : '—';
      var why = 'Norma: ' + fmtC(rate, nc) + ' × ' + d + ' gün = ' + fmtC(tot, nc) + '.';
      if (sel !== nc) why += ' ' + sel + ' ilə Mərkəzi Bankın məzənnəsinə görə çevrilib.';
      if (FX && FX[nc] && sel !== 'AZN') why += ' Manatla: ' + fmt(tot * FX[nc]) + '.';
      if (fact) why += over > 0 ? ' Faktiki xərc normadan ' + fmtC(over, sel) + ' çoxdur.' : ' Faktiki xərc norma daxilindədir.';
      $('ezam-why').textContent = why;
      out.hidden = false;
    }
    cSel.addEventListener('change', function () { fillCities(); eRender(); });
    var tr = XR.findIndex ? XR.findIndex(function (r) { return r[0] === 'Türkiyə'; }) : -1;
    if (tr >= 0) cSel.value = String(tr);
    fillCities();
    loadFx(0);
    dIn.addEventListener('change', function () { loadFx(0); eRender(); });
    eForm.addEventListener('input', eRender);
    eForm.addEventListener('change', eRender);
    eForm.addEventListener('submit', function (e) { e.preventDefault(); eRender(); });
    eRender();
  }

  // ---------- 8. Mənfəət / gəlir vergisi ----------
  var mfForm = $('f-menfeet'), lastNet = 0;
  if (mfForm) {
    function mfRender() {
      var fs = mfForm.querySelector('input[name="mf-mode"]:checked').value === 'fs';
      var inc = num($('mf-income').value), cost = num($('mf-cost').value), out = $('mf-out');
      $('mf-base-l').textContent = fs ? 'Vergiyə cəlb olunan gəlir' : 'Mənfəət';
      $('mf-tax-l').textContent = fs ? 'Gəlir vergisi (20%)' : 'Mənfəət vergisi (20%)';
      $('mf-next').hidden = fs;
      if (!inc) { out.hidden = true; return; }
      var base = inc - cost, tax = base > 0 ? r2(base * 0.2) : 0, net = base - tax;
      lastNet = net > 0 ? r2(net) : 0;
      $('mf-base').textContent = fmt(base);
      $('mf-tax').textContent = fmt(tax);
      $('mf-net').textContent = fmt(net);
      $('mf-why').textContent = base > 0
        ? fmt(inc) + ' − ' + fmt(cost) + ' = ' + fmt(base) + '; ' + fmt(base) + ' × 20% = ' + fmt(tax) + '.'
        : 'Xərclər gəlirdən çox olduğu üçün zərər yaranır, vergi hesablanmır. Zərər sonrakı illərə keçirilə bilər.';
      out.hidden = false;
    }
    mfForm.addEventListener('input', mfRender);
    mfForm.addEventListener('change', mfRender);
    mfForm.addEventListener('submit', function (e) { e.preventDefault(); mfRender(); });
    mfRender();
    $('mf-to-div').addEventListener('click', function () {
      if ($('div-amount')) { $('div-amount').value = String(lastNet).replace('.', ','); $('div-amount').dispatchEvent(new Event('input', { bubbles: true })); }
      var t = $('tab-div'); if (t) { t.click(); t.focus(); }
    });
  }

  // ---------- 9. Dividend ----------
  var dForm = $('f-div');
  if (dForm) {
    function dRender() {
      var g = num($('div-amount').value), free = $('div-free').checked, out = $('div-out');
      if (!g) { out.hidden = true; return; }
      var tax = free ? 0 : r2(g * 0.05);
      $('div-tax-l').textContent = free ? 'Vergi (azaddır)' : 'Ödəmə mənbəyində vergi (5%)';
      $('div-gross').textContent = fmt(g);
      $('div-tax').textContent = fmt(tax);
      $('div-net').textContent = fmt(g - tax);
      out.hidden = false;
    }
    dForm.addEventListener('input', dRender);
    dForm.addEventListener('change', dRender);
    dForm.addEventListener('submit', function (e) { e.preventDefault(); dRender(); });
    dRender();
  }

  // ---------- 10. Xəstəlik vərəqəsi (müvəqqəti əmək qabiliyyətinin itirilməsinə görə müavinət, 2026 qaydası) ----------
  var xForm = $('f-xeste');
  if (xForm) {
    var MAE_X = 400;
    function dim(y, m) { return new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); }
    function d2s(d) { return ('0' + d.getUTCDate()).slice(-2) + '.' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '.' + d.getUTCFullYear(); }
    if (!$('xs-start').value) { var t0 = new Date(); t0.setMinutes(t0.getMinutes() - t0.getTimezoneOffset()); $('xs-start').value = t0.toISOString().slice(0, 10); }
    function xRender() {
      var out = $('xs-out'), sv = $('xs-start').value, n = Math.floor(num($('xs-days').value));
      if (!sv || !n) { out.hidden = true; return; }
      var st = new Date(sv + 'T00:00:00Z'), y = st.getUTCFullYear(), m = st.getUTCMonth();
      // xəstəliyin başladığı rübdən əvvəlki ardıcıl 4 rüb
      var qStart = Math.floor(m / 3) * 3;
      var pEnd = new Date(Date.UTC(y, qStart, 0)), pStart = new Date(Date.UTC(y, qStart - 12, 1));
      var utg = Math.round((pEnd - pStart) / 864e5) + 1;
      $('xs-period').textContent = 'Dövr: ' + d2s(pStart) + ' – ' + d2s(pEnd) + ' (' + utg + ' təqvim günü). Bu, həmin dövrdə ödənilmiş MDSS haqqının 4 mislidir; mükafat və məzuniyyət haqqı daxildir, MDSS-dən azad ödənişlər daxil deyil.';
      var none = $('xs-none').checked, why = [];
      $('xs-base').disabled = none; $('xs-excl').disabled = none;
      var oqm;
      if (none) { oqm = MAE_X / dim(y, m); why.push('4 rübdə qazanc olmadığı üçün orta günlük qazanc minimum aylıq əmək haqqının (' + fmt(MAE_X) + ') xəstəliyin başladığı ayın ' + dim(y, m) + ' gününə bölünməsi ilə tapılıb.'); }
      else {
        var uqm = num($('xs-base').value), ctg = Math.floor(num($('xs-excl').value)), btg = utg - ctg;
        if (!uqm || btg <= 0) { out.hidden = true; return; }
        oqm = uqm / btg; why.push('Orta günlük qazanc: ' + fmt(uqm) + ' ÷ (' + utg + ' − ' + ctg + ') = ' + fmt(oqm) + '.');
      }
      var injury = $('xs-injury').checked, sal = num($('xs-salary').value), mp = num($('xs-minpen').value);
      var capM = injury ? Infinity : Math.min(sal > 0 ? sal * 2 : Infinity, mp > 0 ? mp * 25 : Infinity);
      var prev = Math.max(0, Math.floor(num($('xs-prev').value))), emp = 0, ds = 0, empD = 0, capped = false;
      for (var i = 0; i < n; i++) {
        var d = new Date(st.getTime() + i * 864e5), dm = dim(d.getUTCFullYear(), d.getUTCMonth());
        var day = oqm;
        if (isFinite(capM) && day > capM / dm) { day = capM / dm; capped = true; }
        if (prev + i < 14) { emp += day; empD++; } else ds += day;
      }
      emp = r2(emp); ds = r2(ds);
      if (capped) why.push('Maksimum hədd tətbiq olunub: aylıq müavinət ' + fmt(capM) + '-dən çox ola bilməz (vəzifə maaşının 2 misli və minimum pensiyanın 25 mislindən kiçiyi); natamam aylar üçün mütənasib hesablanıb.');
      $('xs-oqm').textContent = fmt(oqm);
      $('xs-total').textContent = fmt(emp + ds);
      $('xs-n').textContent = n;
      $('xs-emp-l').textContent = 'İşəgötürən (' + empD + ' gün)';
      $('xs-dsmf-l').textContent = 'DSMF (' + (n - empD) + ' gün)';
      $('xs-emp').textContent = fmt(emp);
      $('xs-dsmf').textContent = fmt(ds);
      $('xs-why').textContent = why.join(' ');
      out.hidden = false;
    }
    xForm.addEventListener('input', xRender);
    xForm.addEventListener('change', xRender);
    xForm.addEventListener('submit', function (e) { e.preventDefault(); xRender(); });
    xRender();
  }
})();
