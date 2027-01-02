// Run against a built game. Exercise the release's actual closure functions with model-only adapters.
const assert = require('node:assert/strict'), fs=require('node:fs'), path=require('node:path')
const read = n=>fs.readFileSync(path.join(process.argv[2],n),'utf8')
const js=read('play27.js'), town=read('blood28.js')
const extract=(s,a,b)=>{
 const start=s.indexOf(a),end=s.indexOf(b,start+a.length)
 assert(start>=0 && end>start,a+' / '+b)
 return s.slice(start,end)
}
const unit=k=>extract(js,'const '+k+'=(()=>{','\n})();')+'\n})();'
const {birth16,narrative22}=Function(unit('narrative22')+'\n'+unit('birth16')+'\nreturn {birth16,narrative22}')()
const old={stats:[6,6,6,6,6],gift:6,knack:28,alias:1,look:2,house:0,district:0,vow:3}
assert(birth16.valid(old))
assert(!birth16.valid({...old,knack:32}))
assert(!birth16.valid({...old,stats:[7,6,6,6,6,6,6,5]}))
assert.equal(narrative22.gifts.length,64)
assert.equal(new Set(narrative22.gifts.map(x=>x[0])).size,64)
const groups=[[1,0,2,4],[3,5,6,7]]
const build=id=>{
 const stats=Array(8).fill(6)
 if(id>=24){
  const [label,i,min]=narrative22.gates49[id-24],group=groups.find(g=>g.includes(i))
  assert.equal(label.length,4)
  stats[i]=min;stats[group.find(j=>j!==i)]-=min-6
  assert(narrative22.ready49(stats,id))
  stats[i]--
  assert(!narrative22.ready49(stats,id))
  stats[i]++
 }
 const birth={...old,stats,knack:id,gift:stats[4]}
 assert(birth16.valid(JSON.parse(JSON.stringify(birth))),id)
 return {birth,coins:20,build22:{xp:0}}
}
for(let k=0;k<64;k++){
 const hero=build(k)
 const snapshot=()=>narrative22.apply(hero,{power:1,defense:0,energy:60,hp:115,cooldown:1,reach:1})
 assert.deepEqual(snapshot(),snapshot())
 if(k===39){assert.equal(snapshot().hp,101);assert.equal(snapshot().power,1.18)}
 if(k>=32&&k!==39)assert(town.includes('trait50('+k+')'),k)
}
const village=Function('narrative22','state',`
const m={wound48:40,qi48:40,food48:70,rest48:42,rainQuest48:1}, q={mem:m}, guides48=new WeakMap()
const noop=()=>{},gameSound={effect:noop},cash=n=>state.coins+=n,log33=noop,save=noop,done=noop,bye=['走开',done],
 count36=n=>m['l36i'+n]||0,add36=(k,v)=>m['l36'+k]=(m['l36'+k]||0)+v,
 voice=(t,choices)=>choices,soloLine=voice,say=voice,medicine48=noop,cl=(n,l,h)=>Math.min(h,Math.max(l,n)),
 village=false,ascent={level:()=>6},hint49=noop,names36=['粳米','河鲫','月见草']
${extract(town,'function trait50(id)','function base48()')}
${extract(town,'function recover48(hp=0','const legs48=')}
${extract(town,'function xp49(n)','function can49(a)')}
${extract(town,'function adventure48(a)','function deer48(a)')}
const meditate=()=>breathe49({ui:{title:{},info:{},left:{}},count:0,gained:0,k:1,t:0},3)
return {state,m,meditate,pick:(opt,local='doctor48')=>adventure48({local}).find(x=>x[0].includes(opt))[1]()}
`)
const field=k=>village(narrative22,build(k))
for(const id of [35,44,49,53]){
 const t=field(id);t.meditate()
 assert.equal(t.state.build22.xp,id===49?2:1)
 assert.equal(t.m.wound48,id===35?24:36)
 assert.equal(t.m.qi48,id===44?70:50)
}
let t=field(48); t.pick('采下','herb48a');assert.equal(t.m.l36i2,1)
t=field(54);t.m.herbs48=7;t.pick('交付药草');assert.equal(t.m.powder48,3)
t=field(53);t.pick('解囊相助');assert.equal(t.m.l36i2,2);assert.equal(t.state.coins,17)
t=field(57);t.m.reed49=2;t.pick('归还药篓');assert.equal(t.m.powder48,4);assert.equal(t.state.coins,28)
t=field(62);t.pick('买回春散');assert.equal(t.state.coins,17)
t=field(63);t.m.l36i1=1;t.pick('一尾河鲫','trader48');assert.equal(t.m.l36i1,0);assert.equal(t.m.l36i2,4)
console.log('V50 stats: 64 unique traits, legacy and 8-stat saves, all thresholds, solo snapshots, meditation, gathering, quest outcomes and trade passed')
const spar=Function('narrative22','state',`
const m={qi48:70,food48:70,rest48:75},cl=(n,l,h)=>Math.min(h,Math.max(l,n)),noop=()=>{},
 gameSound={effect:noop},here=()=>true,withinReach471=()=>true,viewing=false,talking=false,film=false,passing=false,
 rest49=false,hold49=false,hero={x:0,y:0},step49=noop,action22={patterns:[{reach:1}]},
 dis=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const duel49={a:{x:65,y:0,i:4},x:65,y:0,b:{cooldown:1,power:1,reach:1,hp:120,defense:0,style:'ranged'},
  ui:{title:{},left:{},right:{},info:{},skill:{}},kit:{cost:30,range:100,reach:250,delay:6,rate:.35},
  soul:{index:0},hp:80,foe:200,top:200,time:0,took:0,steps:0,combo:0,hits:0,casts:0,zone:{x:0,y:0},radius:68}
${extract(town,'function trait50(id)','function base48()')}
${extract(town,'function recover48(hp=0','const bundle48=')}
${extract(town,'function tip49(d,text','function ground49(t)')}
return {d:duel49,m,strike49,tick49}
`)
for(const k of [32,33,36,37,38,42,43,45,46,47]){
 const {d,m,strike49,tick49}=spar(narrative22,build(k))
 if(k===33||k===38){
   d.combo=2;d.link=.5;strike49('J')
   assert.equal(d.hp,k===33?85:80);assert.equal(d.damage,k===38?25:18)
 }else if(k===36||k===37){
   if(k===37)d.hp=40
   strike49('J');assert.equal(d.damage,k===36?14:16)
   d.hp=100;d.foe=90;d.lock=0;d.link=0;strike49('J');assert.equal(d.damage,12)
 }else if(k===42||k===43){
   d.aim=.01;d.dodge=.15;d.slide=[0,1];d.skill=4;tick49(.05)
   assert.equal(d.hp,k===43?90:80);assert.equal(d.skill,k===42?2.75:3.95)
 }else if(k===46||k===47){
   strike49('L');assert.equal(m.qi48,k===46?48:40);assert.equal(d.skill,k===47?3:6)
   d.skill=0;d.lock=0;strike49('L');assert.equal(d.skill,6)
 }else{
   d.aim=.01;tick49(.05);assert.equal(d.hp,k===32?64:48);assert.equal(m.qi48,k===45?82:70)
   d.aim=.01;tick49(.05);assert.equal(d.hp,k===32?32:16)
 }
}
console.log('V50 village sparring: first-hit mitigation, heavy strike, enemy and hero HP conditions, dodge, skill costs and cooldowns passed')
