'use strict';
const chronicle23=(()=>{
 const {factions,people,places,events}=dl23Data;
 const names=people.map(p=>p[0]),fids=factions.map(f=>f[0]);
 const origin={village:'free',hall:'hall',star:'star',sky:'sky'};
 const timing=[0,0,0,7,0,0,5,0,8,0,0,0,5,10,0,7,0,0,0,0,0];
 const routeNames=['山河神位','星曜神位','万象神位'];
 const routes=[['守护之考','山河之考','护世之考'],['星火之考','逐星之考','天穹之考'],['均衡之考','万象之考','归一之考']];
 const num=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
 const startAt=i=>(events[i][1]-6)*12+(timing[i]||0)+1;
 const endAt=i=>startAt(i)+events[i][2]-1;
 const clock=p=>p.day+(p.years?.offset||0)+12*(p.chronicle23?.offset||0);
 const year=p=>6+Math.floor((clock(p)-1)/12);
 const label=f=>factions.find(r=>r[0]===f)?.[1]||'独行魂师';
 const statusText=['未发生','亲历 · 改写','亲历 · 抉择','亲历 · 独行','自然发展'];
 function init(p=state){
  if(!p.chronicle23){
   p.chronicle23={offset:0,faction:origin[p.birth?.faction]||'free',results:events.map(()=>0),bond:people.map(()=>0),team:[],contacts:people.map(()=>0),god:-1,trial:0,ascended:false,round:0};
  }
  return p.chronicle23
 }
 function seed(p,d){const x=init(p);x.offset=[-4,0,4].includes(d.calendar)?d.calendar:0;return x}
 function valid(p){
  const x=p.chronicle23;
  if(x===undefined)return true;
  return !!x&&[-4,0,4].includes(x.offset)&&fids.includes(x.faction)&&Array.isArray(x.results)&&x.results.length===events.length&&x.results.every(n=>num(n,4))
   &&Array.isArray(x.bond)&&x.bond.length===people.length&&x.bond.every(n=>num(n,5))&&Array.isArray(x.team)&&x.team.length<=2&&new Set(x.team).size===x.team.length&&x.team.every(n=>num(n,people.length-1)&&x.bond[n]>=2)
   &&(x.contacts===undefined||Array.isArray(x.contacts)&&x.contacts.length===people.length&&x.contacts.every(n=>num(n,1e7)&&n<=p.day))
   &&Number.isInteger(x.god)&&x.god>=-1&&x.god<=2&&num(x.trial,3)&&typeof x.ascended==='boolean'&&num(x.round,4)
   &&(x.god>=0||!x.trial)&&x.ascended===(x.trial===3)&&(!x.ascended||p.ring&&p.gorge?.ring&&p.path?.rings.length===7)
 }
 function flags(p=state){
  const r=p.chronicle23?.results||[];
  const f={hidden:0,forest:0,medicine:0,qualified:0,champion:0,sects:0,sacrifice:1,rescue:0,hammer:0,tang:0,palace:0,sea:0,restored:0,war:0,final:0,domain:0};
  for(let i=0;i<events.length;i++){
   const v=r[i];
   if(v>=1&&v<=3)Object.assign(f,events[i][9][v-1][5]||{});
   if(v===4&&events[i][0]==='sacrifice')f.sacrifice=f.hidden&&f.forest?0:1;
  }
  return f
 }
 function current(p=state){return p.chronicle23?events.reduce((arr,e,i)=>{if(!p.chronicle23.results[i]&&clock(p)>=startAt(i)&&clock(p)<=endAt(i))arr.push(i);return arr},[]):[]}
 function settle(p=state){
  if(!p.chronicle23)return;
  const x=init(p);
  for(let i=0;i<events.length;i++){
   if(!x.results[i]&&clock(p)>endAt(i)){
    x.results[i]=4;
    if(p===state)addLog('大陆消息 · '+events[i][6]+'，未亲自参与，世界继续发展。')
   }
  }
 }
 function portrait(n,p=state){
  const i=['唐三','小舞','戴沐白','朱竹清','奥斯卡','宁荣荣','马红俊'].indexOf(n);
  if(i<0)return '';
  const y=year(p);
  if(y<12)return i===0?'dlportrait-7.webp':'';
  return 'dlportrait-'+i+'.webp'
 }
 function enabled(p=state){return !!p?.chronicle23}
 function rank(p=state){return p?.chronicle23?.ascended?100:null}
 function subtitle(p=state){
  const x=init(p),q=current(p);
  return x.ascended?'百级成神 · '+routeNames[x.god]:q.length?'大陆 · '+events[q[0]][6]:'大陆 · '+label(x.faction)
 }
 function bond(p,names0,amount=1){
  for(const n of names0){
   const i=names.indexOf(n);
   if(i>=0)p.chronicle23.bond[i]=Math.min(5,p.chronicle23.bond[i]+amount)
  }
 }
 function living(p,i){
  const n=names[i],x=init(p),f=flags(p),y=year(p);
  if(n==='小舞'&&x.results[13]&&f.sacrifice&&y<25)return false;
  if(n==='玉元震'&&x.results[12]&&!f.sects)return false;
  if(n==='雪清河'&&x.results[15])return false;
  if(['比比东','唐晨','深海魔鲸王','大明','二明'].includes(n)&&y>=30)return false;
  return true
 }
 const noTeam=new Set(['阿银','大明','二明','深海魔鲸王','唐晨','千道流','波赛西','比比东','雪夜大帝','雪清河','素云涛','玉元震']);
 function eligible(p,i){
  const x=init(p),n=names[i],person=people[i];
  if(!person||noTeam.has(n)||x.bond[i]<2||!living(p,i))return false;
  // Adult masters are not available to a child as permanent personal combatants.
  return p.ring&&6+Math.floor((p.day-1+(p.years?.offset||0))/12)>=12
   &&(!['唐昊','唐啸','剑斗罗尘心','骨斗罗古榕','海马斗罗','海龙斗罗','独孤博','千仞雪'].includes(n)||(p.gorge?.ring?2+(p.path?.rings.length||0):1)>=5)
 }
 function allies(p=state){
  if(!p?.chronicle23)return [];
  const x=init(p);
  return x.team.filter(i=>eligible(p,i)).map(i=>{
   const a=people[i],age=6+Math.floor((p.day-1+(p.years?.offset||0))/12);
   return {id:'dl23-'+i,name:a[0],role:['shadow','bind'].includes(a[4])?'ranged':a[4],model:age<18?16+(i%4):a[5],power:.76+x.bond[i]*.085}
  })
 }
 function apply(p,c){
  if(!enabled(p))return c;
  const x=init(p),f=flags(p);
  if(x.ascended){c.power*=1.14;c.hp=Math.round(c.hp*1.1);c.energy=Math.min(100,c.energy+12)}
  else if(x.trial){c.power*=1+x.trial*.025;c.energy=Math.min(100,c.energy+x.trial*3)}
  if(f.domain)c.cooldown=Math.max(.7,c.cooldown-.025);
  if(x.faction==='seven')c.defense=Math.min(.6,c.defense+.025);
  if(x.faction==='hall')c.energy=Math.min(100,c.energy+6);
  if(x.faction==='star')c.hp+=5;
  if(x.faction==='tang')c.reach=Math.min(1.3,c.reach+.035);
  if(x.faction==='dragon')c.power*=1.035;
  if(x.faction==='shrek')c.power*=1.025;
  if(x.faction==='haotian')c.power*=1.04;
  if(x.faction==='sea')c.energy=Math.min(100,c.energy+7);
  if(x.faction==='water'||x.faction==='plant')c.cooldown=Math.max(.7,c.cooldown-.035);
  if(x.faction==='fire'||x.faction==='thunder')c.power*=1.035;
  if(x.faction==='wind')c.reach=Math.min(1.3,c.reach+.04);
  if(x.faction==='elephant')c.defense=Math.min(.6,c.defense+.04);
  if(x.faction==='sky'||x.faction==='royal')c.energy=Math.min(100,c.energy+5);
  return c
 }
  const remarks={
  '唐三':'你那一招的落点很有意思。我们可以交换各自擅长的战术，不必走同一条路。',
  '小舞':'你今天还愿意来找我呀？先说好，不要每次见面都只谈猎魂。',
  '戴沐白':'如果要组队，就把各自的位置讲清楚。前排的压力我可以分担。',
  '朱竹清':'速度不只是先出手。判断对方的空档，比盲目冲过去更重要。',
  '奥斯卡':'带够补给了吗？有时候打到最后一刻，能坚持下来的队伍才是赢家。',
  '宁荣荣':'辅助不是站在后面等人保护。什么时候给谁增幅，同样需要判断。',
  '马红俊':'火力太猛也麻烦！要是控制不住，把训练场烧坏了还得赔。',
  '玉小刚':'先说明你的武魂和打法。有没有弱点，比别人怎么评价它重要。',
  '弗兰德':'训练场的器材都贵，别白白打坏。你能拿出自己的成绩，我就给机会。',
  '赵无极':'来训练没问题。真打起来先把身后的同伴护住。',
  '唐昊':'修炼不是赶时间。你若连自己的力量都控制不了，再高的等级也没用。',
  '比比东':'要在这里得到资源，就先交代你希望换取什么。我们各有自己的立场。',
  '千仞雪':'每一次选择都要承担代价。我不会因为一场胜负就改变自己的目标。',
  '胡列娜':'对手不是永远的敌人。不过我可不会为了交情放弃自己的考验。',
  '独孤博':'别乱碰药圃里的东西。想学药性，先从辨认能不能碰开始。',
  '宁风致':'宗门最难守的不是仓库，而是愿意留下的人。你怎么理解这件事？',
  '波赛西':'来岛上的每个人都有自己的试炼。同一个神位不可能成为所有人的奖励。'
 };
 function related(i){const n=names[i];return events.map((e,k)=>e[5].includes(n)||e[9].some(c=>c[3].includes(n))?k:-1).filter(k=>k>=0)}
 function contactPlace(i){
  const a=people[i],r=related(i).filter(k=>clock(state)>=startAt(k));
  if(r.length)return places[events[r.at(-1)][3]];
  const loc={hall:8,shrek:3,seven:12,haotian:9,dragon:6,tang:14,sea:16,sky:13,star:11,royal:6,fire:6,water:6,wind:6,thunder:6,plant:6,elephant:6}[a[1]]??6;
  return places[loc]
 }
 function canContact(i){
  const a=people[i],r=related(i),x=init();
  if(!a||!living(state,i)||x.contacts?.[i]&&state.day-x.contacts[i]<12)return false;
  if(r.length)return clock(state)>=startAt(r[0]);
  return year(state)>=12&&a[1]!=='sea'||year(state)>=22
 }
 function contact(i){
  if(!canContact(i))return home();
  const a=people[i],loc=contactPlace(i),x=init();
  if(state.zone!==loc[1]){advance(1);state.zone=loc[1];state.spot=0;[state.x,state.y]=hubPoint[loc[1]]}
  if(!canContact(i))return home();
  const award=(type)=>{
   if(!canContact(i))return home();
   (x.contacts??=people.map(()=>0))[i]=state.day;
   bond(state,[a[0]],1);
   if(type===0)state.front.essence++;
   else state.renown++;
   addLog('拜访 '+a[0]+' · 信赖 '+x.bond[i]+'/5');writeCheckpoint();
   encounter.show('相谈甚欢',[[a[0],type===0?'这份经验交给你。':'那就有机会再见。']],[
     ['回人物名册',home],['回到当地',explore]
   ],{image:loc[2],place:loc[0],letter:true})
  };
  encounter.show('拜访 · '+a[0],[[a[0],remarks[a[0]]||('我现在还在'+label(a[1])+'处理自己的事务。若你有新的修炼心得，可以说说。')]],[
   ['交换修炼心得 · 信赖 +1',()=>award(0)],['交流大陆近况 · 信赖 +1',()=>award(1)],['暂时告别',home]
  ],{image:loc[2],place:loc[0],letter:true})
 }
 function autoOutcome(i){
  const e=events[i],f=flags();
  return ({awakening:'唐三在圣魂村觉醒，各人的生活从这里开始。',notting:'唐三与小舞进入诺丁学院，玉小刚开始指导唐三。',shrek:'史莱克七怪相聚，学院保持原有队伍。',forest:'史莱克猎魂队按自己的路线历练。',arena:'两支队伍继续在斗魂场交锋。',spring:'独孤博与唐三处理药圃事务。',qualify:'预选结束，各院按原有名次晋级。',final:'史莱克夺得冠军。',identity:'小舞身份暴露，唐昊带走两人。',hammer:'唐三循父亲的安排修行。',killing:'唐三与胡列娜各自经历试炼。',reunion:'旧友重聚。',hunt:'宗门遭袭，幸存者撤往其他据点。',sacrifice:f.sacrifice?'小舞献祭，唐三继续寻找复苏方法。':'你先前建立的安全通道让小舞躲过追击。',tang:'唐三筹建唐门。',palace:'天斗皇室化解宫廷危机。',sea:'唐三等人继续海神岛考验。',return:f.sacrifice?'唐三与伙伴努力使小舞复苏。':'小舞与伙伴继续守护森林。',whale:'唐三独立完成相关海神考验。',war:'大陆各方迎来嘉陵关决战。',gods:'唐三的神级道路收束，大陆原线局势落定。'})[e[0]]||'世界继续发展。'
 }
 function outcome(i){
  const v=init().results[i],e=events[i];
  if(v===4)return autoOutcome(i);
  if(v>0&&v<4){
   if(e[0]==='return'&&!flags().sacrifice)return '小舞没有献祭，行动改为保护森林与共存区域。';
   return e[9][v-1][1]
  }
  return clock(state)<startAt(i)?'尚未发生。':'可以前往。'
 }
 function requirements(i,j){
  const e=events[i],c=e[9][j],f=flags();
  if(e[0]==='final'&&j===0&&!f.qualified)return '须亲自赢下预选赛';
  if(e[0]==='identity'&&!init().results[7])return '先处理大赛决赛，可选择旁观';
  if(e[0]==='sacrifice'&&j===0&&!(f.hidden||f.forest))return '需要提前示警或与森林建立关系';
  if(c[4]&&(!state.ring||ascent.level()<e[4]))return '须达到 '+e[4]+' 级且已获魂环';
  if(c[4]&&years.age()<12)return '未满十二岁，不参与高危实战';
  return ''
 }
 function finish(i,j){
  const x=init(),e=events[i];
  if(x.results[i]||clock(state)<startAt(i)||clock(state)>endAt(i))return home();
  const c=e[9][j];
  x.results[i]=j+1;
  bond(state,c[3],j===0?2:1);
  if(c[2]!=='free'&&['shrek','notting','tang','sea','hammer'].includes(e[0])&&j===0)x.faction=c[2];
  if(e[0]==='qualify'&&j===0)x.round=2;
  if(e[0]==='final'&&j===0)x.round=4;
  // A modest reward; the actual rings still come from cultivation and hunts.
  state.coins+=j===0?8:3;state.renown+=j===0?2:1;state.front.essence+=j===0?2:1;
  const result=outcome(i);addLog(e[6]+' · '+result);
  writeCheckpoint();
  encounter.show('事件结果', [['',result]],[
   ['查看大陆进程',home],['继续修行',ascent.hub],['返回当地',explore]
  ],{place:places[e[3]][0],image:places[e[3]][2],letter:true})
 }
 function engage(i,j){
  const x=init(),e=events[i],c=e[9][j];
  if(x.results[i]||requirements(i,j)||!current().includes(i))return event(i);
  if(!c[4])return finish(i,j);
  const tournament=j===0&&['qualify','final'].includes(e[0]);
  const round=tournament?(e[0]==='qualify'?Math.min(1,x.round)+1:Math.max(2,Math.min(3,x.round))+1):0;
  const k=e[4]>=70||round===4?'boss':e[4]>=35||round===2?'elite':'normal';
  const foeNames={shrek:'史莱克考核教习',forest:'受惊的森林魂兽',arena:'皇斗陪练队',spring:'毒雾幻影',qualify:'学院联合队',final:'武魂城决赛对手',identity:'追查小队',hammer:'山门试炼人',killing:'地狱路守卫',hunt:'宗门追击队',sacrifice:'猎魂行动追兵',tang:'四族考核队',palace:j===2?'皇室守卫':'宫城追兵',sea:'圣柱考验化身',return:'森林外围猎魂队',whale:'深海魔鲸领域化身',war:j===1?'联军先锋':'帝国守关将',gods:'神力余波 · 战场化身'};
  const cfg={kind:k,field:places[e[3]][1],variant:tournament?['hunter','shield','surge','mirror'][round-1]:c[4],title:e[6]+(round?' · 第 '+round+' 场 / 4':''),bossName:round?['象甲学院代表队','神风学院代表队','天斗皇家学院代表队','武魂殿黄金一代'][round-1]:foeNames[e[0]]||'考核对手',count:e[0]==='final'||e[0]==='war'||e[0]==='hunt'?2:1,
   foeModel:9,beast:e[0]==='forest'?2:e[0]==='whale'?4:-1,threat:1+.010*e[4]-(e[0]==='war'?(flags().sects*.12+flags().tang*.09+flags().whale*.06):0),seed:(state.years.seed^i*1343^state.day*71)>>>0,
   // Use authored party choices, not a person on the opposing side.
   allies:build22.config(state).allies.filter(a=>!(c[2]==='hall'?['唐三','戴沐白','雪崩']:['比比东','千仞雪','胡列娜','邪月','焱']).includes(a.name)).slice(0,2),limit:100};
  if(e[0]==='killing'){cfg.energy=20;cfg.cooldown=1.1;cfg.allies=[];cfg.solo=true}
  return bridge22.run(cfg,r=>{
   if(r.outcome==='won'){
    if(tournament){x.round=round;writeCheckpoint();if(round===1||round===3)return dialog('赛程 · 晋级','第 '+round+' 场获胜。你的战绩已保存，可以立即打下一场，也可先调整阵容。',[['继续下一场',()=>engage(i,j)],['调整战技',()=>build22.open(()=>event(i))],['回到大陆',home]])}
    finish(i,j);
   }
   else dialog('战斗未完成','选择没有被结算，事件仍在有效期内。可以改用另一条路线或调整战技。',[
    ['重整旗鼓',()=>event(i)],['调整战技',()=>build22.open(()=>event(i))],['返回大陆',home]
   ])
  })
 }
 function event(i){
  const e=events[i],x=init(),p=places[e[3]],v=x.results[i],f=flags();
  if(v||!current().includes(i))return dialog(e[6],outcome(i)+'\n地点：'+p[0],[['返回大陆',home]],'',{art:'land'+p[1],place:p[0]});
  const lines=[['',e[7]],[e[5][0],e[8]]];
  if(e[0]==='sacrifice')lines.push(['',f.hidden||f.forest?'先前的行动留下了可用退路。':'追查路线已被掌握，缺少安全退路。']);
  if(e[0]==='return')lines.push(['',f.sacrifice?'目前小舞仍需复苏。':'小舞未献祭，复苏线已被替换为守护线。']);
  if(e[0]==='war')lines.push(['','宗门传承 '+(f.sects?'得以保存':'损失较重')+' · 唐门'+(f.tang?'已建立同盟':'自行发展')+' · 皇宫'+(['局势依原线发展','皇室稳定','保留谈判','武魂殿占据外围'][f.palace])+'。']);
  const opts=e[9].map((c,j)=>{
   const why=requirements(i,j);return [c[0]+(why?' · '+why:''),()=>engage(i,j),!!why,c[4]?'即时实战':'剧情抉择']
  });
  return encounter.show(e[6],lines,[...opts,['稍后再决定',home]],{place:p[0],image:p[2],letter:true})
 }
 function travel(i){
  if(!current().includes(i))return event(i);
  const p=places[events[i][3]];
  if(state.zone!==p[1]){advance(1);state.zone=p[1];state.spot=0;[state.x,state.y]=hubPoint[p[1]]}
  settle();writeCheckpoint();
  event(i)
 }
 let tab=0,chosen=0,personIndex=0,group='all';
 const ageLabel=i=>events[i][1]+'岁阶段';
 const open=(which=0)=>{tab=which;if(which===0){const q=current();chosen=q[0]??events.findIndex((e,i)=>!init().results[i]&&clock(state)<startAt(i));if(chosen<0)chosen=events.length-1}home()};
 function home(){
  const x=init();settle();
  const ready=current(),next=events.findIndex((e,i)=>!x.results[i]&&startAt(i)>clock(state));
  if(!events[chosen])chosen=ready[0]??(next>=0?next:events.length-1);
  mode='dialog';syncMode();overlay.hidden=false;
  const root=document.createElement('section');root.className='dl23';overlay.replaceChildren(root);
  const top=document.createElement('header');top.className='dl23-top';
  const title=document.createElement('div');title.textContent='唐三时代 '+Math.max(0,year(state))+'岁段｜你 '+years.age()+'岁';top.append(title);
  const nav=document.createElement('nav');top.append(nav);
  const button=(el,label,fn,active=false,disabled=false)=>{
   const b=document.createElement('button');b.textContent=label;b.disabled=!!disabled;if(active)b.className='selected';b.onclick=fn;el.append(b);return b
  };
  ['大事件','势力','人物','成神'].forEach((n,i)=>button(nav,n,()=>{tab=i;home()},i===tab));button(nav,'返回',explore);
  root.append(top);
  const body=document.createElement('div');body.className='dl23-body';root.append(body);
  const list=document.createElement('div');list.className='dl23-list';
  const detail=document.createElement('div');detail.className='dl23-detail';
  body.append(list,detail);
  const art=(src)=>{detail.style.backgroundImage='linear-gradient(0deg,rgba(10,24,24,.98),rgba(13,28,25,.3) 80%),url("'+src+'")'};
  const h=t=>{const n=document.createElement('h2');n.textContent=t;detail.append(n)};
  const p=t=>{const n=document.createElement('p');n.textContent=t;detail.append(n)};
  const bar=document.createElement('div');bar.className='dl23-actions';
  if(tab===0){
   for(const [i,e] of events.entries()){
    const v=x.results[i],live=ready.includes(i),status=v?statusText[v]:live?'可参与':'待发生';
    const b=button(list,e[6]+'\n'+ageLabel(i)+' · '+status,()=>{chosen=i;home()},chosen===i);
    b.dataset.state=v?'done':live?'ready':'future';
   }
   const e=events[chosen],loc=places[e[3]],v=x.results[chosen],live=ready.includes(chosen);
   art(loc[2]);h(e[6]);p(loc[0]+' · '+(v?statusText[v]:live?'剩余 '+(endAt(chosen)-clock(state)+1)+' 天':'还有 '+Math.max(0,startAt(chosen)-clock(state))+' 天'));
   p(v?outcome(chosen):e[7]);p('相关人物：'+e[5].join('、'));
   if(['qualify','final'].includes(e[0]))p('个人赛事 · '+x.round+' / 4 场 · '+(flags().champion?'冠军已定':'尚未获得个人冠军'));
   if(live)button(bar,'前往事件',()=>travel(chosen),true);
   if(!v&&!live&&next>=0)button(bar,'修行至下一事件',()=>waitNext(next));
   button(bar,'修炼与猎魂',ascent.hub);
   if(ready.length&&!live)button(bar,'查看当前事件',()=>{chosen=ready[0];home()});
  }else if(tab===1){
   factions.forEach((a,i)=>button(list,a[1]+(a[0]===x.faction?' · 当前':''),()=>{group=a[0];home()},group===a[0]));
   const f=factions.find(a=>a[0]===group)||factions.find(a=>a[0]===x.faction);
   art('land-3.webp');h(f[1]);p(f[2]);p('代表人物：'+people.filter(a=>a[1]===f[0]).map(a=>a[0]).join('、'));p('当前阵营：'+label(x.faction));
   const access=years.age()<12&&!['free','hall','sky','star'].includes(f[0])?'12岁后可择校或拜入势力':f[0]==='tang'&&!(x.results[14])?'唐门尚未建立':f[0]==='sea'&&!flags().sea?'需海神岛事件建立联系':f[0]==='haotian'&&!flags().hammer?'需获得昊天宗联络':f[0]==='killing'&&year(state)<17?'杀戮之都尚未成为旅程目的地':'';
   if(f[0]!==x.faction)button(bar,access||'选择此势力',()=>join(f[0]),true,!!access);
   button(bar,'查看该势力人物',()=>{tab=2;group=f[0];personIndex=people.findIndex(a=>a[1]===f[0]);if(personIndex<0)personIndex=0;home()});
  }else if(tab===2){
   const visible=people.map((a,i)=>i).filter(i=>group==='all'||people[i][1]===group);
   button(list,'全部人物 · '+people.length,()=>{group='all';home()});
   if(!visible.length)group='all';
   else if(!visible.includes(personIndex))personIndex=visible[0];
   for(const i of visible)button(list,names[i]+' · '+(living(state,i)?'信赖 '+x.bond[i]+'/5':'暂不可见'),()=>{personIndex=i;home()},i===personIndex);
   const a=people[personIndex];
   const face=portrait(a[0]);
   if(face)art(face);else art('land-3.webp');
   if(face)detail.classList.add('dl23-person-portrait');
   h(a[0]);p(label(a[1])+' · '+a[2]+'\n武魂 / 公开身份：'+a[3]);
   p('信赖 '+x.bond[personIndex]+'/5　'+(x.team.includes(personIndex)?'已编入队伍':'未编入队伍'));
   p('通过事件或主动拜访建立关系。达到信赖 2、年龄与实力条件后，可邀请部分人物出战。');
   const selected=x.team.includes(personIndex);
   button(bar,selected?'暂离队伍':'邀请出战',()=>{
    if(selected)x.team=x.team.filter(i=>i!==personIndex);
    else if(eligible(state,personIndex)&&x.team.length<2)x.team.push(personIndex);
    writeCheckpoint();home()
   },true,!selected&&(!eligible(state,personIndex)||x.team.length>=2));
   const related=events.map((e,i)=>e[5].includes(a[0])?i:-1).filter(i=>i>=0),r=related.find(i=>ready.includes(i));
   if(r!==undefined)button(bar,'前往相遇事件',()=>travel(r));
   button(bar,canContact(personIndex)?'拜访 · '+contactPlace(personIndex)[0]:'暂不能拜访 · 需等待时机',()=>contact(personIndex),false,!canContact(personIndex));
   p('大陆同行 '+x.team.map(i=>names[i]).join('、')+'（最多2人，优先于原创伙伴）');
  }else{
   routeNames.forEach((n,i)=>button(list,n+'\n'+['守护与减伤','攻势与机动','控制与均衡'][i],()=>{god(i)},x.god===i));
   art('divine23.webp');h(x.ascended?'百级成神 · '+routeNames[x.god]:'从觉醒走向百级');
   p('当前 '+ascent.name()+' · '+ascent.size()+' / 9 环\n神位考验 '+x.trial+' / 3');
   p(x.ascended?'你已完成个人主线，可以自由游历或保留结局。': '修至九十九级、取得九环，再完成已选择的神路。神位是独立的原创传承，不必替代唐三。');
   button(bar,'修炼与猎魂',ascent.hub,true);
   if(next>=0)button(bar,'修行至下一事件',()=>waitNext(next));
   if(x.god>=0&&!x.ascended)button(bar,'继续神位考验',()=>god(x.god));
   if(x.ascended)button(bar,'查看终章',ending);
  }
  detail.append(bar);
  list.querySelector('.selected')?.scrollIntoView({block:'nearest'});
 }
 function join(id){const x=init();dialog('选择势力 · '+label(id),'转势力不会重置旧关系或已作的决定。当前：'+label(x.faction),[
  ['确认加入',()=>{x.faction=id;addLog('选择势力 · '+label(id));writeCheckpoint();home()}],['返回',home]
 ])}
 function waitNext(i){
  const days=Math.max(0,startAt(i)-clock(state));
  if(!days){chosen=i;tab=0;return home()}
  const n=Math.min(days,12);
  const ready=current();
  dialog('潜心研修 · '+n+' 天','时间会推进大陆事件。'+(ready.length?'当前还有 '+ready.length+' 个事件可参与，逾期将自然发展。':'下一件大事：'+events[i][6]),[
   ['研修 '+n+' 天',()=>{ascent.trainDays(n);settle();writeCheckpoint();chosen=i;tab=0;home()}],['返回',home]
  ])
 }
 function god(i){
  const x=init();
  if(ascent.size()<9||ascent.level()<99)return dialog('神位未开启','需要九道魂环并修至 99 级。当前 '+ascent.name(),[['去修炼',ascent.hub],['返回',()=>open(3)]]);
  if(x.ascended)return ending();
  if(x.trial===2&&!x.results[events.length-1])return dialog('终极神考尚未开启','大陆终局仍在前方。先参加或等候神级交锋事件，让凡人的故事迎来结局，再完成自己的最后一考。',[['查看大陆大事件',()=>open(0)],['修行至神级交锋',()=>waitNext(events.length-1)],['返回',()=>open(3)]], '', {art:'landgorge',place:'神门'});
  if(x.god!==i&&x.trial>0)return dialog('已选定神路','已完成的考验不能转给其他神位。',[['继续原神路',()=>god(x.god)],['返回',()=>open(3)]]);
  if(x.god!==i)return encounter.show(routeNames[i],[['','神门在你面前打开。你选择的不是前人留下的捷径，而是自己愿意承担的责任。']],[
    ['接受考验',()=>{x.god=i;writeCheckpoint();god(i)}],['再考虑',()=>open(3)]
  ],{image:'divine23.webp',place:'神位之门',letter:true});
  const n=x.trial,variant=[['shield','rubble','mirror'],['hunter','surge','mirror'],['surge','shield','mirror']][i][n];
  const info=[['守住来袭并抓住护甲破绽','避开连续落石','战胜信念的化身'],['闪避连续突进','在潮汐连射中保持移动','击败星光化身'],['判断潮汐节奏','格挡反震','在幻影换位间找出真身']][i][n];
  const done=()=>{
   if(x.trial!==n||x.ascended)return home();
   x.trial++;
   if(x.trial===3){x.ascended=true;state.renown+=30;state.path.crown=state.path.crown||'山河斗罗'}
   addLog(routeNames[i]+' · '+routes[i][n]+'完成');writeCheckpoint();
   if(x.ascended)return ending();
   dialog('神考通过',routes[i][n]+'已完成。你仍需要通过剩下的考验。',[['下一考',()=>god(i)],['整理战技',()=>build22.open(()=>god(i))],['回大陆',()=>open(3)]])
  };
  encounter.show(routeNames[i]+' · '+routes[i][n],[['','神门映出你的选择：'+info+'。考验失败不会失去魂环。']],[
   ['进入第 '+(n+1)+' 考',()=>bridge22.run({kind:'boss',variant,field:n===2?'sky':'gorge',bossName:routes[i][n]+' · 神力化身',title:routeNames[i],count:1,solo:n===2,allies:n===2?[]:build22.config(state).allies,threat:1.15+n*.22,limit:120,seed:state.years.seed+i*305+n*97,obstacles:false},r=>{if(r.outcome==='won')done();else dialog('神考未完成','保留已经完成的考验。',[['再挑战',()=>god(i)],['调整战技',()=>build22.open(()=>god(i))],['继续修行',ascent.hub]])})],
   ['暂离神门',()=>open(3)]
  ],{image:'divine23.webp',place:'神位之门',letter:true})
 }
 function ending(){
  const x=init(),f=flags();
  const conclusion=f.war===1?'你与联军共同稳住关口。':f.war===2?'你为武魂帝国的余部保留下谈判机会。':f.war===3?'你亲手守护了撤离道路。':'大陆仍沿着它自己的道路前行。';
  encounter.show('终章 · 百级成神',[['','魂力突破最后一道壁垒。'+birth16.name()+'，登临'+routeNames[x.god]+'。'],['',conclusion],['',f.sacrifice?'小舞曾献祭，唐三的道路与原线交织。':'小舞的命运因早期抉择不同，不再走相同献祭道路。'],['','你完成了自己的成神旅程。大陆仍可探索；未到期的事件仍会推进。']],[
   ['留在大陆自由游历',explore],['查看完整历程',()=>open(0)],['保存结局',branchMenu]
  ],{image:'divine23.webp',place:'百级 · '+routeNames[x.god],letter:true})
 }
 return {seed,init,valid,enabled,rank,portrait,subtitle,settle,current,clock,year,flags,allies,apply,open,home,ending,events,startAt,endAt,requirements,eligible,travel};
})();
