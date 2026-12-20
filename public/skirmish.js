'use strict';
const skirmish=(()=>{
 const {data,ids,name,pane,notice}=frontier;
 const types={urgent:3,duel:3,rank:3,tower:11,rescue:1,seal:2,relic:3,twin:5,hunt:5,siege:2,refuge:2};
 const title={urgent:'镇中急报',duel:'演武台',rank:'风云榜',tower:'十二重天',rescue:'追击水寨',seal:'破境之阵',relic:'古殿夺玉',twin:'副魂猎场',hunt:'山谷追猎',siege:'攻城战',refuge:'护送流民'};
 const spirits=['龙威 · 震慑全场','破甲 · 追斩前排','兽血 · 吞噬残血','灵息 · 全队回血','封印 · 迟滞一轮'];
 const lines=['破防 +6','破势吸魂','余焰灼烧','濒危暴击','回流护体','震荡后排','回春反哺','乘风加速'];
 const talent=m=>spirits[m.family]+' / '+lines[m.index%8];
 const archetype=['影卫','铁将','霜使','城主'];
 const allies=['银铃庇护','穿浪横扫','悬壶济世','穿云狙击'];
 const fns=()=>({urgent:frontier.bulletin,duel:frontier.arena,rank:frontier.arena,tower:frontier.tower,seal:frontier.barrier,rescue:frontier.bridge,relic:frontier.ruins,twin:frontier.twin,hunt:frontier.hills,siege:clans.war,refuge:clans.war});
 const validNum=v=>Number.isSafeInteger(v)&&v>=0&&v<=1e6;
 function valid(b){
  if(!b||b.lastBasic!==undefined&&typeof b.lastBasic!=='boolean'||typeof b.type!=='string'||b.lastSpirit!==undefined&&!Object.hasOwn(myths.byId,b.lastSpirit)||!Object.hasOwn(types,b.type)||!validNum(b.k)||b.k>types[b.type]||!Array.isArray(b.units)||b.units.length<2||b.units.length>6)return false;
  const list=b.units,n=list.length;
  return [b.round,b.target,b.mp,b.n].every(validNum)&&b.n>=1&&b.n<=3&&b.n<n&&b.round>=1&&b.round<=32&&b.mp<=6&&b.target>=b.n&&b.target<n&&list[b.target]?.hp>0&&typeof b.line==='string'&&
   list.every((u,i)=>u&&[u.hp,u.max,u.speed,u.armor,u.power,u.mark,u.burn,u.slow,u.lane].every(validNum)&&validNum(u.opener??0)&&(u.guarded===undefined||typeof u.guarded==="boolean")&&u.hp<=u.max&&u.max>0&&u.lane<3&&
    (i===0?u.id==='hero':i<b.n?ids.includes(u.id):/^(lan|yin|qiu|lu|foe[0-3]|beast[0-5])$/.test(u.id)))&&
   Array.isArray(b.q)&&b.q.length>0&&b.q.every(i=>validNum(i)&&i<n)&&new Set(b.q).size===b.q.length&&b.q[0]<b.n&&list[b.q[0]].hp>0&&
   [list.slice(0,b.n),list.slice(b.n)].every(a=>a.some(u=>u.hp)&&new Set(a.map(u=>u.lane)).size===a.length)
 }
 const unit=(id,max,speed,power,lane)=>({id,max,hp:max,speed,power,lane,armor:0,mark:0,burn:0,slow:0});
 const allied=(b,i)=>i<b.n;
 const side=(b,ours)=>b.units.map((u,i)=>i).filter(i=>allied(b,i)===ours&&b.units[i].hp).sort((a,c)=>b.units[a].lane-b.units[c].lane);
 const label=u=>u.id==='hero'?birth16.name():ids.includes(u.id)?friends[u.id].name:u.id.startsWith('beast')?frontier.beasts[+u.id.slice(5)]:archetype[+u.id.slice(3)];
 const foeId=u=>ids.includes(u.id)?ids.indexOf(u.id):+u.id.slice(-1)%4;
 const current=()=>data().trial;
 // A marked guard links to the front unit. Clear the link with a ranged move or a soul skill.
 const linked=b=>((b.type==='tower'&&b.k>=3)||(b.type==='siege'&&b.units.length-b.n===3)||(b.type==='duel'&&b.k===3))&&b.units.length-b.n>=2&&b.units.at(-1).hp>0&&b.units[b.n].hp>0;
 function begin(type,k){
  if((state.childhood||state.boardPlay)&&['hunt','twin'].includes(type)&&years.age()<12)
   return dialog('随队见习','十二岁前由老师带队猎魂。先在金叶林学会布阵，再去学院修行。',[['前往初级学院',years.school],['返回当地',explore]]);
  if(current())return show();
  if(!state.weapon)return awaken(()=>begin(type,k));
  frontier.clean();const r=data(),x=state.path,lev=ascent.level(),rank=ascent.size(),o=frontier.owned;
  if(['twin','hunt','seal'].includes(type)&&characterOrigins.pending())return ascent.waitGate(frontier.map);
  if(type==='twin'&&(!x.second||r.twin.length>=9||lev<10*(r.twin.length+1)))return frontier.twin();
  const hunting=['hunt','twin'].includes(type);
  if(hunting&&(!r.herd[k]||r.trace<2||r.track!==k))return frontier.hills(type==='twin');
  if(type==='tower'&&(lev<99||k!==r.floor))return frontier.tower();
  const amp=hunting&&r.trace>=3||type==='relic'&&(r.hidden||r.time===3)?9:0;
  const hpBonus=(type==='siege'&&vocations.done(0,2)?16:0)+3*(Math.floor(r.floor/3)+4*(r.cycle-1))+(o(5)?12:0)+Math.min(r.cycle-1,6)*10;
  const atk=Math.floor(lev/8)+clans.elders()+(!r.crew.length&&vocations.done(4,2)?8:0);
  const units=[unit('hero',72+lev+hpBonus+(o(0)?12:0)+state.traits.health*6+(state.birth?.talent==='grit'?9:0),12+amp+(o(2)?4:0),14+atk+state.traits.power,0)];
  if(o(3)||state.birth?.talent==='vigor')units[0].opener=(o(3)?9:0)+(state.birth?.talent==='vigor'?6:0);
  if(state.birth?.talent==='guard')units[0].armor=6;
  for(const i of r.crew){
   if((type==='rank'||type==='relic')&&(i===k||type==='rank'&&i===r.life[k].ally-1))continue;
   const id=ids[i];units.push(unit(id,[74,55,51,52][i]+Math.floor(.7*lev)+hpBonus+(r.story[2]===i+1?10:0),
    [10,14,9,16][i]+amp,[9,13,7,12][i]+atk+affinity(id),units.length))
  }
  const n=units.length,elite=type==='tower',boss=type==='seal'||elite||type==='siege'||type==='rescue'&&k;
  const threat=({urgent:5+k*3,duel:2*k,rank:Math.min(26,x.world[k]),tower:12+k*2+Math.min(24,5*(r.cycle-1)),rescue:6*k,seal:4+k*5,relic:4,hunt:k,twin:r.twin.length*2,siege:r.city[k]?10:4,refuge:2})[type];
  const count=Math.min(3,n+(boss||type==='rank'&&r.life[k].ally?1:0));
  for(let i=0;i<count;i++){
   const species=(k+i+(type==='siege'?r.city[k]:0))%4;
   let id=hunting?'beast'+((k+i)%6):'foe'+species;
   if(['rank','relic'].includes(type)&&!i)id=ids[k];
   if(type==='rank'&&i===1&&r.life[k].ally)id=ids[r.life[k].ally-1];
   if(elite&&i===0)id='foe3';
   const hp=(i===0?37:23)+threat+Math.floor(lev*.34)+(boss&&!i?9:0);
   const speed=[15,7,10,11][species]+(elite&&k%4===2?10:0);
   units.push(unit(id,hp,speed,8+Math.floor(lev/12)+Math.floor(threat/4),i));
  }
  if(years.injured())units[0].hp=units[0].max=Math.ceil(units[0].max*.8);
  if(vocations.done(2,2))for(const u of units.slice(0,n))u.speed+=2;
  r.trial={type,k,n,units,q:[],target:n,round:0,mp:vocations.done(6,2)?5:3,line:'前排挡近战。点敌人选目标，再下令。'};
  if(hunting)r.trace=0;
  if(type!=='urgent')frontier.clock();
  if(bridge22.live()){
   // Freeze the first turn only for a valid reload checkpoint. No enemy acts twice.
   r.trial.q=r.trial.units.map((u,i)=>i);r.trial.round=1;r.trial.realtime22=true;
   return show()
  }
  next(r.trial,[])
 }
 function aim(b,i){
  const list=side(b,true),u=b.units[i],a=foeId(u);
  if(!list.length)return [];
  if((b.round+u.lane)%3===0&&a===3)return list;
  if(a===0&&b.round%2===0)return [list.at(-1)];
  if(a===2)return [list.slice().sort((a,c)=>b.units[a].hp-b.units[c].hp)[0]];
  return [list[0]]
 }
 function enemyPower(b,u){
  return u.power+(linked(b)&&u===b.units[b.n]?Math.min(35,6*b.round):0)+((b.round+u.lane)%3===0?7:0)-(u.slow?3:0)
 }
 function hit(b,i,n,events,from,fx='strike'){
  const t=b.units[i];if(!t.hp)return;
  n=Math.max(0,n);const blocked=Math.min(t.armor,n);
  n-=blocked;t.armor-=blocked;
  if(i<b.n&&t.hp<=n&&!b.rescued&&(data().story[1]&&t.id===ids[data().story[1]-1]||i===0&&state.path.bones.includes(6))){
   b.rescued=true;n=t.hp-1
  }
  if(i===b.n&&linked(b))n=Math.floor(n*.18);
  if(i>=b.n&&b.type==='tower'&&b.k%4===1)n=n?Math.max(1,n-4):0;
  t.hp=Math.max(0,t.hp-n);events.push({from,i,n,fx})
 }
 function heal(b,i,v,events){
  const u=b.units[i];if(!u.hp||b.type==='tower'&&b.k%4===0)return;
  const d=Math.min(u.max-u.hp,v+(data().lesson===3?4:0));u.hp+=d;if(d)events.push({i,n:-d,fx:'mend'})
 }
 function enemy(b,i,events){
  const u=b.units[i],targets=aim(b,i),v=enemyPower(b,u);
  if(u.burn){hit(b,i,7,events,i,'blaze');u.burn--;if(!u.hp)return}
  if(foeId(u)===2&&b.round%3===2){
   const ally=side(b,false).find(j=>b.units[j].hp<b.units[j].max-8);
   if(ally!==undefined){heal(b,ally,12,events);return}
  }
  for(const j of targets){
   const t=b.units[j],reflect=t.armor>0&&t.mark>0;
   hit(b,j,v,events,i,'enemy');
   if(reflect){hit(b,i,t.mark,events,j,'counter');t.mark=0;if(!u.hp)break}
  }
  if(u.slow)u.slow--
 }
 function next(b,events){
  for(let step=0;step<20;step++){
   const friendsUp=side(b,true),enemiesUp=side(b,false);
   if(!friendsUp.length||!enemiesUp.length)return settle(b,!!friendsUp.length);
   if(!enemiesUp.includes(b.target))b.target=enemiesUp[0];
   if(!b.q.length){
    b.round++;if(b.round>32)return settle(b,false);
    if(b.round>1)b.mp=Math.min(6,b.mp+1);
    if(b.type==='tower'&&b.k%4===3)for(const j of friendsUp)hit(b,j,4,events,j,'blaze');
    const frost=frontier.weather()==='风雪';
    const speed=i=>b.units[i].speed-(frost&&b.units[i].lane===0?5:0)-(b.units[i].slow?8:0);
    b.q=[...friendsUp,...enemiesUp].sort((a,c)=>speed(c)-speed(a)||a-c);
   }
   const i=b.q[0];if(!b.units[i].hp){b.q.shift();continue}
   if(i<b.n){show(events);return}
   b.q.shift();enemy(b,i,events)
  }
 }
 function act(a){
  const b=current();if(!b)return;
  const i=b.q[0],u=b.units[i],me=u.id==='hero',r=data(),events=[],foes=side(b,false),all=side(b,true);
  const cost={basic:0,guard:0,swap:0,art:2,echo:2,spirit:2,ring:2,aid:0}[a];
  if(cost===undefined||b.mp<cost||a==='echo'&&(!me||!r.twin.length)||a==='spirit'&&(!me||!state.path.second)||a==='ring'&&(!me||!state.ring)||a==='aid'&&(!state.herb||!me))return;
  const back=all.find(j=>j!==i);if(a==='swap'&&back===undefined)return;
  const target=b.target,front=foes[0],ranged=u.id==='lu'||u.id==='qiu'||me&&myths.current().family>=3;
  const wind=(data().lesson===1?2:0)-(frontier.weather()==='山雨'?3:0);
  const punch=(j,v,f)=>hit(b,j,v,events,i,f);
  const guard=v=>{u.armor=Math.max(u.armor,v+(frontier.owned(4)?8:0)+(r.lesson===2?3:0));u.mark=8+state.traits.focus};
  let desc='',power=u.power+(u.opener||0);
  if(a!=='guard'&&a!=='swap'&&a!=='aid')u.opener=0;
  b.mp-=cost;
  if(a==='basic'){
   const j=ranged?target:front;
   punch(j,power+(ranged?wind:0),'strike');desc=label(u)+' 攻击 '+label(b.units[j]);b.mp++;
  }else if(a==='guard'){
   if(u.guarded){u.mark=0;u.armor=Math.min(u.armor,4);desc=label(u)+' 连续招架失衡，换一招！'}else {guard(20);b.mp+=2;desc=label(u)+' 防守反击'}
  }else if(a==='swap'){
   [u.lane,b.units[back].lane]=[b.units[back].lane,u.lane];guard(16);b.mp++;
   desc=label(u)+' 与 '+label(b.units[back])+' 换位';
  }else if(a==='aid'){
   state.herb=false;for(const j of all)heal(b,j,21,events);desc='全队疗伤'
  }else if(a==='echo'||a==='ring'){
   const x=state.path,k=a==='echo'?frontier.echo().k:x.rings.length?[ [0,5],[1,2],[3,4],[5,2],[3,4],[0,1],[4,5]][x.active][x.rings[x.active]]:state.gorge?.ring?state.gorge.ring==='rhino'?2:3:state.ring==='cat'?1:0;
   const v=power+(a==='echo'?6+2*r.twinPick:4+ascent.size()*2);
   desc=a==='echo'?frontier.echo().label:'魂环共鸣';
   if(k===2)b.units[target].armor=0;
   punch(target,v,'blaze');
   if(k===0)heal(b,i,14,events);
   if(k===1)guard(30);
   if(k===3||k===5)for(const j of foes)if(j!==target)punch(j,Math.floor(v*.6),'blaze');
   if(k===4)b.mp++;
  }else if(me){
   const m=a==='spirit'?myths.byId[state.path.second]:myths.current(),g=m.family,t=m.index%8;
   const w=characterOrigins.lookup(m.id),v=power+Math.ceil(w.damage*.65)+(frontier.owned(1)?4:0);
   b.lastSpirit=m.id;desc=m.skill;const dest=g===1?front:target;
   if(g===1||t===0)b.units[dest].armor=0;
   const finisher=(g===2&&b.units[dest].hp*2<=b.units[dest].max?18:0)+(t===3&&u.hp*2<u.max?15:0);
   punch(dest,v+finisher+(t===0?6:0)+(g===1?5:0),'blaze');
   if(g===0||t===5)for(const j of foes)if(j!==dest)punch(j,Math.ceil(v*.43),'blaze');
   if(g===3)all.forEach(j=>heal(b,j,10,events));
   if(g===4){b.units[dest].slow=2;b.q=b.q.filter(j=>j!==dest)}
   if(g===2)heal(b,i,7,events);
   if(t===1)b.mp++;if(t===2)b.units[dest].burn=2;
   if(t===4)u.armor+=10;if(t===6)heal(b,i,12,events);if(t===7)u.speed=Math.min(32,u.speed+5)
  }else{
   desc=allies[ids.indexOf(u.id)];
   if(u.id==='lan'){for(const j of all)b.units[j].armor+=13;guard(22);punch(front,power,'counter')}
   if(u.id==='yin')for(const j of foes){b.units[j].armor=0;punch(j,power+2,'blaze')}
   if(u.id==='qiu'){all.forEach(j=>heal(b,j,power+8,events));punch(target,7,'mend')}
   if(u.id==='lu')punch(target,power+21+wind,'strike')
  }
  if(me){
   const path=a==='swap'?0:a==='art'&&b.lastBasic?1:a==='guard'&&!u.guarded?2:-1;
   const v=path<0?0:branches.trigger(path);
   if(v){
    if(path===2)u.armor+=v;
    else if(side(b,false).length)punch(b.units[target].hp?target:side(b,false)[0],v,'echo');
    desc+=' · '+branches.note(path)
   }
   b.lastBasic=a==='basic'
  }
  if(me&&a!=='aid'&&a!=='swap'){
   const t=b.units[target],category=({basic:'basic',guard:'guard',art:'art',spirit:'art',echo:'ring',ring:'ring'})[a];
   const [h,s,hp,mp,tag]=talents.react(b,myths.current(),category,u.hp,u.max,t.hp,t.max);
   if(h&&side(b,false).length)punch(t.hp?target:side(b,false)[0],h,'echo');
   if(s)u.armor+=s;if(hp)heal(b,i,hp,events);b.mp+=mp;
   if(tag){desc+=' · '+tag;gameSound.effect('resonate'+(myths.current().family))}
  }
  u.guarded=a==='guard';if(a!=='guard'&&a!=='swap'&&u.id!=='lan')u.mark=0;
  b.mp=Math.min(b.mp,6);b.line=desc;b.q.shift();next(b,events)
 }
 function settle(b,won){
  const r=data(),x=state.path,nextPage=fns()[b.type];r.trial=null;
  if(won){
   gameSound.effect('win');r.victories++;r.essence++;state.coins+=6;
   if(!r.hidden)state.renown++;
   frontier.log(title[b.type]+'告捷。灵髓 +1，银铢 +6。')
  }else {gameSound.effect('hurt');years.injury();frontier.log(title[b.type]+'失利。')}
  if(['siege','refuge'].includes(b.type))return clans.result(b,won);
  if(!won)return pane('暂时撤回 · '+title[b.type],years.injured()?'负伤三日，体力暂降两成。去药庐疗伤或休整。':'试试先除掉后排霜使，或让阿岚替队伍挡伤。',[
   ['返回整备',nextPage],...(years.injured()?[['去药庐',years.clinic]]:[]),['调整队伍',frontier.team],['回到山河图',frontier.map]
  ],8);
  if(b.type==='urgent'){if(vocations.done(1,2))r.essence+=2;return frontier.resolve(b.k,2)}
  if(b.type==='seal')return frontier.unseal(b.k);
  let msg='灵髓 +1，银铢 +6。';
  if(b.type==='duel'){r.duel++;if(r.duel%3===0){state.rank++;msg+=' 三胜奖励，修炼点 +1。'}}
  if(b.type==='tower'){r.floor++;msg+=' 第 '+r.floor+' 重已通过。';if(r.floor%3===0)msg+=' 全队永久体力 +3。'}
  if(b.type==='rank'){const id=ids[b.k];meet(id);state.bond[id]=Math.min(4,affinity(id)+1);x.duels++;msg+=' '+name(b.k)+'信赖提升。'}
  if(b.type==='rescue'){r.story[0]=2;meet('lan');state.bond.lan=3;x.allies[0]=1;msg='你把最后一个孩子抱上岸。阿岚终于肯向你说出她弟弟的秘密。'}
  if(b.type==='relic'){r.loot++;r.practice=state.day;r.essence+=2;state.path.world[b.k]=Math.max(0,x.world[b.k]-2);msg='古玉化为三枚灵髓。'+name(b.k)+'错失机缘，退回两级。'}
  if(b.type==='hunt'||b.type==='twin'){
   r.herd[b.k]=Math.max(0,r.herd[b.k]-1);r.track=-1;r.beastXP++;
   if(b.type==='twin'){r.twinPick=r.twin.length;r.twin.push(b.k);msg='第二武魂获得 '+frontier.echo().label+'。'+frontier.echo().detail}
   else {r.essence++;msg='获得两枚灵髓。'+frontier.beasts[b.k]+'现存 '+r.herd[b.k]+' 头。'}
  }
  notice(msg,nextPage,b.type==='tower'?6:8)
 }
 function art(u){
  if(u.id==='hero')return birth16.face();
  if(ids.includes(u.id))return 'actor-'+u.id;
  if(u.id.startsWith('beast'))return 'beast-'+u.id.slice(-1);
  return 'figure-'+(4+foeId(u))
 }
 function show(events=[]){
  if(current()?.realtime22&&bridge22.live()){
   const trial=current();
   return bridge22.squad(trial,label,settle,fns()[trial.type]);
  }
  const b=current(),r=data(),turn=b.q[0],u=b.units[turn],hero=turn===0;
  const alliesUp=side(b,true),enemies=side(b,false);
  const first=b.q.find(j=>j>=b.n&&b.units[j].hp);
  const next=first===undefined?'敌方本轮行动结束':label(b.units[first])+' → '+aim(b,first).map(i=>label(b.units[i])).join('、')+' 约 '+enemyPower(b,b.units[first]);
  const html='<div class="squadField">'+b.units.map((t,i)=>{
   const mine=i<b.n;
   const depth=(mine?alliesUp:enemies).indexOf(i);
   const pos=(mine?1:-1)*[10,29,40][Math.max(0,depth)];
   const hp=Math.ceil(t.hp/t.max*100);
   const preview=!mine&&first===i;
   return '<button data-unit="'+i+'" class="unit '+(mine?'us':'them')+(i===turn?' turn':'')+(i===b.target?' aim':'')+'" style="left:'+(50-pos)+'%;top:'+([55,31,65][Math.max(0,depth)])+'%" '+(!t.hp?'hidden':'')+(mine?' disabled':'')+'><span class="token">'+(linked(b)&&i===b.units.length-1?'阵眼 ':preview?'◆ ':'')+label(t)+'<i style="--hp:'+hp+'%"></i><em>'+t.hp+(t.armor?'　盾'+t.armor:'')+(t.burn?'　灼':'')+(t.slow?'　缓':'')+'</em></span><img alt="" src="'+art(t)+'.webp"></button>'
  }).join('')+'<div class="moves">'+b.q.filter(i=>b.units[i].hp).map(i=>'<span class="'+(i<b.n?'ally':'enemy')+'">'+label(b.units[i])+'</span>').join('')+'</div></div>';
  const acts=[['普攻 · 回 1',()=>act('basic'),false,hero&&myths.current().family>=3||['lu','qiu'].includes(u.id)?'远程点选':'近战优先前排'],
    [(hero?myths.current().skill:allies[ids.indexOf(u.id)])+' · 2',()=>act('art'),b.mp<2,hero?talent(myths.current()):['队伍获盾','横扫破甲','群体回血','狙击后排'][ids.indexOf(u.id)]],
    ['招架 · 回 2',()=>act('guard'),false,u.guarded?'连续招架会失衡':'护盾与反击'],['换位 · 回 1',()=>act('swap'),alliesUp.length<2,'与前排或第二位交换']];
  if(hero){
   for(const [idx,k] of [[3,0],[1,1],[2,2]])if(branches.trigger(k)&&!(k===2&&u.guarded))acts[idx][3]=branches.note(k)+(k===1&&!b.lastBasic?' · 先普攻':'');
  }
  if(hero&&state.ring)acts.push(['本命魂环 · 2',()=>act('ring'),b.mp<2]);
  if(hero&&state.path.second)acts.push(['双生 · '+myths.byId[state.path.second].skill,()=>act('spirit'),b.mp<2,'消耗 2 · '+talent(myths.byId[state.path.second])]);
  if(hero&&r.twin.length)acts.push([frontier.echo().label+' · 2',()=>act('echo'),b.mp<2]);
  if(hero&&state.herb)acts.push(['药草 · 群疗',()=>act('aid')]);
  acts.push(['战术 / 撤退',pause]);
  const backdrop={duel:'land-5.webp',rank:'land-7.webp',urgent:['field-crossing.webp','field-village.webp','field-gorge.webp','field-sky.webp'][b.k],siege:'land-2.webp',hunt:'land-1.webp',twin:'field-gorge.webp',rescue:'field-crossing.webp',refuge:'field-village.webp',seal:3,tower:6,relic:3}[b.type]??8;
  if(linked(b)&&!hero&&['lu','qiu'].includes(u.id))acts[0][3]='点阵眼后普攻';
  const panel=pane(title[b.type]+' · '+b.round+' 回合　'+label(u)+'行动　魂力 '+b.mp+'/6',(linked(b)?'先点后排阵眼，用远程或魂环破阵。前排每轮变强！':b.line)+'　｜　'+next,acts,backdrop,html,'formation','battle',b.type==='tower'||b.type==='seal'?2:b.type==='siege'?1:0);
  if(!panel)return;
  const buttons=Array.from(panel.querySelectorAll('.unit'));
  for(const j of enemies)buttons[j].onclick=()=>{b.target=j;show()};
  if(!events.length||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const field=panel.querySelector('.squadField');
  if(events.some(e=>e.fx==='blaze'||e.fx==='echo')){
   const m=myths.byId[b.lastSpirit]||myths.current();
   field.style.setProperty('--hue',[204,39,5,155,267][m.family]+'deg');
   for(const e of events.filter(e=>e.fx==='blaze'||e.fx==='echo')){
    const t=buttons[e.i],f=buttons[e.from??e.i];
    const trail=document.createElement('div');trail.className='arc14 arc'+(m.family);
    const dx=t.offsetLeft-f.offsetLeft,dy=t.offsetTop-f.offsetTop;
    trail.style.cssText='left:'+f.offsetLeft+'px;top:'+f.offsetTop+'px;width:'+Math.max(60,Math.hypot(dx,dy))+'px;transform:rotate('+Math.atan2(dy,dx)+'rad)';
    field.append(trail)
   }
  }
  if(events.some(e=>e.fx==='blaze'&&e.from===0)){
   const flash=document.createElement('img');
   flash.className='burstArt';flash.alt='';flash.src=(myths.byId[b.lastSpirit]||myths.current()).pic;field.append(flash)
  }
  panel.classList.add('resolving');
  const actors=[...new Set(events.map(e=>e.from).filter(v=>v!==undefined))];
  const delay=i=>Math.max(0,actors.indexOf(i))*135;
  gameSound.effect(events.some(e=>e.fx==='blaze')?'skill':'hit');
  for(const j of actors){
   const from=buttons[j],to=buttons[events.find(e=>e.from===j).i];
   const dx=(to.offsetLeft-from.offsetLeft)*.54,dy=(to.offsetTop-from.offsetTop)*.65;
   from.querySelector('img').animate?.([{translate:'0px 0px'},{translate:dx+'px '+dy+'px',offset:.42},{translate:'0px 0px'}],{duration:275,delay:delay(j),easing:'ease-out'});
  }
  for(const e of events){
   const t=buttons[e.i],s=document.createElement('b');
   s.className='number '+e.fx;s.textContent=e.n<0?'+'+(-e.n):e.n?'−'+e.n:'挡';
   s.style.left=t.style.left;s.style.top=t.style.top;s.style.animationDelay=delay(e.from)+75+'ms';field.append(s);
   t.querySelector('img').animate?.([{filter:'brightness(1)'},{filter:'brightness(2.3)'},{filter:'brightness(1)'}],{duration:210,delay:delay(e.from)+80});
   const flare=document.createElement('i');flare.className='flare '+e.fx;flare.style.cssText=s.style.cssText;field.append(flare)
  }
  const controls=Array.from(panel.querySelectorAll('button:not(:disabled)'));
  controls.forEach(el=>el.disabled=true);
  setTimeout(()=>{panel.classList.remove('resolving');controls.forEach(el=>el.disabled=false)},Math.max(170,actors.length*110+88))
 }
 function pause(){
  const b=current();
  pane('战阵手册','每轮按速度行动。蓝色为己方，金边是当前人物，红色为目标。点选敌人后出招。近战先打前排，游侠与远程能点杀后排。\n全队共用魂力。招架恢复 2 点，换位可救下前排。32 回合未分胜负会撤退。\n战斗进度已自动保存。',[
   ['回到战阵',()=>show()],['确认撤退',()=>{data().trial=null;frontier.log('主动退出'+title[b.type]);fns()[b.type]()}],['保存并回首页',titleScreen]
  ],8)
 }
 function titleScreen(){saveAndExit()}
 return {valid,begin,show,act,talent}
})();
function saveAndExit(){writeCheckpoint();title()}
