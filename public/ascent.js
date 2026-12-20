'use strict';
const ascent=(()=>{
 const gifts=[3,4,5,6,7,8,9,10];
 
 const schools=()=>state.homeSchool===undefined?(state.years&&years.age()<12?'初级学院':'未入学'):campus.schools[state.homeSchool][0];
 const faces=['lan','yin','qiu','lu'];
 const lineage=p=>({ward:'health',courier:'power',scout:'focus'}[p.birth?.role]);
 function init(p=state){
  if(!p.path){
   p.path={gift:10,steps:0,rings:[],active:0,bones:[],mutation:0,second:null,rank:0,guild:0,honor:0,expelled:-1,
    allies:[0,0,0,0],world:[0,0,0,0],news:[],jobs:0,salvage:0,win:0,miss:0,brew:0,cleared:{seed:1+Math.floor(Math.random()*997)},duels:0};
   const key=lineage(p);
   if(key&&!p.traits[key])p.traits[key]=1;
  }
  return p.path
 }
 const size=()=>!state.ring?0:!state.gorge?.ring?1:2+init().rings.length;
 function valid(p){
  const x=p.path;if(!x)return x===undefined;
  const num=(v,n=1e7)=>Number.isSafeInteger(v)&&v>=0&&v<=n;
  const array=(a,n,max)=>Array.isArray(a)&&a.length===n&&a.every(v=>num(v,max));
  return gifts.includes(x.gift)&&['steps','honor','jobs','salvage','win','miss','brew','duels'].every(k=>num(x[k]))
  &&num(x.guild,4)&&num(x.rank,3)&&num(x.mutation,2)&&Number.isInteger(x.expelled)&&x.expelled>=-1&&x.expelled<=7
  &&(x.second===null||typeof x.second==='string'&&Object.hasOwn(myths.byId,x.second))
  &&array(x.allies,4,3)&&array(x.world,4,99999999)&&Array.isArray(x.news)&&x.news.every(v=>typeof v==='string')
  &&(x.crown===undefined||['山河斗罗','长生斗罗'].includes(x.crown))&&x.cleared&&!Array.isArray(x.cleared)&&typeof x.cleared==='object'&&Object.values(x.cleared).every(v=>num(v))
  &&Array.isArray(x.rings)&&x.rings.length<=7&&x.rings.every(r=>num(r,1))&&num(x.active,Math.max(0,x.rings.length-1))
  &&(!x.rings.length||p.ring&&p.gorge?.ring)&&Array.isArray(x.bones)&&x.bones.every(v=>num(v,6))&&x.bones.length===new Set(x.bones).size;
 }
 function innate(p=state){
  const k=lineage(p),b=p.birth,base={power:0,health:0,focus:0};
  if(k)base[k]=1;
  if(b?.stats){
   base.power+=b.stats[0]-3+Number(b.house===3);
   base.health+=b.stats[1]-3+Number(b.house===2);
   base.focus+=Math.floor((b.stats[3]-3)/3)
  }
  return base
 }
 function reset(){state.traits=innate();writeCheckpoint();training()}
 function points(){const t=state.traits,b=innate();return Math.max(0,state.rank+b.power+b.health+b.focus-t.power-t.health-t.focus)}
 function aptitude(draft,back){
  dialog('先天魂力','魂力影响修行速度。低起点能多带补给，三条路都可以修至百级。',[3,7,10].map((n,i)=>[
   ['三级 · 额外 18 银铢与药草','七级 · 额外 8 银铢','十级 · 先天满魂力'][i],()=>{draft.gift=n;back()}
  ]).concat([['返回',back]]),'',{art:draft.faction,place:'觉醒礼'})
 }
 function seed(p,draft){
  const x=init(p);x.gift=draft.gift||10;
  if(draft.stats)return;
  if(x.gift===3){p.coins+=18;p.herb=true}
  if(x.gift===7)p.coins+=8;
 }
 const titles=['魂士','魂师','大魂师','魂尊','魂宗','魂王','魂帝','魂圣','魂斗罗','封号斗罗'];
 function level(){
  const x=init(),n=size();
  if(!state.weapon)return 1;
  if(state.chronicle23?.ascended)return 100;
  if(!n)return Math.min(10,x.gift+x.steps);
  const base=n===1?Math.max(11+state.rank,state.node==='pass'||state.flags.sea&&currentChapter(state)===4?20:0):Math.max(10*n+1,21+state.rank-6);
  return Math.min(n===9?99:10*(n+1),base+x.steps)
 }
 function caution(days){
  const l=state.league;
  if(!l||l.round>=4)return '';
  return championship.summary();
 }
 function name(){return level()+' 级 · '+(level()===100?'神祇':level()===99?'极限斗罗':titles[size()])}
 function waitGate(back=explore){
  dialog('先完成觉醒礼','回到出生地找'+characterOrigins.faction().contact+'，完成第一件委托再出发。',[['回去找人',()=>{state.inLeague=false;travelTo('village');characterOrigins.encounter()}],['返回',back]],'',{art:state.birth.faction,place:'序章'})
 }
 function prepare(){
  if(characterOrigins.pending())return waitGate(training);
  if(level()<10)return hub();
  travelTo('forest');hunt()
 }
 const jobs=[
  [['霜蹄灵鹿',1100,0],['赤瞳狱狮',2300,5]],
  [['幽林影狸',3200,1],['裂山犀王',5800,2]],
  [['苍羽风隼',7600,3],['吞日冥蛟',13000,4]],
  [['金鬃狮皇',18000,5],['万钧龙犀',29000,2]],
  [['青冥天隼',36000,3],['烛夜龙皇',53000,4]],
  [['玉角天鹿',67000,0],['逐月妖皇',88000,1]],
  [['黑渊古龙',96000,4],['焚天狮祖',100000,5]]
 ];
 
 const bones=['头骨','左臂骨','右臂骨','躯干骨','左腿骨','右腿骨','外附魂骨 · 星翼'];
 const boneText=['开场蓄势 +1','普攻 +3','本命技 +3','生命 +14','招架回复 4 生命','首防 +9','每场首次致命伤保留 1 生命'];
 const branch=()=>myths.current().family;
 function art(id){return {art:'wild'+id,place:myths.current().name}}
 function second(id){
  const soul=myths.current(),k=branch(),r=id==='rhino',base=advances[state.weapon][id];
  const spec=r?['震地 · 迎重击多打 10','碎甲 · 下击 +10','汲血 · 回 10 生命','续气 · 回 1 魂力','镇守 · 下次减伤 12']:['雷返 · 返还来袭的三成','追斩 · 斩击 +6','猎杀 · 半血敌人额外受 13','御风 · 下击 +8','回溯 · 回 8 生命'];
  const tune=soul.index%8;
  return {name:soul.skill+'·'+spec[k].split(' ')[0],detail:base.detail+' '+spec[k]+'。'+(tune%2?'额外回血 ':'额外伤害 ')+(2+Math.floor(tune/2))+'。'}
 }
 function adapt(b,e,base){
  const idx=myths.current().index,k=branch(),value=2+Math.floor(idx%8/2);
  let heal=idx%2?value:0;
  e.damage+=idx%2?0:value;
  if(state.gorge.ring==='rhino'){
   if(k===0&&base>=18)e.damage+=10;
   if(k===1)e.next=10;
   if(k===2)heal+=10;
   if(k===3)b.sp=Math.min(3,b.sp+1);
   if(k===4)b.firstGuard=(b.firstGuard||0)+12;
  }else{
   if(k===0)e.damage+=Math.floor(base*.3);
   if(k===1)e.damage+=6;
   if(k===2&&b.hp*2<=b.max)e.damage+=13;
   if(k===3)e.next=8;
   if(k===4)heal+=8;
  }
  b.hero=Math.min(b.heroMax,b.hero+heal);return e
 }
 function cap(){return size()===9?99:10*(size()+1)}
 function trainDays(days=1){
  const x=init(),n=size(),lv=level();
  days=Math.max(0,Math.min(12,Math.floor(days)));
  const gain=Math.min(Math.max(0,cap()-lv),days*((vocations.done(6,1)?2:0)+(state.birth?.stats?1+Math.floor((x.gift+state.birth.stats[3])/5):x.gift===10?4:x.gift===7?3:2)+(x.rank>=2?1:0)));
  x.steps+=gain;advance(days);addLog('修习 '+days+' 日，魂力 +'+gain);
  if(lv+gain===99&&!x.legend){x.legend=true;state.renown+=9;addLog('登临极限斗罗 · 名望 +9')}
  writeCheckpoint();return gain
 }
 function cultivate(days=1){trainDays(days);hub()}
 const nextGoal=()=>size()===9?'修至九十九级':size()===0?'结清序章委托，进金叶林':size()===1?'鸣风峡或大赛猎场取得第二环':'第 '+(size()+1)+' 魂环 · '+cap()+' 级可猎取';
 function hub(){
  const x=init(),n=size(),can=level()>=cap(),m=myths.current();
  if(!m)return awaken(hub);
  const actions=[];
  if(!can)actions.push(['闭关一天 · 增长魂力',()=>cultivate(1)],['闭关十二天 · 推进世界时间',()=>{dialog('长修十二天','长修会推进大陆事件与来信期限。',[['确认修习',()=>cultivate(12)],['返回',hub]])}]);
  if(can&&n>=2&&n<9&&years.gate())actions.push(['修习至下一境 · 还需 '+years.gate()+' 日',years.term]);else if(can&&frontier.locked())actions.push(['突破瓶颈 · '+level()+'级',frontier.barrier]);else if(can&&n<9)actions.push([n===0?'去金叶林':n===1?'进鸣风峡':'追猎第 '+(n+1)+' 环',n===0?prepare:n===1?()=>{
    if(characterOrigins.pending())return waitGate(hub);
    if(state.node==='pass')return follow();
    initGorge();return secondJourney()
  }:choose]);
  actions.push(['武魂进化 · '+talents.rank(),talents.hub],['学院与年岁 · '+years.age()+'岁',years.school]);
  if(x.second)actions.push(['副武魂 · 双生九环',frontier.twin]);
  if(state.chronicle23)actions.unshift([level()===100?'查看成神终章':'大陆神路 · '+(level()>=99?'神位考验已开放':'待修至99级九环'),()=>chronicle23.open(3)]);
  if(level()>=99)actions.push(['十二重天 · 极限试炼',frontier.tower]);
  if(level()>=99)actions.push(['立下封号 · '+(x.crown||'尚未选择'),coronate]);
  actions.push(['魂环与魂骨 · '+n+' / 9',record],['血脉 · '+(x.second?'双生':x.mutation?'已变异':'未觉醒'),blood],
    ['宗门与江湖',realm.hub],['返回地图',explore]);
  dialog(name(),'先天 '+x.gift+' 级　'+m.name+'\n'+(level()===100?'已获神位，仍可继续游历。':level()===99?'极限斗罗 · 可接受神位考验。':nextGoal())+'\n'+(caution(1)||'闭关会推进大赛和各地事件。'),actions,'',{art:'relic'+m.index,place:x.crown||'魂师之路'})
 }
 function coronate(){
  const x=init();
  if(x.crown)return dialog(x.crown,'九环已满。'+(x.win?'宗门传唱着你守关的战绩。':'大陆名册留下了你的封号。'),[['返回',hub]]);
  dialog('封号之夜','选择你要留给后人的东西。',[['开山立派 · 山河斗罗',()=>{x.crown='山河斗罗';x.honor+=30;writeCheckpoint();hub()}],['归隐护林 · 长生斗罗',()=>{x.crown='长生斗罗';state.rep.wild+=10;writeCheckpoint();hub()}],['稍后再选',hub]],'',art(4))
 }
 function blood(){
  const x=init(),opts=[];
  if(!x.mutation)for(const [i,label] of ['蚀日 · 本命技 +6，使用时失去 2 生命','玄潮 · 招架时回复 5 生命'].entries())opts.push([label,()=>{x.mutation=i+1;addLog('武魂变异 · '+label);writeCheckpoint();blood()},size()<2]);
  if(!x.second)opts.push(['觉醒第二武魂 · 选定后永久绑定',()=>myths.book(null,id=>{
   if(id===myths.current().id)return dialog('本命已占用','第二武魂要与第一武魂不同。',[['重新选择',blood]]);
   x.second=id;addLog('双生武魂 · '+myths.byId[id].name);writeCheckpoint();blood()
  },blood),size()<3]);
  opts.push(['返回',hub]);
  dialog('血脉觉醒',myths.current().name+' · '+['未变异','蚀日','玄潮'][x.mutation]+'\n第二武魂 · '+(myths.byId[x.second]?.name||'未觉醒')+'\n两环可选变异，三环可觉醒双生。每战可借用一次第二本命技。同行者信赖达 3 可发动融合技。',opts,'',{art:'relic'+(myths.byId[x.second]||myths.current()).index,place:'双生殿'})
 }
 function high(i=init().active){
  const path=init().rings[i],job=jobs[i][path],k=job[2],strong=path?5:0;
  const label=['生息','隐袭','山崩','破风','锁魂','焚野'][k];
  const power=16+3*i+strong+[0,5,10,2,1,5][k];
  return {name:(i+3)+'环·'+label,damage:power,heal:k===0?20:0,block:[7,99,10,4,99,0][k],next:k===3?16:0,sp:k===4?1:0,fire:k===5?8:0,
    detail:job[0]+' · '+job[1]+'年 · '+power+'伤害，'+['治疗20，减伤7','免伤','减伤10','追击+16，减伤4','免伤，回魂1','余火每回合8伤害'][k]}
 }
 function record(){
  const x=init(),items=x.rings.map((p,i)=>[(x.active===i?'◆ ':'')+high(i).name+' · '+jobs[i][p][0],()=>{x.active=i;writeCheckpoint();record()}]);
  const a=state.ring?['一环 · '+beasts[state.ring].skill+' · '+(state.ring==='cat'?390:320)+'年']:[];
  if(state.gorge?.ring)a.push('二环 · '+secondSkill().name+' · '+gorgeFoes[state.gorge.ring].age+'年');
  if(x.rings.length)a.push('出战 · '+high().detail);
  items.push(['返回',hub]);dialog('魂环 '+size()+' / 9',a.concat(x.bones.map(i=>bones[i]+' · '+boneText[i])).join('\n')||'从第一道魂环开始。',items)
 }
 function chance(t,i){
  const x=init();return i===0?100:Math.min(100,58+((jobs[t][i][2]+t)%5===branch()?23:0)+x.miss*22+(x.brew?20:0))
 }
 function choose(){
  const t=size()-2;if(t<0||t>6||level()<cap()||years.gate())return hub();
  const opts=jobs[t].map(([beast,years,k],i)=>[beast+' · '+years+'年 · '+chance(t,i)+'%',()=>{
   dialog(beast,'第 '+(t+3)+' 环 · 吸收率 '+chance(t,i)+'%\n'+['灵鹿会治愈自身','影狸连续扑袭','重犀蓄力冲锋','风隼振翅后俯冲','蛟龙重击汲魂','狮皇怒吼连击'][k]+'。挡住重击，趁破绽反攻。\n吸收失败保留等级，下次提升成功率。可先去江湖寻仙草。',[
    ['开始追猎',()=>{advance(1);fight('champion',{kind:'apex',tier:t,rare:i})}],['换一个目标',choose]
   ],'',art(k))
  }]);dialog('猎魂 · 第 '+(t+3)+' 环','稳妥路线必定成功。越阶路线的成功率受血脉契合与仙草影响，成功后魂技伤害提高。',opts.concat([['返回',hub]]),'',art(jobs[t][1][2]))
 }
 function claim(b){
  const x=init(),t=b.tier,i=b.rare;pendingReward=null;
  if(t!==x.rings.length)return explore();
  const roll=chance(t,i);let line;
  if(i&&x.brew)x.brew--;
  if(Math.random()*100>=roll){x.miss++;line='吸收失败，魂兽逃回了山谷。下次越阶成功率提高 22 个百分点。'}
  else{
   x.rings.push(i);x.active=t;x.steps=0;x.miss=0;x.bones.push(t);state.rank++;state.coins+=12;
   line='新魂技 · '+high().detail+'\n'+bones[t]+' · '+boneText[t]+'。获得 12 银铢。'
  }
  addLog(line);writeCheckpoint();dialog('追猎归来',line,[['整理魂环',record],['继续修炼',hub],['回到地图',explore]],'',art(jobs[t][i][2]))
 }
 function beast(b){return jobs[b.tier][b.rare]}
 const special=b=>['campus','apex','war','rival','ruin'].includes(b.kind);
 function setup(b){
  const x=init(),a=x.bones;
  if(b.kind==='campus'){
    b.max=b.hp=91+(state.ring?9:0);
    b.lead='红圈重击时招架，下一招反击。连续三次同招会被识破。';
  }
  if(b.kind==='apex'||b.kind==='war'||b.kind==='rival'||b.kind==='ruin'){
   b.max=b.hp=b.kind==='apex'?117+b.tier*21+b.rare*15:b.kind==='rival'?73+Math.min(110,2*x.world[faces.indexOf(b.person)]):b.kind==='war'?105+14*x.rank:88+8*size();
   b.lead='红圈时招架。普攻接本命技有加成，连续三次同招会被识破。'
  }
  if(a.includes(0))b.resonance=1;
  if(a.includes(5))b.firstGuard=(b.firstGuard||0)+9;
  b.hero=b.heroMax+=x.rings.length*6+(a.includes(3)?14:0)+(x.guild===2?7:0);
  if(x.guild===1)b.nextHit=(b.nextHit||0)+7;
  if(x.cleared.master)b.firstGuard=(b.firstGuard||0)+7;
  if(x.cleared.relic)b.nextHit=(b.nextHit||0)+6;
 }
 function intent(b){
  if(b.kind==='campus'){
   const [move,h]=campus.intentFor(b);
   return [move,h>=18?h+13:Math.min(17,h+4)]
  }
  const k=b.kind==='apex'?beast(b)[2]:b.kind==='rival'?faces.indexOf(b.person):b.kind==='war'?5:2;
  const phase=(b.turn-1)%4,heavy=[[1,3],[0,1],[2],[1,2],[0,2],[1,3]][k].includes(phase);
  const h=heavy?32+(b.tier||0)*3+(b.rare||0)*4:12+Math.floor((b.tier||0)/2);
  return [heavy?['踏雪冲阵','影扑','蓄势撞击','折翼俯冲','噬魂重击','烈焰连击'][k]+' · 重击':k===0&&phase===2?'回春 · 回复 8':'试探',h]
 }
 const blends=['双月同辉','破浪惊涛','天书逆转','万木生春'];
 function options(b,choices){
  const x=init();
  if(x.rings.length)choices.push([high().name+' · 2',()=>turn('high'),b.sp<2]);
  if(frontier.data().twin.length)choices.push([frontier.echo().label+' · 2',()=>turn('echo'),b.sp<2]);
  if(x.second&&!b.twinned)choices.push(['双生·'+myths.byId[x.second].skill,()=>turn('twin')]);
  if(!solo(b)&&affinity(state.partner)>=3&&!b.fused)choices.push(['融合·'+blends[faces.indexOf(state.partner)],()=>turn('fusion')]);
 }
 function cast(action,b,base){
  const x=init();let a;
  if(action==='echo'&&frontier.data().twin.length&&b.sp>=2){
   const e=frontier.echo();b.sp-=2;if(e.k===4)b.sp++;
   a={name:e.label,damage:e.damage+(e.k===2?9:e.k===5?6:0),heal:e.k===0?14:0,block:e.k===1?99:0,next:e.k===3?12:0}
  }else if(action==='high'&&x.rings.length&&b.sp>=2){
   a=high();b.sp=b.sp-2+a.sp;
   if(a.fire){b.afterBurn=a.fire;b.burnLeft=2}
  }else if(action==='twin'&&x.second&&!b.twinned){
   const w=characterOrigins.lookup(x.second);b.twinned=true;
   a={name:w.skill,damage:12+w.damage+(base>=18?w.heavy||0:0),block:w.stop?99:w.reduce,heal:w.heal,next:(w.next||0)+(base>=18?w.counter||0:0)}
  }else if(action==='fusion'&&!b.fused&&!solo(b)&&affinity(state.partner)>=3){
   const i=faces.indexOf(state.partner);b.fused=true;
   a={name:blends[i],damage:[25,42,23,31][i]+(x.allies[i]===1?9:0),block:[99,5,18,15][i],heal:[6,0,24,10][i],next:i===3?12:0}
  }else return null;
  b.hero=Math.min(b.heroMax,b.hero+(a.heal||0));
  return {attack:a.damage,incoming:Math.max(0,base-(a.block||0)),next:a.next||0,text:a.name+'。'}
 }
 function modify(b,action,base,attack,incoming,next,text){
  const x=init(),a=x.bones;
  if(action==='weapon'){
   if(x.mutation===1){attack+=6;b.hero=Math.max(1,b.hero-2)}
   if(a.includes(2))attack+=3
  }
  if(action==='attack'&&a.includes(1))attack+=3;
  if(action==='guard')b.hero=Math.min(b.heroMax,b.hero+(x.mutation===2?5:0)+(a.includes(4)?4:0)+(x.guild===3?3:0));
  if(special(b)){
   if(action==='guard'&&base>=18&&(b.lastMove!=='guard'||b.streak<2)){
    incoming=1;attack=7;next+=15;text='完美招架，反击 +15。'
   }
   if(action==='weapon'&&b.lastMove==='attack'){attack+=6;text+='连携 +6。'}
   b.streak=b.lastMove===action?(b.streak||1)+1:1;b.lastMove=action;
   if(action==='guard'&&b.streak>=3){incoming=base;text='久守露出破绽，换招！'}
   if(attack&&b.streak>=3&&action!=='guard'){attack=Math.floor(attack*.45);text='被识破，换招！'}
   if(b.kind==='apex'){
    const k=beast(b)[2];
    if(k===0&&b.turn%4===3)b.hp=Math.min(b.max,b.hp+8);
    if(k===4&&incoming>=18)b.sp=Math.max(0,b.sp-1);
   }
  }
  return [attack,incoming,next,text]
 }
 return {trainDays,record,caution,init,innate,seed,valid,aptitude,level,name,hub,reset,points,waitGate,prepare,second,adapt,claim,size,beast,setup,special,intent,options,cast,modify,faces,schools}
})();
