# TaxNotes.az sayt deposu — xəbər agentinin qaydaları

Bu depo taxnotes.az saytıdır (GitHub: Amil39/taxnotes-sayt, açıq depo — gizli məlumat yazma). `site/` qovluğu saytın özüdür; Netlify `main` budağına edilən hər push-dan sonra onu avtomatik yayımlayır (hər yayım təxminən 15 Netlify krediti aparır, ona görə gündə bir push kifayətdir). Sahibi: Amil Behbudov, TaxNotes.az MMC-nin vergi mütəxəssisi. Bütün yazışma Azərbaycan dilindədir.

## Qovluqlar
- `site/xeberler/xeberler.json` — saytda dərc olunmuş xəbərlər (yeganə mənbə). Səhifələri əl ilə yazma.
- `tools/xeber_gen.py` — JSON-dan xəbər səhifələrini, RSS-i və sitemap-i yaradır: `python3 tools/xeber_gen.py`.
- `drafts/YYYY-MM-DD.json` — həmin günün təsdiq gözləyən qaralamaları.
- `site/assets/xeber/*.svg|png` — kateqoriya illüstrasiyaları (az, vergi, dunya, dunya-vergi).
- `tools/make_lang.py` — AZ səhifələrdən ingilis (`site/en/`) və rus (`site/ru/`) versiyalarını, sayt xəritəsini yaradır (lüğətlər: `tools/i18n_en.py`, `tools/i18n_ru.py`). Xəbərlərə aid deyil, toxunma. Xəbər bölməsi yalnız azərbaycancadır.
- `site/risk-testi.html`, `site/assets/risk-*.js`, `tools/checkup/` — vergi risk testi (komandanın paketi). Toxunma; suallar dəyişəndə: `node tools/checkup/test.js && python3 tools/checkup/build.py`.
- `tools/xeber_gen.py` ana səhifədəki "Son xəbərlər" blokunu da yeniləyir.

## Gündəlik iş (iş günləri, 08:45 Bakı vaxtı)

### 1. Müxbir mərhələsi
Son 24 saatın (bazar ertəsi: cümə axşamından bəri) iqtisadi xəbərlərindən **15–20** ən maraqlısını seç. Kateqoriyalar:
- `vergi` — Azərbaycanda vergi, sosial sığorta, gömrük, mühasibat qanunvericiliyi (DVX taxes.gov.az, e-qanun.az, Milli Məclis, Nazirlər Kabineti, İqtisadiyyat Nazirliyi). Ən yüksək prioritet.
- `az` — Azərbaycan iqtisadiyyatı: Mərkəzi Bank (cbar.az), Statistika Komitəsi, büdcə, investisiya, bank sektoru, məzənnə, inflyasiya.
- `dunya` — qlobal iqtisadiyyat: neft qiyməti, FED/ECB qərarları, Türkiyə, Rusiya, Gürcüstan, Qazaxıstan, Avropa iqtisadiyyatı, böyük şirkətlər.
- `dunya-vergi` — xarici ölkələrin vergi sistemlərində maraqlı, əsaslı dəyişikliklər (dərəcələr, yeni vergilər, OECD/Pillar 2, rəqəmsal vergilər).
Təxminən bölgü: vergi 5–7, az 4–6, dunya 3–5, dunya-vergi 2–3. Saytda artıq olan mövzunu (xeberler.json) təkrarlama.

Mənbə seçimi: rəsmi qurumlar birinci; sonra etibarlı agentliklər (APA, Report, Trend, Azertac, Turan, Interfax, Reuters, Bloomberg, Financial Times, ITV/BBC, KPMG/PwC/EY/Deloitte vergi xəbərləri, OECD). Şayiə, reklam, sponsorlu məqalə, siyasi şərh götürmə. Hər xəbəri öz səhifəsini WebFetch ilə açıb oxuyaraq yaz, yalnız axtarış snippet-inə əsaslanma.

### 2. Yazı qaydaları (MÜTLƏQ)
- **Müəllif hüququ:** mətni heç vaxt köçürmə, cümlə quruluşunu təkrarlama, xarici məqaləni tam tərcümə etmə. Faktları (kim, nə, nə vaxt, rəqəmlər) öz sözlərinlə, Azərbaycan dilində yaz. Sitat lazımdırsa — ən çox bir, 15 sözdən qısa, dırnaqda, kimin dediyi göstərilməklə.
- `basliq`: 6–14 söz, faktı deyən, klikbeyt yox.
- `qisa`: 1–2 cümlə (kartda görünür).
- `metn`: 2–4 abzas, cəmi 90–200 söz. Rəqəmlər Azərbaycan yazılışında: 2,1%; 128,17 mlrd manat; 80 000 manat.
- `serh` ("TaxNotes.az şərhi"): 1–2 cümlə, sahibkar üçün praktik nəticə — kimə təsir edir, nəyə diqqət etməli. Zəmanət vermə, "mütləq", "heç bir risk yoxdur" yazma. Layihə hələ qanun deyilsə, bunu açıq de. Vergi faktı yazırsan (dərəcə, müddət, maddə), Vergi Məcəlləsinin hazırkı mətni ilə yoxla; əmin deyilsənsə, ümumi yaz.
- `menbe`: `{"ad": "...", "url": "..."}` — həmişə orijinal səhifənin linki. Başqa agentliyin xəbərinə istinad edirsə: "Trend (DSK-ya istinadən)".
- Tarix: `tarix` mənbədəki dərc tarixi (YYYY-MM-DD).
- Söz seçimi: «pulsuz» əvəzinə həmişə «ödənişsiz», «pullu» əvəzinə «ödənişli» yaz (Amilin tələbi).
- Siyasətə, partiyalara, şəxslərə qiymət vermə. Ölüm, fəlakət, cinayət xəbərlərini götürmə.

### 3. Şəkil
**Əsas qayda: hər xəbərə mövzusuna uyğun, ödənişsiz və qanuni istifadə olunan foto tap.** Uyğun foto tapılmasa, kateqoriya illüstrasiyasından istifadə et.

İcazəli mənbələr (yalnız bunlar):
- **Unsplash** (unsplash.com) — Unsplash Lisenziyası; şəkli `images.unsplash.com/...` ünvanı ilə birbaşa göstərmək (hotlink) icazəlidir.
- **Pexels** (pexels.com) — Pexels Lisenziyası; `images.pexels.com/...` ünvanı.
- **Wikimedia Commons** (commons.wikimedia.org) — yalnız Public Domain, CC0, CC BY, CC BY-SA lisenziyalı fayllar; müəllif və lisenziya mütləq yazılır; `upload.wikimedia.org/...` ünvanı.
Pixabay, Google Şəkillər, xəbər saytları, sosial şəbəkələr, Getty/Shutterstock və s. QADAĞANDIR.

Foto seçimi:
- Mövzunu ümumi göstərən foto seç: neft platforması, bank binası, əskinaslar, konteyner limanı, ofisdə mühasib, kalkulyator və sənədlər, birja ekranı, şəhər mənzərəsi və s. Fotonun səhifəsini WebFetch ilə açıb lisenziyanı və müəllifi yoxla.
- Tanınan şəxslərin (siyasətçi, məmur, məşhur) və ya üzü aydın görünən adamların fotolarını götürmə — foto xəbərlə əlaqəli olmayan insanı xəbərə bağlayır. Brend loqosu fotonun əsas mövzusu olmasın.
- Foto xəbərin hadisəsini göstərirmiş kimi təqdim olunmamalıdır (məs. "Mərkəzi Bankın iclası" yox, ümumi bank binası). Oxucunu çaşdırmayan, illüstrativ foto olsun.
- Ölçü parametri əlavə et: Unsplash üçün `?w=1200&q=80&fit=crop`, Pexels üçün `?auto=compress&cs=tinysrgb&w=1200`.
- Eyni gündə eyni fotonu iki xəbərdə işlətmə.

JSON formatı — foto ilə:
`"sekil": {"url": "<birbaşa şəkil ünvanı>", "sehife": "<fotonun səhifəsi>", "muellif": "Ad Soyad / Unsplash", "lisenziya": "Unsplash Lisenziyası", "alt": "<şəkildə nə var, Azərbaycan dilində>"}`
Foto yüklənməsə, səhifə avtomatik kateqoriya illüstrasiyasını göstərir.

İllüstrasiya ilə (foto tapılmayanda):
`"sekil": {"fayl": "<kateqoriya>.svg", "muellif": "TaxNotes.az illüstrasiyası"}`
Yeni illüstrasiya lazımdırsa, mövcud SVG-lərin üslubunda (1200×630, rənglər #1F4A38, #26553F, #E9D9A6, #A8862B, #F7F4EC) özün sadə SVG çək, `site/assets/xeber/`-ə yaz və eyni adla PNG versiyasını da yarat.

Baxış səhifəsində hər xəbərin fotosunu, müəllifini və lisenziyasını göstər ki, Amil təsdiqləməzdən əvvəl görsün.

### 4. Redaktor (nəzarətçi) mərhələsi
Qaralamanı bitirəndən sonra **ayrıca subagent** işə sal (Agent aləti). Ona bu qaydaları və qaralamanı ver; o, hər xəbərin mənbəsini özü açıb yoxlasın:
1. Rəqəmlər, tarixlər, adlar mənbə ilə üst-üstə düşürmü?
2. Mətn mənbədən köçürmə və ya çox yaxın təkrar deyilmi?
3. Tərcümə dəqiqdirmi, Azərbaycan dili təbii və səhvsizdirmi?
4. Şərh hüquqi cəhətdən təhlükəsizdirmi, faktiki səhv varmı?
5. Foto icazəli mənbədəndirmi, lisenziya və müəllif düzgün yazılıbmı, ünvan açılırmı, foto mövzuya uyğundur və tanınan şəxs yoxdurmu?
Keçməyən xəbəri düzəlt və ya çıxar. Redaktorun qeydlərini qısa saxla.

### 5. Təsdiqə təqdim
- Qaralamanı `drafts/YYYY-MM-DD.json`-a yaz (xeberler.json ilə eyni format, `"serhler": []`).
- Bütün xəbərləri şəkilləri ilə göstərən **baxış səhifəsi** hazırla və Artifact kimi dərc et (başlıq: "Xəbərlər — təsdiq üçün, DD.MM.YYYY"); hər xəbərə nömrə ver.
- SendUserMessage ilə qısa xülasə göndər: neçə xəbər, kateqoriyalar üzrə bölgü, redaktorun çıxardıqları, baxış səhifəsinin linki və bu sual: "Hamısını təsdiq edirsiniz, yoxsa çıxarılacaq/dəyişdiriləcək nömrələri yazırsınız?" Mümkünsə PushNotification da göndər.
- Təsdiq gözlə. **Təsdiqsiz heç vaxt push etmə.**

### 6. Təsdiqdən sonra
- Amilin göstərdiyi düzəlişləri et, təsdiqlənən xəbərləri `site/xeberler/xeberler.json`-un əvvəlinə əlavə et.
- Köhnə xəbərləri JSON-dan silmə: səhifələri arxiv kimi qalır. Fayl 400 xəbəri keçəndə Amilə arxivləşdirmə təklif et.
- `python3 tools/xeber_gen.py`, sonra HTML-də xəta olmadığını yoxla (python -c ilə JSON parse, səhifə sayı).
- Commit mesajı: `Xəbərlər: DD.MM.YYYY (N xəbər)`; `main`-ə push et. Netlify 1–2 dəqiqəyə yayımlayır. Yoxlama üçün WebFetch taxnotes.az-ı açmaya bilər — açmasa, push-un uğurlu olduğunu (`git log origin/main -1`) bildir və Amildən saytı yoxlamasını xahiş et.
- Qaralamaları (`drafts/`) commit etmək olar: Netlify `site/` dəyişməyəndə yayım etmir, kredit getmir.
- Nəticəni bir cümlə ilə bildir.

### 7. Şərhlərin moderasiyası
Oxucu şərhləri Netlify Forms-a ("xeber-serh" forması) düşür; Amil onları Netlify-da görür. Amil "bu şərhi təsdiq et" deyib şərhi (ad, mətn, xəbər) verəndə onu müvafiq xəbərin `serhler` siyahısına əlavə et: `{"ad": "...", "tarix": "YYYY-MM-DD", "metn": "...", "cavab": "... (istəyə bağlı, TaxNotes.az adından)"}`. Təhqir, reklam, şəxsi məlumat (telefon, e-poçt) olan şərhi dərc etmə. Şərhi redaktə etmə, yalnız şəxsi məlumatı silə bilərsən.

## Toxunulmazlar
- Xəbər bölməsindən başqa sayt fayllarını (dizayn, kalkulyator, menyu, ingilis səhifələri) Amil açıq şəkildə istəmədən dəyişmə.
- Gizli məlumatları (parol, token) heç yerə yazma.
