# TaxNotes.az · Fərdi risk portreti
**Texniki tapşırıq və qəbul meyarları · v1.0.0**

## 1. İşə salınması

Öncə Demo.html faylını brauzerdə açın və “Nümunə nəticə” düyməsini seçin. “Cavabları dəyiş” ilə eyni nümunəni redaktə etmək olar. Demo müstəqil sınaq nüsxəsidir. Real saytda daxili qaydaları serverdə saxlayın. Demo.html faylını sayta yükləməyin.

Server üçün Node.js 22+ mühitində CommonJS qovluğunda engine.js və questions.json kifayətdir. Xarici paket və süni intellekt xidməti tələb edilmir. Qovluqda `node test.js` əmri OK qaytarmalıdır. request.json və response.json eyni ssenarinin giriş və çıxışıdır.

```js
const risk = require('./engine.js')
const {version, filters} = risk  // ilkin seçimlərin mətnləri
const input = require('./request.json')
const questions = risk.form(input.filters)
const report = risk.evaluate(input)
console.log(report.total, report.portraits)
```

## 2. Saytda istifadəçi axını və təklif edilən API

1. GET /api/checkup — `{version, filters}` qaytarın. Son 12 ayı və ya daha qısa fəaliyyət dövrünü əsas götürün. Dörd seçim məcburidir, əvvəlcədən cavab seçməyin.
2. POST /api/checkup/form — gövdə birbaşa dörd boolean sahədən ibarətdir. `risk.form(body)` yalnız id, text və options qaytarır. cash → 6, stock → 7, vat → 11, staff → 14. false olduqda sual çıxır. Qalan 11 sual həmişə görünür. İllər üzrə status dəyişibsə müvafiq hal dövrün hər hansı hissəsində olubsa “Bəli” seçilir.
3. Hər sualda bir seçim verin. Görünən sıra nömrəsini yeniləyin, cavabları orijinal id ilə saxlayın. Geri qayıtdıqda uyğun cavablar qalsın, gizlənənlər silinsin. Bal göstərilməsin.
4. POST /api/checkup/evaluate — request.json formatında version, filters və answers göndərin. Cavab açarları sətir tipli sual ID-ləridir. Server `risk.evaluate(body)` nəticəsini 200 JSON qaytarsın. Müştəridən hesablanmış bal qəbul etməyin. INVALID_INPUT → 422, yanlış və ya çatışmayan sahələri yoxlamağı bildirin. INVALID_VERSION → 409, yeni formanı açın. Naməlum server xətalarını ayrıca idarə edin. 
5. Nəticədə total.index/100, total.level, portraits[0] və varsa portraits[1], bütün warnings, steps, areas, links, service və note göstərin. ids və unknown massivləri rəqəm tipli ilkin sual nömrələridir. Bunları questions.json üzrə mövzu adlarına çevirin. Rənglə yanaşı səviyyənin adını göstərin. “Cavabları dəyiş” və “Yenidən başla” seçimlərini əlavə edin. “Ətraflı Check-up sifariş et” düyməsini mövcud sifariş formasına bağlayın.
6. Test üçün ad və VÖEN tələb olunmur. Cavabları URL, analitika və xəta jurnallarına yazmayın. Nəticəni sifarişə yalnız istifadəçinin açıq razılığı ilə əlavə edin. Cavabları mətn kimi təhlükəsiz göstərin.

## 3. Hesablama

A = 0, B = 1, C = 2, D = 3, U (“Bilmirəm”) = 2. U nəzarət barədə məlumat çatışmazlığıdır. Boş cavab və NA qəbul edilmir. İndeks = Math.round(100 × bal cəmi / (3 × aktiv sual sayı)). Sahələrdə eyni düstur yalnız uyğun suallara tətbiq edilir. Ümumi indeksdə hər sual bir dəfə sayılır.

| İndeks | Səviyyə |
|---|---|
|0–15|Aşağı|
|16–35|Orta|
|36–55|Yüksək|
|56–75|Çox yüksək|
|76–100|Kritik|

| Sahə | Suallar |
|---|---|
|Maliyyə və mənfəət|1, 8, 12|
|Vergilər|9, 10, 11, 14|
|Pul vəsaitləri|5, 6, 13|
|Müştəri və təchizatçı borcları|3, 4|
|Anbar və maya dəyəri|7, 8. Anbar yoxdursa yalnız maya dəyəri|
|Daxili nəzarət|2, 15|

total və areas üçün count aktiv sual sayıdır, unknown isə U sayıdır. U cavabları ən azı üçdə bir olduqda limited=true. Bu halda nəticənin məhdudluğunu indeksin yanında vurğulayın. Məsələn, bütün cavablar U olduqda 67 balın səbəbi məlumat çatışmazlığıdır. Heç bir pozuntu təsdiqlənmir.

## 4. Əsas və əlavə portret

Aşağıdakı ardıcıllıqla siyahı qurun və ilk iki nəticəni saxlayın.

1. limited aktivdirsə məlumatların dəqiqləşdirilməsi birincidir.
2. Ən azı 5 D və U olmayan ən azı 3 sahədə 56+ bal varsa uçotun bərpasına ehtiyac ehtimalını əlavə edin.
3. Aşağıdakı mövzularda yalnız C və D cavablarının ballarını toplayın. Sıfır cəmi çıxarın. Böyük cəm öndədir, bərabərlikdə cədvəl sırası əsasdır. Bu cəm yalnız portreti seçir. ids seçimə səbəb olmuş sualları göstərir.

| Portret | Suallar |
|---|---|
|Vergi risklərinə diqqət|9, 10, 11, 14|
|Sənədləşmə problemi ehtimalı|6, 12, 15|
|Gizli zərər ehtimalı|1, 7, 8, 12|
|Mühasibdən asılılıq|2|
|Pul hərəkətinə nəzarət ehtiyacı|5, 13|
|Borc qalıqlarına nəzarət ehtiyacı|3, 4|

Siyahı boşdursa, U olmadıqda və indeks ən çox 15 olduqda “Nəzarətli biznes”, digər hallarda “Nəzarətin təkmilləşdirilməsi tövsiyə olunur” göstərilir.

## 5. Xəbərdarlıq və əlaqəli cavablar

CD həmin sualda C və ya D deməkdir. Bir sətirdə bütün şərtlər ödənməlidir. Gizli sual və U şərti ödəmir. Uyğun gələn bütün sətirlər göstərilir. Bunlar əlavə bal yaratmır.

| Kod | Şərt | Mövzu |
|---|---|---|
|W1|10 CD|Açıq bildiriş və ya statusu bilinməyən hesablama|
|W2|14 CD|Əməkhaqqı fərqi|
|W3|12 CD|Xərclərin sənədləşdirilməsi|
|W4|15 CD|Sənəd hazırlığı|
|R1|1 A, 8 D, 12 D|Mənfəətin etibarlılığı|
|R2|6 D, 13 D|Kassa və şəxsi vəsait|
|R3|3 CD, 5 CD|Müştəri ödənişləri|
|R4|7 D, 8 D|Anbar və maya dəyəri|
|R5|9 CD, 10 CD, 11 CD|Vergi və ƏDV təhlili|
|R6|2 D, 15 D|Sənədlərə çıxış|
|R7|1 A, 3 D, 4 D, 7 D|Mənfəət və qalıqlar|

İlk addımlar üçün əvvəl W, sonra R sətirlərindəki sualları göstərilən ardıcıllıqla, ardınca qalanları azalan bal və artan ID ilə düzün. Təkrarları və A cavablarını çıxarın. İlk üç sualın cavabını və action mətnini göstərin. U olduqda əvvəlcə dəqiqləşdirmə təklif edin. Hamısı A olduqda dövri yoxlama addımı verin.

Xidmət seçimində xəbərdarlıq varsa ətraflı yoxlama, əks halda limited varsa dəqiqləşdirmə, sonra 56+ üçün ətraflı yoxlama, 36–55 üçün sahə yoxlaması, qalan hallarda dövri nəzarət təklif edin.

## 6. Qəbul sınaqları

- Nümunə sorğu → 27/45, indeks 60. Sahələr sıra ilə 67, 42, 100, 50, 100, 17. W1 və W3, R1–R4 aktivdir. İlk addımlar 10, 12, 8-dir.
- Dörd filtr false → 11 sual, maksimum 33 bal. Əlavə gizli cavab göndərildikdə sorğu rədd olunur.
- 15 sualdan yalnız 14 C, digərləri A → 4/100 və W2. Aşağı indeks xəbərdarlığı gizlətmir.
- Yalnız 8 D → 7/100. Eyni sual iki sahəyə düşsə də ümumi balda təkrarlanmır.
- Qayda, mətn və hədlər dəyişdikdə versiyanı yeniləyin. Gözlənilən nəticəni müstəqil yoxladıqdan sonra nümunələri yeniləyin. Demo statik nüsxədir.

**Metodoloji qeyd.** Hədlər və portret meyarları ilkin təklifdir. Real Check-up nəticələri ilə müqayisə edilməlidir. Nəticə ekranında note mətnini həmişə saxlayın.
