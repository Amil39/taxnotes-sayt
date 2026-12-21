// TaxNotes.az — Vergi təqvimi
// Mənbə: taxes.gov.az — "Vergilərin ödənilməsi və bəyannamələrin təqdim edilməsi müddətləri".
// Qayda: son gün qeyri-iş gününə düşərsə, növbəti iş günü son gün sayılır.
(function () {
  'use strict';
  var EN = document.documentElement.lang === 'en', RU = document.documentElement.lang === 'ru';
  function T3(az, en, ru) { return EN ? en : (RU ? ru : az); }
  // İl üçün düzgün şəkilçi: 2026-cı, 2025-ci, 2024-cü, 2029-cu, 2030-cu
  function yil(n) {
    var s = String(n), d = n % 10, t = Math.floor(n / 10) % 10, h = Math.floor(n / 100) % 10;
    var w = d ? ['', 'ci', 'ci', 'cü', 'cü', 'ci', 'cı', 'ci', 'ci', 'cu'][d]
      : t ? ['', 'cu', 'ci', 'cu', 'cı', 'ci', 'cı', 'ci', 'ci', 'cı'][t]
      : h ? 'cü' : 'ci';
    return s + '-' + w;
  }

  var MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
  var MONTHS_CAP = MONTHS.map(function (m) { return m.charAt(0).toUpperCase() + m.slice(1); });
  var WEEKDAYS = ['bazar', 'bazar ertəsi', 'çərşənbə axşamı', 'çərşənbə', 'cümə axşamı', 'cümə', 'şənbə'];
  var Q_NAMES = ['IV rüb', 'I rüb', 'II rüb', 'III rüb']; // yanvar → əvvəlki ilin IV rübü
  if (EN) {
    MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    MONTHS_CAP = MONTHS.slice();
    WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    Q_NAMES = ['Q4', 'Q1', 'Q2', 'Q3'];
  }
  var RU_MON_NOM = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  if (RU) {
    MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    MONTHS_CAP = RU_MON_NOM.map(function (m) { return m.charAt(0).toUpperCase() + m.slice(1); });
    WEEKDAYS = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
    Q_NAMES = ['IV квартал', 'I квартал', 'II квартал', 'III квартал'];
  }

  // Kateqoriyalar (filtr)
  var TAGS = {
    edv: 'ƏDV ödəyicisi',
    sade: 'Sadələşdirilmiş vergi',
    menfeet: 'Mənfəət vergisi (hüquqi şəxs)',
    fs: 'Fərdi sahibkar (gəlir vergisi)',
    isegoturen: 'İşəgötürən',
    emlak: 'Əmlak / torpaq',
    xususi: 'Xüsusi fəaliyyət'
  };
  if (EN) TAGS = { edv: 'VAT payer', sade: 'Simplified tax', menfeet: 'Profit tax (company)', fs: 'Sole proprietor (income tax)',
    isegoturen: 'Employer', emlak: 'Property / land', xususi: 'Special activities' };
  if (RU) TAGS = { edv: 'Плательщик НДС', sade: 'Упрощённый налог', menfeet: 'Налог на прибыль (юрлицо)', fs: 'ИП (подоходный налог)',
    isegoturen: 'Работодатель', emlak: 'Имущество / земля', xususi: 'Особые виды деятельности' };

  // Sabit tarixli qeyri-iş günləri (ay 1-12, gün). Dini bayramlar hər il ayrıca elan olunur.
  var HOLIDAYS = [[1, 1], [1, 2], [1, 20], [3, 8], [3, 20], [3, 21], [3, 22], [3, 23], [3, 24], [5, 9], [5, 28], [6, 15], [6, 26], [11, 8], [11, 9], [12, 31]];

  function prevMonthName(m) { return MONTHS[(m + 11) % 12]; } // m: 0-11

  // Hər qayda: ayın hansı günü, hansı aylarda, mətn funksiyası
  var RULES = [
    // Aylıq — 15-i
    { day: 15, months: 'all', tags: ['isegoturen'], title: 'Sosial sığorta haqlarının ödənişi',
      text: function (m) { return prevMonthName(m) + ' ayı üzrə məcburi dövlət sosial sığorta, işsizlikdən sığorta və icbari tibbi sığorta haqları.'; } },
    // Aylıq — 20-si
    { day: 20, months: 'all', tags: ['edv'], title: 'ƏDV bəyannaməsi və ödənişi',
      text: function (m) { return prevMonthName(m) + ' ayı üzrə ƏDV bəyannaməsinin təqdimi və verginin ödənilməsi.'; } },
    { day: 20, months: 'all', tags: ['isegoturen'], title: 'Muzdlu işdən tutulan gəlir vergisinin ödənişi',
      text: function (m) { return prevMonthName(m) + ' ayı üzrə ödəmə mənbəyində tutulmuş gəlir vergisinin büdcəyə köçürülməsi.'; } },
    { day: 20, months: 'all', tags: ['xususi'], title: 'Aksiz, mədən və yol vergiləri',
      text: function (m) { return prevMonthName(m) + ' ayı üzrə aksiz, mədən vergisi və yanacaq istehsalçıları üçün yol vergisi bəyannamələri və ödənişləri (müvafiq fəaliyyət olduqda).'; } },
    { day: 20, months: 'all', tags: ['xususi'], title: 'Nağd pul çıxarılmasına görə sadələşdirilmiş vergi',
      text: function (m) { return prevMonthName(m) + ' ayı üzrə bəyannamə (nağd vəsait çıxarılması olduqda).'; } },
    // Rüblük — 15-i (yanvar, aprel, iyul, oktyabr)
    { day: 15, months: [0, 3, 6, 9], tags: ['menfeet'], title: 'Mənfəət vergisi üzrə cari ödəmələr',
      text: function (m, y) { return qLabel(m, y) + ' üzrə cari vergi ödəməsi və cari ödəmələr haqqında arayış.'; } },
    { day: 15, months: [0, 3, 6, 9], tags: ['fs'], title: 'Gəlir vergisi üzrə cari ödəmələr',
      text: function (m, y) { return qLabel(m, y) + ' üzrə fərdi sahibkarların gəlir vergisinin cari ödəməsi.'; } },
    // Rüblük — 20-si
    { day: 20, months: [0, 3, 6, 9], tags: ['sade'], title: 'Sadələşdirilmiş vergi bəyannaməsi və ödənişi',
      text: function (m, y) { return qLabel(m, y) + ' üzrə bəyannamənin təqdimi və verginin ödənilməsi.'; } },
    { day: 20, months: [0, 3, 6, 9], tags: ['isegoturen'], title: 'Muzdlu işlə əlaqədar vahid bəyannamə',
      text: function (m, y) { return qLabel(m, y) + ' üzrə gəlir vergisi, sosial sığorta, işsizlikdən və icbari tibbi sığorta üzrə vahid bəyannamə.'; } },
    { day: 20, months: [0, 3, 6, 9], tags: ['isegoturen', 'xususi'], title: 'Ödəmə mənbəyində vergi (qeyri-muzdlu ödəmələr)',
      text: function (m, y) { return qLabel(m, y) + ' üzrə icarə, xidmət və digər ödəmələrdən tutulan verginin ödənişi və bəyannaməsi (belə ödəmələr olduqda).'; } },
    // Əmlak vergisi cari ödəmələri — hər rübün 2-ci ayının 15-i
    { day: 15, months: [1, 4, 7, 10], tags: ['emlak'], title: 'Əmlak vergisi üzrə cari ödəmə',
      text: function (m, y) { return yil(y) + ' il ' + ['I', 'II', 'III', 'IV'][Math.floor(m / 3)] + ' rüb üzrə müəssisələrin əmlak vergisi cari ödəməsi (əvvəlki il vergisinin 20%-i).'; } },
    // İllik
    { day: 31, months: [0], tags: ['emlak'], title: 'Torpaq vergisi bəyannaməsi',
      text: function (m, y) { return yil(y - 1) + ' il üzrə müəssisələrin torpaq vergisi bəyannaməsi.'; } },
    { day: 31, months: [2], tags: ['menfeet'], title: 'Mənfəət vergisinin illik bəyannaməsi',
      text: function (m, y) { return yil(y - 1) + ' il üzrə bəyannamə və yekun ödəniş.'; } },
    { day: 31, months: [2], tags: ['fs'], title: 'Gəlir vergisinin illik bəyannaməsi',
      text: function (m, y) { return yil(y - 1) + ' il üzrə fərdi sahibkarların bəyannaməsi və yekun ödəniş.'; } },
    { day: 31, months: [2], tags: ['emlak'], title: 'Əmlak vergisinin illik bəyannaməsi',
      text: function (m, y) { return yil(y - 1) + ' il üzrə müəssisələrin əmlak vergisi bəyannaməsi.'; } },
    { day: 15, months: [7, 10], tags: ['emlak'], title: 'Torpaq vergisinin ödənişi',
      text: function (m, y) { return yil(y) + ' il üzrə müəssisələrin torpaq vergisinin ' + (m === 7 ? 'birinci' : 'ikinci') + ' yarısı.'; } }
  ];

  function qLabel(m, y) {
    var q = Q_NAMES[m / 3];
    if (RU) return q + ' ' + (m === 0 ? (y - 1) : y) + ' г.';
    return EN ? q + ' ' + (m === 0 ? (y - 1) : y) : yil(m === 0 ? (y - 1) : y) + ' il ' + q;
  }

  if (EN) {
    var Q4 = ['Q1', 'Q2', 'Q3', 'Q4'];
    var EN_RULES = [
      ['Social insurance contributions', function (m) { return 'Compulsory social insurance, unemployment insurance and health insurance contributions for ' + prevMonthName(m) + '.'; }],
      ['VAT return and payment', function (m) { return 'Filing the VAT return and paying VAT for ' + prevMonthName(m) + '.'; }],
      ['Payroll income tax payment', function (m) { return 'Transferring income tax withheld from salaries for ' + prevMonthName(m) + '.'; }],
      ['Excise, mining and road taxes', function (m) { return 'Excise, mining tax and road tax (fuel producers) returns and payments for ' + prevMonthName(m) + ' (where applicable).'; }],
      ['Simplified tax on cash withdrawals', function (m) { return 'Return for ' + prevMonthName(m) + ' (where cash was withdrawn).'; }],
      ['Profit tax advance payments', function (m, y) { return 'Advance tax payment and statement for ' + qLabel(m, y) + '.'; }],
      ['Income tax advance payments', function (m, y) { return 'Sole proprietors\' advance income tax payment for ' + qLabel(m, y) + '.'; }],
      ['Simplified tax return and payment', function (m, y) { return 'Filing the return and paying the tax for ' + qLabel(m, y) + '.'; }],
      ['Unified payroll return', function (m, y) { return 'Unified return covering income tax, social insurance, unemployment and health insurance for ' + qLabel(m, y) + '.'; }],
      ['Withholding tax (non-employment payments)', function (m, y) { return 'Payment and return of tax withheld from rent, services and other payments for ' + qLabel(m, y) + ' (where applicable).'; }],
      ['Property tax advance payment', function (m, y) { return 'Companies\' property tax advance payment for ' + Q4[Math.floor(m / 3)] + ' ' + y + ' (20% of the previous year\'s tax).'; }],
      ['Land tax return', function (m, y) { return 'Companies\' land tax return for ' + (y - 1) + '.'; }],
      ['Annual profit tax return', function (m, y) { return 'Return and final payment for ' + (y - 1) + '.'; }],
      ['Annual income tax return', function (m, y) { return 'Sole proprietors\' return and final payment for ' + (y - 1) + '.'; }],
      ['Annual property tax return', function (m, y) { return 'Companies\' property tax return for ' + (y - 1) + '.'; }],
      ['Land tax payment', function (m, y) { return (m === 7 ? 'First' : 'Second') + ' half of companies\' land tax for ' + y + '.'; }]
    ];
    if (EN_RULES.length === RULES.length) RULES.forEach(function (r, i) { r.title = EN_RULES[i][0]; r.text = EN_RULES[i][1]; });
  }
  if (RU) {
    var pm = function (m) { return RU_MON_NOM[(m + 11) % 12]; };
    var RU_RULES = [
      ['Взносы социального страхования', function (m) { return 'Взносы на обязательное социальное страхование, страхование от безработицы и медицинское страхование за ' + pm(m) + '.'; }],
      ['Декларация и уплата НДС', function (m) { return 'Подача декларации и уплата НДС за ' + pm(m) + '.'; }],
      ['Уплата подоходного налога с зарплаты', function (m) { return 'Перечисление подоходного налога, удержанного с зарплаты, за ' + pm(m) + '.'; }],
      ['Акцизы, налог на добычу и дорожный налог', function (m) { return 'Декларации и платежи по акцизам, налогу на добычу и дорожному налогу (производители топлива) за ' + pm(m) + ' (если применимо).'; }],
      ['Упрощённый налог при снятии наличных', function (m) { return 'Декларация за ' + pm(m) + ' (если снимались наличные).'; }],
      ['Текущие платежи по налогу на прибыль', function (m, y) { return 'Текущий платёж и расчёт за ' + qLabel(m, y) + '.'; }],
      ['Текущие платежи по подоходному налогу', function (m, y) { return 'Текущий платёж подоходного налога ИП за ' + qLabel(m, y) + '.'; }],
      ['Декларация и уплата упрощённого налога', function (m, y) { return 'Подача декларации и уплата налога за ' + qLabel(m, y) + '.'; }],
      ['Единая декларация', function (m, y) { return 'Единая декларация по подоходному налогу, социальному страхованию, страхованию от безработицы и медицинскому страхованию за ' + qLabel(m, y) + '.'; }],
      ['Налог у источника (выплаты не по найму)', function (m, y) { return 'Уплата и декларация налога, удержанного с аренды, услуг и других выплат, за ' + qLabel(m, y) + ' (если применимо).'; }],
      ['Текущий платёж по налогу на имущество', function (m, y) { return 'Текущий платёж налога на имущество предприятий за ' + ['I', 'II', 'III', 'IV'][Math.floor(m / 3)] + ' квартал ' + y + ' г. (20% налога прошлого года).'; }],
      ['Декларация по земельному налогу', function (m, y) { return 'Декларация предприятий по земельному налогу за ' + (y - 1) + ' г.'; }],
      ['Годовая декларация по налогу на прибыль', function (m, y) { return 'Декларация и окончательный платёж за ' + (y - 1) + ' г.'; }],
      ['Годовая декларация по подоходному налогу', function (m, y) { return 'Декларация ИП и окончательный платёж за ' + (y - 1) + ' г.'; }],
      ['Годовая декларация по налогу на имущество', function (m, y) { return 'Декларация предприятий по налогу на имущество за ' + (y - 1) + ' г.'; }],
      ['Уплата земельного налога', function (m, y) { return (m === 7 ? 'Первая' : 'Вторая') + ' половина земельного налога предприятий за ' + y + ' г.'; }]
    ];
    if (RU_RULES.length === RULES.length) RULES.forEach(function (r, i) { r.title = RU_RULES[i][0]; r.text = RU_RULES[i][1]; });
  }

  function isHoliday(d) {
    var mo = d.getMonth() + 1, day = d.getDate();
    for (var i = 0; i < HOLIDAYS.length; i++) if (HOLIDAYS[i][0] === mo && HOLIDAYS[i][1] === day) return true;
    return false;
  }
  function isOff(d) { var w = d.getDay(); return w === 0 || w === 6 || isHoliday(d); }
  function shift(d) {
    var r = new Date(d.getTime());
    while (isOff(r)) r.setDate(r.getDate() + 1);
    return r;
  }
  function lastDay(y, m) { return new Date(y, m + 1, 0).getDate(); }

  // Bir ay üçün son tarixlər: [{date, nominal, shifted, items:[...]}]
  function monthDeadlines(y, m, filter) {
    var groups = {};
    RULES.forEach(function (r) {
      if (r.months !== 'all' && r.months.indexOf(m) === -1) return;
      if (filter && filter.length && !r.tags.some(function (t) { return filter.indexOf(t) !== -1; })) return;
      var nominal = new Date(y, m, Math.min(r.day, lastDay(y, m)));
      var actual = shift(nominal);
      var key = actual.toISOString().slice(0, 10) + '|' + nominal.getDate();
      if (!groups[key]) groups[key] = { date: actual, nominal: nominal, shifted: actual.getTime() !== nominal.getTime(), items: [] };
      groups[key].items.push({ title: r.title, text: r.text(m, y), tags: r.tags });
    });
    return Object.keys(groups).map(function (k) { return groups[k]; })
      .sort(function (a, b) { return a.date - b.date; });
  }

  function today() { var t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }
  function daysLeft(d) { return Math.round((d - today()) / 86400000); }
  function fmt(d) { return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function leftBadge(d) {
    var n = daysLeft(d);
    if (n < 0) return '<span class="tq-badge past">' + T3('Keçib', 'Passed', 'Прошёл') + '</span>';
    if (n === 0) return '<span class="tq-badge today">' + T3('Bu gün', 'Today', 'Сегодня') + '</span>';
    if (n <= 5) return '<span class="tq-badge soon">' + n + T3(' gün qalıb', n === 1 ? ' day left' : ' days left', ' дн. осталось') + '</span>';
    return '<span class="tq-badge">' + n + T3(' gün qalıb', ' days left', ' дн. осталось') + '</span>';
  }

  function groupHTML(g, compact) {
    var shiftNote = g.shifted ? '<p class="tq-shift">' + (RU ? g.nominal.getDate() + ' ' + MONTHS[g.nominal.getMonth()] + ' — нерабочий день, поэтому срок переносится на следующий рабочий день.' : EN ? g.nominal.getDate() + ' ' + MONTHS[g.nominal.getMonth()] + ' is a non-working day, so the deadline moves to the next working day.' : g.nominal.getDate() + ' ' + MONTHS[g.nominal.getMonth()] + ' qeyri-iş gününə düşdüyü üçün son gün növbəti iş günüdür.') + '</p>' : '';
    var items = g.items.map(function (it) {
      var tags = compact ? '' : '<span class="tq-tags">' + it.tags.map(function (t) { return '<span class="tq-tag">' + esc(TAGS[t]) + '</span>'; }).join('') + '</span>';
      return '<li><strong>' + esc(it.title) + '</strong><span>' + esc(it.text) + '</span>' + tags + '</li>';
    }).join('');
    return '<article class="tq-day' + (daysLeft(g.date) < 0 ? ' is-past' : '') + '">' +
      '<div class="tq-date"><span class="tq-num">' + g.date.getDate() + '</span><span class="tq-mon">' + MONTHS[g.date.getMonth()] + '</span><span class="tq-wd">' + WEEKDAYS[g.date.getDay()] + '</span></div>' +
      '<div class="tq-body"><div class="tq-head">' + leftBadge(g.date) + '</div>' + shiftNote + '<ul>' + items + '</ul></div></article>';
  }

  // Yaxınlaşan son tarixlər (ana səhifə)
  function upcoming(count) {
    var t = today(), out = [], y = t.getFullYear(), m = t.getMonth();
    for (var i = 0; i < 3 && out.length < count; i++) {
      monthDeadlines(y, m).forEach(function (g) { if (g.date >= t && out.length < count) out.push(g); });
      m++; if (m > 11) { m = 0; y++; }
    }
    return out;
  }

  // .ics faylı — seçilmiş kateqoriyalar üzrə 12 ay
  function icsText(v) { return String(v).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,'); }
  function fold(line) { var out = [], i = 0; while (line.length - i > 70) { out.push(line.slice(i, i + 70)); i += 70; } out.push(line.slice(i)); return out.join('\r\n '); }
  function ics(filter) {
    var t = today(), y = t.getFullYear(), m = t.getMonth();
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TaxNotes.az//Vergi teqvimi//AZ', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:' + T3('Vergi təqvimi', 'Tax calendar', 'Налоговый календарь') + ' — TaxNotes.az'];
    for (var i = 0; i < 12; i++) {
      monthDeadlines(y, m, filter).forEach(function (g, gi) {
        var ds = g.date.getFullYear() + String(g.date.getMonth() + 1).padStart(2, '0') + String(g.date.getDate()).padStart(2, '0');
        var de = new Date(g.date.getTime()); de.setDate(de.getDate() + 1);
        var dE = de.getFullYear() + String(de.getMonth() + 1).padStart(2, '0') + String(de.getDate()).padStart(2, '0');
        var summary = g.items.length === 1 ? g.items[0].title : T3('Vergi son tarixi: ' + g.items.length + ' öhdəlik', 'Tax deadline: ' + g.items.length + ' obligations', 'Налоговый срок: обязательств — ' + g.items.length);
        var desc = g.items.map(function (it) { return '• ' + it.title + ': ' + it.text; }).join('\\n') + '\\n\\nTaxNotes.az — +994 99 303 80 60';
        lines.push('BEGIN:VEVENT', 'UID:' + ds + '-' + gi + '-' + (filter || []).join('') + '@taxnotes.az', 'DTSTAMP:' + ds + 'T000000Z',
          'DTSTART;VALUE=DATE:' + ds, 'DTEND;VALUE=DATE:' + dE, fold('SUMMARY:' + icsText(summary)), fold('DESCRIPTION:' + icsText(desc).replace(/\\\\n/g, '\\n')),
          'BEGIN:VALARM', 'TRIGGER:-P3D', 'ACTION:DISPLAY', fold('DESCRIPTION:' + icsText(summary)), 'END:VALARM', 'END:VEVENT');
      });
      m++; if (m > 11) { m = 0; y++; }
    }
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }

  // ---- Ana səhifə bloku ----
  var up = document.getElementById('tq-upcoming');
  if (up) {
    up.innerHTML = upcoming(3).map(function (g) { return groupHTML(g, true); }).join('');
  }

  // ---- Təqvim səhifəsi ----
  var root = document.getElementById('tq-root');
  if (!root) return;
  var list = document.getElementById('tq-list');
  var title = document.getElementById('tq-title');
  var chips = document.getElementById('tq-chips');
  var t0 = today();
  var state = { y: t0.getFullYear(), m: t0.getMonth(), filter: [] };

  chips.innerHTML = Object.keys(TAGS).map(function (k) {
    return '<button type="button" class="tq-chip" data-tag="' + k + '" aria-pressed="false">' + esc(TAGS[k]) + '</button>';
  }).join('');

  function render() {
    title.textContent = MONTHS_CAP[state.m] + ' ' + state.y;
    var gs = monthDeadlines(state.y, state.m, state.filter);
    list.innerHTML = gs.length ? gs.map(function (g) { return groupHTML(g, false); }).join('')
      : '<p class="tq-empty">' + T3('Seçdiyiniz kateqoriya üzrə bu ay son tarix yoxdur.', 'No deadlines this month for the selected categories.', 'В этом месяце по выбранным категориям сроков нет.') + '</p>';
  }
  function move(d) { state.m += d; if (state.m < 0) { state.m = 11; state.y--; } if (state.m > 11) { state.m = 0; state.y++; } render(); }

  document.getElementById('tq-prev').addEventListener('click', function () { move(-1); });
  document.getElementById('tq-next').addEventListener('click', function () { move(1); });
  document.getElementById('tq-now').addEventListener('click', function () { state.y = t0.getFullYear(); state.m = t0.getMonth(); render(); });
  chips.addEventListener('click', function (e) {
    var b = e.target.closest('.tq-chip'); if (!b) return;
    var k = b.getAttribute('data-tag'), i = state.filter.indexOf(k);
    if (i === -1) state.filter.push(k); else state.filter.splice(i, 1);
    b.setAttribute('aria-pressed', i === -1 ? 'true' : 'false');
    render();
  });
  document.getElementById('tq-ics').addEventListener('click', function () {
    var blob = new Blob([ics(state.filter)], { type: 'text/calendar;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = T3('vergi-teqvimi-taxnotes.ics', 'tax-calendar-taxnotes.ics', 'nalogovyj-kalendar-taxnotes.ics');
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  render();
})();
