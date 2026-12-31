'use strict';
const src=require('fs').readFileSync(__dirname+'/work47/Tools/journey36.cjs','utf-8').split('\nboot();')[0].replace("path.resolve(__dirname,'..')","path.resolve(__dirname,'work47')");
eval(src+'\n('+case45.toString()+')()');
function case45(){
 const oldQuery=El.prototype.querySelectorAll;
 El.prototype.querySelectorAll=function(s){
  return this.className==='rename18'&&s==='button'?(this.formButtons??=[new El('button'),new El('button'),new El('button')]):oldQuery.apply(this,arguments)
 };
 El.prototype.focus=El.prototype.blur=El.prototype.select=function(){};
 const act=k=>{
  const root=overlay.firstElementChild;
  assert(root&&root.onclick,k+' no event');
  const btn={dataset:{act:k},isConnected:true,disabled:false};
  root.onclick({target:{closest:()=>btn}})
 };
 function start(){
  boot();env.HTMLElement=El;
  Object.defineProperty(overlay,'innerHTML',{set(text){
   if(/^<section class="start16"/.test(text)){
    const node=new El('section');node.innerHTML=text;
    this.replaceChildren(node)
   }
  }});
  press(titleButton('开始旅程'));
  assert.equal(run('state'),null);
  assert(overlay.firstElementChild.innerHTML.includes('确认武魂'));
  assert(overlay.firstElementChild.innerHTML.includes('剩余 15 / 30'));
  act('start');assert.equal(run('state'),null);act('back');
  act('even');
 }
 function search(name){
  act('book');const root=overlay.firstElementChild;
  const field=root.querySelector('input');field.value=name;field.oninput();
  assert(root.querySelector('article').innerHTML.includes(name),name+' search failed');
  act('confirm');
  assert(overlay.firstElementChild.innerHTML.includes('<strong>'+name+'</strong>'));
 }
 const v45=scripts.slice();
 for(let i=0;i<scripts.length;i++)scripts[i]=fs.readFileSync('../source/Game/'+['ring29','blood28','play27'][i]+'.js','utf8');
 boot();press(titleButton('开始旅程'));step(2);check(0);
 const legacy=JSON.stringify([state().birth,state().coins,state().years.offset,state().clue]);
 v45.forEach((s,i)=>scripts[i]=s);
 boot();press(titleButton('继续上次进度'));step(2);check(0);
 assert.equal(JSON.stringify([state().birth,state().coins,state().years.offset,state().clue]),legacy);
 console.log('V44 to V45 save OK');
 start();
 const prior=run('JSON.stringify(db.slots.same)'),sheet=overlay.firstElementChild;
 act('name');
 let card=overlay.children.at(-1),field=card.querySelector('input');
 assert(sheet.inert);assert.equal(field.value,'沈砚');
 field.value='<img>';card.onsubmit({preventDefault:noop});assert(sheet.inert);assert(card.isConnected);
 field.value='123456';card.onsubmit({preventDefault:noop});assert(sheet.inert);
 field.onkeydown({key:'Escape',isComposing:true});assert(sheet.inert);
 field.onkeydown({key:'Escape'});assert(!sheet.inert);assert(!card.isConnected);
 act('name');card=overlay.children.at(-1);card.formButtons[1].onclick();card.formButtons[0].onclick();
 assert(!sheet.inert);assert(!card.isConnected);
 act('name');card=overlay.children.at(-1);card.querySelector('input').value='江云45甲';card.onsubmit({preventDefault:noop});
 assert(!sheet.inert);assert(!card.isConnected);assert(overlay.firstElementChild.innerHTML.includes('江云45甲'));
 act('book');act('back');assert(overlay.firstElementChild.innerHTML.includes('江云45甲'));
 act('back');assert.equal(run('mode'),'title');assert.equal(run('JSON.stringify(db.slots.same)'),prior);
 console.log('name input, invalid name / IME, modal, cancel, book, return to title OK');
 start();const spirits=run('myths.all.map(m=>[m.id,m.name,m.shelf29??m.family])');
 console.log('spirits',spirits.length,new Set(spirits.map(x=>x[2])).size,'max length',Math.max(...spirits.map(x=>x[1].length)));
 const trial=run("(()=>{const p=JSON.parse(JSON.stringify(db.slots.same.auto));for(const m of myths.all){p.birth.spirit=m.id;p.weapon=characterOrigins.lookup(m.id).base;delete p.build22;const c=build22.config(p);if(!validSave(p,'same')||c.spiritId!==m.id||c.soul26!==m.index) return m.id}return 'ok'})()");
 assert.equal(trial,'ok'); console.log('all weapons valid save and battle mapping');
 for(const [id,name,cat] of spirits){
  act('book');const node=overlay.firstElementChild;
  act('group/'+cat);
  assert(node.querySelector('article').innerHTML.includes('soul/'+id),name+' missing');
  act('soul/'+id);act('confirm');
  assert(overlay.firstElementChild.innerHTML.includes('<strong>'+name+'</strong>'),id);
 }
 console.log('book -> select, all entries OK');
 let ref;
 for(let i=0;i<16;i++){
  const age=6+i%6;
  if(i>0)start();
  const old=run('JSON.stringify(db.slots.same.auto)');
  act('age/'+age);act('tab/'+Math.floor(i/8));act('gift/'+i);
  act('book');act('back');
  search('铁匠锤');
  assert.equal(run('state'),null);
  act('start');step(2);check(0);
  const p=state();
  if(i>0)assert.equal(run('JSON.stringify(db.slots.same.undo)'),old,'undo save');
  assert.equal(p.birth.knack,i);assert.equal(run('years.age()'),age);assert.equal(p.day,1);assert.equal(p.birth.spirit,'plain29-2');
  assert.equal(run('myths.current().name'),'铁匠锤'); assert.equal(run('characterOrigins.valid(state)'),true);
  choose('武魂');
  const labels=current().filter(el=>el.className==='spirit32').map(n=>n.textContent);
  assert(labels.some(n=>n.includes(age+' 岁')&&n.includes(run('narrative22.gifts[state.birth.knack][0]'))),labels.join(','));
  run("arena22.open=(cfg,fn)=>{globalThis.request={cfg,fn}}");
  choose('试招');
  const c=env.request.cfg;
  const battle=run('action22.create(request.cfg)');
  assert(battle.hero.hp>0);

  assert.equal(c.spiritId,p.birth.spirit);
  if(!i)ref=c;
  switch(i){
   case 0:assert(p.clue>=1);break;
   case 1:assert(p.front.fame>=1);break;
   case 2:assert.equal(p.years.lessons[0],1);break;
   case 3:assert(p.front.essence>=1);break;
   case 4:assert(p.friends.includes('yin'));break;
   case 5:assert(p.friends.includes('qiu'));break;
   case 6:assert(p.friends.includes('lu'));break;
   case 7:assert.equal(p.coins,18);break;
   case 8:assert(c.power>ref.power&&c.hp===ref.hp-10);break;
   case 9:assert(c.hp===ref.hp+15&&c.power<ref.power);break;
   case 10:assert(c.defense>ref.defense&&c.energy===ref.energy-12);break;
   case 11:assert(c.energy===ref.energy+16&&c.hp===ref.hp-8);break;
   case 12:assert(c.reach>ref.reach&&c.power<ref.power);break;
   case 13:assert(c.reach<ref.reach&&c.power>ref.power);break;
   case 14:assert(c.cooldown<ref.cooldown&&c.energy===ref.energy-10);break;
   case 15:assert(c.cooldown>ref.cooldown&&c.hp===ref.hp+14);break;
  }
  const before=JSON.stringify([p.clue,p.coins,p.front.fame,p.front.essence,p.birth,p.years.offset]);
  boot();press(titleButton('继续上次进度'));step(2);check(0);
  const after=state();
  assert.equal(JSON.stringify([after.clue,after.coins,after.front.fame,after.front.essence,after.birth,after.years.offset]),before);
  console.log('OK',i,age,c.spirit,c.hp,c.energy,c.power);
 }
 start();const snap=run('JSON.stringify(db.slots.same)');
 act('age/10');act('tab/0');act('gift/1');act('back');
 assert.equal(run('JSON.stringify(db.slots.same)'),snap);
 console.log('cancel kept existing saves');
 start();act('age/10');act('gift/7');search('铁匠锤');act('start');step(2);check(0);
 choose('武魂');choose('换武魂');const input=overlay.firstElementChild.querySelector('input');input.value='竹笛';input.oninput();act('confirm');step(2);check(0);
 assert.equal(run('myths.current().name'),'竹笛');
 boot();press(titleButton('继续上次进度'));step(2);check(0);
 assert.equal(run('myths.current().name'),'竹笛');assert.equal(state().coins,18);
 assert.equal(run('years.age()'),10);assert.equal(run('years.age(13)'),11);
 console.log('before first ring, switched weapon + resume + birthday OK');
 const old46=saved['wutong-world-bell25-v46'];saved['wutong-world-bell25-v45']=old46;
 delete saved['wutong-world-bell25-v46'];boot();press(titleButton('继续上次进度'));step(2);check(0);
 assert.equal(run('myths.current().name'),'竹笛');
 start();search('铁匠锤');act('clear');act('start');assert.equal(run('state'),null);act('even');
 act('age/11');act('minus/2');act('minus/2');act('minus/3');act('minus/3');act('minus/3');
 act('plus/0');act('plus/1');act('plus/4');act('plus/4');act('plus/4');act('tab/1');act('gift/9');search('蓝电霸王龙');act('start');step(2);check(0);
 assert.deepEqual(Array.from(state().birth.stats),[7,7,4,3,9]);assert.equal(state().birth.gift,9);
 assert.equal(run('years.age()'),11);assert.equal(run('myths.current().name'),'蓝电霸王龙');
 choose('武魂');choose('人物详情');const sheet46=ui('actual46').children.map(x=>x.children[0].textContent);
 choose('返回');run("arena22.open=(cfg,fn)=>{globalThis.request={cfg,fn}}");choose('试招');
 const cfg=env.request.cfg;
 assert.equal(cfg.hp,126);assert.equal(cfg.energy,77);assert.equal(cfg.reach,.988);
 assert.deepEqual(sheet46.slice(0,2),['126','77']);
 assert.equal(saved['wutong-world-bell25-v45'],old46);
 boot();press(titleButton('继续上次进度'));step(2);check(0);assert.equal(run('myths.current().name'),'蓝电霸王龙');
 assert.deepEqual(Array.from(state().birth.stats),[7,7,4,3,9]);
 console.log('OK V45 import copy intact, UI stats/trait/age, profile, dragon equipment, battle, persistence',sheet46);
}
