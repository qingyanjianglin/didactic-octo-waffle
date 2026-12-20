'use strict';
const years=(()=>{
 const {pane,notice,name,ids,data,log}=frontier;
 const num=(v,m=1e7,min=0)=>Number.isSafeInteger(v)&&v>=min&&v<=m;
 const list=(q,n,m)=>Array.isArray(q)&&q.length===n&&q.every(v=>num(v,m));
 function init(p=state){
  if(p.years)return p.years;
  const l=p.league,existing=l&&(l.round||l.role||p.inLeague||l.match||Object.keys(l.visits).length);
  const n=p.ring?(p.gorge?.ring?2+p.path.rings.length:1):0;
  const base=Math.max(existing||p.homeSchool!==undefined||p.legacy?16:6,6+Math.floor((p.day-1)/12),[6,6,8,12,14,16,18,21,24,27][n]);
  const a=p.years={offset:Math.max(0,(base-6)*12+1-p.day),difficulty:p.birth?.hard?1:0,pain:0,injuries:0,
   lessons:[0,0,0],tutored:0,grade:0,retry:0,approved:!!existing,exempt:!!existing,seed:p.path.cleared.seed||327,
   vocation:0,tracks:Array(8).fill(0),endings:Array(8).fill(0),mentor:0,heir:0,heritage:0,renown:0,
   maps:0,step:0,x:1100,y:501,free:false,finds:Array(12).fill(0),rescued:0,aid:0,
   wounds:[0,0,0,0],affairs:[],events:[],evolve:[0,0,0],marks:[],lost:[0,0,0,0,0,0],
   next:p.day+3,prices:[0,0,0,0,0,0],desire:0,trophies:[0,0,0,0],deeds:0,loan:0};
  if(existing&&l)l.open=l.start;
  return a
 }
 function valid(p){
  const y=p.years;
  if(y===undefined)return true;
  return !!y&&!!p.path&&!!p.front&&['offset','pain','injuries','tutored','retry','renown','maps','step','rescued','aid','next','deeds','loan'].every(k=>num(y[k]))
  &&num(y.seed,4294967295)&&num(y.difficulty,1)&&num(y.grade,4)&&num(y.vocation,8)&&num(y.mentor,6)&&num(y.heir,6)&&num(y.heritage,2)&&num(y.desire,2)
  &&num(y.x,1536)&&num(y.y,1024)&&['free','approved','exempt'].every(k=>typeof y[k]==='boolean')
  &&list(y.lessons,3,1e7)&&list(y.tracks,8,2)&&list(y.endings,8,2)&&list(y.finds,12,1e7)&&list(y.trophies,4,1e7)
  &&list(y.wounds,4,1e7)&&list(y.lost,6,1e7)&&list(y.evolve,3,2)&&list(y.prices,6,14)
  &&Array.isArray(y.events)&&y.events.length<=36&&y.events.every(s=>typeof s==='string')
  &&Array.isArray(y.marks)&&y.marks.length<=9&&y.marks.every(v=>num(v,1))
  &&Array.isArray(y.affairs)&&y.affairs.length<=6&&y.affairs.every(a=>a&&num(a.type,7)&&num(a.i,3)&&num(a.due)&&num(a.k,5))
 }
 const age=(day=state.day)=>6+Math.floor((day-1+init().offset)/12);
 const injured=()=>Math.max(0,init().pain-state.day);
 const yearsTo=n=>Math.max(0,1+(n-6)*12-init().offset-state.day);
 const life=()=>age()+'岁 · '+(injured()?'养伤 '+injured()+' 日':vocations.title());
 function roll(n){
  const y=init();y.seed=(Math.imul(1664525,y.seed)+1013904223)>>>0;
  return Math.floor(y.seed/4294967296*n)
 }
 function record(t,d=state.day){
  const y=init();y.events.unshift(age(d)+'岁 · 第'+d+'日　'+t);y.events.length=Math.min(36,y.events.length);log(t)
 }
 const retired=()=>init().desire===2;
 function reason(){
  if(init().exempt)return '';
  if(retired())return '已选择不参赛';
  if(age()<12)return '满 12 岁后可考高级学院';
  if(characterOrigins.pending())return '先完成家乡委托';
  if(state.homeSchool===undefined)return '尚未通过高级学院考核';
  if(!state.ring)return '还需要第一魂环';
  if(!init().approved)return '还需通过校队选拔';
  return ''
 }
 const eligible=()=>!reason();
 function gate(n=ascent.size()){return yearsTo([6,6,12,14,16,18,21,24,27,27][n])}
 function nextTerm(){
  const y=init(),until=12-(state.day-1+y.offset)%12;
  return until
 }
 function school(){
  if(!state.weapon)return awaken(school);
  const y=init(),l=state.league,young=age()<12;
  const missing=reason();
  const participating=l?.role==='captain'||l?.role==='scout';
  const outlook=l?.out?'本届已止步，下届仍可报名。':l?.role&&!participating&&!missing?'本届已在看台，可从下一届起参赛。':missing||'可按赛历自动参赛。到场可亲自上阵。';
  const recent=l?.results.at(-1)||'';
  const actions=[
   ...(young&&state.childhood?.stage===4&&['ledger','shipStart'].includes(state.node)?[['启蒙往事 · '+age()+' 岁',narrative22.study,false,'每年有一件特别的事']]:[]),
   [young?'初级学院 · 去上课':'研修与历练',term,false,'可修完这一年，也能只上一次课'],
   [young?'高级学院 · 12 岁开放':'八院考核 · 择校',()=>campus.browse(),young,state.homeSchool===undefined?'完成考核后确定主修':ascent.schools()],
   [y.approved?'校队 · 已入选':'校队选拔',selection,!!missing&&missing!=='还需通过校队选拔'||y.approved,missing||'自动按赛历参赛'],
   ['魂环修行',ascent.hub,false,ascent.name()+' · '+ascent.size()+'环'],
   ['人生志向',vocations.hub],['回到当地',explore]
  ];
  if(l&&!young&&state.day>=l.open)actions.unshift(['本届赛场与战报',championship.enter,false,championship.summary()]);
  if(!l?.role||l.round===4)actions.splice(-2,0,[retired()?'恢复报名意愿':'只观赛，走自己的路',()=>{y.desire=retired()?0:2;y.exempt=false;school()}]);
  pane((young?'初级学院':'学院生涯')+' · '+age()+' 岁',young?'每 12 个冒险日长一岁。还有 '+yearsTo(12)+' 日满 12 岁，可参加八院考核。\n课业 '+y.lessons.join(' / ')+'　分别为实战、研读和游历。':championship.summary()+'\n'+(recent?recent+'\n':'')+outlook,actions,young?5:'campus'+(state.homeSchool??0)+'.webp')
 }
 function term(){
  if(state.childhood&&state.childhood.stage<4)return pane('先去浅滩救援','教习正等你。找到失踪的人，再回来慢慢安排课业。',[
    ['回到主线',()=>follow('main')],['回到当地',explore]
  ],5);
  const y=init(),d=nextTerm(),focus=['实战','研读','游历'];
  const act=(i,n)=>{
   const gain=n===1?1:3;
   y.lessons[i]+=gain;y.tutored+=n;
   if(i===0){if(y.lessons[i]%3<gain)state.rank++;y.grade=Math.min(4,y.grade+1)}
   if(i===1){data().essence+=gain*(vocations.done(2,1)?2:1);state.rep.school++}
   if(i===2){state.coins+=gain*3;state.rep.wild++;meet((ids[(y.lessons[i]-1)%4]))}
   const p=ascent.init(),cap=ascent.size()===9?99:(ascent.size()+1)*10;
   p.steps+=Math.max(0,Math.min(cap-ascent.level(),Math.ceil(n*(p.gift===10?.6:.4))));
   const before=age(),money=state.coins,season=state.league?.season,round=state.league?.round||0;
   // Keep team and mentor decisions open for the first day back from a long lesson.
   const end=state.day+n;
   for(let d=0;d<n;d++){
    for(const a of y.affairs)if([0,4,5].includes(a.type)&&a.due<end)a.due=end;
    advance(1)
   }
   if(before!==age())narrative22.annual(i);
   const l=state.league;
   const matches=l?.results.slice(l.season===season?round:0)||[];
   const promoted=before<12&&age()>=12;
   const key=promoted?'满十二岁 · 高级学院现可报考':matches.length&&l.champion?championship.summary():'';
   const focusLine=focus[i]+' +'+gain+'　'+ascent.name()+'　银铢 '+state.coins+(state.coins>money?'（另有收入）':'');
   const updates=[key,...matches.reverse(),focusLine].filter(Boolean);
   if(!key&&!matches.length)updates.push(championship.summary());
   pane(before===age()?'下课了':'又长了一岁 · '+age()+' 岁',updates.join('\n'),[
    ...(promoted?[['报考高级学院',()=>campus.browse()]]:[]),
    ...(matches.length?[['查看本届战报',championship.enter,false,championship.summary()]]:[]),
    ...(y.affairs.length?[[y.affairs.length+' 封来信待处理',events,false,'最早截止到第 '+Math.min(...y.affairs.map(a=>a.due))+' 日']]:[]),
    ['回到书院',school],['继续研修',term],['看看发生了什么',events],['出门走走',roam.open],['回到当地',explore]
   ],[8,5,7][i])
  };
  const opts=focus.map((a,i)=>[a+' · 修到生日',()=>act(i,d),false,['积攒修炼点、备战校队','收集灵髓、提高书院声望','结识伙伴、赚取路费'][i]]);
  opts.push(...focus.map((a,i)=>[a+'一天',()=>act(i,1)]),['返回',school]);
  const risks=[data().story[0]===1?'船期可能错过':'',y.affairs.length?'有待办急事':'',state.cargo?'有运单在身':'',data().since?'镇报会到期':''].filter(Boolean);
  pane('修习 · '+age()+' 岁','距生日 '+d+' 日，长修会推进比赛、城战和限时事件。'+(risks.length?'\n注意　'+risks.join('、'):'')+'\n实战 '+y.lessons[0]+'　研读 '+y.lessons[1]+'　游历 '+y.lessons[2],opts,5)
 }
 function selection(){
  const y=init(),s=state.homeSchool;
  if(reason()!=='还需通过校队选拔')return school();
  const score=Number(state.flags.coach22==='mentor')+ascent.size()*2+Math.min(4,y.grade)+(vocations.done(1,1)?2:0)+Math.min(3,data().victories)+Number(state.study?.[s]>3);
  const accept=()=>{y.approved=true;record(ascent.schools()+'递来队徽。');notice('入选校队。'+championship.summary(),school,8)};
  pane('校队选拔 · '+ascent.schools(),'对手正在蓄力。你得证明自己既能判断时机，又能保护队友。\n考核分 '+score+'/5 · 每环 2 分，实战课、战阵胜场、新生指导和学院回信可加分。',[
   ['掩护队友，待力竭再反攻',accept,score<5||state.day<y.retry,y.retry>state.day?'明日再试':'至少 5 分'],
   ['抢先单打',()=>{y.retry=state.day+2;advance(1);record('你拿了第一分，却让后排出局。校队落选。');notice('校队落选。明天可以补考。',school,8)},state.day<y.retry],
   ['凭战绩直接入选',accept,data().victories<5||state.day<y.retry,'战阵至少 5 胜'],['回去训练',term],['返回',school]
  ],8)
 }
 function injury(){
  const y=init();if(!y.difficulty)return;
  y.injuries++;y.pain=state.day+3;record('负伤，接下来三日战斗体力降低。')
 }
 function clinic(){
  const y=init();
  pane('药庐 · '+(injured()?'负伤 '+injured()+' 日':'安好'),'历险难度中，落败会负伤三日，初始体力降低两成。两种难度都能自由存档。',[
   ['敷药 · 用掉药草',()=>{state.herb=false;y.pain=0;clinic()},!injured()||!state.herb],
   ['静养至康复',()=>{advance(injured());clinic()},!injured()],
   ['切换为'+(y.difficulty?'普通难度':'历险难度'),()=>{y.difficulty=1-y.difficulty;if(!y.difficulty)y.pain=0;clinic()}],['返回',events]
  ],1)
 }
 const headlines=['山门失火','一纸转院书','被抢先的猎物','旧识还恩','一封绝交信','弟子辞行','盐商囤货','横空出世'];
 function consequence(a,d){
  const r=data(),y=init(),x=state.path,{type,i,k}=a;
  let t='';
  if(type===0&&x.guild){x.honor=Math.max(0,x.honor-6);const j=r.city.indexOf(3);if(j>=0){r.keep[j]=0;r.city[j]=0}t='宗门失火，贡献受损。'+(j>=0?'失去一块领地。':'')}
  if(type===1){r.life[i].school=(r.life[i].school+2)%8;x.world[i]=Math.min(89,x.world[i]+5);t=name(i)+'转投'+campus.schools[r.life[i].school][0]+'，学会新的绝技。'}
  if(type===2){r.herd[k]=Math.max(0,r.herd[k]-1);if(r.track===k){r.trace=0;r.track=-1}y.lost[k]++;t=name(i)+'先一步带走了'+frontier.beasts[k]+'。'}
  if(type===3){state.coins+=6;t='旧友在门缝留了六枚银铢。'}
  if(type===4&&r.crew.includes(i)){r.crew=r.crew.filter(j=>j!==i);y.wounds[i]=d+4;if(state.partner===ids[i])state.partner=null;t=name(i)+'离队，四日后才肯再谈。'}
  if(type===5&&r.students[k]){r.students[k]=0;if(y.mentor===k+1)y.mentor=0;t='弟子下山自立，师门少一人。'}
  if(type===6){y.prices[k]=14;t='行商抬价，拍卖行一件装备涨价。'}
  if(type===7){x.world[i]=Math.min(89,x.world[i]+7);y.trophies[i]++;t=name(i)+'拿下跨院擂台第 '+y.trophies[i]+' 冠。'}
  if(t)record(t,d)
 }
 function tick(d){
  const r=data(),y=init();
  for(const a of y.affairs)if(a.due<d)consequence(a,d);
  y.affairs=y.affairs.filter(a=>a.due>=d);
  if(age(d-1)<12&&age(d)===12)record('十二岁 · 可以报考高级学院。',d);
  if(d<y.next||y.affairs.length>=5||age(d)<12)return;
  y.next=d+4+roll(7);
  const types=[1,2,6,7];if(state.path.guild)types.push(0,0);
  if(y.rescued||r.story[0]===2||r.story[0]===5)types.push(3,3);
  if(r.crew.length>0)types.push(4);if(r.students.some(Boolean))types.push(5,5);
  let type=types[roll(types.length)],i=roll(4),k=roll(6);
  if(type===4)i=r.crew[roll(r.crew.length)];
  if(type===5)k=r.students.indexOf(Math.max(...r.students));
  if(y.affairs.some(a=>a.type===type&&[0,4,5].includes(type)))type=7;
  if(type===2&&r.track>=0)k=r.track;
  if(type===3&&y.rescued)i=y.rescued-1;
  if(type===7&&Math.max(...y.trophies)&&roll(2))i=y.trophies.indexOf(Math.max(...y.trophies));
  y.affairs.push({type,i,k,due:d+3+roll(4)});
  record('收到来信 · '+headlines[type]+'。',d)
 }
 function letter(a){
  const y=init(),r=data(),{type,i,k}=a;
  const q=[
   ['火已经烧到库房。救人还是保住账房？','先救人','守住库房'],
   [name(i)+'想离校。师父说，离开便不许再回来。','给一封引荐信','一起修行'],
   [name(i)+'也盯上了'+frontier.beasts[k]+'。','请猎人先护送幼兽','拱手相让'],
   [name(i)+'捎来一包上好的药。说是还当年的人情。','收下药材','捐给药庐'],
   [name(i)+'不愿再替你打头阵，已收拾好行李。','放手让他远行','约好轮换前排'],
   ['门徒留下了半封辞呈，说山下家里没钱过冬。','给十枚银铢安家','送他下山'],
   ['有人正挨家买断盐货。该不该拿出自家存货？','按平价出售','跟着抬价'],
   [name(i)+'连胜六场，擂主正催你去现场观战。','为他助阵','替他找个对手']
  ][type];
  const decide=v=>{
   if(!y.affairs.includes(a))return events();
   y.affairs=y.affairs.filter(s=>s!==a);let t='';
   const closer=()=>{meet(ids[i]);state.bond[ids[i]]=Math.min(4,affinity(ids[i])+1)};
   switch(type){
    case 0:if(!v){r.fame+=2;y.rescued=i+1;t='救出了被困的药师。民望 +2。'}else{state.path.honor+=8;t='保住账房，贡献 +8。'}break;
    case 1:if(!v){consequence(a,state.day);closer();t='留下了跨院的人情。'}else{state.rank++;t='你们拆解招式，修炼点 +1。'}break;
    case 2:if(!v){r.herd[k]=Math.min(6,r.herd[k]+1);r.fame++;t='幼兽回到族群。'}else{consequence(a,state.day);closer();t='对方记住了这个人情。'}break;
    case 3:if(!v){state.herb=true;r.essence+=2;t='收到药草与两枚灵髓。'}else{r.fame+=2;t='药庐免诊三日，民望 +2。'}break;
    case 4:if(!v){consequence(a,state.day);state.coins+=6;t='队友留下了最后一份酬金。'}else{closer();r.crew=r.crew.filter(j=>j!==i).concat(r.crew.includes(i)?[i]:[]);t='信赖提升。'}break;
    case 5:if(!v){state.coins-=10;state.path.honor+=6;t='门徒留了下来，贡献 +6。'}else{consequence(a,state.day);y.rescued=i+1;t='十里相送，日后也许会有回信。'}break;
    case 6:if(!v){r.fame++;y.prices.fill(0);t='民望 +1，拍卖场撤去加价。'}else{consequence(a,state.day);state.coins+=13;t='从中赚到 13 银铢。'}break;
    case 7:if(!v){consequence(a,state.day);closer();t='赛后对方将奖牌挂在了你胸口。'}else{state.path.world[i]=Math.max(0,state.path.world[i]-2);r.essence++;t='擂主落败，你赢得一枚灵髓。'}break
   }
   record(t);notice(t,events,0)
  };
  pane(headlines[type]+' · 第'+a.due+'日前',q[0],[[q[1],()=>decide(0),type===5&&state.coins<10],[q[2],()=>decide(1)],['容我再想想',events]],[6,5,7,1,0,6,2,8][type],'','correspondence-'+type)
 }
 function events(){
  const y=init();
  const l=state.league;
  const bulletin=l?.results.length?[championship.summary(),l.results.at(-1)]:[];
  const news=[...bulletin,...y.events.slice(0,10)].join('\n');
  pane('人间事 · '+life(),news||'来信会标明期限。有些人等不了太久。',[
   ...(bulletin.length?[['本届赛场与战报',championship.enter]]:[]),
   ...y.affairs.map(a=>[headlines[a.type],()=>letter(a),false,'第 '+a.due+' 日前决定']),
   ['故人关系',frontier.relations],['药庐 · '+(y.difficulty?'历险':'普通'),clinic],['大陆战报',frontier.news],['回到山河图',frontier.map]
  ],0)
 }
 return {init,valid,gate,age,life,roll,record,tick,injured,injury,eligible,reason,school,events,clinic,term,selection,letter}
})();
