/* TaxNotes.az — vergi risk testi (brauzer versiyası). AVTOMATİK YARADILIR:
   tools/checkup/build.py. Əl ilə dəyişməyin. Cavablar brauzerdən çıxmır. */
(function(){'use strict'
if(!Object.hasOwn)Object.hasOwn=function(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
const data = {"version": "1.0.0", "filters": {"cash": "Bankdan nağd pul çıxarmısınızmı?", "stock": "Mal və ya material ehtiyatınız varmı?", "vat": "ƏDV ödəyicisisinizmi?", "staff": "İşçiləriniz varmı?"}, "questions": [{"id": "1", "title": "Mənfəət", "text": "Ötən ay biznesinizin xalis mənfəətini necə müəyyən etdiniz?", "filter": null, "options": {"A": "Gəlir və xərcləri göstərən aylıq hesabatdan.", "B": "Təxmini hesabladım.", "C": "Bankda və kassada qalan pula baxdım.", "D": "Müəyyən edə bilmədim.", "U": "Bilmirəm"}, "action": "Aylıq gəlir və xərclər hesabatını pul hərəkəti ilə müqayisə edin."}, {"id": "2", "title": "Uçotun davamlılığı", "text": "Mühasibiniz sabah işdən ayrılsa, yeni mühasib işi necə davam etdirər?", "filter": null, "options": {"A": "Şirkətin sistemində sənədlər və girişlər hazırdır.", "B": "Bəzi qeydləri əvvəlki mühasib izah etməlidir.", "C": "Əsas məlumatlar yalnız əvvəlki mühasibdədir.", "D": "Uçotu yenidən qurmaq lazım gələr.", "U": "Bilmirəm"}, "action": "Şirkətin uçot bazasına çıxışını və ehtiyat nüsxədən bərpanı yoxlayın."}, {"id": "3", "title": "Müştəri borcları", "text": "Bu gün hansı müştərinin nə qədər borcu olduğunu necə öyrənirsiniz?", "filter": null, "options": {"A": "Hər borcu sənədi və tarixi ilə görə bilirəm.", "B": "Ümumi məbləği bilirəm, bəzi qalıqları dəqiqləşdirməliyəm.", "C": "Yazışmalara və şəxsi qeydlərimə baxıram.", "D": "Borc siyahısını yenidən hazırlamaq lazımdır.", "U": "Bilmirəm"}, "action": "Ən böyük müştəri üzrə ilkin borcu, satışları, avansları və ödənişləri tutuşdurun."}, {"id": "4", "title": "Təchizatçı borcları", "text": "Təchizatçı 10 000 manat borcunuz olduğunu desə, bunu necə yoxlayarsınız?", "filter": null, "options": {"A": "Uçotdan borcu yaradan sənədləri dərhal taparam.", "B": "Mühasib sənədləri topladıqdan sonra yoxlayaram.", "C": "Öz qeydlərimiz natamamdır, siyahını təchizatçıdan istəyərəm.", "D": "Dediyi məbləği yoxlamadan qəbul edərəm.", "U": "Bilmirəm"}, "action": "Ödənişdən əvvəl təchizatçının siyahısını alış sənədləri, avanslar və ödənişlərlə müqayisə edin."}, {"id": "5", "title": "Bank daxilolmaları", "text": "Banka daxil olan pulun hansı əməliyyata aid olduğunu necə müəyyən edirsiniz?", "filter": null, "options": {"A": "Hər daxilolmanı sənədlə əlaqələndiririk.", "B": "Bəzi ödənişlər izahsız qalır.", "C": "Yalnız bankdakı ödəniş təyinatına baxırıq.", "D": "Bütün daxilolmaları satış sayırıq.", "U": "Bilmirəm"}, "action": "Son ayın bank çıxarışında satış, avans, borc və daxili köçürmələri ayırın."}, {"id": "6", "title": "Nağd pul", "text": "Bankdan çıxarılan nağd pulun hara sərf olunduğunu necə göstərirsiniz?", "filter": "cash", "options": {"A": "Hər məbləğin istifadəsini sənədlə göstəririk.", "B": "Bir neçə sənəd çatışmır.", "C": "Təyinatı bilirik, çox vaxt sənəd toplamırıq.", "D": "Ayrıca uçot aparmırıq.", "U": "Bilmirəm"}, "action": "Son nağd çıxarışı kassa qeydi, xərc sənədləri və faktiki qalıqla tutuşdurun."}, {"id": "7", "title": "Anbar", "text": "Sabah malları saysanız, nəticə uçotla nə dərəcədə uyğun gələr?", "filter": "stock", "options": {"A": "Son sayım uçotu təsdiqləyib.", "B": "Kiçik fərqlər gözləyirəm.", "C": "Ciddi fərqlər gözləyirəm.", "D": "Uçotda hansı malların qaldığını bilmirəm.", "U": "Bilmirəm"}, "action": "Ən çox satılan malları sayın və fərqləri alış, satış və silinmə sənədləri ilə araşdırın."}, {"id": "8", "title": "Maya dəyəri", "text": "Məhsul və ya xidmətin sizə neçəyə başa gəldiyini necə hesablayırsınız?", "filter": null, "options": {"A": "Bütün aidiyyəti xərcləri nəzərə alırıq.", "B": "Bəzi əlavə xərcləri daxil etmirik.", "C": "Yalnız alış və ya material xərcinə baxırıq.", "D": "Maya dəyərini hesablamırıq.", "U": "Bilmirəm"}, "action": "Bir məhsul və ya xidmət üzrə material, əmək və aidiyyəti digər xərcləri yenidən hesablayın."}, {"id": "9", "title": "Vergi hesablaması", "text": "Vergi gözlədiyinizdən iki dəfə çox çıxsa, səbəbini necə öyrənərsiniz?", "filter": null, "options": {"A": "Hesabatdan hesablamanı izləyə bilirəm.", "B": "Əlavə hesablama və izah istəyərəm.", "C": "Şifahi izahatla kifayətlənərəm.", "D": "Yoxlamaq imkanım yoxdur.", "U": "Bilmirəm"}, "action": "Son bəyannamədəki vergi məbləğinin hansı sənədlərdən hesablandığını göstərən cədvəl istəyin."}, {"id": "10", "title": "Vergi bildirişləri", "text": "Son 12 ayda vergi orqanından gələn uyğunsuzluq məktubları üzrə vəziyyət necədir?", "filter": null, "options": {"A": "Kabineti yoxlayırıq, belə məktub olmayıb.", "B": "Məktub gəlib, məsələ sənədlərlə həll olunub.", "C": "Açıq qalan məsələlər var.", "D": "Əlavə hesablama olub, hazırkı vəziyyətini bilmirəm.", "U": "Bilmirəm"}, "action": "Elektron kabinetdə son bildirişi, cavab müddətini, qərarı və şəxsi hesabdakı vəziyyəti yoxlayın."}, {"id": "11", "title": "ƏDV", "text": "Alışlar üzrə ödədiyiniz ƏDV-nin hansı hissəsini əvəzləşdirə bildiyinizi necə izləyirsiniz?", "filter": "vat", "options": {"A": "Sənədləri, ödənişləri və şərtləri əməliyyat üzrə yoxlayırıq.", "B": "Yalnız ümumi məbləği izləyirik.", "C": "İstifadə olunmamış hissəni yoxlamırıq.", "D": "Bu barədə məlumatım yoxdur.", "U": "Bilmirəm"}, "action": "Bir dövr üzrə alış sənədlərini, ödənişləri və əvəzləşdirmə şərtlərini bəyannamə ilə tutuşdurun."}, {"id": "12", "title": "Xərclər", "text": "Faktiki biznes xərcləriniz uçotda nə dərəcədə əks olunur?", "filter": null, "options": {"A": "Hamısı qeydə alınır və sənədləşdirilir.", "B": "Kiçik xərclər bəzən kənarda qalır.", "C": "Əhəmiyyətli xərclərin sənədləri çatışmır.", "D": "Faktiki və qeydə alınmış xərclər ciddi fərqlənir.", "U": "Bilmirəm"}, "action": "Son ayın ən böyük xərclərini ödənişlər və ilkin sənədlərlə müqayisə edin."}, {"id": "13", "title": "Şəxsi vəsait", "text": "Şəxsi pulunuzla biznesin pulunu necə idarə edirsiniz?", "filter": null, "options": {"A": "Ayrı saxlayırıq, qarşılıqlı əməliyyatları sənədləşdiririk.", "B": "Bəzən qarışır, sonradan uçotda ayırırıq.", "C": "Pul qoyub götürürəm, həmişə sənədləşdirmirəm.", "D": "Ayrıca uçot aparmıram.", "U": "Bilmirəm"}, "action": "Şəxsi və biznes köçürmələrini ayırın, hər birinin səbəbini sənədlə dəqiqləşdirin."}, {"id": "14", "title": "Əməkhaqqı", "text": "Faktiki əməkhaqqı ilə rəsmi uçot arasında fərq varmı?", "filter": "staff", "options": {"A": "Bütün ödənişlər uçotda əks olunur.", "B": "Bəzi əlavələrin necə göstərildiyinə əmin deyiləm.", "C": "Bəzi ödənişlər uçotda göstərilmir.", "D": "Əhəmiyyətli fərq var.", "U": "Bilmirəm"}, "action": "Son ay üzrə faktiki ödənişləri əməkhaqqı cədvəli və təqdim edilmiş hesabatlarla müqayisə edin."}, {"id": "15", "title": "Sənədlərin hazırlığı", "text": "Yoxlama başlasa, son üç ilin və ya daha qısa fəaliyyət dövrünüzün sənədlərini təqdim edə bilərsinizmi?", "filter": null, "options": {"A": "Sənədlər sistemlidir, dərhal təqdim edə bilərik.", "B": "Mövcuddur, toplamaq vaxt aparar.", "C": "Bəzi sənədlər çatışmır.", "D": "Nəyin mövcud olduğunu müəyyən etmək çətindir.", "U": "Bilmirəm"}, "action": "Seçilmiş ay üzrə müqavilə, təhvil, qaimə və ödəniş sənədlərinin siyahısını hazırlayın."}]}
const points={A:0,B:1,C:2,D:3,U:2}
const groups=[
 ['Maliyyə və mənfəət',[1,8,12]],['Vergilər',[9,10,11,14]],
 ['Pul vəsaitləri',[5,6,13]],['Müştəri və təchizatçı borcları',[3,4]],
 ['Anbar və maya dəyəri',[7,8]],['Daxili nəzarət',[2,15]]]
const rules=[
 ['1A 8D 12D','Mənfəət hesabatının əsasını yoxlayın. Maya dəyəri və xərclər natamam ola bilər.'],
 ['6D 13D','Şəxsi vəsaitlərlə kassa qalığını birlikdə yoxlayın.'],
 ['3CD 5CD','Müştəri borclarında ödənişlərin səhv bölüşdürülməsi mümkündür.'],
 ['7D 8D','Mal qalığındakı fərqlər satışın maya dəyərinə və mənfəətə təsir edə bilər.'],
 ['9CD 10CD 11CD','Vergi hesablamalarını, bildirişləri və ƏDV sənədlərini birlikdə araşdırın.'],
 ['2D 15D','Mühasib dəyişdikdə sənədlərə çıxış itə bilər.'],
 ['1A 3D 4D 7D','Mənfəət hesabatını borclar və mal qalıqları ilə yenidən tutuşdurun.']]
const alerts=[
 ['10CD','Vergi bildirişinin statusunu və cavab müddətini dərhal dəqiqləşdirin.'],
 ['14CD','Əməkhaqqı üzrə bildirdiyiniz fərqi təcili araşdırın.'],
 ['12CD','Əhəmiyyətli xərclərin uçotunu və sənədlərini yoxlayın.'],
 ['15CD','Yoxlama üçün çatışmayan sənədləri müəyyənləşdirin.']]
const profiles=[
 ['Vergi risklərinə diqqət',[9,10,11,14]],
 ['Sənədləşmə problemi ehtimalı',[6,12,15]],
 ['Gizli zərər ehtimalı',[1,7,8,12]],
 ['Mühasibdən asılılıq',[2]],
 ['Pul hərəkətinə nəzarət ehtiyacı',[5,13]],
 ['Borc qalıqlarına nəzarət ehtiyacı',[3,4]]]
const level=n=>['Aşağı','Orta','Yüksək','Çox yüksək','Kritik'][[15,35,55,75,100].findIndex(x=>n<=x)]
function check(obj,keys,valid){
 if(!obj||typeof obj!=='object'||Array.isArray(obj)||Object.keys(obj).length!==keys.length||
 keys.some(k=>!Object.hasOwn(obj,k)||!valid(obj[k])))throw new TypeError('INVALID_INPUT')
}
function form(filters){
 check(filters,Object.keys(data.filters),v=>typeof v==='boolean')
 return data.questions.filter(q=>!q.filter||filters[q.filter]).map(({id,text,options})=>({id,text,options:{...options}}))
}
function evaluate(input){
 check(input,['version','filters','answers'],()=>true)
 const {version,filters,answers:a}=input
 if(version!==data.version)throw new TypeError('INVALID_VERSION')
 const ids=form(filters).map(q=>+q.id)
 check(a,ids,v=>typeof v==='string'&&Object.hasOwn(points,v))
 const known=ids.filter(i=>a[i]!=='U'), unknown=ids.filter(i=>a[i]==='U')
 function score(list){
  const active=list.filter(i=>ids.includes(i))
  const index=Math.round(100*active.reduce((s,i)=>s+points[a[i]],0)/(3*active.length))
  return {index,level:level(index),count:active.length,unknown:active.filter(i=>a[i]==='U').length}
 }
 const total=score(ids)
 const areas=groups.map(([name,list],i)=>({name:i===4&&!filters.stock?'Maya dəyəri':name,...score(list)}))
 function match(list,prefix){
  return list.flatMap(([pattern,text],j)=>{
   const parts=pattern.split(' ').map(s=>s.match(/^(\d+)([A-D]+)$/))
   return parts.every(([,i,c])=>c.includes(a[i]))?[{code:prefix+(j+1),text,ids:parts.map(p=>+p[1])}]:[]
  })
 }
 const warnings=match(alerts,'W'),links=match(rules,'R')
 const candidates=profiles.map(([name,list])=>{
  const evidence=list.filter(i=>known.includes(i)&&points[a[i]]>=2)
  return {name,ids:evidence,strength:evidence.reduce((s,i)=>s+points[a[i]],0)}
 }).filter(p=>p.ids.length).sort((x,y)=>y.strength-x.strength)
 const limited=unknown.length*3>=ids.length
 const broad=known.filter(i=>a[i]==='D').length>=5&&areas.filter(x=>x.index>=56&&x.unknown===0).length>=3
 const portraits=[]
 if(limited)portraits.push({name:'Məlumatların dəqiqləşdirilməsi lazımdır',ids:unknown})
 if(broad)portraits.push({name:'Uçotun bərpasına ehtiyac ola bilər',ids:known.filter(i=>a[i]==='D')})
 for(const {name,ids} of candidates)portraits.push({name,ids})
 if(!portraits.length)portraits.push({name:!unknown.length&&total.index<=15?'Nəzarətli biznes':'Nəzarətin təkmilləşdirilməsi tövsiyə olunur',ids:ids.filter(i=>a[i]!=='A')})
 const order=[...new Set([...warnings,...links].flatMap(x=>x.ids).concat([...ids].sort((i,j)=>points[a[j]]-points[a[i]])))]
 const steps=order.filter(i=>a[i]!=='A').slice(0,3).map(i=>{
  const q=data.questions[i-1]
  return {id:i,title:q.title,reason:q.options[a[i]],action:(a[i]==='U'?'Əvvəlcə məsul şəxslə dəqiqləşdirin. ':'')+q.action}
 })
 if(!steps.length)steps.push({title:'Dövri nəzarət',action:'Son ay üzrə bir satışı sənəddən ödənişə qədər izləyin.'})
 return {version,total,areas,limited,unknown,portraits:portraits.slice(0,2),warnings,links,steps,
 service:warnings.length||(!limited&&total.index>=56)?'Prioritet sahələr üzrə ətraflı Check-up':limited?'İlkin məlumatların dəqiqləşdirilməsi':total.index>=36?'Sahə üzrə Check-up':'Dövri nəzarət',
 note:'Nəticə cavablarınıza əsaslanan ilkin qiymətləndirmədir. İndeks pozuntu ehtimalını faizlə göstərmir. Faktiki vəziyyəti müəyyən etmək üçün sənədlər mütəxəssis tərəfindən yoxlanmalıdır.'}
}
window.tnRisk ={version:data.version,filters:data.filters,form,evaluate,level}
window.tnRisk.data=data
})();
