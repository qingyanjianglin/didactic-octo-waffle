'use strict';
const assert=require('node:assert/strict');
const code=require('node:fs').readFileSync(process.argv[2]+'/play27.js','utf8');
const start=code.indexOf('const action22 =');
const engine=Function(code.slice(start,code.indexOf('\n})();',start)+6)+';return action22')();
const play=(s,n,input={})=>{for(let i=0;i<n;i++)engine.tick(s,input)};
assert(!engine.create({}).court53);
const hunt=(age,seed=111,variant='rush')=>engine.create({wildAge51:age,species53:5,variant,seed});
const young=hunt(17),ancient=hunt(100000);
assert.equal(young.species53,5);
assert.equal(young.court53.side,440);
assert.equal(engine.rays(young).length,3);
assert.equal(engine.rays(ancient).length,11);
assert(ancient.strength>young.strength);
function freeze(s){
 Object.assign(s.boss,{x:305,y:136,state:'stun',left:900,duration:900});
 Object.assign(s.hero,{x:490,y:136});
}
function shoot(s){
 s.shots.push({x:335,y:136,vx:600,vy:0,ttl:1.5,owner:0,radius:8,hit:0,damage:10,friendly:false,type:'wave'});
 play(s,24)
}
for(const seed of [111,112]){
 const s=hunt(17,seed);freeze(s);
 const hp=s.hero.hp,f=s.cover53[0];
 assert.equal(f.wood,seed===112);
 for(let j=1;j<=3;j++){
   assert.equal(engine.clip(s,s.boss,s.hero,3).blocked53.cover,f);
   shoot(s);assert.equal(f.fracture,j);assert.equal(s.hero.hp,hp);
   assert.equal(f.gone,j===3)
 }
 assert.equal(engine.clip(s,s.boss,s.hero,3),s.hero);
 shoot(s);assert(s.hero.hp<hp);
 const rush=hunt(64,seed);freeze(rush);
 Object.assign(rush.boss,{state:'stalk',left:0,range:900});
 play(rush,118);
 assert.equal(rush.cover53[0].fracture,1);assert.equal(rush.hero.hp,hp);
 assert(rush.boss.x<345);
 const walk=hunt(53,seed);freeze(walk);
 for(let i=0;i<125;i++){
   play(walk,1,{x:-1});
   for(const o of walk.obstacles)assert(engine.distance(walk.hero,o)>=o.r+14.999)
 }
 play(walk,130,{x:0,y:1});assert.equal(walk.hero.y,456);
 play(walk,130,{x:-1});assert.equal(walk.hero.x,296)
}
freeze(ancient);shoot(ancient);
assert(ancient.cover53[0].gone);
assert.equal(ancient.hero.hp,100);
console.log('Forest arena passed: square movement, logs and rocks, charge and wave interception, debris clearance, cultivation tiers');
for(const variant of ['mirror','rubble','surge']){
 const lord=hunt(120000,111,variant);
 Object.assign(lord.boss,{index:2,state:'stalk',left:0,range:900});
 play(lord,1);
 assert.equal(lord.boss.attack,'fall');
 assert.equal(lord.boss.falls.length,9)
}
