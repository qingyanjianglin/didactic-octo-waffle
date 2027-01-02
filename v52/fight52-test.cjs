// Exercise the shipped campaign loadout, including the cast pattern, native
// passive, resonance callback and seal for every available spirit.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const game=fs.readFileSync(process.argv[2]+'/play27.js','utf8')
const wood=fs.readFileSync(process.argv[2]+'/blood28.js','utf8')
function extract(s,a,b='\n})();'){
 const i=s.indexOf(a),j=s.indexOf(b,i)
 assert(i>=0&&j>i,a)
 return s.slice(i,j+b.length)
}
const {myths,build22,action22:engine,Wild51:W}=Function('ring29',[
 extract(game,'const relics16='),extract(game,'const myths='),extract(game,'const action22 ='),
 extract(game,'const build22 ='),extract(wood,'const Wild51='),
 'return {myths,build22,action22,Wild51}'
].join('\n'))({config:()=>null})
assert(myths.all.length>=236)
const natural=spirit=>build22.config({day:1,birth:{spirit:spirit.id,stats:[8,9,8,6,6,5,5,5]},traits:{health:10,power:9}})
const team=p=>[{role:'guard',power:p},{role:'heal',power:p}]
const strong={hp:153,energy:85,power:1.55,defense:.15,cooldown:.83,allies:team(1.2)}
function duel(body,years,variant,level,rings,overrides={}){
 const pressure=W.challenge(years,level,rings)
 pressure.enemyHp=Math.round(pressure.enemyHp*(1+.18*(overrides.allies||body.allies||[]).length))
 const cfg={...body,kind:years>=10000?'boss':years>=1000?'elite':'normal',variant,discipline:true,seed:789,difficulty:'easy',
  ...pressure,...overrides}
 const s=engine.create(cfg)
 let closest=s.boss.hp
 for(let i=0;i<12000&&!s.end;i++){
  const x=s.boss.x-s.hero.x,y=s.boss.y-s.hero.y,d=Math.hypot(x,y)
  engine.tick(s,{fire:i%5===1,skill:i%24===0,x:d>76?x/d:0,y:d>76?y/d:0})
  closest=Math.min(closest,s.boss.hp)
 }
 assert(s.end&&Number.isFinite(closest)&&Number.isFinite(s.hero.hp))
 return {outcome:s.end,taken:s.stats.hitsTaken,remaining:closest/s.boss.max,seconds:s.elapsed}
}
const lion=[],thousand=[]
for(const m of myths.all){
 const body=natural(m)
 assert.equal(body.soul26,m.index)
 assert.equal(body.rings25,0)
 assert.equal(typeof body.proc,'function')
 for(const mode of ['solo','party','stress']){
  const options=mode==='stress'?strong:mode==='party'?{allies:team(.68)}:{}
  const r=duel(body,21856,'rush',10,0,{...options,knack48:m.index%64})
  lion.push(r)
  assert.equal(r.outcome,'lost',JSON.stringify({mode,spirit:m.name,r}))
 }
 const r=duel(body,1000,'rush',8,0,{...strong,knack48:m.index%64})
 thousand.push(r)
}
for(const j of [0,4,40,121,129,131,144,156,157,158,176,207]){
 for(const variant of ['rush','shield','rubble','hunter','surge','mirror']){
  for(const diff of ['easy','normal','hard']){
   const body=natural(myths.all[j])
   const r=duel(body,24961,variant,10,0,{...strong,difficulty:diff,knack48:20,seed:85+j})
   lion.push(r);assert.equal(r.outcome,'lost',JSON.stringify({j,variant,diff,r}))
  }
 }
}
const summary=a=>({cases:a.length,wins:a.filter(v=>v.outcome==='won').length,lowestRemaining:Math.min(...a.map(v=>v.remaining)),meanTime:a.reduce((i,v)=>i+v.seconds,0)/a.length})
console.log('Lv.10 without rings, 21,856-year lion and 24,961-year variants',summary(lion))
console.log('Lv.8 and overpowered allies, 1000-year beast',summary(thousand))
assert.equal(summary(thousand).wins,0)
const hammer=natural(myths.all[157])
for(const [years,level,rings] of [[56,10,0],[1000,38,3],[21856,78,7]]){
 const result=duel(hammer,years,'rush',level,rings,{...strong,difficulty:'normal'})
 console.log('Hunt control',years,level,rings,result)
 assert.equal(result.outcome,'won')
}
const normal=engine.create({kind:'boss',difficulty:'easy',discipline:true})
assert(normal.practice&&!normal.veteran)
