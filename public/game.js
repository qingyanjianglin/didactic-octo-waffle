'use strict';
const $=selector=>document.querySelector(selector);
const canvas=$('#world'),ctx=canvas.getContext('2d'),overlay=$('#overlay'),party=$('#party');
const weapons={
  vine:{name:'通天建木',skill:'缚神',note:'缚住敌人，挡住本回合攻击。'},
  blade:{name:'大荒镇岳锤',skill:'叩山',note:'单次造成 17 点伤害。'}
};
const beasts={
  deer:{name:'苔角鹿',ring:'百年苔角鹿',skill:'回春印',note:'回复 15 生命，反击 9 点。'},
  cat:{name:'灰爪狸',ring:'百年灰爪狸',skill:'影步',note:'造成 13 点伤害，避开当回合攻击。'}
};
const mapLayouts={
  village:[[9,4],[4,8],[14,7],[15,3]],forest:[[9,3],[5,7],[14,3],[10,9]],
  crossing:[[5,8],[4,3],[15,8],[13,3]],notting:[[5,8],[4,3],[15,8],[13,3]],
  cupCity:[[5,8],[15,3],[10,6],[6,3]]
};
const maps={gorge:gorgeMap};
for(const [zone,coords] of Object.entries(mapLayouts)){
  maps[zone]={name:regionNames[zone],points:coords.map(([x,y],i)=>({
    id:String(i),x,y,name:places[zone][i],color:['#f7d490','#a5d9cf','#f8d2aa','#c3cced'][i]
  }))};
}
const dbImages={};
let state=null,mode='title',battle=null,pendingReward=null,walking=null,viewingMap=false;
let hitTargets=[],message='',db=loadArchive();
for(const [name,path] of Object.entries({academy:'academy.webp',gorge:'gorge.webp',arena:'arena.webp',valley:'valley.webp'})){
  const img=new Image();dbImages[name]=img;
  img.onload=()=>{if(state&&!viewingMap&&mode==='explore'&&!walking)draw()};
  img.src=path;
}
function syncMode(){
  document.body.dataset.mode=mode;
  const locked=mode!=='explore';
  if(mode!=='roam')roam.stop();if(locked)opening.stop();
  if(walking&&locked){walking.cancel();walking=null}
  for(const area of document.querySelectorAll('header,.explore')){
    area.inert=locked;
    if(locked)area.setAttribute('aria-hidden','true');else area.removeAttribute('aria-hidden');
  }
}
function prompt(heading,body,options,extra='',type=''){
  syncMode();overlay.hidden=false;
  gameSound.scene(mode==='battle'||type.includes('leagueDuel')?'battle':'explore');
  overlay.innerHTML='<article class="card '+type+'"><div class="copy"><h2></h2><div class="extra"></div><p></p></div><div class="choices"></div></article>';
  $('.card h2').textContent=heading;
  const paragraph=$('.card p');
  paragraph.textContent=body;
  if(typeof document.getElementById==='function'&&typeof body==='string'&&body.length>110&&mode!=='battle'&&!type.includes('Duel')&&!/存档|结局|战报|纪事|来信|授权|备份/.test(heading)){
    const end=body.slice(0,84).search(/[。！？\n]/);
    const short=body.slice(0,end>=18?end+1:70)+'…';
    const more=document.createElement('button');more.className='detail18';more.type='button';
    let expanded=false;
    const toggle=()=>{paragraph.textContent=expanded?body:short;more.textContent=expanded?'收起':'查看全文';more.setAttribute('aria-expanded',String(expanded));paragraph.append(more)};
    more.onclick=()=>{expanded=!expanded;toggle()};toggle()
  }
  $('.extra').innerHTML=extra;
  options.forEach(([label,action,disabled],i)=>{
    const button=document.createElement('button');
    button.textContent=label;
    if(i===0)button.className='primary';
    button.disabled=!!disabled;
    button.dataset.blocked=disabled?'yes':'no';
    button.onclick=()=>{if(button.isConnected&&!button.disabled)action()};
    $('.choices').append(button);
  });
  overlay.scrollTop=0;
}
function dialog(heading,body,options=[['继续探索',explore]],extra='',visual=null){
  if(state&&!extra&&encounter.dialog(heading,body,options,visual))return;
  if(!visual&&!extra&&state&&mode!=='front'&&mode!=='title'&&body&&body.length<=230)visual={art:'land'+state.zone,place:regionNames[state.zone]};
  mode=state?'dialog':'front';prompt(heading,body,options,extra,visual?'storyVisual':'');
  if(visual)characterOrigins.decorateDialogue(visual);
}
function explore(){
  if(state)state.inLeague=false;
  if(walking){walking.cancel();walking=null}
  mode='explore';overlay.hidden=true;gameSound.scene('explore',frontier.data().time===3?2:({star:1,sky:2,hall:1,gorge:2})[state.zone]||0);unlockRiverStory();writeCheckpoint();refresh();
}
function title(){
  state=null;battle=null;pendingReward=null;viewingMap=false;mode='title';
  const p=db.slots.same.auto;
  const options=[];
  if(loadError)options.push(['找回存档',recover18]);
  if(p)options.push(['继续上次进度',()=>resume('same',true)]);
  options.push(['创建角色',characterOrigins.create],['武魂图鉴',()=>myths.book(null,null,title)]);
  if(!loadError)options.push(['恢复存档',recoveryMenu]);
  options.push(['设置',()=>bridge22.menu(title)]);
  const subtitle=p?'上次进度 · '+describe(p):'六岁那年，觉醒石在你手里亮了。';
  prompt('大陆神途',loadError?'部分进度无法读取。请先找回存档，当前暂不自动保存。':subtitle,options,'','titleCard');
  square18(p);
}
function eraPicker(){
  const list=['early','late'].filter(e=>db.slots[e].auto).map(e=>[eras[e],()=>resume(e)]);
  list.push(['返回',recoveryMenu]);
  dialog('旧版单独存档','这里可以接着玩旧版留下的独立存档。新版在同一条主线里接这两个任务。',list);
}
function chooseEra(e){
  const old=db.slots[e].auto;
  if(!old)return start(e);
  dialog(eras[e],describe(old),[
    ['继续这个故事',()=>resume(e)],['从头重玩',()=>dialog('确认从头重玩？','原来的自动进度会放入撤销位，手动存档会保留。',[['确认重玩',()=>start(e)],['返回',recoveryMenu]])],
    ['返回',recoveryMenu]
  ]);
}
function start(e,prepared=null,born=false){
  const slot=db.slots[e];
  if(slot.auto)slot.undo=clone(slot.auto);
  state=prepared||fresh(e,db);db.active=e;ascent.init();frontier.init();years.init();if(e==='same'&&born)chronicle23.init();chronicle23.settle();championship.attach();battle=null;pendingReward=null;
  message=locationStory(state.zone);viewingMap=false;explore();
  if(born){if(state.childhood)return birth16.prologue();if(typeof document.getElementById==='function'&&characterOrigins.pending())opening.approach();return}
  if(prepared)return dialog('接续 · '+chapterLabel(),message+'\n依照你的选择建立了章节起点。',[['从这里出发',explore],['前往主线',()=>follow()]]);
  if(opening.active())return;
  const body=readText(scenes[state.node].body);
  dialog(eras[e],body+'\n\n你可以全程独行。结识伙伴后，随时从「同行」邀请或分开。',[
    ['先看世界，自己选路',openMap],['从这里开始',()=>follow()],['先挑武魂',()=>awaken(explore)]
  ]);
}
function resume(e,modern=false){
  const p=db.slots[e].auto;
  if(!p)return title();
  db.active=e;state=clone(p);ascent.init();frontier.init();years.init();if(e==='same')chronicle23.init();chronicle23.settle();championship.attach();viewingMap=false;
  battle=state.battle;pendingReward=state.pendingReward;
  delete state.battle;delete state.pendingReward;
  if(modern)state.boardPlay=true;
  if(!battle&&!pendingReward&&state.childhood?.stage===0)return birth16.prologue();
  message=locationStory(state.zone);
  if(state.front.trial)return skirmish.show();
  if(state.years.free&&!battle&&!pendingReward&&!state.inLeague)return roam.open();
  if(battle){mode='battle';if(battle.realtime22&&bridge22.live())return bridge22.challenge(battle);refresh();showFight();return}
  if(pendingReward){mode='dialog';refresh();return victory(pendingReward)}
  if(state.inLeague&&state.league)return championship.enter();
  explore();
}
function gameMenu(){
  writeCheckpoint();
  mode='dialog';prompt('旅程菜单',eras[state.era]+' · '+describe(state)+'\n'+(storageAvailable?'已自动保存。':saveWarn22||'无法自动保存，请先导出备份。')+'\n'+cacheMessage,[
    ['继续探索',explore],...(chronicle23.enabled()?[['大陆历程',()=>chronicle23.open(0)]]:[]),['战技与队伍',()=>build22.open(gameMenu)],['月照雷池',()=>moonPath22.open(gameMenu)],['歇脚处',()=>explore22.home(gameMenu)],['随身行囊',()=>pack22.open(gameMenu)],['游玩设置',()=>bridge22.menu(gameMenu)],['个人档案',frontier.profile],['衣橱',()=>appearance22.open(gameMenu)],['人生志向',vocations.hub],['难度与疗伤',years.clinic],['分支留档',branchMenu],['导出 / 导入',()=>archiveMenu(gameMenu)],
    ['返回游戏首页',title]
  ],'','menu22');
}
function recoveryMenu(){
  const options=[['导入 / 导出备份',()=>archiveMenu(recoveryMenu)],['按旧章节接续',rebuildMenu]];
  if(db.slots.same.auto)options.push(['从头重玩主线',()=>chooseEra('same')]);
  if(db.slots.early.auto||db.slots.late.auto)options.push(['旧版单独存档',eraPicker]);
  options.push(['返回',title]);
  dialog('恢复存档','有备份文件就直接导入。也可以选一个章节重新开始该章，原先的战斗记录和背包不会恢复。',options);
}
function rebuildMenu(){
  const list=[2,3,4,5,6,7].map((n)=>['第'+numerals[n]+'章 · '+sameTitles[n],()=>rebuild(n)]);
  list.push(['返回',recoveryMenu]);
  dialog('从哪里继续？','选刚要开始的章节。第六章已录取，请选第七章。',list);
}
function rebuild(n){
  const p=fresh('same',db);
  p.rank=n-1;p.legacy=true;p.node=({2:'ledger',3:'council',4:'pass',5:'cup',6:'offer',7:'newSchool'})[n];
  if(n>=4)p.gorge={ford:n>4,tower:false,target:null,ring:null,delivered:n>4,condition:n>4?'whole':null};
  const stages=[
    ['你的武魂',p,'weapon',{vine:weapons.vine.name,blade:weapons.blade.name}],
    ['第一魂环',p,'ring',{deer:'苔角鹿 · 回春印',cat:'灰爪狸 · 影步'}],
    ['推荐信的归属',p.flags,'origin',{academy:'自己入学',altruist:'让给阿岚',forest:'当巡林人'}]
  ];
  if(n>=3)stages.push(['雾溪的选择',p.flags,'evidence',{tide:'回音藤 · 水位线索',map:'蛇迹 · 旧图'}]);
  if(n>=4)stages.push(['当年的领队',p.flags,'captain',{self:'自己 · 首击强化',wang:'同舍学长 · 绳阵',dance:'同舍学姐 · 先手'}]);
  if(n>=5)stages.push(['第二魂环',p.gorge,'ring',{rhino:'岩背犀',falcon:'风纹隼'}],['药车的结果',p.gorge,'condition',{whole:'完好送达',damaged:'部分药箱损坏'}]);
  if(n>=6)stages.push(['赛场打法',p.flags,'style',{bind:'控场',strike:'主攻'}]);
  if(n>=7)stages.push(['录取结果',p.flags,'route',{shrek:'学院路线 · 照川书院',charter:'联训队路线 · 潮生联队',wild:'巡山人',free:'自由行客'}]);
  function ask(i){
    if(i===stages.length){
      if(n===7){p.node={shrek:'newSchool',charter:'newPort',wild:'newWild',free:'newFree'}[p.flags.route];p.flags.admission=routes[p.flags.route]}
      p.zone=n===2?({academy:'notting',altruist:'village',forest:'forest'})[p.flags.origin]:scenes[p.node].place;
      [p.x,p.y]=hubPoint[p.zone];p.log.push('按旧章接续 · '+chapterLabel(p));
      if(p.flags.origin==='altruist'){p.friends.push('lan');p.bond.lan=1}
      if(p.flags.evidence)p.clue=1;
      return dialog('确认接续',describe(p)+'\n'+weapons[p.weapon].name+' · '+beasts[p.ring].skill+(p.flags.route?' · '+routes[p.flags.route]:'')+'\n已有的同期自动进度将转入撤销位。',[['建立章节起点',()=>start('same',p)],['重新选择',rebuildMenu]]);
    }
    const [title,source,k,values]=stages[i];
    dialog(title,'第 '+(i+1)+' / '+stages.length+' 项',Object.entries(values).map(([v,label])=>[label,()=>{source[k]=v;ask(i+1)}]).concat([['返回章节选择',rebuildMenu]]));
  }
  ask(0);
}
function awaken(next,back=explore){
  myths.book(null,id=>{
    const w=characterOrigins.lookup(id);state.weapon=w.base;state.awakened=id;
    message='觉醒 · '+w.name;addLog(message);writeCheckpoint();next();
  },back);
}
function firstChapter(){
  if(characterOrigins.pending())return characterOrigins.encounter();
  if(!state.weapon)return awaken(()=>dialog('林中的第一道魂环','北林有两种魂兽，决定你此后的战斗方式。',[['进入金叶林',()=>{travelTo('forest');if(state.childhood?.stage!==2)hunt()}],['留村探索',explore]]));
  if(!state.ring)return hunt();
  dialog((characterOrigins.faction()?.contact||'纪师')+'的试炼',bridge22.live()?'木人会追着你挥拳。等它站稳再躲，绕到背后接上连击。准备好了吗？':'木人身上有两道封印。用一次魂环技，再用别的招式命中。前后都行，招架不算。',[['开始试炼',()=>fight('trial')],['稍后再来',explore]]);
}
function hunt(){
  if(state.childhood?.stage===2)return state.zone==='forest'?birth16.forest():travelTo('forest');
  if(characterOrigins.pending())return ascent.waitGate();
  if(state.weapon&&!state.ring&&ascent.level()<10&&state.childhood?.stage!==3)return ascent.hub();
  if(!state.weapon)return awaken(hunt);
  if(state.ring)return dialog('林间踪迹','你能从草叶上的痕迹分辨出魂兽的去向。',[['寻找药草',pickHerb],['返回',explore]]);
  if(state.childhood?.stage===3)return dialog('浅滩救援',bridge22.live()?'跟紧老师，避开红色预警，等它扑空后再出手。':'选择一条路，在老师的掩护下点亮两处阵眼。',[
    ['左路 · 苔角鹿 · 治疗',()=>fight('deer')],['右路 · 灰爪狸 · 闪避',()=>fight('cat')],['先去附近看看',explore]]);
  dialog('第一道魂环',bridge22.live()?'鹿角泛着暖光，狸影藏在树间。选择首环会改变可用的战法与被动。':'苔角鹿会在第二回合蓄势。灰爪狸第一回合就会扑来。\n不必招募伙伴，架势能减伤并恢复魂力。',[
    ['浅水滩 · 苔角鹿 · 治疗',()=>fight('deer')],['倒木坡 · 灰爪狸 · 闪避',()=>fight('cat')],
    ['先采药草',pickHerb],['回到林间',explore]
  ]);
}
function pickHerb(){state.herb=true;message='随身药草已备好，可回复 18 生命。';explore()}
const n=(x,y)=>{const k=Math.sin(x*18.37+y*51.73)*43758.5453;return k-Math.floor(k)};
const cell=40, oy=10, cols=20, rows=12;
function road(x,y){
  const trunk=x===9||x===10;
  if(state.zone==='notting')return (y>=5&&y<=7)||(x>=8&&x<=10)||(x===3&&y>=3&&y<=6)||(x===15&&y>=2&&y<=9);
  if(state.zone==='village')return trunk||(y===6&&x>=3&&x<=16)||(y===5&&x>=7&&x<=12);
  return trunk||(y===6&&x>=4&&x<=15)||(x>=4&&x<=6&&y>=3&&y<=7)||(x>=13&&x<=15&&y>=3&&y<=6);
}
function blocked(x,y){
  if(x<0||x>=cols||y<0||y>=rows)return true;
  if(state.zone==='gorge')return !gorgeGround.has(y*cols+x);
  if(road(x,y)||maps[state.zone].points.some(p=>p.x===x&&p.y===y))return false;
  if(state.zone==='notting')return (x>=1&&x<=4&&y<=2)||(x>=7&&x<=10&&y<=1)||(x>=12&&y>=10);
  if(state.zone==='village'&&y>=3&&y<=5&&((x>=2&&x<=4)||(x>=14&&x<=16)))return true;
  return (state.zone==='forest'||state.zone==='hunting')&&((x<=2)||(x===3&&y>=1&&y<=5)||(x>=17&&n(x,y)>.22)||n(x,y)>.83);
}
function ellipse(x,y,rx,ry,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();
}
function poly(points,fill){
  ctx.fillStyle=fill;ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();ctx.fill();
}
function tree(x,y,size,tone){
  ellipse(x+3,y+6,size*.86,size*.31,'#07180f63');
  ctx.fillStyle='#4c4730';ctx.fillRect(x-2,y-size/3,4,size/2);
  const gradient=ctx.createRadialGradient(x-size*.2,y-size*.95,1,x,y-size*.52,size);
  gradient.addColorStop(0,tone);gradient.addColorStop(1,'#18352b');
  ellipse(x,y-size*.55,size*.73,size*.72,gradient);
  ellipse(x-size*.38,y-size*.45,size*.38,size*.53,gradient);
  ellipse(x+size*.43,y-size*.47,size*.38,size*.50,gradient);
}
function house(gx,gy){
  const x=gx*cell,y=gy*cell+oy;
  ellipse(x+68,y+87,72,20,'#10231b80');
  ctx.fillStyle='#746952';ctx.fillRect(x+7,y+40,110,44);
  ctx.fillStyle='#3d3c2c';ctx.fillRect(x+46,y+54,24,30);
  ctx.fillStyle='#eac47b';ctx.fillRect(x+20,y+58,15,12);ctx.fillRect(x+83,y+58,15,12);
  poly([[x-3,y+48],[x+28,y+9],[x+104,y+9],[x+124,y+48]],'#45544a');
  poly([[x-3,y+48],[x+28,y+9],[x+57,y+2],[x+88,y+44]],'#586759');
  for(let i=0;i<6;i++){ctx.strokeStyle='#1f312e60';ctx.beginPath();ctx.moveTo(x+14+i*3,y+36-i*4);ctx.lineTo(x+114-i*2,y+36-i*4);ctx.stroke()}
}
function drawAcademy(){
  const stone=ctx.createLinearGradient(0,180,0,330);
  stone.addColorStop(0,'#97947a');stone.addColorStop(1,'#666e5f');
  ctx.fillStyle=stone;ctx.fillRect(0,205,800,89);
  for(let yy=211;yy<295;yy+=14)for(let xx=(yy%28?0:-26);xx<800;xx+=53){
    ctx.strokeStyle='#424f4845';ctx.strokeRect(xx,yy,52,14);
  }
  ctx.fillStyle='#828670';ctx.fillRect(353,60,86,360);
  house(1,.1);house(7,-.15);house(14,-.3);house(1,8.7);
  const water=ctx.createLinearGradient(430,344,780,490);
  water.addColorStop(0,'#52796e');water.addColorStop(1,'#234d51');
  poly([[538,369],[680,342],[800,300],[800,500],[450,500]],water);
  for(let i=0;i<36;i++){ctx.fillStyle='#9bbda455';ctx.fillRect(625+n(i,4)*176,374+n(i,3)*115,8+i%17,1)}
  poly([[550,401],[626,369],[635,381],[560,414]],'#a88c63');
  ellipse(432,254,73,32,'#ccb78a');ellipse(432,254,64,26,'#b39d75');
  for(const x of [169,239]){ctx.fillStyle='#777865';ctx.fillRect(x,293,13,66)}
  poly([[150,301],[172,283],[248,283],[269,301]],'#445c57');
  for(const [x,y] of [[55,145],[82,165],[564,130],[503,76],[303,341],[334,365]])tree(x,y,24,'#78916d');
}
function draw(){
  const town=['notting','crossing','cupCity'].includes(state.zone);
  const kind={notting:'academy',cupCity:'arena',gorge:'gorge'}[state.zone];
  const art=dbImages[kind],valley=dbImages.valley;
  if(!art?.naturalWidth&&(!valley.naturalWidth||kind))drawFallback(town);
  if(art?.naturalWidth)ctx.drawImage(art,0,0,800,500);
  drawOverlay(town,valley);
}
function drawFallback(town){
  const forest=['forest','hunting'].includes(state.zone);
  ctx.fillStyle=forest?'#243c2f':'#4b5b40';ctx.fillRect(0,0,800,500);
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const px=x*cell,py=y*cell+oy,r=n(x,y);
    ctx.fillStyle=road(x,y)?(forest?'#776d4e':'#9b8258'):(forest?'#365743':'#68764d');
    ctx.globalAlpha=.23+r*.24;ctx.fillRect(px,py,cell,cell);ctx.globalAlpha=1;
    for(let i=0;i<16;i++){
      const j=n(x+i*.28,y),k=n(x,y+i*.29);
      ctx.fillStyle=i%2?'#ebe1aa21':'#122f2249';
      ctx.fillRect(px+j*cell,py+k*cell,i%4+1,1.3);
    }
    if(forest&&x<=2){
      ctx.fillStyle='#315a57';ctx.fillRect(px,py,cell,cell);
      ctx.strokeStyle='#78a99d75';ctx.beginPath();ctx.moveTo(px+r*10,py+11);ctx.quadraticCurveTo(px+19,py+15,px+37,py+9);ctx.stroke();
    }
  }
  if(town){drawAcademy();}
  else if(!forest){house(2,3);house(14,3);ellipse(380,188,39,23,'#afa187');ellipse(380,185,24,15,'#766f59')}
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    if(road(x,y)||maps[state.zone].points.some(p=>p.x===x&&p.y===y))continue;
    if(!forest&&((x>=1&&x<=5)||(x>=13&&x<=17))&&y>=2&&y<=5)continue;
    if((forest&&x>=3&&blocked(x,y))||(!forest&&!town&&n(x,y)>.88))tree(x*cell+19,y*cell+oy+32,19+n(y,x)*12,forest?'#6b8761':'#9c9f62');
  }

}
function drawOverlay(town,valley){
  const crop={crossing:[.55,.53,.45,.47],forest:[0,0,.385,.42],village:[0,.54,.42,.46]}[state.zone];
  if(crop&&valley.naturalWidth){
    const w=valley.naturalWidth,h=valley.naturalHeight;
    ctx.drawImage(valley,w*crop[0],h*crop[1],w*crop[2],h*crop[3],0,0,800,500);
  }
  const land=state.zone==='village'?characterOrigins.faction()?.art||'village':state.zone;
  if(!['gorge','notting'].includes(land)){
   const key='field-'+land;
   if(!dbImages[key]){const img=dbImages[key]=new Image();img.onload=()=>{if(mode==='explore'&&!viewingMap&&!opening.active()&&!walking)draw()};img.src=key+'.webp'}
   if(dbImages[key].naturalWidth)ctx.drawImage(dbImages[key],0,0,800,500)
  }
  party.dataset.who=state.partner||'';
  const shade=ctx.createRadialGradient(400,240,120,400,240,480);
  shade.addColorStop(0,'#12231b00');shade.addColorStop(1,town||state.zone==='gorge'?'#0d1d1744':'#0d1d17b0');
  ctx.fillStyle=shade;ctx.fillRect(0,0,800,500);
  hitTargets=[];
  for(const p of maps[state.zone].points.concat(realm.marker())){

    const x=p.x*cell+20,y=p.y*cell+oy+20;
    ellipse(x,y+4,13,7,'#0b1b18af');
    poly([[x,y-13],[x+8,y-4],[x,y+5],[x-8,y-4]],p.color);
    hitTargets.push({...p,px:x,py:y});
  }
  const markers=document.querySelector('#markers');
  markers.replaceChildren();
  for(const p of hitTargets){
    const button=document.createElement('button');
    button.className='marker';button.disabled=Boolean(walking);
    if(goalMarkers().includes(p.id))button.classList.add('goal');
    const caption=document.createElement('span');
    caption.textContent=p.name;
    button.append(caption);
    button.style.setProperty('--tint',p.color);
    button.style.left=(p.px/8)+'%';
    button.style.top='clamp(23px,'+(p.py/5)+'%,calc(100% - 23px))';
    button.onclick=()=>{if(mode==='explore')travel(p,true)};
    markers.append(button);
  }
  party.classList.toggle('has-partner',Boolean(state.partner));
  placeParty(state.x,state.y);
}
function positionAt(x,y){
  const atMarker=hitTargets.some(p=>p.x===x&&p.y===y);
  const offset=atMarker?(y<8?9:-7):0;
  return {left:((x*cell+20)/8)+'%',top:'clamp(32px,'+((y*cell+oy+20)/5+offset)+'%,calc(100% - 8px))'};
}
function placeParty(x,y){
  Object.assign(party.style,positionAt(x,y));gait.rest();
}
function travel(p,activate){
  if(walking)return;
  if(blocked(p.x,p.y)&&!activate)return;
  const first=state.y*cols+state.x,goal=p.y*cols+p.x;
  const parents=new Map([[first,null]]),queue=[first];
  for(let i=0;i<queue.length&&!parents.has(goal);i++){
    const here=queue[i],x=here%cols,y=Math.floor(here/cols);
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const nx=x+dx,ny=y+dy,k=ny*cols+nx;
      if(!blocked(nx,ny)&&!parents.has(k)){parents.set(k,here);queue.push(k)}
    }
  }
  if(!parents.has(goal)){if(activate)visit(p.id);return}
  const arrive=()=>{
    walking=null;state.x=p.x;state.y=p.y;writeCheckpoint();refresh();
    if(activate)visit(p.id);
  };
  if(first===goal||typeof requestAnimationFrame!=='function'||matchMedia('(prefers-reduced-motion:reduce)').matches){arrive();return}
  const path=[];
  for(let k=goal;k!==null;k=parents.get(k))path.push([k%cols,Math.floor(k/cols)]);
  for(const marker of document.querySelectorAll('.marker'))marker.disabled=true;
  walking=gait.hike(path.reverse(),arrive);
}
function goalMarkers(){
  if(state.node==='pass'&&state.zone==='gorge')return gorgeGoal();
  if(state.zone==='forest'&&!state.ring)return ['1','2'];
  if(state.zone===mainRegion()&&state.node)return ['0'];
  return [];
}
function visit(id){
  if(id==='hidden')return realm.expedition();
  if(state.zone==='gorge'&&state.node==='pass')return gorgeVisit(id);
  const point=maps[state.zone].points.find(p=>p.id===id);
  if(!point)return explore();
  if(state.zone==='village'){
    if(id==='0'&&state.node==='dawn'&&(!state.weapon||state.ring))return firstChapter();
    if(id==='1')return state.weapon?training():awaken(explore);
    if(id==='3')return friendInfo('lan');
  }
  if(state.zone==='forest'){
    if(id==='1'||id==='2')return hunt();
    if(id==='3')return pickHerb();
  }
  if(state.zone==='notting'&&id==='3'||state.zone==='cupCity'&&id==='2')return practiceMenu();
  if(state.zone==='gorge'&&id==='station')return station();
  if(state.zone==='crossing'&&id==='1')return freightMenu();
  if(state.zone==='crossing'&&id==='2')return friendInfo('yin');
  const threadsHere=availableEvents(state.zone);
  const actions=threadsHere.map(t=>[t==='main'?'主线 · '+chapterTask():scenes[stageOf(t)].title,()=>follow(t)]);
  if(state.zone==='notting'&&id==='1')actions.unshift(['找秋白',()=>friendInfo('qiu')]);
  if(state.zone==='forest'&&id==='0')actions.unshift(['找鹿七',()=>friendInfo('lu')]);
  actions.push(['驿站与补给',station],['离开',explore]);
  dialog(point.name,locationStory(state.zone),actions);
}
function solo(b){
  return !state.partner||['spar','sparTang','bellTest'].includes(b.id)||b.scene==='cup'&&b.id==='flank'||b.scene==='examFree'||b.scene==='star'||b.id==='rower'&&b.scene==='dock';
}
function foeInfo(id){return gorgeFoes[id]||combatants[id]}
function fight(id,details={}){
  if(bridge22.playing())return;
  if(['deer','cat','rhino','falcon'].includes(id)&&characterOrigins.pending())return ascent.waitGate(details.kind==='leagueHunt'?championship.map:explore);
  if((id==='deer'||id==='cat')&&state.weapon&&!state.ring){
    if(state.childhood?.stage===2)return hunt();
    if(ascent.level()<10&&state.childhood?.stage!==3){state.inLeague=false;return ascent.hub()}
    if(state.birth)details.openingTactics=true;
  }
  if(!state.weapon)return awaken(()=>fight(id,details));
  const info=foeInfo(id);
  const heroMax=62+state.traits.health*6+(state.gorge?.ring?20:state.ring?8:0)+(state.rep.wild>=3?5:0)+(state.birth?.talent==='grit'?9:0);
  battle={kind:'field',...details,id,max:info.hp,hp:info.hp,heroMax,hero:heroMax,turn:1,sp:3,usedRing:false,
    partnerReady:1,formationReady:1,lead:'观察下一招，架势可恢复魂力。'};
  if(battle.openingTactics){
    battle.max=battle.hp=id==='deer'?55:53;
    battle.lead='挡住猛攻，下一击可乘势反击。';
  }
  if(battle.kind==='campus'){battle.max=battle.hp=state.ring?82:62;battle.lead=campus.schools[battle.school][3]}
  if(battle.kind==='birth'){
    battle.max=battle.hp=Math.min(58,info.hp);
    battle.lead='看对手下一招。招架恢复魂力，重击来时可以先防。';
  }
  if(gorgeFoes[id])prepareGorgeFight(battle);
  if(state.flags.grant==='school')battle.hp-=6;
  if(state.flags.grant==='relief')battle.firstGuard=(battle.firstGuard||0)+6;
  if(state.flags.inherit==='bridge')battle.firstGuard=(battle.firstGuard||0)+6;
  if(state.flags.inherit==='ferry')battle.hp-=6;
  if(state.flags.past==='road')battle.nextHit=(battle.nextHit||0)+5;
  if(state.flags.past==='pact')battle.firstGuard=(battle.firstGuard||0)+8;
  if(state.flags.past==='book'&&state.era==='late')battle.hp-=4;
  if(state.flags.past==='forest')battle.firstGuard=(battle.firstGuard||0)+4;
  if(state.gorge?.condition==='damaged'&&state.zone==='cupCity')battle.firstGuard=(battle.firstGuard||0)+5;
  if(state.flags.style==='bind'||id==='pair')battle.firstGuard=(battle.firstGuard||0)+10;
  if(state.flags.style==='strike'||id==='flank')battle.hp-=8;
  if(state.flags.lantern==='high'&&['surge','tempest','tide'].includes(id))battle.hp-=12;
  if(has('policy','sanctuary')||has('policy','garden'))battle.firstGuard=(battle.firstGuard||0)+6;
  if(state.renown>=3&&state.zone==='cupCity')battle.hp-=5;
  if(state.rep.school>=3)battle.nextHit=(battle.nextHit||0)+4;
  characterOrigins.battleBonus(battle);ascent.setup(battle);if(years.injured())battle.hero=battle.heroMax=Math.ceil(battle.heroMax*.8);
  battle.hp=Math.max(1,battle.hp);
  if(state.childhood||state.boardPlay||battle.kind==='drill')tactics16.begin(battle);
  if(battle.kind==='drill')dojo18.setup(battle);
  mode='battle';if(battle.kind!=='drill'&&bridge22.live())return bridge22.challenge(battle);refresh();showFight();
}
function intent(b){
  if(ascent.special(b))return ascent.intent(b);
  if(gorgeFoes[b.id])return gorgeIntent(b);
  if(b.kind==='birth'){
    if(b.id==='warden')return b.turn%2===1?['抬盾 · 普攻受阻',7]:['执杖扫击',19];
    if(b.id==='sentinel')return b.turn%2===1?['试探枪路',8]:['踏步刺击',20];
    if(b.id==='champion')return b.turn%3===2?['压阵重击',22]:['换步连击',10];
    return b.turn%2===1?['提棍试探',8]:['落棍重击',19];
  }
  if(b.openingTactics){
    if(b.id==='deer')return b.turn%2===0?['昂角冲锋',31]:['低头顶撞',12];
    return b.turn%2===1?['伏地猛扑',25]:['回身抓挠',10];
  }
  if(b.id==='trial')return b.turn%3===2?['木人抡臂',21]:['木人横扫',10];
  if(b.id==='deer')return b.turn%3===2?['鹿角蓄势',22]:['低头顶撞',10];
  if(b.id==='cat')return b.turn%2===1?['伏地扑击',16]:['近身抓挠',8];
  if(['tide','tempest','surge','whirlpool','rower','openGate'].includes(b.id)){
    if(b.turn%3===0)return ['浪峰 · 架势可反击',b.id==='tempest'?29:22];
    return b.turn%3===1?['逆流',10]:['水下暗涌',13];
  }
  if(['wall','sentinel','warden','teamGate','curator','scholars'].includes(b.id)){
    if(b.turn%3===1)return ['结盾 · 普攻受阻',6];
    if(b.turn%3===0)return ['重击',23];
    return ['压步',11];
  }
  if(b.id==='champion')return b.turn%4===0?['擂主绝技',31]:['连击',11];
  return b.turn%2===0?['抢步突袭',18]:['试探交锋',8];
}
function stat(label,value,max,cls=''){
  const v=Number(value),m=Number(max);
  return '<div class="stat '+cls+'">'+label+' '+v+'/'+m+'<div class="bar"><i style="width:'+Math.min(100,Math.max(0,v/m*100))+'%"></i></div></div>';
}
function showFight(fx=null){
  const b=battle,w=characterOrigins.weapon();
  mode='battle';writeCheckpoint();
  const [move,damage]=intent(b);
  const choices=[['普攻',()=>turn('attack')],[w.skill+' · 1',()=>turn('weapon'),!b.sp],['架势 · 回 1',()=>turn('guard')]];
  const soul=myths.current();
  if(!b.unleashed)choices.push([soul.ult+(myths.ready(b)?' · 释放':' '+(b.resonance||0)+'/2'),()=>turn('ultimate'),!myths.ready(b)]);
  if(state.ring)choices.push([beasts[state.ring].skill+' · 1',()=>turn('ring'),!b.sp]);
  if(secondSkill())choices.push([secondSkill().name+' · 2',()=>turn('second'),b.sp<2]);
  if(!solo(b)){
    const wait=Math.max(0,(b.partnerReady||1)-b.turn);
    choices.push([teamName()+' · '+(wait?'等 '+wait+' 回合':friends[state.partner].skill),()=>turn('partner'),wait>0]);
  }
  if(state.flags.admission&&styles[state.flags.route]){
    const wait=Math.max(0,(b.formationReady||1)-b.turn);
    choices.push([styles[state.flags.route][0]+(wait?' · 等 '+wait+' 回合':' · 战术'),()=>turn('formation'),wait>0]);
  }
  ascent.options(b,choices);if(state.herb&&b.kind!=='drill')choices.push(['药草 · 回 18',()=>turn('herb')]);
  choices.push(['撤出战斗',()=>{battle=null;if(b.kind==='drill'){writeCheckpoint();return dojo18.lobby()}message='已撤出战斗，任务保留。';if(b.kind==='leagueHunt')championship.map();else explore()}]);
  document.body.dataset.foe=b.id;
  const foe=b.kind==='drill'?dojo18.schools[b.track][0]:b.kind==='apex'?ascent.beast(b)[0]:b.kind==='war'?'争夺望潮关':b.kind==='ruin'?'古殿守卫':b.kind==='rival'?friends[b.person].name+' · 争榜':b.kind==='campus'?campus.schools[b.school][0]+' · 试炼':b.kind==='spar'?friends[b.person].name+' · 切磋':foeInfo(b.id).name;
  if(b.grid)return tactics16.show(b,choices,foe,move,damage,fx);
  const bars=stat('生命',b.hero,b.heroMax||62)+stat('对手',b.hp,b.max,'enemy')+(b.cartMax?stat('药车',b.cart,b.cartMax):'');
  const status='魂力 '+Number(b.sp)+'/3 · '+(solo(b)?'独战 +2':teamName())+(b.id==='trial'&&!b.usedRing?' · 须用一次魂环技':'')+(b.nextHit?' · 追击 +'+Number(b.nextHit):'');
  const duel=opening.isDuel(b);
  if(duel){
    choices[2][0]='招架 · 回魂力';
    const scene='<canvas id="duelBoard" width="1000" height="560" aria-label="战斗画面"></canvas>';
    const detail='第 '+b.turn+' 回合　'+move+' · '+damage+' 伤害';
    prompt(foe,b.lead,choices,scene+'<div class="stats">'+bars+'</div><div class="status">'+status+'</div><div class="duelTell">'+detail+'</div>'+myths.panel(b),'openingDuel');
    opening.enhanceFight(b,move,damage,fx);
  }else{
    prompt(foe,'第 '+b.turn+' 回合　'+move+' · '+damage+'\n'+b.lead,choices,'<div class="stats">'+bars+'</div><div class="status">'+status+'</div>'+myths.panel(b));
    if(fx)opening.battleFlash(fx);
  }
  myths.decorate(b);
}
// The same resolver runs on a private battle copy for exact, side-effect-free previews.
function exchange18(b,action,preview=false){
  if(!b)return;
  const [move,base]=intent(b);
  if(b.grid&&!tactics16.allowed(b,action))return;
  const before={hp:b.hero,sp:b.sp};
  let attack=0,incoming=base,text='',nextAttack=0,hits=1;
  const ultimate=action==='ultimate';
  switch(action){
    case 'path0':case 'path1':case 'path2':{
      if(!b.grid)return;
      const cast=branches.cast(b,+action.slice(-1),base);if(!cast)return;
      ({attack,incoming,text}=cast);break
    }
    case 'echo':case 'high':case 'fusion':case 'twin':{
      const cast=ascent.cast(action,b,base);if(!cast)return;
      attack=cast.attack;incoming=cast.incoming;nextAttack=cast.next;text=cast.text;break
    }
    case 'ultimate':{
      if(!myths.ready(b))return;
      const cast=myths.unleash(b,base);
      attack=cast.attack;incoming=cast.incoming;nextAttack=cast.next;hits=cast.hits;
      text=myths.current().ult+'。';break;
    }
    case 'attack':attack=10;text='普攻。';break;
    case 'weapon':{
      if(b.sp<1)return;
      const move=characterOrigins.strike(base);
      b.sp--;attack=move.attack;incoming=move.incoming;nextAttack=move.next;text=move.text;
      if(move.heal)b.hero=Math.min(b.heroMax,b.hero+move.heal);
      break;
    }
    case 'guard':
      incoming=Math.floor(incoming*.35);b.sp=Math.min(3,b.sp+1);
      if(b.openingTactics&&base>=20){
        b.nextHit=(b.nextHit||0)+12;
        text='挡住猛攻。下次攻击 +12。';
      }
      b.hero=Math.min(b.heroMax,b.hero+state.traits.focus*3);
      if(move.includes('浪峰')){attack=14;text='借浪回击。'}else if(!text)text='稳住架势。';
      break;
    case 'herb':
      if(!state.herb||b.kind==='drill')return;
      if(!preview)state.herb=false;
      b.hero=Math.min(b.heroMax,b.hero+18);text='服下药草。';break;
    case 'ring':
      if(!state.ring||!b.sp)return;
      b.sp--;b.usedRing=true;text=beasts[state.ring].skill+'。';
      if(state.ring==='deer'){b.hero=Math.min(b.heroMax,b.hero+15);attack=9}
      else{incoming=0;attack=13}
      break;
    case 'second':{
      if(b.sp<2||!secondSkill())return;
      const effect=ascent.adapt(b,useSecondSkill(b,base>=15),base);nextAttack=effect.next||0;
      attack=effect.damage;incoming=Math.max(0,incoming-effect.reduction);text=effect.text;break;
    }
    case 'partner':{
      if(solo(b)||b.turn<b.partnerReady)return;
      b.partnerReady=b.turn+3;
      const who=state.partner;
      if(who==='lan'){attack=7;incoming=0}
      if(who==='yin'){attack=16;b.sp=Math.min(3,b.sp+1)}
      if(who==='qiu'){attack=10;b.hero=Math.min(b.heroMax,b.hero+14)}
      if(who==='lu'){attack=12;b.stalk=true}
      attack+=letters18.support(b,who)+Math.max(0,affinity(who)-1)*2;text=teamName()+'使出'+friends[who].skill+'。';break;
    }
    case 'formation':{
      if(!state.flags.admission||b.turn<b.formationReady)return;
      b.formationReady=b.turn+3;
      const route=state.flags.route;
      if(route==='shrek'){attack=10;incoming=0}
      if(route==='charter')attack=21;
      if(route==='wild'){attack=12;b.hero=Math.min(b.heroMax,b.hero+12)}
      if(route==='free'){attack=14;b.sp=Math.min(3,b.sp+2)}
      text=styles[route][0]+'。';break;
    }
    default:return;
  }
  [attack,incoming,nextAttack,text]=ascent.modify(b,action,base,attack,incoming,nextAttack,text);
  [attack,incoming,text]=talents.solo(b,action,attack,incoming,text,preview);
  if(attack){
    attack+=state.traits.power+(solo(b)?2:0)+(b.nextHit||0);
    b.nextHit=0;
    if((move.includes('结盾')||move.includes('普攻受阻'))&&action==='attack')attack=Math.floor(attack*.45);
  }
  if(!ultimate&&b.burnLeft>0){attack+=b.afterBurn;b.burnLeft--;text+='余威 +'+b.afterBurn+'。'}
  if(!ultimate&&b.wardLeft>0){incoming=Math.max(0,incoming-b.afterWard);b.wardLeft--;text+='护体。'}
  if(b.grid?.charge18){nextAttack=(nextAttack||0)+b.grid.charge18;delete b.grid.charge18}
  if(nextAttack)b.nextHit=(b.nextHit||0)+nextAttack;
  if(b.windSnare){b.nextHit=(b.nextHit||0)+8;b.windSnare=false}
  if(b.stalk){b.nextHit=(b.nextHit||0)+10;b.stalk=false}
  if((b.id==='rhino'&&base>=15&&action==='guard')||(b.id==='falcon'&&base>=15&&incoming===0)){
    b.nextHit=(b.nextHit||0)+10;text+='抓住破绽。';
  }
  if(b.id==='convoy'&&base>=15&&attack<b.hp){
    if(action==='guard'||action==='second'||incoming===0)text+='挡下飞石。';
    else{b.cart=Math.max(0,b.cart-12);text+='药车受损 12 点。'}
    incoming=0;
  }
  if(b.armorTurns){incoming=Math.max(0,incoming-9);b.armorTurns--}
  if(incoming&&b.firstGuard){incoming=Math.max(0,incoming-b.firstGuard);b.firstGuard=0;text+='护具卸力。'}
  if(b.grid)[attack,incoming,text]=tactics16.resolve(b,attack,incoming,text,action);
  const previousHp=b.hp;
  const trial=b.id==='trial'&&b.kind!=='drill'&&b.grid;
  if(trial&&attack>0&&!['ring','guard'].includes(action))b.grid.otherArt=true;
  const locked=b.kind==='drill'?!b.goal:b.id==='trial'&&(!b.usedRing||trial&&!b.grid.otherArt);
  if(trial&&locked&&attack>=previousHp)text+=b.usedRing?'木牌未落，换一招命中。':'木牌未落，用魂环技。';
  b.hp=Math.max(locked?1:0,b.hp-attack);
  return {before,base,attack:previousHp-b.hp,incoming:b.hp?incoming:0,text,hits,ultimate,previousHp}
}
function preview18(b,action){
  const copy=clone(b),r=exchange18(copy,action,true);
  if(!r)return '';
  const hp=copy.hero-r.incoming,revive=b.kind!=='drill'&&hp<=0&&!copy.revived&&ascent.init().bones.includes(6);
  const gain=(revive?1:Math.max(0,hp))-b.hero;
  const result=!copy.hp?'胜':copy.cart===0?'车损':hp<=0&&!revive?'败':b.grid?.deadline<=b.turn?'超时':revive?'复生':gain<0?'失 '+(-gain):gain?'回 '+gain:'无伤';
  return (r.attack?'伤 '+r.attack+' · ':'')+result
}
function turn(action){
  if(mode!=='battle'||!battle)return;
  const b=battle,step=exchange18(b,action);
  if(!step)return;
  const {before,base,attack,incoming,hits,ultimate,previousHp}=step;
  let {text}=step;
  if(b.kind==='drill'&&(!b.hp||b.hero<=incoming||b.turn>=10)){
    if(b.hp)b.hero=Math.max(0,b.hero-incoming);
    return dojo18.done(b,!b.hp)
  }
  if(ultimate)myths.flash(myths.current(),previousHp-b.hp,hits);
  if(b.hp===0){
    if(b.id==='convoy')state.gorge.condition=b.cart===b.cartMax?'whole':'damaged';
    gameSound.effect('win');battle=null;pendingReward=b;writeCheckpoint();victory(b);return;
  }
  b.hero-=incoming;
  if(b.hero<=0&&ascent.init().bones.includes(6)&&!b.revived){b.revived=true;b.hero=1;text+='星翼护体。'}
  if(b.hero<=0||b.cart===0||b.grid?.deadline<=b.turn){
    gameSound.effect('hurt');battle=null;years.injury();writeCheckpoint();
    const details={tier:b.tier,rare:b.rare,kind:b.kind,school:b.school,thread:b.thread,scene:b.scene,index:b.index,person:b.person,openingTactics:b.openingTactics,birthIndex:b.birthIndex};
    if(['campus','war','ruin','rival'].includes(b.kind))return realm.defeat(b,details);
    return dialog(b.grid?.deadline<=b.turn?'回合已用尽':b.cart===0?'车轴断了':'暂退一步',b.grid?.deadline<=b.turn?(b.id==='trial'&&(!b.usedRing||!b.grid.otherArt)?'木人还留着封印。用一次魂环技，再用普攻或本命技命中。':'同招会被识破。换招、侧移，红格内防御可蓄力。'):b.cart===0?'每逢飞石先用架势保护药车。':years.injured()?'负伤三日，体力上限暂降两成。可到菜单疗伤。':'休整后会恢复生命和魂力。已服用的药草会消耗。',[
      ['重新挑战',()=>fight(b.id,details)],['回到地图',b.kind==='leagueHunt'?championship.map:explore]
    ]);
  }
  myths.charge(b,action,base,incoming,attack,before);
  b.turn++;b.lead=text+(attack?' 对手 −'+attack:'')+(incoming?'　自身 −'+incoming:'');
  const guarded=action==='guard'||incoming===0;
  const skill=ultimate||action.startsWith("path")||['echo','twin','high','fusion'].includes(action)||action==='weapon'||action==='ring'||action==='second';
  gameSound.effect(action.startsWith('path')?'resonate'+myths.current().family:skill?'skill':guarded?'guard':attack?'hit':'hurt');
  if(incoming&&attack)gameSound.effect('hurt');
  const element=action==='twin'?state.path.second:['high','fusion','echo'].includes(action)?'ring':(ultimate||action==='weapon')?(state.birth?.spirit||state.awakened||state.weapon):action==='ring'?'ring':action==='second'?'kite':null;
  showFight({inflicted:attack,taken:incoming,guarded,element,action});
}
function victory(b){
  if(b.grid?.escort&&state.childhood)return birth16.endHunt(b);
  if(b.kind==='apex')return ascent.claim(b);
  if(['war','ruin','rival'].includes(b.kind))return realm.reward(b);
  if(b.kind==='campus')return campus.join(b.school,1);
  const id=b.id;
  if(b.kind==='birth')return characterOrigins.conclude(b.birthIndex);
  if(b.kind==='legacy'&&state.era!=='same'){
    pendingReward=null;
    if(['earlyTree','earlySail','lateDive','lateHome'].includes(state.node)){
      state.ring=state.weapon==='blade'?'cat':'deer';state.node=state.era==='early'?'earlyWage':'lateHearing';
    }else if(['earlyTrial','lateNight'].includes(state.node))state.node=state.era==='early'?'earlySeal':'lateEnd';
    message='已完成旧版试炼，接续到'+chapterLabel()+'。';addLog(message);writeCheckpoint();return dialog('胜出',message);
  }
  if(b.kind==='leagueHunt'){
    const first=id==='cat'||id==='deer';
    const skill=first?beasts[id]:ascent.second(id);
    return dialog(first?'第一魂环':'第二魂环',first?skill.note:skill.detail,[['吸收 · '+(first?skill.skill:skill.name),()=>{
      ascent.init().steps=0;if(first)state.ring=id;
      else state.gorge.ring=id;
      pendingReward=null;
      addLog('大陆历练 · 习得'+(first?skill.skill:skill.name));
      championship.map();
    }]]);
  }
  if(b.kind==='story'){
    pendingReward=null;
    return resolveChoice(b.thread,b.scene,b.index);
  }
  if(b.kind==='practice'){
    const last=state.practice[state.zone];
    const coins=!last?12:state.day-last>=3?8:0;
    if(!last)state.rank++;
    if(coins)state.practice[state.zone]=state.day;
    state.coins+=coins;state.arenaWins++;
    message=(!last?'首次历练 · 修炼点 +1。':'历练结束。')+(coins?'银铢 +'+coins:'');
  }else if(b.kind==='spar'){
    meet(b.person);state.bond[b.person]=Math.min(4,affinity(b.person)+1);
    message=friends[b.person].name+'和你击掌。信赖 '+affinity(b.person)+'/4。';
  }else if(id==='trial'){
    pendingReward=null;state.node='letter';writeCheckpoint();return playEvent('main');
  }else if(id==='cat'||id==='deer'){
    return dialog('第一道魂环',beasts[id].ring+' · '+beasts[id].note,[['吸收 · '+beasts[id].skill,()=>{
      state.ring=id;ascent.init().steps=0;pendingReward=null;message='习得「'+beasts[id].skill+'」。';addLog(message);writeCheckpoint();
      const opts=[['继续探索',explore]];
      if(state.node==='dawn'&&!b.openingTactics)opts.unshift(['回村参加试炼',()=>follow()]);
      if(b.openingTactics){
        dialog('魂环已吸收',beasts[id].skill+' · '+beasts[id].note,[['带着魂环回村',explore]],'<div class="ringPrize" aria-hidden="true"></div>');
      }else dialog('魂环已吸收',message,opts);
    }]]);
  }else if(gorgeFoes[id])return gorgeWin(id);
  else{
    if(id==='flank'||id==='pair')state.node='final';
    if(id==='wall')state.node='offer';
    if(id==='teamGate'||id==='openGate'){
      state.flags.route=id==='teamGate'?'shrek':'charter';state.flags.admission=routeName();
      state.node=id==='teamGate'?'newSchool':'newPort';
    }
    if(id==='reed'||id==='serpent')state.node='council';
    if(id==='duel'||id==='rematch'){state.node='pass';initGorge()}
    message='上一场旧版战斗已完成，继续当前章节。';
  }
  pendingReward=null;addLog(message);writeCheckpoint();dialog('胜出',message);
}
$('#campus').onclick=years.school;
$('#menu').onclick=gameMenu;
$('#contest').onclick=()=>chronicle23.enabled()?chronicle23.open(0):years.age()<12?vocations.hub():championship.enter();
$('#sideways').onclick=()=>document.body.classList.add('sideways');
$('#branch').onclick=branchMenu;
$('#notes').onclick=journal;
$('#journey').onclick=roam.open;$('#fieldAtlas').onclick=roam.open;
$('#sheet').onclick=training;
$('#friends').onclick=partyMenu;
$('#shop').onclick=station;
$('#atlas').onclick=()=>{viewingMap=!viewingMap;explore()};
canvas.addEventListener('click',e=>{
  if(mode!=='explore'||viewingMap)return;
  const box=canvas.getBoundingClientRect();
  const rotated=document.body.classList.contains('sideways')&&matchMedia('(orientation: portrait)').matches;
  const x=800*(rotated?(e.clientY-box.top)/box.height:(e.clientX-box.left)/box.width);
  const y=500*(rotated?(box.right-e.clientX)/box.width:(e.clientY-box.top)/box.height);
  const p=hitTargets.find(p=>Math.abs(x-p.px)<22&&y>p.py-19&&y<p.py+27);
  if(p)travel(p,true);else travel({x:Math.floor(x/cell),y:Math.floor((y-oy)/cell)},false);
});
// Actions already save immediately. A hidden older tab must not replace another tab's newer turn.
function saveOnExit(){
  if(!state||!storageAvailable)return;
  try{
    if(localStorage.getItem(dbKey)===JSON.stringify(db))writeCheckpoint();
  }catch{storageAvailable=false}
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveOnExit()});
window.addEventListener('pagehide',saveOnExit);
if(typeof document.getElementById==='function'){opening.bind();gameSound.bind()}
title();
if(typeof document.getElementById==='function')document.getElementById('boot')?.remove();
