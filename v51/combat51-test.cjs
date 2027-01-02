'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict')
const text=fs.readFileSync(process.argv[2]+'/play27.js','utf8')
const world=fs.readFileSync(process.argv[2]+'/blood28.js','utf8')
function between(s,a,b){const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i);return s.slice(i,j)}
const core=Function(between(text,'const action22 =',"if(typeof module!=='undefined'&&module.exports)module.exports=action22;")+'return action22;')()
const {Wild51:W,Canopy50:C}=Function(between(world,'const Wild51=','function Grove50(')+'return {Wild51,Canopy50}')()
function duel(years,level,rings,mood,style,difficulty,boost=false,seed=789){
 const p=W.challenge(years,level,rings)
 const cfg={style,variant:mood,kind:years>=10000?'boss':years>=1000?'elite':'normal',discipline:true,
   hp:boost?153:120,power:boost?1.55:1.18,energy:71,defense:boost?.15:.05,seed,difficulty,rings25:rings,
   allies:boost?[{power:1.2,role:'guard'},{power:1.2,role:'heal'}]:[],...p}
 const s=core.create(cfg)
 for(let i=0;i<12000&&!s.end;i++){
   const x=s.boss.x-s.hero.x,y=s.boss.y-s.hero.y,d=Math.hypot(x,y)
   core.tick(s,{fire:i%5===1,skill:i%24===0,x:d>76?x/d:0,y:d>76?y/d:0})
 }
 assert(s.end);return {result:s.end,hits:s.stats.hitsTaken,left:s.boss.hp/s.boss.max,secs:Math.round(s.elapsed)}
}
let tests=0,losses=0,duration=0,remaining=0;
for(let level of [6,7,8])for(const years of [1000,5500,9999])for(const mood of ['rush','surge','shield','rubble','mirror','hunter']){
 for(const style of ['break','guard','shadow','bind','heal','ranged'])for(const diff of ['easy','normal','hard']){
   const a=duel(years,level,0,mood,style,diff);
   tests++;if(a.result==='lost')losses++;duration+=a.secs;remaining+=a.left
   assert.notEqual(a.result,'won',JSON.stringify({level,years,mood,style,diff,a}))
 }
}
console.log('No ring, Lv.6–8, mash attacks and skills:',{tests,losses,meanSeconds:duration/tests,meanRemaining:remaining/tests})
for(const mood of ['rush','hunter','shield','rubble','surge','mirror']){
 const b=duel(3000,8,0,mood,'heal','easy',true);assert.notEqual(b.result,'won')
}
for(const a of [21,100,1000,10000,130000]){
 const one=W.challenge(a,8,0),two=W.challenge(a,33,3)
 assert(one.gap>two.gap&&one.wildForce50>0)
}
assert.equal(duel(39,7,0,'hunter','break','normal').result,'won')
assert.equal(duel(1000,38,3,'rush','break','normal',true).result,'won')
console.log('Same strategy: easy prey and a properly equipped three-ring party both succeeded.')
const rows=Array.from({length:5},()=>[0,0,0,0,0]),species=rows.map(()=>Array(8).fill(0)),runs=new Set();
for(let i=1;i<=512;i++){
 const d=C.fresh();d.seed=(i*7341721)>>>0;const f=C.populate(d);
 assert.equal(f.length,d.clocks.length);assert.equal(f[0].age,125);assert(!W.fmt(f[0]).includes('级'));
 runs.add(f.slice(2,10).map(a=>a.age).join())
 for(const a of f.slice(2)){
   let [x,y]=C.position(a,i*11)
   assert.equal(a.tier,W.tier(a.age));assert(!('lv'in a));assert(Number.isFinite(x+y))
   rows[C.zone(x)][a.tier]++;species[C.zone(x)][a.type]++
 }
}
assert.equal(runs.size,512)
const means=rows.map(r=>r.reduce((n,a,i)=>n+i*a,0)/r.reduce((a,b)=>a+b))
for(let j=1;j<5;j++)assert(means[j]>means[j-1])
assert(rows[0][0]>3*rows[0][1]&&rows[0][3]&&rows[4][0]&&rows[4][3]>rows[4][2])
console.log('512 ecology samples, age tiers',JSON.stringify(rows),'species',JSON.stringify(species))
const seed=C.fresh();seed.seed=344;const f=C.create(seed),hero={x:3421,y:C.M}
for(const m of ['猎食','反击','避人']){
 const a=f.pack.find(u=>u.mood===m&&u.j>1);a.x=hero.x+104;a.y=hero.y;
 let hit=false;
 for(let j=0;j<164;j++)if(f.move(a,.02,hero,j>19?a:null)){hit=true;break}
 if(m==='猎食')assert(hit);else assert(!hit);
 if(m==='反击')assert.equal(a.x,hero.x+104)
 if(m==='避人')assert(Math.hypot(a.x-hero.x,a.y-hero.y)>228)
}
const h={x:449,y:C.M},wander=new Set()
for(const a of f.pack.filter(a=>a.migrant)){
 const zones=new Set()
 for(let k=0;k<14000;k++){f.move(a,.045,h,null);zones.add(C.zone(a.x))}
 if(zones.size===5)wander.add(a.tier<2?'weak':'strong')
}
assert.equal(wander.size,2)
for(let x=100;x<C.W-100;x+=8)for(const y of [C.M,...[-1,0,1].map(j=>C.lane(x,j))])assert.deepEqual(f.local(x,y),[x,y])
f.defeat(f.pack[23]);assert(C.valid(seed));assert(C.create(JSON.parse(JSON.stringify(seed))).pack[23].down)
console.log('Aggression, flight, retaliation, migration, trails and defeat persistence passed.')
const guard={x:552,y:C.M+483,ox:552,oy:C.M+483},intruder={...f.pack[4],x:961,y:guard.y,down:false,action:'追猎',mood:'猎食'}
const candidates=[{...f.pack[0],x:881,y:guard.y},intruder]
for(let t=0;t<32;t++){
  assert(W.watch(guard,candidates,.02));f.move(intruder,.02,h,null)
}
assert(guard.x<500&&guard.dir===1&&intruder.x>1040&&!intruder.action)
assert(!candidates[0].repel51)
for(let t=0;t<230;t++)W.watch(guard,[],.02)
assert(guard.x>guard.ox-20&&!guard.alert51)
console.log('Camp sentries yield, animals withdraw from the post, ring candidates stay nearby.')
