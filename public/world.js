'use strict';
const regionPins={forest:[16,28],gorge:[50,21],cupCity:[83,29],notting:[44,56],village:[20,81],crossing:[77,79]};
const hubPoint={village:[9,8],forest:[9,6],notting:[9,6],gorge:[3,8],cupCity:[9,8],crossing:[9,7]};
const schools={school:'书院',port:'渡工',wild:'山民'};
const riverThreads={
  riverWorks:['earlyStart','earlyTree','earlySail','earlyWage','earlyTrial','earlySeal'],
  wreckCase:['lateStart','lateDive','lateHome','lateHearing','lateNight','lateEnd']
};
const sideThreadKeys=[...Object.keys(threads),...Object.keys(riverThreads)];
function unlockRiverStory(){
  if(state.childhood&&years.age()<12)return false;
  if(state.era!=='same'||!state.ring||currentChapter(state)<2||state.side.riverWorks!==undefined)return false;
  state.side.riverWorks='earlyStart';
  return true;
}
function fieldLive22(){return typeof bridge22!=='undefined'&&bridge22.live()}
function stageOf(thread){return thread==='main'?state.node:state.side[thread]}
function availableEvents(zone){
  return ['main',...sideThreadKeys].filter(thread=>{
    const id=stageOf(thread);
    return id&&readText(scenes[id].place)===zone;
  });
}
function sceneWhere(s){return readText(s.place)}
function chapterTask(){
  if(characterOrigins.pending())return '找'+characterOrigins.faction().contact;
  if(state.childhood&&state.node==='dawn'){
    const f=characterOrigins.faction();
    return characterOrigins.pending()?'找'+f.contact:state.ring?'回'+f.place+'挑战木人':'跟'+f.contact+'去金叶林救援'
  }
  if(state.node==='dawn')return !state.weapon?'在觉醒台选武魂':!state.ring?'进金叶林，取第一魂环':'回乌桐村挑战木人';
  if(state.node==='pass'&&state.gorge)return gorgeQuest();
  return state.node?scenes[state.node].title:'本线落幕 · 可继续探索';
}
function mainRegion(){
  if(characterOrigins.pending())return 'village';
  return state.node==='dawn'&&state.weapon&&!state.ring?'forest':state.node?sceneWhere(scenes[state.node]):state.zone;
}
function addLog(text){state.log.push('第'+state.day+'日 · '+text);state.log=state.log.slice(-80)}
function advance(days){
  const oldDay=state.day;
  for(let i=0;i<days;i++){
    const then=state.day++;letters18.tick();realm.tick(then);frontier.tick(then);years.tick(state.day);
    if(state.league)championship.synchronize();chronicle23.settle()
  }
  if(!days&&state.league)championship.synchronize();
  if(oldDay<=6&&state.day>6&&state.side.festival==='races')addLog('花市收摊。潮生港有人在寻找未送达的花。');
  if(days&&state.flags.fox==='camp'&&state.day%3===0&&!state.herb){state.herb=true;addLog('白尾小兽带回一份药草。')}
}
function affinity(id){return state.bond[id]||0}
function meet(id){
  if(!invited(id)){state.friends.push(id);state.bond[id]=1;return '结识'+friends[id].name+'，可在「同行」邀请'}
  return '';
}
function award(effect){
  const details=[];
  for(const [key,value] of Object.entries(effect)){
    if(known(schools,key)){state.rep[key]+=value;details.push(schools[key]+'声望 +'+value);continue}
    if(['coins','clue','renown'].includes(key)){
      state[key]+=value;
      details.push(({coins:'银铢',clue:'线索',renown:'名望'})[key]+(value>0?' +':' ')+value);continue;
    }
    if(key==='friend'){details.push(meet(value));continue}
    if(key==='bond'){
      meet(value);state.bond[value]=Math.min(4,affinity(value)+1);
      details.push(friends[value].name+'信赖 '+affinity(value)+'/4');continue;
    }
    if(key==='herb'||key==='consume'){state.herb=key==='herb';details.push(state.herb?'获得药草':'交出药草');continue}
    if(key==='second')continue;
    if(key==='days'){advance(value);details.push('历时 '+value+' 天');continue}
    state.flags[key]=value;
  }
  return details.filter(Boolean);
}
function resolveChoice(thread,id,index){
  if(stageOf(thread)!==id)return explore();
  const s=scenes[id],c=s.options[index];
  const effect={...c.effect};
  const river=Object.hasOwn(riverThreads,thread);
  if(river)delete effect.ending;
  const feedback=award(effect);
  if(c.effect.admission)feedback.push(c.effect.admission+' · 习得「'+styles[state.flags.route][0]+'」');
  if(c.effect.second&&!state.gorge?.ring){
    initGorge();state.gorge.ring=c.effect.second;
    feedback.push(fieldLive22()?'已吸收第二魂环，前往战技查看流派与魂环。':'第二魂技 · '+secondSkill().name+'。'+secondSkill().detail);
  }
  if(c.effect.vessel){state.flags.rentedBoat=false;feedback.push('获得月牙船。到驿站接运单，每趟多赚 5 银铢。')}
  if(c.effect.policy)feedback.push(policyText[c.effect.policy]);
  if(c.effect.flood)feedback.push(floodNews[c.effect.flood]);
  if(c.effect.lantern==='high')feedback.push('涨潮时可同时引流救船。');
  if(effect.ending)feedback.push('这条路的结果已记入纪事，仍可在世界上自由行动。');
  if(thread==='main'){
    state.node=c.next;
    if(state.node==='pass')initGorge();
    if(id!=='offer'&&!(c.next==='offer'&&id.startsWith('exam')))state.rank++;
  }else{
    state.side[thread]=c.next;
    if(!c.next){state.rank++;state.coins+=6;feedback.push('支线完成 · 6 银铢 · 1 修炼点')}
    if(thread==='riverWorks'&&!c.next){
      state.flags.inherit=state.flags.build;
      state.flags.riverResult=c.effect.ending;
      state.side.wreckCase='lateStart';
      feedback.push('潮生港发现沉船，旧账案已开启。');
    }
    if(thread==='wreckCase'&&!c.next)state.flags.wreckResult=c.effect.ending;
  }
  const unlockedRiver=unlockRiverStory();
  if(unlockedRiver)feedback.push('潮生港有新委托 · 修桥还是开渡船');
  const log=s.title+' · '+c.label;
  addLog(log+(feedback.length?'｜'+feedback.join(' · '):''));
  message=feedback.join(' · ')||c.label;
  writeCheckpoint();
  const buttons=[];
  if(c.next)buttons.push(['前往'+regionNames[sceneWhere(scenes[c.next])]+' · '+scenes[c.next].title,()=>follow(thread)]);
  if(unlockedRiver)buttons.push(['去潮生港 · 修桥或开渡船',()=>follow('riverWorks')]);
  if(thread==='riverWorks'&&!c.next)buttons.push(['去潮生港 · 调查沉船',()=>follow('wreckCase')]);
  if(c.effect.friend)buttons.push(['查看同行人',partyMenu]);
  buttons.push(['留在此地',explore],['打开世界地图',openMap]);
  dialog(effect.ending?'结局 · '+effect.ending:s.title+' · 已定',c.label+'。\n'+feedback.join('\n')+(effect.ending?'\n'+endingText():''),buttons,'',{scene:id,resolved:true,choice:index,region:state.zone,place:regionNames[state.zone]});
}
function endingText(){
  const f=state.flags;
  const companion=state.partner?'走出门时，'+teamName()+'把行李分去了一半。':'门外只有你的一串脚印。';
  const stories={
    '山有归人':'来年开春，你在金叶林里看见第一株新芽。那串旧铃如今挂在林场的门上。',
    '潮来有信':'开船那天，首排留给了背书包的孩子。掌舵的人慢了半刻，在等最后一个迟到的乘客。',
    '无名者列传':'书上第一个名字是你的，最后一页留给过河的人自己写。下一代总算有了可以核对的真账。',
    '四海行客':'你把路契折成小船。船漂向入海口，你沿着水声去了另一座从未见过的城。',
    '两岸同春':'第一年的渡口收入修了一座小桥。卸下旧闸锁时，两岸的孩子已经在桥心碰头。',
    '长桥听书':'后来赶早课的学生都有一个座位，谁先站在桥头，谁就能听完那段故事。',
    '风雨夜渡':'铃声传到最远的村子。往后每一班急递，都会在雾里点两次灯。',
    '两把钥匙':'船工与学徒各执一把钥匙。两把对上，才能打开存着真账的房间。',
    '潮间学堂':'船工教孩子认潮水，孩子教船工写自己的名字。',
    '夜航灯火':'从那以后，夜里有人敲门，最后一班船就还没开。',
    '无主的河':'门牌上只有一行字，河流经过的地方，人人都是渡口的主人。'
  };
  return (stories[f.ending]||'旧驿重新开门了。')+companion;
}
function playEvent(thread){
  const id=stageOf(thread);
  if(!id)return explore();
  if(typeof narrative22!=='undefined'&&narrative22.intercept(thread,id))return;
  const s=scenes[id];
  if(sceneWhere(s)!==state.zone&&id!=='dawn')return follow(thread);
  if(id==='dawn')return firstChapter();
  if(id==='pass')return passMenu();
  if(id==='letter'&&state.childhood?.stage===4&&state.childhood.promise===undefined)return birth16.returnHome();
  const actions=[];
  if((id==='ledger'||id==='shipStart')&&state.childhood?.promise===0){
    const v=birth16.visits[characterOrigins.faction().art];
    actions.push(['查验'+v[0]+'给的'+v[1],()=>birth16.witness(id==='shipStart')])
  }
  s.options.forEach((c,i)=>{
    if(c.when&&!c.when())return;
    const cost=-(c.effect.coins||0);
    const foe=readText(c.foe);
    const option=c.effect.second&&state.gorge?.ring?c.label.replace(/取(岩背犀|风纹隼)魂环/,'迎战$1'):c.label;
    const label=option+(foe&&!c.label.startsWith('迎战')?' · 迎战':'');
    actions.push([label,()=>{
      if(gorgeFoes[foe])initGorge();
      if(foe)return fight(foe,{kind:'story',thread,scene:id,index:i});
      resolveChoice(thread,id,i);
    },state.coins<cost]);
  });
  actions.push(['先离开，稍后再定',explore]);
  dialog(s.title,readText(s.body),actions,'',{scene:id,region:state.zone,place:regionNames[state.zone]});
}
function travelTo(dest){
  if(!Object.hasOwn(regionNames,dest))return explore();
  const change=state.zone!==dest;
  if(change){
    advance(1);state.zone=dest;[state.x,state.y]=hubPoint[dest];state.spot=0;
    message=locationStory(dest);
    if(state.day===7&&state.side.festival==='races')message+=' 花市已散，码头还有一束花。';
  }
  viewingMap=false;
  explore();
  if(dest==='forest'&&state.childhood?.stage===2)birth16.forest();
}
function follow(thread='main'){
  const id=stageOf(thread);
  if(!id)return journal();
  const region=thread==='main'?mainRegion():sceneWhere(scenes[id]);
  const lesson=region==='forest'&&state.childhood?.stage===2;
  travelTo(region);
  if(!lesson)playEvent(thread);
}
function locationStory(zone){
  const changed={village:state.flags.herbs||state.flags.ending,forest:state.flags.fox,
    notting:state.flags.policy||state.rep.school>=3,gorge:state.gorge?.delivered,
    cupCity:state.flags.prize||state.renown>=2,crossing:state.flags.build||state.rep.port>=3};
  if(zone==='crossing'&&state.flags.flood==='both')return '三艘渡船停在完整的堤岸边。船工给上游药农留了最宽的一条泊位。';
  if(zone==='crossing'&&state.flags.flood==='field')return '旧栈桥已经冲毁，岸上堆满了重建要用的木料。';
  if(zone==='crossing'&&state.flags.vessel)return '船工听见你的脚步，解开了缆绳。船棚里挂着下一趟运单。';
  if(zone==='village'&&state.flags.flood==='harbor')return '药田还浸在水里，一群孩子在门口晾药。';
  if(zone==='forest'&&has('policy','sanctuary'))return '幼兽安然穿过新设的护林带，商旅都已改道。';
  return regions[zone][changed[zone]?1:0];
}
function openMap(){viewingMap=true;explore()}
function atlas(){
  const el=document.querySelector('#atlasMap');el.replaceChildren();
  for(const [zone,[x,y]] of Object.entries(regionPins)){
    const pin=document.createElement('button');pin.className='pin';
    if(zone===state.zone)pin.classList.add('here');
    if(zone===mainRegion()&&state.node)pin.classList.add('destination');
    pin.style.left=x+'%';pin.style.top=y+'%';
    pin.textContent=(zone===state.zone?'● ':'')+regionNames[zone];
    pin.onclick=()=>locationMenu(zone);el.append(pin);
  }
}
function locationMenu(zone){
  const events=availableEvents(zone);
  const choices=[[(zone===state.zone?'返回当地':'抵达这里 · 1 天'),()=>travelTo(zone)]];
  if(zone===mainRegion()&&state.node)choices.push(['主线 · '+chapterTask(),()=>follow()]);
  for(const id of events.filter(id=>id!=='main'))choices.push([scenes[stageOf(id)].title,()=>follow(id)]);
  if(typeof explore22!=='undefined')choices.push([zone===state.zone?'本地集市':'前往集市 · 1 天',()=>{travelTo(zone);if(mode==='explore')explore22.market()}]);
  choices.push(['返回世界地图',openMap]);
  dialog(regionNames[zone],locationStory(zone)+'\n'+(zone===state.zone?'你就在这里。':'跨区旅行消耗 1 天，区内移动免费。'),choices);
}
function headerAction(label,fn,cls=''){
  const btn=document.createElement('button');btn.textContent=label;btn.onclick=fn;btn.className=cls;
  document.querySelector('#quests').append(btn);
}
function refresh(){
  if(!state)return;
  syncMode();
  document.body.dataset.region=state.zone;document.body.dataset.light=String(frontier.data().time);document.body.dataset.climate=frontier.weather();
  const panel=document.querySelector('aside');
  if(panel.dataset.place!==state.zone+viewingMap){panel.scrollTop=0;panel.dataset.place=state.zone+viewingMap}
  const mail=state.friends.filter(id=>state.post18?.[id]>0).length;
  document.querySelector('#friends').textContent=mail?'同行 · '+mail:'同行';
  const contest=document.querySelector('#contest');
  const l=state.league;
  contest.textContent=chronicle23.enabled()?'大陆':years.age()<12?'生涯':l?.round?'战报':'大赛';
  contest.title=championship.summary();
  document.querySelector('#clock').textContent=years.age()+'岁 · '+state.day+'日';
  document.querySelector('#chapter').textContent=characterOrigins.pending()?characterOrigins.faction().name+'开局':chapterLabel();
  document.querySelector('#date').textContent=teamName()+' · '+state.coins+' 银铢';
  document.querySelector('#place').textContent=viewingMap?'山河图':regionNames[state.zone];
  document.querySelector('#atlas').textContent=viewingMap?'返回当地':'世界';
  document.querySelector('.stage').hidden=viewingMap;
  document.querySelector('#atlasMap').hidden=!viewingMap;
  document.querySelector('#quests').replaceChildren();
  if(chronicle23.enabled()){
    headerAction(chronicle23.subtitle(),()=>chronicle23.open(0),'chief');
    if(state.node)headerAction((state.ring?'地方旧案':'家乡启蒙')+' · '+chapterTask(),()=>follow(),'localChief23');
  }else if(state.node){
    const where=mainRegion(),prefix=state.zone===where?'主线':'去'+regionNames[where];
    headerAction(prefix+' · '+chapterTask(),()=>follow(),'chief');
  }else headerAction('结局 · '+state.flags.ending,journal,'chief');
  if(typeof explore22!=='undefined'&&viewingMap){
    headerAction('随身行囊 · 地方物产',()=>explore22.market(openMap));
    headerAction('住处 · 休整与种植',()=>explore22.home(openMap));
  }
  if(!viewingMap)headerAction('奇遇 · '+realm.eventName(),realm.expedition);
  if(viewingMap){
    headerAction('各地见闻 · 所有任务',questsMenu);
    if(state.side.festival==='races')headerAction(state.day<=6?'花市第 6 日散场':'花市已散 · 迟到的花',()=>follow('festival'));
    atlas();
  }else{
    for(const thread of availableEvents(state.zone).filter(t=>t!=='main')){
      headerAction('支线 · '+scenes[stageOf(thread)].title,()=>playEvent(thread));
    }
    if(state.cargo)headerAction(state.cargo.to===state.zone?'交货 · '+state.cargo.item:'运单 · 送往'+regionNames[state.cargo.to],freightMenu);
    headerAction('历练 · '+encounters[state.zone][0],practiceMenu);
    if(!opening.show())draw();
  }
  if(viewingMap)opening.show();
  document.querySelector('#profile').textContent=(characterOrigins.weapon()?.name||'未觉醒')+' · '+level()+' 级 · '+routeName()+(state.herb?' · 药草':'');
  document.querySelector('#log').textContent=storageAvailable?message:'仅暂存于本次游戏，请导出备份。';
}
function level(){return ascent.level()}
function questsMenu(){
  const available=sideThreadKeys.filter(t=>state.side[t]!==undefined);
  const active=available.filter(t=>stageOf(t));
  const opts=active.map(t=>[regionNames[sceneWhere(scenes[stageOf(t)])]+' · '+scenes[stageOf(t)].title,()=>follow(t)]);
  if(typeof moonPath22!=='undefined')opts.unshift(['月照雷池 · '+(years.age()<12||!state.ring?'12 岁且一环开启':'寻访霜灯灵狐'),()=>moonPath22.open(explore)]);
  opts.push(['河灯手记 · 六地藏图',()=>explore22.outing()],['山河行 · 青羽雏',roam.open],['返回当地',explore],['世界地图',openMap]);
  dialog('各地见闻','各地委托剩余 '+active.length+' / '+available.length+'\n点选即可前往。跨区旅行经过 1 天。',opts);
}
function journal(){
  const f=state.flags;
  const texts=[eras[state.era]+' · '+chapterLabel(),state.node?regionNames[mainRegion()]+' · '+chapterTask():endingText(),
    '书院 '+state.rep.school+'　渡工 '+state.rep.port+'　山民 '+state.rep.wild+'\n线索 '+state.clue+'　名望 '+state.renown+'　支线完成 '+sideThreadKeys.filter(t=>state.side[t]===null).length];
  if(state.cargo)texts.push('在途 · '+state.cargo.item+'，送往'+regionNames[state.cargo.to]+'。第'+state.cargo.due+'日结束前送到有额外报酬。');
  if(f.vessel)texts.push((f.rentedBoat?'快船':'月牙船')+' · 已完成 '+(state.runs||0)+' 趟运单');
  if(state.league)texts.push('魂师大赛 · '+championship.levelName(state.league)+'\n'+(state.league.results.at(-1)||'等待首场比赛'));
  if(f.riverResult)texts.push('潮生港渡口 · '+f.riverResult);
  else if(f.inherit)texts.push('旧渡口 · '+(f.inherit==='bridge'?'石桥藏室':'水驿航铃')+' · '+(({school:'学路印',relief:'急递印',shared:'两把钥匙'})[f.grant]||''));
  if(f.wreckResult)texts.push('沉船旧账案 · '+f.wreckResult);
  if(f.debut)texts.push(characterOrigins.faction().name+' · '+characterOrigins.consequence());
  if(f.past)texts.push('承同期 · '+({forest:'护林带',port:'校船',book:'无名者列传',road:'旅人银铃',pact:'两岸新约'})[f.past]);
  if(f.policy)texts.push('第七章 · '+outcomes[f.policy]+'\n'+policyText[f.policy]);
  if(f.flood)texts.push(floodNews[f.flood]);
  dialog('旅途纪事',texts.join('\n\n'),[['决定与回响',()=>dialog('决定与回响',state.log.slice().reverse().join('\n\n')||'旅程刚刚开始。',[['返回纪事',journal],['继续探索',explore]])],['各地见闻',questsMenu],['继续探索',explore]]);
}
function partyMenu(){
  const names=Object.entries(friends);
  const options=names.map(([id,person])=>[invited(id)?person.name+' · '+(state.partner===id?'同行中':'信赖 '+affinity(id)):person.name+' · 去结识',()=>friendInfo(id)]);
  if(chronicle23.enabled())options.unshift(['大陆人物与同行',()=>chronicle23.open(2)]);
  if(state.ring&&state.friends.length)options.unshift(['伙伴来信 · '+letters18.status(),letters18.open]);
  if(fieldLive22()&&state.weapon)options.unshift(['即时阵容 · 调整出战',()=>build22.open(partyMenu)]);
  options.push(['三人战阵 · 组队',frontier.team],[fieldLive22()?'暂别同行伙伴':'独自上路',()=>{state.partner=null;message=fieldLive22()?'独自赶路，已编入战阵的队友仍可出战。':'独行时每次命中额外造成 2 点伤害。';explore()}],['返回',explore]);
  dialog('同行 · '+teamName(),fieldLive22()?'同行伙伴陪你赶路。即时战斗优先使用战技里的出战阵容，最多两名伙伴。':'独行每击 +2　结伴每三回合可援助',options);
}
function friendInfo(id){
  const f=friends[id],knownFriend=invited(id);
  const choices=[];
  if(years.init().wounds[frontier.ids.indexOf(id)]>state.day)return dialog('暂别',f.name+'还在远行，过几日再来。', [['返回',partyMenu]]);
  if(!knownFriend){
    const route={lan:'reunion',yin:'ferry',qiu:'seal',lu:'cub'}[id];
    if(stageOf(route))choices.push(['前往 · '+scenes[stageOf(route)].title,()=>follow(route)]);
    choices.push(['到'+regionNames[f.home]+'拜访',()=>{
      travelTo(f.home);
      dialog(f.name,({lan:'「我自己找到了入学的路。你想一起走一程吗？」',yin:'「先说好，船上不许摇铃。我总以为有人落水。」',qiu:'「我的书只借给记得还的人。不过地图可以送你。」',lu:'「进林子先把鞋底的泥刮干净，别把外头的种子带进来。」'})[id],[
        ['交换名字，先各走各的',()=>{message=meet(id);explore()}],
        ['约为对手，切磋后相识',()=>fight('spar',{kind:'spar',person:id})],
        ['改日再会',explore]
      ]);
    }]);
  }else if(ascent.init().allies[ascent.faces.indexOf(id)]===2){choices.push(['宿敌 · 约战和解',()=>realm.friend(id)])}else{
    choices.push(['同行心愿 · 结伴或竞争',()=>realm.friend(id)],[state.partner===id?'暂时分开':'邀请同行',()=>{
      state.partner=state.partner===id?null:id;message='当前 · '+teamName();explore();
    }],['切磋 · 提升信赖',()=>fight('spar',{kind:'spar',person:id})]);
  }
  choices.push(['返回',partyMenu]);
  const bondHelp=fieldLive22()?({lan:'铁卫 · 信赖 3 时，出战提升你的防御。',yin:'破阵 · 信赖 3 时，出战提升你的攻击。',qiu:'灵愈 · 信赖 3 时，出战增加初始魂力。',lu:'御弦 · 信赖 3 时，出战提升你的射程。'})[id]:f.summary+'\n每级额外信赖可让援助多造成 2 点伤害。';
  dialog(f.name+' · '+f.skill,bondHelp+(knownFriend?'\n当前信赖 '+affinity(id)+'/4':'\n常驻 · '+regionNames[f.home]),choices,'',{art:'friend'+id,place:regionNames[f.home]});
}
function remaining(){return ascent.points()}
function training(){
  const t=state.traits,points=remaining(),options=[];
  if(state.weapon&&typeof build22!=='undefined')options.push(['即时战技 · 流派与队伍',()=>build22.open(training)]);
  if(state.ring)options.push([(fieldLive22()?'战棋魂技树 · ':'魂技树 · ')+(branches.budget()-branches.ranks().reduce((a,b)=>a+b))+' 点可用',()=>branches.open()]);
  if(state.ring)options.push(['试招场 · 战棋演练',dojo18.lobby]);
  if(state.weapon)options.push([ascent.name()+' · 魂环与血脉',ascent.hub],['本命武魂 · '+myths.current().name,()=>myths.book(myths.current().id,null,training)]);
  if(!state.weapon)options.push(['选择武魂',()=>awaken(training)]);
  else if(!state.ring&&state.childhood)options.push([characterOrigins.pending()?'回去找'+characterOrigins.faction().contact:'去金叶林 · 跟老师救援',()=>{if(characterOrigins.pending())return characterOrigins.encounter();if(state.zone!=='forest')return travelTo('forest');hunt()}]);
  else if(!state.ring)options.push([characterOrigins.pending()?'去金叶林猎取第一魂环 · 先完成委托':ascent.level()<10?'修至十级再猎取第一魂环':'去金叶林猎取第一魂环',ascent.prepare]);
  else if(state.era!=='same'&&!state.gorge?.ring)options.push(['去鸣风峡猎取第二魂环',secondJourney,state.rank<4&&ascent.level()<20]);
  const gains=fieldLive22()?[['power','强攻 · 威力 +1.2%'],['health','体魄 · 生命 +3，提升防御'],['focus','吐纳 · 缩短冷却 0.9%']]:[['power','强攻 · 每击 +1'],['health','体魄 · 生命 +6'],['focus','吐纳 · 架势回血 +3']];
  for(const [k,label] of gains){
    const base=state.birth?.stats?ascent.innate()[k]:0;
    const learned=t[k]-base;
    options.push([label+'　'+learned+'/6',()=>{t[k]++;writeCheckpoint();training()},points<1||learned>=6,base?'先天与家境加成 +'+base:'']);
  }
  options.push([state.birth?.stats?'重置后天修炼点':'重新分配',ascent.reset],['返回',explore]);
  const detail=fieldLive22()&&state.weapon?[myths.current().name+' · '+action22.styles[build22.config(state).style].name,
    '生命 '+build22.config(state).hp+' · 初始魂力 '+build22.config(state).energy,
    state.ring?'第一魂环 · '+beasts[state.ring].name:'尚无第一魂环',state.gorge?.ring?'第二魂环 · '+gorgeFoes[state.gorge.ring].name:'']:[characterOrigins.weapon()?.note,state.ring?beasts[state.ring].skill+' · '+beasts[state.ring].note:'尚无第一魂环',state.gorge?.ring?secondSkill().name+' · '+secondSkill().detail:'',state.flags.admission?styles[state.flags.route].join(' · '):''];
  if(state.era!=='same'&&state.ring&&!state.gorge?.ring)detail.push('累计获得 4 点修炼点后可在此猎取第二魂环，已用点数也计入。');
  dialog('修炼 · 可用 '+points+' 点',detail.filter(Boolean).join('\n')+'\n\n推进剧情、完成支线或首次赢下当地历练即可获得修炼点。',options,'',state.weapon?{art:'relic'+myths.current().index,place:ascent.name()}:null);
}
function station(){
  const price=state.rep.port>=2||has('past','port')?3:6;
  dialog(regionNames[state.zone]+' · 驿站',locationStory(state.zone)+(fieldLive22()?'\n药草可用于旅途支援或回合制战斗。':'')+'\n\n身上有 '+state.coins+' 银铢。渡工声望达到 2 后药草半价。\n休整经过一天，每三日可再领取当地历练的赏金。',[
    ['买一份药草 · '+price+' 银铢',()=>{state.coins-=price;state.herb=true;message='已收好药草。';explore()},state.herb||state.coins<price],
    ['休整一天',()=>{advance(1);message='歇到第'+state.day+'日。'+(state.day===7?'港口花市已收摊。':'');explore()}],
    ['歇脚处 · 种植与手作',()=>explore22.home(station)],['集市 · 各地物产',()=>explore22.market(station)],['各地运单'+(state.cargo?' · 送往'+regionNames[state.cargo.to]:''),freightMenu],['当地历练',practiceMenu],['返回',explore]
  ]);
}
function practiceMenu(){
  const [name,foe]=encounters[state.zone],last=state.practice[state.zone];
  const reward=!last?'首胜奖励 1 修炼点、12 银铢。':state.day-last>=3?'赏金 8 银铢。':'本次仅切磋。第'+(last+3)+'日再领赏金。';
  dialog(name,reward+'\n练习不改变主线进度。',[['入场',()=>fight(foe,{kind:'practice'})],['返回',explore]]);
}

const parcels={
 village:['新晒的药草','童子书','wild'],forest:['三包树种','兽医药箱','wild'],
 notting:['复刻的印章','旧版学册','school'],gorge:['应急灯油','渡口长绳','wild'],
 cupCity:['大会锦旗','选手护腕','school'],crossing:['航线刻版','新船帆','port']
};
function freightMenu(){
  const f=state.cargo;
  if(f){
    const dest=regionNames[f.to],onTime=state.day<=f.due,reward=(onTime?12:5)+(state.flags.vessel?5:0);
    const tasks=state.zone===f.to?[['交货 · '+reward+' 银铢',()=>{
      if(state.cargo!==f)return explore();
      state.runs=(state.runs||0)+1;state.coins+=reward;state.cargo=null;
      const house=parcels[f.to][2];
      const gain=state.runs%3===0;
      if(gain)state.rep[house]++;
      if(state.runs===4&&!state.flags.vessel){state.flags.vessel=true;state.flags.rentedBoat=true}
      message='送达'+f.item+' · +'+reward+' 银铢'+(gain?' · '+schools[house]+'声望 +1':'')+(state.runs===4&&state.flags.rentedBoat?' · 船行借你一条快船，此后每趟多赚 5 银铢。':'');
      addLog(message);writeCheckpoint();dialog('交货 · 第'+state.runs+'趟',message,[['查看下一份运单',freightMenu],['继续探索',explore]]);
    }]]:[['前往'+dest+' · 1 天',()=>{travelTo(f.to);freightMenu()}]];
    tasks.push(['先去做别的事',explore]);
    return dialog('运送 · '+f.item,regionNames[f.from]+' → '+dest+'\n今天是第 '+state.day+' 日。第 '+f.due+' 日结束前交货得 12 银铢，迟到得 5 银铢。'+(state.flags.vessel?'有船额外 +5 银铢。':''),tasks);
  }
  const places=Object.keys(parcels).filter(k=>k!==state.zone),jobs=[];
  for(const step of [0,2,4]){
    const dest=places[(state.day+step+(state.runs||0))%places.length],item=parcels[dest][(step/2+state.day)%2];
    jobs.push([regionNames[dest]+' · '+item,()=>{
      state.cargo={from:state.zone,to:dest,item,due:state.day+2};
      addLog('接下运单 · '+item+' → '+regionNames[dest]);writeCheckpoint();freightMenu();
    }]);
  }
  jobs.push(['离开',explore]);
  dialog('驿站运单 · 已跑 '+(state.runs||0)+' 趟','任选一份，两天内送到得 12 银铢。每跑三趟增加一次目的地声望。'+(state.flags.vessel?'有船额外 +5 银铢。':'跑完四趟可以借到快船。')+'\n中途可以改道或去做别的任务。',jobs);
}
function secondJourney(){
  travelTo('gorge');initGorge();
  const rt=fieldLive22(),choice=id=>rt?(id==='falcon'?'御弦 · 会心':'铁卫 · 反震'):ascent.second(id).name;
  const options=['falcon','rhino'].map(id=>[gorgeFoes[id].name+' · '+choice(id),()=>fight(id,{kind:'pilgrim'})]);
  options.push(['再做准备',explore]);
  const details=rt?'两种魂环都能学控场。风纹隼偏远射，岩背犀适合近身防守。吸收后去「战技」切换流派和被动。':['falcon','rhino'].map(id=>ascent.second(id).name+' · '+ascent.second(id).detail).join('\n');
  dialog('鸣风峡 · 第二魂环','不必参加护送。战胜魂兽后即可吸收魂环。\n'+details,options);
}

// A letter starts on the first travel day after meeting a companion and gaining a ring.
// Resolve each once. Old saves acquire deadlines only as their clock advances.
const letters18=(()=>{
 const stories={
  lan:['山路上的铃','雾里已经有两队人走错了。你来帮我把铃挂在岔路口吧。','沿路系铃','上山的人听见铃声，都赶在天黑前回来了。','阿岚把自家的铃留在了山口，之后只带一根红绳。','护身时回 6 体力'],
  yin:['渡船缺一人','明早要运粮，老船工伤了手。你来帮忙点数，我来撑船。','清点粮袋','少掉的两袋粮在船尾找到了，渡口又开了晚班船。','殷渡独自来回跑了三趟，晚班船停了。','翻潮多回 1 魂力'],
  qiu:['药册最后一页','有人把两味药写反了。一起去书院核对原稿，好吗？','核对药方','院里换了药册，秋白把校好的那页夹进了你的书。','秋白封存了错方，改用药效温和的旧方。','照影多回 8 体力'],
  lu:['山道上的脚印','雪盖住了幼兽的脚印。帮我守住路口，等它母亲回来。','守住路口','两串脚印一前一后消失在林里。鹿七教你辨清落脚点。','鹿七绕过雪坡，在第二天找到了那对母子。','踏雪多打 8']
 };
 const key=id=>state.post18?.[id]||0;
 const valid=p=>p.post18===undefined||!!p.post18&&typeof p.post18==='object'&&!Array.isArray(p.post18)&&Object.entries(p.post18).every(([id,v])=>Object.hasOwn(stories,id)&&p.friends?.includes(id)&&Number.isSafeInteger(v)&&([-1,-2,-3].includes(v)||v>=p.day&&v<=p.day+6));
 function tick(){
  if(!state.ring)return;
  for(const id of state.friends){
   if(!key(id)){
    (state.post18??={})[id]=state.day+6;
    addLog(friends[id].name+'来信 · 第'+key(id)+'日前可去'+regionNames[friends[id].home]+'帮忙。')
   }else if(key(id)>0&&state.day>key(id)){
    state.post18[id]=-2;addLog(stories[id][4])
   }
  }
 }
 const status=()=>state.friends.filter(id=>key(id)>0).length+' 封待办';
 function open(){
  const opts=state.friends.map(id=>[friends[id].name+' · '+(key(id)>0?'第'+key(id)+'日截止':key(id)===0?'等候来信':key(id)===-1?'已赴约':key(id)===-3?'已寄钱':'已错过'),()=>read(id)]);
  dialog('伙伴来信','赶路和休息会推进日期。截止日当天仍可赴约。',[...opts,['返回同行',partyMenu]])
 }
 function read(id){
  const s=stories[id],p=friends[id],due=key(id),opts=[];
  let body=due>0?s[1]:due===-1?s[3]+(fieldLive22()?' 伙伴战力加成 +4%。':' 援助时'+s[5]+'。'):due===-2?s[4]:due===-3?'钱收到了。我请到人手了，谢谢你！':'下次赶路或休息后再来看看。';
  if(due>0){
   const here=state.zone===p.home;
   const able=years.init().wounds[frontier.ids.indexOf(id)]<=state.day&&state.path.allies[frontier.ids.indexOf(id)]!==2;
   body+=' 第'+due+'日截止。今天是第'+state.day+'日。';
   if(!able)body+=' 对方暂时无法见面。';
   if(!here)opts.push(['去'+regionNames[p.home]+' · 1 天',()=>{travelTo(p.home);if(mode==='explore')read(id)},state.day>=due]);
   else opts.push([s[2]+(fieldLive22()?' · 信赖 +1，战力加成 +4%':' · 解锁援助加成'),()=>resolve(id,true),!able]);
   opts.push(['寄 3 银铢请人帮忙 · 信赖 +1',()=>resolve(id,false),state.coins<3])
  }
  opts.push(['返回信箱',open],['继续探索',explore]);
  return encounter.show(s[0],[[id,body]],opts,{image:({lan:'land-0',yin:'field-crossing',qiu:'land-3',lu:'land-1'})[id]+'.webp',letter:true,place:regionNames[p.home]})
 }
 function resolve(id,visit){
  if(key(id)<=0||key(id)<state.day||(visit?state.zone!==friends[id].home:state.coins<3))return;
  state.post18[id]=visit?-1:-3;
  if(!visit)state.coins-=3;
  state.bond[id]=Math.min(4,affinity(id)+1);
  addLog(visit?stories[id][3]:'寄钱给'+friends[id].name+'，托人帮忙。');
  writeCheckpoint();read(id)
 }
 function support(b,id){
  if(key(id)!==-1)return 0;
  if(id==='yin')b.sp=Math.min(3,b.sp+1);
  if(id==='lan'||id==='qiu')b.hero=Math.min(b.heroMax,b.hero+(id==='lan'?6:8));
  return id==='lu'?8:0
 }
 return {valid,tick,status,open,support}
})();
