'use strict';
const frontier=(()=>{
 const ids=['lan','yin','qiu','lu'],surnames=['沈砚','黎照','陆衡','苏弦','云岫','温澜','叶归','楚问'];
 const robes=['行云客','金阙使','赤岭将','碧潮引'];
 const districts=['月渡镇','猎魂山谷','演武台','宗门','镜湖桥','古殿','军议堂'];
 const beasts=['琉璃玉角鹿','银月影豹','玄岳龙犀','逐风青鸾','九幽苍龙','焚天金猊'];
 const goods=['绛云袍','归元佩','踏雪靴','映日冠','落霞披风','龙髓玉'];
 const effects=['体力 +12','本命技 +4','战阵速度 +4','每战首击 +9','护阵额外 +8','全队体力 +12'];
 const locals=['乌桐','霁北','云麓','分殿'];
 const phase=()=>['清晨','正午','黄昏','子夜'][data().time];
 const weather=()=>['晴','山雨','薄雾','晴','风雪','晴','山雨'][(state.day+ascent.init().cleared.seed)%7];
 const name=i=>friends[ids[i]].name;
 function init(p=state){
  if(p.front)return p.front;
  const look=({village:0,hall:1,star:2,sky:3})[p.birth?.faction]??0;
  const n=p.ring?(p.gorge?.ring?2+(p.path?.rings.length||0):1):0;
  p.front={look,alias:look,origin:0,place:0,time:0,hidden:0,coinDay:0,practice:0,fame:0,
    seals:[3,6,9].map(k=>+(k<=n)),twin:[],twinPick:0,crew:[],outfit:[-1,-1,-1],bag:[0,0,0,0,0,0],
    herd:[4,3,4,3,2,3],trace:0,track:-1,trail:0,beastXP:0,essence:0,trade:[0,0,0],loan:0,lesson:0,
    city:[0,0,0],keep:[0,0,0],students:[0,0,0,0,0,0],stance:0,war:[12,12],reign:0,
    life:ids.map((_,i)=>({at:(i+2)%5,plan:(i+1)%4,renown:0,school:(i*2)%8,ally:0})),
    since:0,solved:0,tax:0,circle:0,duel:0,cycle:1,floor:0,story:[0,0,0,0],memo:[],trial:null,victories:0,loot:0};
  return p.front
 }
 const data=()=>init();
 const num=(v,n=1e7,a=0)=>Number.isSafeInteger(v)&&v>=a&&v<=n;
 const arr=(a,len,n=1e7,min=0)=>Array.isArray(a)&&a.length===len&&a.every(v=>num(v,n,min));
 function valid(p){
  const r=p.front;if(r===undefined)return true;if(!r||Array.isArray(r))return false;
  const fields={look:3,alias:7,origin:2,place:6,time:3,hidden:1,track:5,trace:3,trail:6,stance:2,reign:3,floor:12,twinPick:8,cycle:1e7};
  return Object.entries(fields).every(([k,max])=>num(r[k],max,k==='track'?-1:0))
    &&['since','solved','tax','practice','fame','coinDay','beastXP','essence','loan','lesson','circle','duel','victories','loot'].every(k=>num(r[k]))
    &&r.cycle>0&&r.solved<=Math.ceil(p.day/5)&&r.since<=Math.ceil(p.day/5)&&r.lesson<=3
    &&arr(r.seals,3,1)&&arr(r.outfit,3,5,-1)&&arr(r.bag,6,1)&&r.outfit.every((v,i)=>v===-1||v%3===i&&r.bag[v])
    &&arr(r.herd,6,6)&&arr(r.trade,3,3)&&arr(r.city,3,3)&&arr(r.keep,3,5)&&arr(r.students,6,6)&&arr(r.war,2,60)&&arr(r.story,4,5)
    &&Array.isArray(r.twin)&&r.twin.length<=9&&r.twin.every(v=>num(v,5))&&(!r.twin.length||!!p.path?.second&&r.twinPick<r.twin.length)
    &&Array.isArray(r.crew)&&r.crew.length<=2&&r.crew.every(v=>num(v,3)&&p.friends?.includes(ids[v])&&p.path?.allies[v]!==2)&&new Set(r.crew).size===r.crew.length
    &&Array.isArray(r.life)&&r.life.length===4&&r.life.every(v=>v&&num(v.at,6)&&num(v.plan,3)&&num(v.renown)&&num(v.school,7)&&num(v.ally,4))
    &&Array.isArray(r.memo)&&r.memo.length<=15&&r.memo.every(t=>typeof t==='string')
    &&(r.trial===null||!p.battle&&!p.pendingReward&&!p.inLeague&&p.weapon&&skirmish.valid(r.trial))
 }
 const owned=n=>data().outfit.includes(n);
 const figure=()=>data().look;
 function caption(){const r=data();return '第 '+state.day+' 日　'+phase()+' · '+weather()+'　'+state.coins+' 银铢'}
 function log(t){
  const r=data();r.memo.unshift('第'+state.day+'日　'+t);r.memo=r.memo.slice(0,15);addLog(t)
 }
 function save(){writeCheckpoint()}
 function clock(steps=1){
  const r=data();r.time+=steps;
  if(r.time>=4){const d=Math.floor(r.time/4);r.time%=4;advance(d)}
 }
 function tick(old){
  const r=data(),x=ascent.init();
  for(let day=old+1;day<=state.day;day++){
   if(r.since&&day%5===1&&day>1){const last=(day-1)/5;if(r.solved!==last)missed(last);log('月渡镇张贴了新告示 · '+reports[issueNo(last+1)][0])}
   for(let i=0;i<6;i++){
    if((day+i)%4===0)r.herd[i]=Math.min(6,r.herd[i]+1);
    if((day+i)%7===0&&r.herd[i]>2){r.herd[i]--;r.herd[(i+1)%6]=Math.min(6,r.herd[(i+1)%6]+1)}
   }
   const i=years.roll(4),a=r.life[i];
   a.at=[2,1,4,3][a.plan];a.renown+=1;
   if(a.plan===0){
    a.school=(a.school+1)%8;x.world[i]=Math.min(89,x.world[i]+2);
    log(name(i)+'转入'+campus.schools[a.school][0]+'，在擂台学成新招。')
   }else if(a.plan===1){
    const k=(day+i+r.cycle)%6;
    if(r.herd[k]>1){r.herd[k]--;a.renown+=2;log(name(i)+'在北山猎到'+beasts[k]+'，此处只剩 '+r.herd[k]+' 头。')}
    else log(name(i)+'护送幼兽迁往镜湖。')
   }else if(a.plan===2){
    const side=i%2;r.war[side]=Math.min(60,r.war[side]+(x.allies[i]===2?4:2));log(name(i)+'替'+['霁北','云麓'][side]+'护送军粮。')
   }else{
    a.ally=1+(i+1+years.roll(3))%4;
    log(name(i)+'向'+name(a.ally-1)+'递了同门帖，两人将结伴争榜。')
   }
   a.plan=(a.plan+1+years.roll(3))%4;
   if(day%3===0){
    if(r.story[0]===3)r.war[0]=Math.min(60,r.war[0]+4);
    if(vocations.done(7,2))r.essence++;
    if(vocations.done(3,1)&&x.guild)x.honor+=2;
    const n=(vocations.done(0,1)?6:0)+(r.reign===3&&r.trade.some(Boolean)?6:0)+(vocations.done(5,2)?2:1)*r.trade.reduce((t,k,j)=>t+k*(3+j),0)+r.city.filter(v=>v===3).length*4;
    if(n){state.coins+=n;log('商铺和领地结算，收到 '+n+' 银铢。')}
   }
   if(day%5===0&&r.reign!==3){
    const place=(day/5-1)%3,side=r.war[0]===r.war[1]?day%2:+(r.war[1]>r.war[0]);
    if(r.city[place]===3&&r.keep[place]>0){r.keep[place]--;log(clans.places[place]+'守住了，驻军消耗一层。')}
    else {r.city[place]=1+side;log(['霁北','云麓'][side]+'占领'+clans.places[place]+'，下次征战将遇到该国守军。')}
    if(!r.reign&&Math.max(...r.war)>=32&&Math.abs(r.war[0]-r.war[1])>=8){r.reign=side+1;log('两军签下城约，'+['霁北','云麓'][side]+'占据上风。可到军议堂改写战局。')}
   }
   if(day%7===0)log('花灯节开市！当天酒馆可领一份节礼。')
   if(day%8===0&&r.story[0]===1){r.story[0]=4;r.crew=r.crew.filter(k=>k!==0);if(state.partner==="lan")state.partner=null;log('渡船离开了。没等到你的信，阿岚跟随商队出走了。')}
  }
 }
 // The same actions drive the touch UI and the headless playthroughs.
 function pane(title,body,actions,art=0,custom='',style='',bus='explore',track){
  mode=style==='formation'?'battle':'dialog';save();
  const image=typeof art==='number'?'interior-'+art+'.webp':art;
  if(!custom&&encounter.pane(title,body,actions,image,style))return;
  const html='<div class="panorama" style="--vista:url('+image+')">'+custom+'</div>';
  prompt(title,body,actions,html,'saga '+style);
  if(track!==undefined)gameSound.scene(bus,track);
  if(typeof document.getElementById!=='function')return;
  if(state)document.body.dataset.climate=weather();
  const panel=document.querySelector('.card.saga'),buttons=panel.querySelectorAll('.choices button');
  buttons.forEach((b,i)=>{
   const a=actions[i];if(a[3]){b.classList.add('hasNote');const span=document.createElement('small');span.textContent=a[3];b.append(span)}
   if(a[4])b.dataset.flag=a[4];
  });
  return panel
 }
 function notice(t,fn=map,art=0){log(t);pane('行路见闻',t,[['继续',fn],['回到山河图',map]],art)}
 function destination(id,fn){const r=data();if(id!==r.place){clock();r.place=id}const y=years.init();[y.x,y.y]=roam.spots[id];fn()}
 const marker=[[81,42],[73,15],[48,82],[19,19],[45,43],[15,65],[83,78]];
 const labels=['月渡镇','猎魂山谷','演武台','宗门','镜湖桥','古殿','军议堂'];
 const hints=['踏进月渡镇，去酒馆结识队友。','去猎魂山谷，追踪兽群。','点演武台，体验三人对战。','登上云中阙，拜师或自立门户。'];
 // One bulletin per five in-game days. Only started expeditions have deadlines.
 const reports=[
  ['火烧粮仓','仓顶冒出黑烟，孩子还被关在账房里。有人趁乱截走粮车，追出去就赶不上救人。','请船工破门 · 8 银铢','秋白领人走暗渠','追走私船','粮运中断，拍卖行本期加价 5 银铢。',4],
  ['白鹿闯市','两头玉角鹿在药市横冲直撞。兽医发现它们都被人系了响铃，山上的幼鹿正循声找来。','用灵髓引开 · 1 枚','以猎人的经验解铃','抓住系铃人','玉角鹿群迁走了两头。',0],
  ['风井里的歌','矿井塌方。井口不断传来一支童谣，守军认定那是山贼的暗号，要封死井口。','请矿工掘井 · 10 银铢','派本门弟子探路','护送矿工下井','矿路封闭，北山驻军撤走一层。',3],
  ['被偷的名字','十二张入学凭据全填了一个名字。门房要退回整船人，可有人根本没有回程的船钱。','买下回程船票 · 12 银铢','请同窗联名作证','追回真正的名册','十二人随船离开，边境两国各多招两人。',5]
 ];
 const period=()=>1+Math.floor((state.day-1)/5);
 const issueNo=t=>(t-1)%reports.length;
 function missed(t){
   const i=issueNo(t),r=data();
   if(i===0)r.tax=t+1;
   if(i===1)r.herd[0]=Math.max(0,r.herd[0]-2);
   if(i===2)r.keep[0]=Math.max(0,r.keep[0]-1);
   if(i===3)r.war=r.war.map(v=>Math.min(60,v+2));
   log(reports[i][0]+' · '+reports[i][5])
 }
 function resolve(i,way){
   const r=data(),t=period();if(r.solved===t||issueNo(t)!==i)return bulletin();
   r.solved=t;r.circle++;const pay=[8,1,10,12][i];
   if(way===0){if(i===1)r.essence-=pay;else state.coins-=pay}
   const end=[
    ['门被踹开了。粮车没能追回，船工却把半张渡口契书塞给你。','秋白背着孩子从暗渠出来，孩子把点火人的名字写在了地上。','截回军粮时，账房已经烧成灰。孩子被邻居救出，可再没人认得点火的人。'],
    ['幼鹿跟着灵髓的光一路跑回山谷。','你用布裹住响铃，头鹿安静地跟着你穿过药市。','那人丢下一袋响铃跑了。兽医把两头母鹿送回山谷。'],
    ['井下最后一盏灯熄灭前，孩子们听见了铁镐的声音。','弟子接着唱下半句，井底立刻传来了回应。','山贼守着井眼等赎金。你把孩子们带回了家。'],
    ['十二张船票退回来十一张。有人决定留下做工读生。','同窗认出了笔迹，门房重新补发了十二份入学证。','名册在旧当铺里。下一个清晨，十二个名字逐一响起。']
   ][i][way];
   let reward='';
   if(i===0){if(way===2){r.war[r.stance===1?0:1]=Math.min(60,r.war[r.stance===1?0:1]+6);reward=(r.stance===1?'霁北':'云麓')+'军力 +6'}else {r.fame++;if(way===0){r.trade[2]=Math.min(3,r.trade[2]+1);reward='渡口商号升一级，民望 +1'}else {state.bond.qiu=Math.min(4,affinity('qiu')+1);reward='秋白信赖提升，民望 +1'}}}
   if(i===1){r.herd[0]=Math.min(6,r.herd[0]+2);r.essence+=2;reward='鹿群回迁，灵髓 +2'}
   if(i===2){r.fame++;if(r.city[0]===3){r.keep[0]=Math.min(5,r.keep[0]+2);reward='北山增援两层，民望 +1'}else{state.coins+=16;reward='矿工酬谢 16 银铢，民望 +1'}}
   if(i===3){state.renown+=3;r.fame++;state.rep.school+=2;reward='名望 +3，书院声望 +2，民望 +1'}
   notice(end+' '+reward+'。',map,reports[i][6])
 }
 function bulletin(){
   const r=data(),t=period(),i=issueNo(t),q=reports[i];
   if(r.solved===t)return pane('镇报 · 已结案','你已处理 '+r.circle+' 桩急事。第 '+(5*t+1)+' 日更换告示。',[['去客栈',inn],['返回',map]],0);
   const help=[r.crew.includes(2),r.beastXP>=2,r.students.some(Boolean),state.homeSchool!==undefined||state.rep.school>=2][i];
   const hint=['需要秋白在队','猎场获胜 2 次','至少招收一位弟子','入学或书院声望 2'][i];
   pane(q[0]+' · 截至第 '+5*t+' 日',q[1],[
    [q[2],()=>resolve(i,0),i===1?!r.essence:state.coins<[8,1,10,12][i],state.coins+' 银铢 · '+r.essence+' 灵髓'],
    [q[3],()=>resolve(i,1),!help,hint],
    [q[4],()=>skirmish.begin('urgent',i),false,'战阵出动，失利可再来'],
    ['先去准备',map]
   ],q[6])
 }
 function map(){
  if(!state.weapon)return awaken(map);
  const r=data(),x=ascent.init();
  if(!r.since)r.since=period();
  const pins=marker.map(([x,y],i)=>'<button class="point '+(r.place===i?'at':'')+'" style="left:'+x+'%;top:'+y+'%" data-p="'+i+'">'+labels[i]+'</button>').join('');
  const guests=r.life.map((a,i)=>years.init().wounds[i]>state.day||r.crew.includes(i)?'':'<img class="wanderer" src="actor-'+ids[i]+'.webp" style="left:'+(marker[a.at][0]+(i%2?4:-4))+'%;top:'+(marker[a.at][1]+(i>1?7:0))+'%" alt="'+name(i)+'">').join('');
  const ops=[['人物 · '+birth16.name(),profile,false,ascent.name()+' · '+myths.current().name],['队伍 · '+(r.crew.length+1)+'/3',team,false,'招募、换位、同行心愿'],['魂环与突破',ascent.hub,false,'本命 '+ascent.size()+' 环　双生 '+r.twin.length+' 环'],['大陆风云',news,false,'人物行踪、城战与史册'],['江湖旧闻',realm.hub,false,'奇遇、转学与师门'],['回到当地',explore]];
  ops.splice(1,0,[r.solved===period()?'镇报 · 已结案':'急报 · '+reports[issueNo(period())][0],bulletin,false,r.solved===period()?'第 '+(period()*5+1)+' 日更新':'剩 '+(period()*5-state.day+1)+' 天 · 选择处理方式']);
  ops.unshift(['自由行走',roam.open,false,years.life()],['人生志向',vocations.hub],['来信 · '+years.init().affairs.length+' 封',years.events]);
  const hint=characterOrigins.pending()?'尚有委托未交。回到当地找'+characterOrigins.faction().contact+'，完成后可以猎魂。':r.story[0]===1?'阿岚在镜湖桥等你的信。下个逢八日之前赶到。':r.memo[0]||hints[r.time];
  const panel=pane('山河行 · '+caption(),hint+'\n'+championship.summary()+(state.league?.results.length?'　'+state.league.results.at(-1):''),ops,7,'<div class="sky t'+r.time+'"></div>'+guests+pins,'atlas12','explore',r.time===3?2:0);
  if(panel)panel.querySelectorAll('.point').forEach((b,i)=>b.onclick=()=>destination(i,[town,hills,arena,clans.hall,bridge,ruins,clans.war][i]))
 }
 function profile(){
  const r=data(),m=myths.current(),f=characterOrigins.faction(),x=ascent.init();
  const origin=['平民子弟','世家继承人','隐修弟子'][r.origin];
  const info='<div class="lifeHero"><img class="lifeSoul" src="'+m.pic+'"><img src="'+birth16.picture(r.look)+'"><div><b>'+birth16.name()+'</b><span>'+ascent.name()+'</span><span>'+(years.age())+' 岁 · '+origin+'</span><span>'+(f?.name||'自立')+' · '+ascent.schools()+'</span><span>'+['学徒','护送学员','驿站信使'][Math.max(0,['scout','ward','courier'].indexOf(state.birth?.role))]+' · '+r.victories+' 胜</span></div></div>';
  pane('个人档案 · '+m.name,(state.birth?.stats?birth16.label()+'\n':'')+'战阵天赋　'+skirmish.talent(m)+'\n'+(x.second?'双生 · '+myths.byId[x.second].name+'　':'')+'名望 '+state.renown+'　'+r.outfit.map((n,i)=>goods[n]||['衣装','佩饰','足具'][i]+'空位').join(' / '),[
    ['人生志向 · '+vocations.title(),vocations.hub],['武魂进化',talents.hub],['更衣 · 装束与发饰',()=>wardrobe(profile)],['易名 · '+birth16.name(),()=>{if(state.birth?.stats)return birth16.rename(state.birth,()=>{writeCheckpoint();profile()});r.alias=(r.alias+1)%8;writeCheckpoint();profile()}],
    [r.hidden?'显露实力':'隐匿实力',()=>{r.hidden=1-r.hidden;profile()},false,r.hidden?'不计声望，争宝时可偷跑':'战阵胜利可积累名声'],['行囊与精炼',()=>pack22.open(profile)],['随身装备',gear],['生平经历',()=>pane('行迹',state.log.slice(-18).reverse().join('\n')||'新的一页。',[['返回',profile]],5)],['返回山河图',map]
  ],6,info,'lifeCard')
 }
 function wardrobe(back,draft){
  if(!draft&&typeof appearance22!=='undefined')return appearance22.open(back);
  const choose=i=>{if(draft)draft.look=i;else {data().look=i;save()}back()};
  const p=pane('衣装 · 选一身行头','服装影响立绘、探索与出战形象。',robes.map((n,i)=>[n,()=>choose(i)]).concat([['返回',back]]),6,
    '<div class="closet">'+robes.map((n,i)=>'<button aria-label="试穿'+n+'"><img src="'+birth16.picture(i)+'"></button>').join('')+'</div>');
  if(p)p.querySelectorAll('.closet button').forEach((el,i)=>el.onclick=()=>choose(i))
 }
 function roots(draft,back){
  const pick=i=>{draft.origin=i;back()};
  dialog('家世与装束','家世会改变开局资源和后续机缘。衣装可随时更换。',[
   ['平民子弟 · 相识阿岚',()=>pick(0)],['世家继承人 · 领一间商铺，欠银 24',()=>pick(1)],['隐修弟子 · 额外两枚灵髓',()=>pick(2)],
   ['挑选衣装',()=>wardrobe(()=>roots(draft,back),draft)],['返回',back]
  ],'',{art:draft.faction,place:'出身'})
 }
 function seed(p,draft){
  const r=init(p);r.origin=draft.origin||0;r.look=draft.look??r.look;r.alias=r.look;
  if(r.origin===1){r.trade[0]=1;r.loan=24}
  if(r.origin===2)r.essence=2;
  if(!r.origin&&draft.origin===0){p.friends=['lan'];p.bond.lan=1}
 }
 function town(){
  const r=data();
  pane('月渡镇 · '+caption(),'沿河的门面已换了主人。'+(r.loan?'家中欠款 '+r.loan+' 银铢，偿清后才能扩铺。':'出入各处会留下新的行迹。'),[
    ['酒馆 · 招募与听闻',tavern],['客栈 · 昼夜交替',inn],['拍卖行 · 装备',market],['商街 · 购置产业',shops],['学院 · 藏书阁',library],['返回山河图',map]
  ],0,'','','explore',1)
 }
 function tavern(){
  const r=data(),opts=[];
  if(state.day%7===0&&r.coinDay!==state.day)opts.push(['花灯节 · 领节礼',()=>{r.coinDay=state.day;r.essence++;notice('猜中灯谜，赢得一枚灵髓。',tavern)}]);
  if(!r.story[0])opts.push(['接过阿岚的密信',()=>{meet('lan');r.story[0]=1;notice('「他们说今晚最后一班船没人坐。」信纸上却印了十七个指印。下个逢八日之前，去镜湖桥查证。',bridge)}]);
  for(let i=0;i<4;i++)if(!invited(ids[i]))opts.push(['请'+name(i)+'入席 · 2 银铢',()=>{state.coins-=2;meet(ids[i]);clock();if(r.crew.length<2)r.crew.push(i);notice('你与'+name(i)+'互通姓名。'+(r.crew.includes(i)?'已加入战阵。':'可在队伍中换人。'),team)},state.coins<2]);
  opts.push(['组建队伍',team],['回到镇上',town]);
  pane('不归楼 · 酒馆',r.story[0]===1?'船夫喝完酒就往桥头去了。':'说书人正在讲'+name(r.life.findIndex(v=>v.renown===Math.max(...r.life.map(a=>a.renown))))+'的故事。每逢第七日有花灯会。',opts,0)
 }
 function inn(){
  const r=data();
  pane('听雨客栈 · '+caption(),'山雨降低远程伤害，薄雾方便追踪，风雪减慢前排，深夜争宝能抢先手。'+(ascent.caution(1)||''),[
   ['歇一时辰',()=>{clock();inn()}],['留宿至次日 · 2 银铢',()=>{state.coins-=2;advance(1);r.time=0;state.herb=true;inn()},state.coins<2,'带走一份药草'],['返回镇上',town]
  ],1,'','','explore',2)
 }
 function library(){
  const r=data(),text=['读《飞羽录》 · 远程 +2','读《山门志》 · 格挡 +3','读《医经》 · 治疗 +4'];
  pane('学院藏书阁',ascent.schools()+' · 只能同时修习一本，换书消耗一个时辰。',text.map((n,i)=>[(r.lesson===i+1?'◆ ':'')+n,()=>{r.lesson=i+1;if(r.reign===2&&r.story[3]!==i+1){state.coins+=3;r.story[3]=i+1;log("云麓补助 3 银铢。")}clock();library()}]).concat([['走访八院',()=>campus.browse()],['返回',town]]),5)
 }
 function gear(){
  const r=data(),opts=[];
  goods.forEach((n,i)=>{if(r.bag[i])opts.push([(owned(i)?'卸下':'穿戴')+' · '+n,()=>{r.outfit[i%3]=owned(i)?-1:i;gear()},false,effects[i]])});
  pane('随身装备','衣装、佩饰、足具各可穿一件。战阵中会生效。',opts.concat([['去拍卖行',market],['返回',profile]]),2)
 }
 function market(){
  const r=data(),opts=[];
  for(let j=0;j<3;j++){
    const i=(state.day+r.time+2*j)%6,cost=8+years.init().prices[i]-(vocations.done(5,1)?5:0)+5*i+(state.day*5+3*i)%7+(r.reign===1?3:0)+(r.tax===period()?5:0);
    opts.push([(r.bag[i]?'已得 · ':'')+goods[i]+'　'+cost+' 银铢',()=>{state.coins-=cost;r.bag[i]=1;years.init().prices[i]=0;r.outfit[i%3]=i;notice('落槌。已装备'+goods[i]+'，'+effects[i]+'。',gear,2)},r.bag[i]||state.coins<cost,effects[i]])
  }
  opts.push(['出售一枚灵髓 · +8',()=>{r.essence--;state.coins+=8;market()},!r.essence],['等下一场',()=>{clock();market()}],['返回',town]);
  pane('月渡拍卖行 · '+state.coins+' 银铢','每个时辰换场。'+(r.tax===period()?'粮仓失火，加价 5 银铢。':'')+'灵髓 '+r.essence+' 枚。拍下后会自动装备。',opts,2)
 }
 function shops(){
  const r=data(),opts=[];
  if(r.loan)opts.push(['还清家债 · 24 银铢',()=>{state.coins-=24;r.loan=0;state.renown+=2;notice('拿回契书，名望 +2。祖宅恢复扩建。',shops)},state.coins<24]);
  for(const [i,n] of ['茶楼','矿坊','渡口商号'].entries()){
   const k=r.trade[i],cost=12+10*i+16*k;
   opts.push([n+' · '+k+' 级',()=>{r.trade[i]++;state.coins-=cost;clock();shops()},!!r.loan||k>=3||state.coins<cost,k===3?'已满级':(k?'扩建 ':'购入 ')+cost+' 银铢 · 每期 +'+(i+3)])
  }
  opts.push(['应征跑商',freightMenu],['回到镇上',town]);
  pane('商街 · '+state.coins+' 银铢','逢第三日到账。当前每期 '+r.trade.reduce((a,v,i)=>a+v*(i+3),0)+' 银铢。'+(r.loan?'先偿还家债。':''),opts,0)
 }
 function team(){
  const r=data(),x=ascent.init(),ops=[];
  ids.forEach((id,i)=>{
   if(years.init().wounds[i]>state.day){ops.push([name(i)+' · 远行中',()=>{},true,'第 '+years.init().wounds[i]+' 日可重聚']);return}
   const inTeam=r.crew.includes(i),met=invited(id),enemy=x.allies[i]===2;
   ops.push([(inTeam?'离队 · ':enemy?'求和 · ':met?'入队 · ':'相识 · ')+name(i),()=>{
    if(!met)return tavern();
    if(enemy)return realm.friend(id);
    if(inTeam)r.crew.splice(r.crew.indexOf(i),1);else if(r.crew.length<2)r.crew.push(i);team()
   },!enemy&&met&&!inTeam&&r.crew.length===2,['前卫 · 援护反击','突击 · 破甲横扫','医师 · 群体回复','游侠 · 远程狙击'][i]])
  });
  ops.push(['结义与心愿',relations],['前往演武台',arena],['返回',map]);
  pane('战阵 · '+(r.crew.length+1)+'/3','本队　'+[birth16.name(),...r.crew.map(name)].join('　')+'\n队友按入队顺序列阵。在战阵中逐人下令，主线同行者仍可单独指定。',ops,8,'<div class="lineup">'+[r.look,...r.crew.map(i=>ids[i])].map(a=>'<img src="'+(typeof a==='number'?birth16.face(a):'actor-'+a)+'.webp">').join('')+'</div>')
 }
 function relations(){
  const r=data();
  const y=years.init(),bonds='<div class="ties">'+ids.map((id,i)=>'<button data-bond="'+i+'"><img src="actor-'+id+'.webp"><b>'+name(i)+'</b><small>'+['未结盟','知己','宿敌','和解'][state.path.allies[i]]+' · 信赖 '+affinity(id)+'</small></button>').join('')+'<strong>'+birth16.name()+'</strong></div>';
  const panel=pane('故人 · 行踪','结义后对方的战阵体力 +10。背弃约定会失去援助，想和解需赢下约战。',ids.map((id,i)=>[name(i)+' · '+districts[r.life[i].at],()=>bond(i),false,['未结义','同袍','家人'][r.story[2]===i+1?2:r.story[1]===i+1?1:0]+' · '+campus.schools[r.life[i].school][0]]).concat([['返回队伍',team]]),0,bonds);
  if(panel)panel.querySelectorAll('[data-bond]').forEach((b,i)=>b.onclick=()=>bond(i))
 }
 function bond(i){
  const id=ids[i],r=data(),x=ascent.init(),opts=[['心愿与宿敌',()=>realm.friend(id)]];
  if(invited(id)&&x.allies[i]!==2){
   if(r.story[1]!==i+1)opts.push(['结为同袍 · 信赖 2',()=>{r.story[1]=i+1;notice('共饮一盏。'+name(i)+'许你一诺，愿意替你扛下第一次重伤。',relations)},affinity(id)<2]);
   if(r.story[1]===i+1&&r.story[2]!==i+1)opts.push(['义结金兰 · 信赖 4',()=>{r.story[2]=i+1;notice('同在族谱写下名字。'+name(i)+'每次并肩战斗都将多获得 10 点体力。',relations)},affinity(id)<4]);
   opts.push(['转让对方的参赛名额 · 得 25 银铢',()=>dialog('背弃约定？','对方会成为宿敌，离开队伍。',[['交出名册',()=>{x.allies[i]=2;state.bond[id]=1;state.coins+=25;if(state.partner===id)state.partner=null;for(const k of [1,2])if(r.story[k]===i+1)r.story[k]=0;clean();notice('「那张入场券，我攒了两年。」'+name(i)+'摘下队徽走了。',relations)}],['收起名册',relations]])])
  }
  const a=r.life[i];
  pane(name(i)+' · 信赖 '+affinity(id)+'/4','擂台 '+years.init().trophies[i]+' 冠 · 下一个目标 · '+['跨院求学','独自猎魂','护送军粮','同门结盟'][a.plan]+(a.ally?'\n结盟 · '+name(a.ally-1):'')+'\n同袍和义亲各只保留最近一份约定。',opts.concat([['返回',relations]]),'actor-'+id+'.webp','','portrait')
 }
 function clean(){
  const r=data();for(const k of [1,2])if(r.story[k]&&ascent.init().allies[r.story[k]-1]===2)r.story[k]=0;
  r.crew=r.crew.filter(i=>invited(ids[i])&&ascent.init().allies[i]!==2)
 }
 function news(){
  const r=data();
  pane('大陆风云 · '+caption(),r.memo.join('\n')||'每过一天都会有人离开故乡。战报、兽群迁徙与城池易主会写在这里。',[
   ['故人行踪',relations],['两国战局',clans.war],['历代战绩',()=>pane('轮回碑','远征胜场 '+r.victories+'　最高试炼 '+r.floor+' / 12\n夺宝胜场 '+r.loot+'　世代 '+r.cycle+'\n'+(state.league?.history.join('\n')||'尚无往届大赛记录'),[['返回',news]],5)],['返回',map]
  ],4)
 }
 function bridge(){
  const r=data(),s=r.story[0];
  if(!s)return pane('镜湖桥','桥头一位白发船夫正在等信。酒馆里有人悄悄向你招手。',[['前往酒馆',tavern],['离开',map]],'field-crossing.webp')
  if(s===1)return pane('一船十七人','船夫把钱袋按进你手里。「名单烧了，船底的十七个逃兵就能回家。」阿岚却认出其中一人正是掳走她弟弟的劫匪。',[
   ['搜船 · 护送平民',()=>skirmish.begin('rescue',0),false,'三人小队出战，获胜可救人'],['收钱放船 · 30 银铢',()=>{state.coins+=30;r.story[0]=3;state.bond.lan=1;ascent.init().allies[0]=2;if(state.partner==='lan')state.partner=null;clean();notice('阿岚把银铃丢进湖里。此后每逢第三日，暗道为霁北补上 4 点军力。',bridge)}],['稍后再来',map]
  ],'field-crossing.webp')
  if(s===2)return pane('灯船归来','阿岚的弟弟抱着一张画错的军防图。他记得河口水下藏着密道。',[
   ['把密道献给云麓',()=>{r.war[1]=Math.min(60,r.war[1]+8);r.story[0]=5;notice('云麓军绕过河口，占了先机。云麓军力 +8。',clans.war)}],
   ['封住密道，建成商路',()=>{r.trade[2]=Math.min(3,r.trade[2]+1);r.story[0]=5;notice('货船恢复通行。渡口商号提升一级。',shops)}]
  ],'field-crossing.webp')
  if(s===3||s===4)return pane('最后一班船','那位船夫又出现在桥头。现在还有一次追回人质的机会。',[['追到水寨 · 增援已到',()=>skirmish.begin('rescue',1)],['离开',map]],'field-crossing.webp');
  pane('桥下灯火','十七盏河灯顺水漂远。有人在第一盏灯上，画了一对银铃。',[['重访酒馆',tavern],['返回',map]],'field-crossing.webp')
 }
 function arena(){
  const r=data();
  pane('演武台 · 第 '+r.cycle+' 季','点选敌人，再下令。前排拦截近战，远程能直取后排。每轮依速度出手。\n战阵胜利能取得灵髓，用于突破与宗门培养。',[
   ['自由对战 · 三人战阵',()=>skirmish.begin('duel',r.duel%4),false,'累计 '+r.duel+' 胜 · 败退不扣钱'],
   ['选择两名队友',team],['挑战风云榜',()=>pane('挑战故人','对方随时间成长。结成同盟的对手会邀请帮手。',ids.map((id,i)=>[name(i)+' · '+(10+state.path.world[i])+' 级',()=>skirmish.begin('rank',i)]).concat([['返回',arena]]),8)],
   ['大赛 · '+championship.summary(),championship.enter],['十二重天 · 极限试炼',tower,false,'99 级开放'],['返回',map]
  ],8)
 }
 function tower(){
  const r=data(),v=r.floor;
  pane('十二重天 · '+(v===12?'登顶':(v+1)+' / 12'),v===12?'十二座天门都已留下你的名字。开启下一季将提高对手强度，保留全部养成。':('本层法则 · '+['医者禁疗','霜甲减伤','敌方先手','烈火灼烧'][v%4]+'。每过三层，永久增加全队 3 点体力。失败保留本层。'),[
   [v===12?'开启下一季':'踏入天门',()=>{if(v===12){r.floor=0;r.cycle++;tower()}else skirmish.begin('tower',v)},ascent.level()<99],
   ['调整队伍',team],['修炼',ascent.hub],['返回',arena]
  ],6)
 }
 const wall=()=>[2,5,8].indexOf(ascent.size());
 function locked(){const k=wall();return k>=0&&!data().seals[k]}
 function barrier(){
  const r=data(),k=wall();
  if(!locked())return ascent.hub();
  pane(['问心','破军','归一'][k]+' · 突破瓶颈','闭关已到极限。战胜守门阵或破解古殿里的三枚石印。也能用灵髓冲关。\n现有灵髓 '+r.essence+' 枚。',[
   ['挑战守阵人',()=>skirmish.begin('seal',k)],['观碑解印',()=>puzzle(k,0)],['消耗 '+(3+k*2)+' 灵髓',()=>{r.essence-=3+k*2;unseal(k)},r.essence<3+k*2],['调整队伍',team],['离开',map]
  ],3)
 }
 function unseal(k){
  data().seals[k]=1;notice('石门洞开。第 '+[3,6,9][k]+' 魂环的气息正从门后涌来。',ascent.hub,3)
 }
 function puzzle(k,n){
  const signs=['日','风','潮'],clues=['旭日照亮风帆，帆船追上晚潮。','海潮送来晨风，风吹散云，太阳才露面。','先听见风铃，再是日出，最后潮水淹没石阶。'];
  const target=[[0,1,2],[2,1,0],[1,0,2]][k];
  pane('古殿石印 · '+(n+1)+'/3',clues[k]+'\n已点亮　'+(target.slice(0,n).map(i=>signs[i]).join('　')||'无'),signs.map((s,i)=>['触碰「'+s+'」',()=>{
    if(target[n]!==i){clock();return pane('石印熄灭','耗去一个时辰。注意碑文中意象出现的先后。',[['重读碑文',()=>puzzle(k,0)],['回到阵前',barrier]],3)}
    if(n===2)unseal(k);else puzzle(k,n+1)
  }]).concat([['返回',barrier]]),3)
 }
 function ruins(){
  const r=data(),i=(state.day+r.cycle)%4;
  pane('古殿 · 争夺机缘',name(i)+'正向石棺靠近。你可以争夺唯一的古玉，也可以把它让给对方。'+(r.hidden?'隐匿状态可抢先一步。':''),[
   ['夺玉 · 迎战'+name(i),()=>skirmish.begin('relic',i),r.practice===state.day],['把玉让给对方',()=>{r.practice=state.day;meet(ids[i]);state.bond[ids[i]]=Math.min(4,affinity(ids[i])+1);state.path.world[i]=Math.min(89,state.path.world[i]+5);notice(name(i)+'实力增长五级，对你的信赖提升。',relations)},r.practice===state.day],
   ['突破石门',barrier,!locked()||ascent.level()<(ascent.size()+1)*10],['返回',map]
  ],3)
 }
 const twinNames=['回春','瞬影','震山','裂空','噬魂','焚野'];
 function echo(i=data().twinPick){
  const k=data().twin[i],damage=10+3*i+[0,2,8,4,3,6][k];
  return {k,damage,label:'副'+(i+1)+'环·'+twinNames[k],detail:damage+' 伤害 · '+['疗愈 14','闪避来袭','震碎护盾','贯穿一列','回复魂力','波及全场'][k]}
 }
 function twin(){
  const r=data(),x=ascent.init();
  if(!x.second)return pane('双生魂脉','本命三环后，在血脉中自行选择第二武魂。两套魂环分别猎取。',[['前往修行',ascent.hub],['返回',map]],3);
  const n=r.twin.length,opts=r.twin.map((k,i)=>[(i===r.twinPick?'◆ ':'')+echo(i).label,()=>{r.twinPick=i;twin()},false,echo(i).detail]);
  if(n<9)opts.unshift(['追踪副武魂第 '+(n+1)+' 环',()=>hills(true),ascent.level()<(n+1)*10,'需要魂力 '+(n+1)*10+' 级']);
  pane(myths.byId[x.second].name+' · '+n+'/9','每个副环独立选魂兽。选择一枚出战，普通战和战阵通用。'+(n?'\n当前 · '+echo().detail:''),opts.concat([['返回',map]]),myths.byId[x.second].pic)
 }
 function hills(second=false){
  const r=data(),n=r.twin.length;
  if(characterOrigins.pending())return ascent.waitGate(map);
  if(second&&(!state.path.second||n>=9||ascent.level()<(n+1)*10))return twin();
  const opts=beasts.map((b,i)=>[b+'　×'+r.herd[i],()=>{if(r.track!==i){r.track=i;r.trace=0}trail(second)},!r.herd[i],twinNames[i]+' · '+['水畔','林梢','石滩','云顶','洞中','岩洞'][i]]);
  pane(second?'副魂猎场 · 第 '+(n+1)+' 环':'猎魂山谷 · '+phase(),'猎捕减少族群，四日内逐渐恢复。其他猎手也会带走猎物。'+(second?'胜利即获得副环。':'可放归幼兽或收取灵髓。'),opts.concat([[second?'查看副魂':'双生九环',twin],['返回山河图',map]]),'field-forest.webp')
 }
 function trail(second){
  const r=data(),k=r.track,n=second?r.twin.length:ascent.size();
  if(k<0||!r.herd[k])return hills(second);
  const wants=[0,1,2,1,0,2][k];
  const opts=['水痕','羽毛','碎石'].map((t,i)=>['循'+t,()=>{clock();if(i===wants||weather()==='薄雾')r.trace=Math.min(3,r.trace+2);else r.trace=Math.min(3,r.trace+1);trail(second)}]);
  if(r.trace>=2)opts.unshift([second?'猎取副环':'挑战兽群',()=>skirmish.begin(second?'twin':'hunt',k),false,r.trace===3?'先手埋伏 · 全队出招加速':'可继续追踪到 3 点']);
  if(!second&&r.trace>=2)opts.push(['放归幼兽 · 山民声望',()=>{state.rep.wild++;r.herd[k]=Math.min(6,r.herd[k]+1);r.trace=0;clock();notice('兽群缓慢靠近。山民声望 +1，族群得到恢复。',map,7)}]);
  pane(beasts[k]+' · '+[180,620,1800,3600,7600,15000,34000,68000,100000,100000][n]+' 年','追踪 '+r.trace+'/3　'+['水面还在晃动。','空中飘下一枚白羽。','岩缝间有新崩落的石屑。'][wants]+'\n族群余量 '+r.herd[k]+'。每次搜寻耗时一个时辰。',opts.concat([['更换目标',()=>hills(second)]]),'beast-'+k+'.webp','','portrait')
 }
 return {market,gear,town,bond,shops,bulletin,resolve,init,data,valid,seed,roots,figure,caption,clock,tick,weather,log,save,pane,notice,map,profile,owned,clean,team,relations,news,tavern,arena,bridge,tower,locked,barrier,unseal,ruins,twin,hills,trail,echo,ids,name,beasts,surnames,robes}
})();
