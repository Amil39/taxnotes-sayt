'use strict'
const data = require('./questions.json')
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
module.exports={version:data.version,filters:data.filters,form,evaluate,level}
