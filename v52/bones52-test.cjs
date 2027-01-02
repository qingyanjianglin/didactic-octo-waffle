'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.argv[2],world=fs.readFileSync(dir+'/blood28.js','utf8'),battle=fs.readFileSync(dir+'/play27.js','utf8');
function between(s,a,b){
 const i=s.indexOf(a),j=s.indexOf(b,i);
 assert(i>=0&&j>i);
 return s.slice(i,j)
}
const src=fs.readFileSync(__dirname+'/bones52.js','utf8');
if(world.includes('const Bones52='))assert(world.includes(src.trim()),'Staged bones module differs from the source');
const B=Function(src+'\nreturn Bones52')();
const core=Function(between(battle,'const action22 =',"if(typeof module!=='undefined'&&module.exports)module.exports=action22;")+'return action22;')();
const names=['苔角鹿','灰爪狸','铁甲犀','青翎隼','碧鳞蛟','赤鬃狮','山关石猿','霜灯灵狐'];
const spawn=(uid,type=0,age=125)=>({uid,type,name:names[type],age,element:['木','暗','土','风','水','火','土','光'][type]});
const clone=x=>JSON.parse(JSON.stringify(x));
const d=B.fresh(),one=spawn('51:1');
assert(B.valid(d));
assert(B.drop(d,one));
assert.equal(B.drop(d,clone(one),true),'');
assert.equal(d.bag.length,1);
assert.equal(B.drop(d,{...one,uid:'bad',type:9},true),'');
assert(B.valid(clone(d)));
const bogus=clone(d);
bogus.bag.push(clone(d.bag[0]));
assert(!B.valid(bogus));
for(const [age,want] of [[17,.05],[999,.10],[1000,.18],[25900,.35],[100000,1]]){
 let n=0;
 for(let i=0;i<5000;i++){
  const src=spawn('encounter/'+i,i%8,age),a=clone(d);
  const event=B.drop(a,src);
  assert.equal(event,B.drop(clone(d),src));
  assert.equal(B.drop(a,src),'');
  if(event)n++
 }
 assert(Math.abs(n/5000-want)<.02)
}
let level=8,coins=1000,saves=0,page;
const ctx={s:{bones:d,rings:[one]},page:(title,sub,back)=>{
 page={title,sub,back,rows:[],add(label,click,info){let row={label,click,info};this.rows.push(row);return row}};
 return page
},home(){},save(){saves++;assert(B.valid(clone(d)))},money:()=>coins,level:()=>level,cash:n=>{coins+=n}};
const click=match=>{const row=page.rows.find(b=>b.label.includes(match));assert(row&&!row.disabled,match);row.click()};
B.open(ctx,one.uid);assert.equal(page.title,B.name(d.bag[0]));assert.equal(page.back,ctx.home);
B.open(ctx);click('待吸收');click(one.name);assert(page.sub.includes('同源'));click('吸收魂骨');
assert.equal(d.bag.length,0);assert.equal(saves,1);assert.equal(coins,1000);assert.equal(d.worn.filter(Boolean).length,1);
assert(page.sub.includes('已吸收'));
click('搭配');assert(page.sub.includes('同根同源'));
const equipped=d.worn.find(Boolean);
B.open(ctx,one.uid);assert.equal(page.title,B.name(equipped));assert(page.sub.includes('已吸收'));
assert(!B.sell(ctx,equipped).includes('已售出'));
assert.deepEqual(B.mods(d,[one]).links,[1]);
assert.deepEqual(B.mods(d,[{...one,uid:'another'}]).links,[]);
for(let k=1;k<=180;k++)B.drop(d,spawn('parcel:'+k,k%8,1100),true);
assert.equal(new Set(d.bag.map(b=>b.slot)).size,7);
const b=d.bag.find(b=>b.slot===equipped.slot&&b.type!==equipped.type);
assert(B.equip(ctx,b).includes('10 级'));
level=10;coins=0;assert(B.equip(ctx,b).includes('铢'));
coins=1000;assert(B.equip(ctx,b).includes('已吸收'));assert.equal(coins,956);
assert(!d.bag.includes(equipped));assert(!d.worn.includes(equipped));assert(!B.drop(d,one,true));
assert(!B.find(d,one.uid));
const next=d.bag.find(b=>b.slot===equipped.slot);
assert(B.equip(ctx,next).includes('20 级'));level=20;
assert(B.equip(ctx,next).includes('已吸收'));
const sell=d.bag.at(-1),cash=coins+B.price(sell);
B.open(ctx);click('待吸收');click(B.name(sell));click('出售');click('卖给收购商');
assert.equal(coins,cash);
B.sell(ctx,sell);assert.equal(coins,cash);
assert(!B.find(d,sell.uid));
assert.equal(B.drop(d,sell,true),'');assert(B.valid(d));
level=99;
const finalSlot=d.bag.filter(x=>x.slot===next.slot);
B.open(ctx,finalSlot[0].uid);click('换骨');assert(page.sub.includes('终身固定'));
click('换上');assert(B.equip(ctx,finalSlot[1]).includes('终身固定'));
function fixture(types){
 const bones=B.fresh();
 types.forEach((k,slot)=>{
  const b={...spawn('part-'+slot,k,3800),slot};
  bones.trace.push(b.uid);bones.worn[slot]=b
 });
 assert(B.valid(bones));return bones
}
const all=fixture([0,0,2,6,3,5,4]),rings=[all.worn[1]],m=B.mods(all,rings);
assert.equal(B.sets(m).length,5);assert.deepEqual(m.aligned,['木','土']);assert.deepEqual(m.pairs,['苔角鹿']);
assert(m.gale&&m.spring);assert(B.name(all.worn[6]).includes('外附'));
const cfg={hp:100,energy:24,power:1,cooldown:1,reach:1,defense:0,style:'break',variant:'rush',proc:(s,b,n)=>n+5,procEveryHit:true};
B.apply(all,rings,cfg);
assert.equal(cfg.hp,100+m.hp);assert.equal(cfg.defense,m.defense);assert.equal(cfg.power,1+m.power);
assert.equal(cfg.reach,1+m.reach);assert.equal(cfg.cooldown,1+m.cooldown);assert.equal(cfg.energy,24+m.energy);
const sample=()=>({elapsed:0,hero:{hp:80,max:100,energy:20,skill:3}}),target={},a=sample();
const close=(x,y)=>assert(Math.abs(x-y)<1e-6,[x,y].join(' vs '));
close(cfg.proc(a,target,95,'skill'),112);
assert.equal(a.hero.energy,28);assert.equal(a.hero.hp,86);assert.equal(target.slow,2.5);
a.elapsed=1;close(cfg.proc(a,target,95,'skill'),100);assert.equal(a.hero.energy,28);
a.elapsed=6;close(cfg.proc(a,target,95,'skill'),112);assert.equal(a.hero.energy,36);
a.elapsed=10;a.hero.hp=40;close(cfg.proc(a,target,95,'heavy'),140);
assert.equal(a.hero.hp,56);assert.equal(target.armor,5);assert.equal(a.hero.shield,1.5);
close(cfg.proc(a,target,95,'basic'),108);close(a.hero.skill,2.4);
const mini=B.apply(fixture([1,7]),[],{}),p=sample();
close(mini.proc(p,target,100,'basic'),126);mini.proc(p,target,100,'skill');assert.equal(p.hero.energy,27);
const live=core.create({...cfg,enemyHp:800,energy:80});
for(let t=0;t<300&&!live.end;t++)core.tick(live,{x:live.hero.x<live.boss.x-60?1:0,fire:t%5===1,skill:t%35===0});
assert(live.bone52&&live.stats.playerHits>0);
console.log('Soul bones OK. Seven slots, eight skills, five links, 25000 drop samples, selling, locking, UI, save validation and combat.')
