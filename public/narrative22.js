'use strict';
// Hometown, apprentice years and the consequences of the player's promises.
// No timers. All permanent effects are committed together with a known story cursor.
const narrative22=(()=>{
 const districts={
  village:[
   ['老榕巷','吹过门槛的风把榕树种子带进饭碗。'],
   ['纸鸢坡','每年头一只纸鸢，都系着孩子们的愿望。'],
   ['青笋岭','你家的屋顶矮过林中的第一丛青竹。'],
   ['逢船渡','开往书院的船在窗下摇了三下铃。'],
   ['鹿鸣溪','浅滩结了冰，鹿蹄在冰面印出一串小花。']],
  hall:[
   ['点灯街','殿前一百盏灯，你负责点最矮的那盏。'],
   ['拓影轩','窗外正在晒新印的学籍册，一张落了下来。'],
   ['祭星台','院墙后有条小路，能看见殿顶的铜星。'],
   ['司水坊','送水船要过六座桥，最末一座还没修好。'],
   ['藏砂院','师兄用彩砂教你写字，风一吹就得重来。']],
  star:[
   ['哨塔下','你坐在箭垛后，给每一匹过路马起名。'],
   ['旧旗营','褪色的营旗做成书包，还剩半个“归”字。'],
   ['白桦关','雪没过脚面。老陈教你从蹄印看马跑得快慢。'],
   ['北盐埠','老马驮盐回来，背上还捎了南方的橘子。'],
   ['月牙泉','泉水上结着薄冰，风吹过来，像有人在敲碗。']],
  sky:[
   ['栖云弄','清晨，隔墙传来全院最早的一声哈欠。'],
   ['听书阁','书阁有条规矩，用一件新鲜事换一本书。'],
   ['云杉坡','你把秋天收的松果排成北斗，少一颗。'],
   ['观潮渡','退潮后第一条路是近道，天黑前必须回来。'],
   ['洗星池','池水泛起一片亮光，像谁打碎了一篮星星。']]
 };
 const villageEffects=['结识阿岚','学院声望 +1','旷野声望 +1','渡口声望 +1','灵髓 +1'];
 const gifts=[
  ['留心','线索 +1'],['热心','民望 +1'],['踏实','实战课 +1'],['灵巧','灵髓 +1'],
  ['健谈','认识殷渡'],['读书','认识秋白'],['辨迹','认识鹿七'],['节俭','银铢 +8'],
  ['锐意','攻+9% 血−10'],['坚韧','血+15 攻−6%'],['沉着','减伤+6% 魂−12'],['热血','魂+16 血−8'],
  ['敏锐','射程+9% 攻−5%'],['果敢','攻+7% 射程−7%'],['灵动','冷却−8% 魂−10'],['持重','血+14 冷却+7%']
 ];
 const vows=[
  ['借宿','先交 4 银铢，每年研读多得 1 灵髓'],
  ['习武','先交 4 银铢，每年实战多得 1 修炼点'],
  ['远足','先交 3 银铢，每年游历多得 6 银铢'],
  ['自在','保留路费，按自己的节奏上课']
 ];
 function valid(b){
  return [['district',5],['knack',gifts.length],['vow',4]].every(([k,n])=>b[k]===undefined||Number.isInteger(b[k])&&b[k]>=0&&b[k]<n)
 }
 const district=b=>districts[b.faction][b.district??0];
 function picker(field,label,items,value){
  return '<label>'+label+'<select data-origin="'+field+'" aria-label="'+label+'">'+items.map(([n,t],i)=>'<option value="'+i+'" '+(value===i?' selected':'')+'>'+n+(t?' · '+t:'')+'</option>').join('')+'</select></label>'
 }
 function choose(b){
  return '<div class="roots22">'+picker('district','出生地',districts[b.faction].map(([n],i)=>[n,villageEffects[i]]),b.district)+
   '<small>'+district(b)[1]+'</small></div>'
 }
 function temperament(b){
  return b?.knack>=8&&gifts[b.knack]?gifts[b.knack][0]+' · '+gifts[b.knack][1]:''
 }
 function interests(b){
  return '<div class="roots22 pair22">'+picker('knack','性情',bridge22.live()?gifts:gifts.slice(0,8),b.knack)+picker('vow','学业',vows.map(([n])=>[n]),b.vow)+'<small>'+vows[b.vow][1]+'</small></div>'
 }
 function seed(p,b){
  if(b.district===undefined)return;
  const friend=id=>{if(!p.friends.includes(id))p.friends.push(id);p.bond[id]=Math.min(4,(p.bond[id]||0)+1)};
  switch(b.district){
   case 0:friend('lan');break;
   case 1:p.rep.school++;break;
   case 2:p.rep.wild++;break;
   case 3:p.rep.port++;break;
   case 4:p.front.essence++;break
  }
  switch(b.knack){
   case 0:p.clue++;break;
   case 1:p.front.fame++;break;
   case 2:years.init(p).lessons[0]++;break;
   case 3:p.front.essence++;break;
   case 4:friend('yin');break;
   case 5:friend('qiu');break;
   case 6:friend('lu');break;
   case 7:p.coins+=8;break
  }
  const cost=[4,4,3,0][b.vow]??0;
  p.coins-=cost;
  p.log.push('生于'+district(b)[0]+' · '+villageEffects[b.district]+(b.knack>=8?'　即时战 · ':'　')+gifts[b.knack][0]+' · '+gifts[b.knack][1]+(cost?'　已付 '+cost+' 银铢':''))
 }
 // Apply to a new real-time combat snapshot only, never mutate a save or
 // stack bonuses across restarts. Turn tactics use the eight noncombat choices.
 function apply(p,c){
  const mod=p?.birth?.knack;
  const route=p?.flags?.admission&&p.flags.route;
  if(!route&&(!Number.isInteger(mod)||mod<8||mod>=gifts.length))return c;
  switch(route){
   case 'shrek':c.defense+=.05;break;
   case 'charter':c.power*=1.06;break;
   case 'wild':c.hp+=10;break;
   case 'free':c.energy+=12;break
  }
  switch(mod){
   case 8:c.power*=1.09;c.hp-=10;break;
   case 9:c.hp+=15;c.power*=.94;break;
   case 10:c.defense+=.06;c.energy-=12;break;
   case 11:c.energy+=16;c.hp-=8;break;
   case 12:c.reach+=.09;c.power*=.95;break;
   case 13:c.power*=1.07;c.reach-=.07;break;
   case 14:c.cooldown-=.08;c.energy-=10;break;
   case 15:c.hp+=14;c.cooldown+=.07;break
  }
  c.energy=Math.max(0,Math.min(100,c.energy));
  c.hp=Math.max(20,c.hp);
  c.defense=Math.min(.6,c.defense);
  c.reach=Math.max(.8,Math.min(1.3,c.reach));
  c.cooldown=Math.max(.7,Math.min(1.3,c.cooldown));
  return c
 }
 // Award the bonus once at a birthday, never per click on a one-day lesson.
 function annual(index){
  const b=state.birth;
  if(!b||![0,1,2].includes(b.vow)||[1,0,2][b.vow]!==index)return;
  if(index===0){state.rank++;years.record('习武 · 修炼点 +1')}
  if(index===1){state.front.essence++;years.record('借宿 · 灵髓 +1')}
  if(index===2){state.coins+=6;years.record('远足 · 银铢 +6')}
 }
 const originRoute={
  academy:['照川书院','学徒','秋白教你捉住纸角。迎着晨光，暗纹慢慢浮了上来。','第一笔工读金终于发下来了。你伸手去接，账房却把钱收了回去。'],
  altruist:['村口夜学','旁听生','你把名额留给阿岚。每到月末，她便给你寄来写满注解的课本。','第六封信有两层。阿岚在夹页里问你，白沙镇的路到底通没通。'],
  forest:['巡林小屋','见习巡林人','老师把旧罗盘交给你。进山学认兽道，回来画在自己的地图上。','第一趟独自巡林，你从河床捡到写着自己名字的木牌。'],
  port:['潮生港','船坞学徒','船长让你先学打结。等到十二岁，你才能试着掌一次舵。','你能听出哪块船板漏水了。今天，船匠说有条旧船正在找新主人。']
 };
 const lessons=[
  ['风筝线','第一天放学，你的风筝缠在高树上。一个小姑娘已经挽好了袖子。','和阿岚练投绳','解开风筝，结识阿岚','画出树枝的方向','拓出一张好地图','lan',0],
  ['停课的雨天','雨水漫过回家的路。船工把系船索递给你，问你会打哪种结。','跟着船工系缆','结识殷渡','搭一座模型桥','替教习保留图纸','yin',3],
  ['没有影子的脚印','小小的爪印到溪边就断了。一个背竹篓的少年俯身去看石缝。','替鹿七把灯举高','结识鹿七','印下脚印去查书','找到小兽换毛的时节','lu',1],
  ['少一笔的姓','借书证上有一个你不认识的字。抄书人说，上回这人也没能取走书。','替秋白找回读者','结识秋白','临摹两页古字','学会分辨纸上的旧水印','qiu',3],
  ['山雨将至','山腰亮起三点火光，老师要你在下雨前帮邻居们传话。','敲响村里的铜锣','约好遇险时的信号','画出上山路线','留下上山的捷径','lan',0],
  ['最后一堂课','老师把一枚木牌交给你。第一次独自出门，你最想带什么？','一条结实的救生绳','下水救人多一份把握','一本防水的小册子','雨夜也能辨认旧账','yin',5]
 ];
 function train(index,year){
  const y=years.init(),n=years.gate(2);
  if(!n||years.age()!==year)return;
  const days=Math.min(n,12-(state.day-1+y.offset)%12);
  y.tutored+=days;y.lessons[index]+=3;
  if(index===0){state.rank++;y.grade=Math.min(4,y.grade+1)}
  if(index===1){state.front.essence+=3;state.rep.school++}
  if(index===2){state.coins+=9;state.rep.wild++}
  const x=ascent.init();
  x.steps+=Math.max(0,Math.min(20-ascent.level(),Math.ceil(days*(state.birth.stats[3]>=8?.6:.4))));
  advance(days);
  annual(index);
  years.record(['练武 · 修炼点 +1','读书 · 灵髓 +3','游历 · 银铢 +9'][index])
 }
 function yearOptions(...args){
  const shown=encounter.show(...args);
  if(shown&&typeof document.getElementById==='function')overlay.querySelector('.talk15')?.classList.add('year22');
  return shown
 }
 function study(){
  const y=years.init(),a=years.age(),until=years.gate(2);
  if(a>=12)return graduation();
  const index=a-6,lesson=lessons[index],path=originRoute[state.flags.origin]||originRoute.academy;
  const choose=(lessonIndex,course)=>{
   if(years.age()!==a)return;
   const r=state.flags;
   if(index<4&&lessonIndex===0)award({bond:lesson[6]});
   if(index<4&&lessonIndex===1)state.clue++;
   if(index===4)r.earlySign=lessonIndex?'trail':'bell';
   if(index===5)r.schoolGift=lessonIndex?'paper':'rope';
   train(course,a);years.record(lesson[0]+' · '+lesson[lessonIndex?5:3]);writeCheckpoint();
   study()
  };
  const left=12-(state.day-1+y.offset)%12;
  const line=index===0?path[2]:['','风筝上多了一条补好的尾巴。','冬雪退了。河岸上满是幼兽的爪印。','去年的图画课本刚好可以拿来垫纸。','书架上挤满了来借雨具的人。','屋后的树上又飞来一只风筝。'][index];
  const actions=[
   [lesson[2],()=>choose(0,index%2===0?0:2),false,(index%2===0?'实战课':'游历课')+' · '+lesson[3]],
   [lesson[4],()=>choose(1,1),false,'研读课 · '+(index<4?'线索 +1':lesson[5])],
   ['自行安排课业',years.school,false,'上课或出门，随时回主线继续'],
   ['委托老师排课',()=>plan(until),false,'直接研修到十二岁 · '+until+' 日']
  ];
  return yearOptions(a+' 岁 · '+lesson[0],[['',line],[characterOrigins.faction().art,lesson[1]]],actions,
   {letter:true,place:path[0]+' · 每次修习 '+left+' 日',image:'land-'+lesson[7]+'.webp'})
 }
 function plan(days){
  const risk=(state.cargo||years.init().affairs.length||state.front.since)?'当前有委托或来信，可能错过期限。':'限时委托会继续计时。';
  const opts=['专修实战','专修研读','专修游历','轮流修习'].map((t,i)=>[t,()=>{
   for(let year=years.age();year<12;year++)train(i===3?(year-6)%3:i,year);
   years.record('托老师排课，完成启蒙。');writeCheckpoint();graduation()
  },false,['每学年修炼点 +1','每学年灵髓 +3','每学年银铢 +9','三项均衡'][i]]);
  return yearOptions('排课到十二岁',[[characterOrigins.faction().art,'共计 '+days+' 个冒险日。'+risk+' 不参加每年的小故事。']],
   [...opts,['保留每年的选择',study]],{place:'课程表',letter:true,image:'interior-5.webp'})
 }
 function graduation(){
  const route=originRoute[state.flags.origin]||originRoute.academy;
  const gift=state.flags.schoolGift;
  const go=()=>{
   if(state.flags.study22)return;
   state.flags.study22=true;
   if(unlockRiverStory())addLog('年满十二，潮生港在找会认潮汐的学徒。');
   years.record('告别'+route[0]+'，独立启程。');writeCheckpoint();follow()
  };
  const loc=district(state.birth);
  return encounter.show('青灯下的最后一课',[['',loc[0]+'送来一包点心。'+route[3]],[characterOrigins.faction().art,(gift==='rope'?'带好你的绳子。':gift==='paper'?'带好你的册子。':'')+'出了校门，别忘了给家里报平安。']],
   [['接着查这件事',go],['先到高级学院看看',years.school,false,'通过考核后可入选校队'],['明天再走',explore]],
   {place:years.age()+' 岁 · '+route[1],letter:true,image:ink17.land(state.birth.faction)+'.webp'})
 }
 const returns={
  village:['lan','你还听得出我这半枚铃吗？','那年是你帮我拿回了它。今天，河里也有半枚在响。','拿一条船去接敲铃人','借走回音铃，放在泄洪道口'],
  star:['star','老陈的马自己回营了。背上绑着个小马鞍。','这回他在上游等你。他说空马往回跑，是因为桥断了。','牵马去接被困的人','把巡哨的旗子悬在泄洪道口'],
  sky:['sky','药车又被水困住了。不过这回阿澈在赶车。','他把药箱绑成木筏，想让你替他从桥上接孩子。','到桥头接应药筏','把药箱上的荧粉撒在旧水渠'],
  hall:['hall','小满在码头找到一张新名单。','这回他自己写上了名字。那是愿意冒险出船的志愿者名单。','给志愿者们派发绳结','留下一班人去看守旧水渠']
 };
 function secondChance(){
  const f=state.birth.faction,r=returns[f],y=state.flags;
  const decide=i=>{
   if(y.return22)return;
   y.return22=i===0?'home':'sluice';
   if(i===0){state.front.fame+=2;state.renown++}else state.clue++;
   addLog(r[3+i]+' · '+(i===0?'民望 +2，名望 +1':'发现引水渠，线索 +1'));writeCheckpoint();playEvent('main')
  };
  const note=(y.earlySign==='bell'?'曾经一起敲锣的邻居都来帮忙了。':y.earlySign==='trail'?'大家沿着你标的那条山路赶来。':'');
  return encounter.show('从故乡追来的消息',[[r[0],r[1]],[r[0],r[2]],['',note]],[
    [r[3],()=>decide(0),false,'民望 +2 · 名望 +1'],[r[4],()=>decide(1),false,'线索 +1 · 开启分流救船路线'],
    ['先走开，稍后再决定',explore]
  ],{letter:true,place:district(state.birth)[0],image:'field-crossing.webp'})
 }
 function intercept(thread,id){
  if((thread==='riverWorks'||thread==='wreckCase')&&state.childhood&&years.age()<12){
   encounter.show('先完成课业',[[characterOrigins.faction().art,'这两件事要等你满十二岁。先读书，或去看一眼主线委托吧。']],[
    ['前往主线',()=>follow('main')],['学院课业',years.school],['先去别处',explore]
   ],{letter:true,place:'潮生港',image:'field-crossing.webp'});
   return true
  }
  if(thread!=='main'||!state.childhood||state.childhood.stage!==4||!state.birth?.stats)return false;
  if((id==='shipStart'||id==='ledger')&&!state.flags.study22){
   if(years.age()<12)study();else graduation();
   return true
  }
  if(id==='reunion'&&!state.flags.return22){secondChance();return true}
  return false
 }
 return {apply,temperament,choose,interests,district,seed,valid,annual,intercept,study,graduation}
})();
