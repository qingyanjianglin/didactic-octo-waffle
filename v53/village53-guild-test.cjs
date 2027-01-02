'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const text=process.argv[2]?fs.readFileSync(process.argv[2]+'/blood28.js','utf8'):fs.readFileSync(__dirname+'/../v52/guild52.js','utf8');
const start=text.indexOf('const Guild52='),end=text.indexOf('// End Guild52',start);
assert(start>=0&&end>start);
const G=Function(text.slice(start,end)+'return Guild52')();
const clone=o=>JSON.parse(JSON.stringify(o));
function kiosk(amount=10,day=0,guild=0){
 let page,coins=amount,saved=0;
 const s={guild:G.fresh()},path={guild,honor:0,jobs:0,rank:0};
 const ctx={s,path,visit53:i=>{assert([1,2,3].includes(i));path.guild=s.guild.member=i;G.open(ctx,'sect')},day:()=>day,money:()=>coins,cash:n=>{coins+=n;assert(coins>=0)},save:()=>{assert(G.valid(clone(s.guild)),JSON.stringify(s.guild));saved++},page:(title,desc,back)=>{
    page={title,desc,back,buttons:[],add:(label,run,info)=>{const btn={label,run,info};page.buttons.push(btn);return btn}};
    return page
  },home:()=>{},close:()=>{}};
 const find=pattern=>page.buttons.find(b=>pattern.test(b.label));
 function hit(pattern){const btn=find(pattern);assert(btn,pattern+' '+JSON.stringify(page));btn.run();return btn.run}
 return {get g(){return s.guild},path,find,hit,coins:ctx.money,page:()=>page,saved:()=>saved,reload:()=>{s.guild=clone(s.guild)},open:t=>G.open(ctx,t),setDay:n=>day=n}
}
assert(G.valid(G.fresh()));
for(const bad of [{job:null},{day:null},{marks:['bad']},{hire:5},{stock:0,dart:10},{stock:1<<5,weapon:10},{books:[{day:0,prices:[99,10,10]},null]},{job:0,paid:true}])assert(!G.valid({...G.fresh(),...bad}));
const user=kiosk();
user.open();user.hit(/拜师/);assert(!user.find(/拜入/));user.hit(/寻访焚江/);user.hit(/接下.*炭窑/);
const beast={uid:'a1',name:'苔角鹿',type:0,age:48,element:'木'};
assert.equal(G.kill(user.g,{...beast,age:100}),'');assert.match(G.kill(user.g,beast),/领赏/);
assert.equal(G.kill(user.g,beast),'');
user.reload();user.open('sect');
const again=user.hit(/交差/);again();
assert.equal(user.coins(),16);assert.equal(user.path.honor,3);assert.equal(user.path.jobs,1);
assert(!user.find(/接下/));
user.hit(/换取赤羽镖/);assert.equal(user.path.honor,0);assert.equal(user.g.dart,11);
user.hit(/辞别/);user.hit(/意已决/);user.hit(/玄岳宗/);
assert(!user.find(/接下/));assert.equal(user.g.dart,11);
user.setDay(1);user.open('sect');user.hit(/接下.*护送/);
assert.match(G.kill(user.g,beast),/1\/2/);assert.equal(G.kill(user.g,beast),'');
user.setDay(2);user.reload();user.open('sect');assert.match(G.kill(user.g,{...beast,uid:'a2'}),/2\/2/);
user.open('sect');user.hit(/交差/);user.hit(/换取裂甲梭/);assert.equal(user.g.dart,11);assert.equal(user.path.honor,2);
user.hit(/兵器囊/);user.hit(/佩上裂/);assert.equal(user.g.dart,12);
user.hit(/去兵器铺/);user.hit(/买入青藤刀/);assert.equal(user.g.weapon,1);
assert(!user.find(/卖出裂甲/));assert(!user.find(/卖出赤羽镖/));
const c={proc:(_s,_b,r)=>r+2,procEveryHit:true,power:2},st={stats:{playerHits:4},hero:{energy:95}},b={};
G.apply(user.g,c);assert.equal(c.power,2.1);assert(c.procEveryHit);
assert.equal(c.proc(st,b,5,'basic'),21);assert.equal(b.armor,2);
st.stats.playerHits++;assert.equal(c.proc(st,b,5,'basic'),7);
const sell=user.hit(/卖出青藤刀/);sell();assert.equal(user.g.weapon,0);assert.equal(user.coins(),25);
const known=kiosk(10,0,3);known.open('sect');known.hit(/接下.*药田/);G.kill(known.g,beast);
known.open('sect');known.hit(/交差/);known.hit(/换取凝露针/);
const d=G.apply(known.g,{});st.stats.playerHits=4;assert.equal(d.proc(st,b,5,'skill'),14);assert.equal(st.hero.energy,100);
const h=kiosk(10);h.open('hire');h.hit(/雇请林望川/);assert.equal(G.contract(h.g),null);assert.equal(h.coins(),10);
h.hit(/雇请柳絮/);h.reload();h.open('hire');assert.equal(h.coins(),2);assert.equal(G.contract(h.g).maxAge,600);
const refund=h.hit(/解约/);refund();assert.equal(h.coins(),10);h.hit(/雇请柳絮/);assert.equal(G.use(h.g).level,24);assert.equal(G.use(h.g),null);
const senior=kiosk(86);senior.open('hire');senior.hit(/雇请林望川/);assert(G.use(senior.g).maxAge>=20000);assert.equal(senior.coins(),0);
const a=kiosk(5000,0,1);
a.open('auction');a.hit(/月渡/);a.hit(/流霞双刀/);const first=a.hit(/出价 9 /);
assert.equal(a.coins(),5000);assert.equal(a.g.books[0].prices[0],10);first();assert.equal(a.g.books[0].prices[0],10);
a.reload();a.open('auction');a.hit(/月渡/);a.hit(/流霞双刀.*10/);
let steps=0;while(a.find(/出价/)){a.hit(/出价/);assert(++steps<=6)}
assert.equal(a.coins(),4985);assert.equal(a.g.weapon,4);assert.equal(a.g.books[0].prices[0],-1);
a.hit(/听潮戟/);a.hit(/我让了/);assert.equal(a.g.books[0].prices[1],-2);
a.open('trade');a.hit(/卖出流霞/);a.open('auction');a.hit(/月渡/);a.hit(/流霞双刀/);assert(!a.find(/出价/));
a.open('auction');a.hit(/内拍/);a.hit(/铜雀弩/);assert.equal(a.g.books[1].prices[0],0);a.hit(/出价/);assert.equal(a.g.books[0].prices[0],-1);
a.setDay(1);a.open('auction');a.hit(/月渡/);assert.match(a.page().desc,/再过 2 天/);assert(!a.find(/出价/));
a.setDay(2);a.open('auction');a.hit(/内拍/);assert(a.find(/夜雨连弩/));
a.setDay(3);a.open('auction');a.hit(/月渡/);assert(a.find(/雁翎针匣/));
a.setDay(299);a.open('auction');a.setDay(0);a.open('auction');a.hit(/月渡/);assert(a.find(/流霞双刀.*起拍/));
let bids=0,completed=0;
for(let day=0;day<300;day++)for(let i=0;i<2;i++){
 if(day%(i?2:3))continue;
 const k=kiosk(2000,day,2);k.open('auction');k.hit(i?/内拍/:/月渡/);
 for(let j=0;j<3;j++){
  const ask=Number(k.page().buttons[j].label.match(/起拍 (\d+)/)[1]);
  const initial=k.coins();k.page().buttons[j].run();let steps=0;
  while(k.find(/出价/)){k.hit(/出价/);bids++;assert(++steps<=6)}
  assert(initial-k.coins()>=ask);assert.equal(k.g.books[i].prices[j],-1);completed++
 }
}
assert.equal(completed,750);
if(process.argv[2]){
 const js=fs.readFileSync(process.argv[2]+'/play27.js','utf8');
 const i=js.indexOf('const action22 ='),j=js.indexOf("if(typeof module!=='undefined'&&module.exports)module.exports=action22;",i);
 assert(i>=0&&j>i);
 const core=Function(js.slice(i,j)+'return action22')();
 for(const [n,every] of [4,3,4,4,3,5,4].entries()){
  const d=G.fresh();d.weapon=4;d.dart=10+n;d.stock=(1<<d.weapon)|(1<<d.dart);
  const combat=core.create(G.apply(d,{style:'break',kind:'normal',variant:'rush',power:1.1,difficulty:'easy',hp:130,enemyHp:2200,energy:78}));
  for(let k=0;k<1600&&!combat.end;k++){
   const dx=combat.boss.x-combat.hero.x,dy=combat.boss.y-combat.hero.y,r=Math.hypot(dx,dy);
   core.tick(combat,{fire:k%6===0,skill:k%80===0,x:r>72?dx/r:0,y:r>72?dy/r:0})
  }
  assert(combat.stats.darts52>0);
  assert.equal(combat.stats.darts52,Math.floor(combat.stats.playerHits/every))
 }
}
console.log('Guild52 passed: membership, daily claims, equipment and chained darts, hiring, market resale, two bidding calendars and saves.',{bids,completed});
