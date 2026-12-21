const assert=require('node:assert/strict'),e=require('./engine'),fs=require('node:fs')
function make(c='A',mask=15){
 const filters=Object.fromEntries(Object.keys(e.filters).map((k,i)=>[k,!!(mask&(1<<i))]))
 return {version:e.version,filters,answers:Object.fromEntries(e.form(filters).map(q=>[q.id,c]))}
}
for(let m=0;m<16;m++)for(const [c,n] of Object.entries({A:0,B:33,C:67,D:100,U:67})){
 const x=make(c,m),r=e.evaluate(x)
 assert.equal(r.total.count,11+Object.values(x.filters).filter(Boolean).length)
 assert.equal(r.total.index,n)
 assert.ok(r.areas.every(g=>g.index===n))
 if(c==='U')assert.ok(r.limited&&!r.warnings.length&&!r.links.length)
}
for(const [i,n] of [15,35,55,75].entries())assert.ok(e.level(n)!==e.level(n+1))
const run=a=>{const x=make();Object.assign(x.answers,a);return e.evaluate(x)}
const r=run({14:'C'})
assert.ok(r.total.index===4&&r.warnings[0].code==='W2')
assert.equal(run({8:'D'}).total.index,7)
assert.deepEqual(run({3:'C',5:'D'}).links.map(l=>l.code),['R3'])
assert.deepEqual(run({1:'A',8:'D',12:'D'}).links.map(l=>l.code),['R1'])
const x=make('D');x.answers[1]='A'
assert.equal(e.evaluate(x).links.length,7)
assert.equal(e.evaluate(x).warnings.length,4)
for(const bad of [null,{}, {...make(),version:'0'}, {...make(),answers:{}},{...make(),filters:make('A',0).filters}])assert.throws(()=>e.evaluate(bad))
for(const c of ['NA','X',2,'',null])assert.throws(()=>run({1:c}))
const sample=make()
Object.assign(sample.answers,{1:'A',2:'B',3:'C',4:'B',5:'D',6:'D',7:'D',8:'D',9:'B',10:'C',11:'U',12:'D',13:'D'})
const output=e.evaluate(sample)
assert.equal(output.total.index,60)
if(process.argv.includes('--examples'))for(const [k,v] of Object.entries({request:sample,response:output}))fs.writeFileSync(k+'.json',JSON.stringify(v,null,2))
else {assert.deepEqual(JSON.parse(fs.readFileSync('request.json')),sample);assert.deepEqual(JSON.parse(fs.readFileSync('response.json')),output)}
console.log('OK')
