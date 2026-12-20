'use strict';
const realm=(()=>{
 const path=()=>ascent.init(),ids=ascent.faces;
 const factions=['散修','焚江门','玄岳宗','长生谷','乌桐宗'];
 const teachers=['','岳临舟','贺千山','花见微','你'];
 const perks=['','首击 +7','体力 +7','招架回血 3','可派弟子经商'];
 const ranks=['外门','内门','亲传','长老'];
 const tasks=[
  ['阿岚想带村里的替补去打一次正赛。','借出自己的训练场','成立了第二支村队','抢下她的训练时段'],
  ['摆渡人准备停航，渡口还有一班夜课没散。','陪他一起撑最后一班船','恢复了夜渡','先送自己的货'],
  ['秋白要在听证会上公开一份被藏起的旧名册。','和他一起署名','替落选者争到了复试','把名册换成赏钱'],
  ['鹿七在给幼兽寻找迁徙通道，商队想买走路线。','绕远路掩去足迹','找到了山后的暖谷','把路线卖给商队']
 ];
 const lands=['village','forest','notting','gorge','crossing','cupCity'];
 const events=['离魂草','古殿密门','夜市竞拍','山中高人','残卷辨真','护送药师'];
 const art=(id,place)=>({art:id,place});
 const scene=()=>state.zone==='village'&&characterOrigins.pending()?art('land'+characterOrigins.faction().art,characterOrigins.faction().place):art('land'+state.zone,regionNames[state.zone]);
 const log=m=>{const x=path();x.news.unshift('第'+state.day+'日 · '+m);x.news.length=Math.min(x.news.length,12);addLog(m)};
 const done=(m,back=hub)=>{log(m);writeCheckpoint();dialog('江湖来信',m,[['继续',back],['回到地图',explore]],'',scene())};
 function tick(old){
  const x=path();
  for(let d=old+1;d<=state.day;d++){
   for(let i=0;i<4;i++)if((d+i)%3===0)x.world[i]=Math.min(89,x.world[i]+(x.allies[i]===2?3:2));
   if(d%4===0){
    const i=(d/4-1)%4,id=ids[i];
    if(x.allies[i]===1){state.coins+=4;log(friends[id].name+'从远方寄来 4 银铢。')}
    else log(friends[id].name+(x.allies[i]===2?'在擂台点名向你宣战。':'完成历练，榜上升至 '+(x.world[i]+10)+' 级。'));
   }
   if(d%7===0){
    const border=Math.floor(d/7)%3+1;
    if(x.guild&&x.cleared.gate===x.guild&&x.cleared.patrol===1){state.coins+=10;x.cleared.patrol=0;log('弟子守住望潮关，本周关税 +10 银铢。')}
    else {x.cleared.gate=border;log(factions[border]+'掌管望潮关，关市易主。')}
   }
  }
 }
 function hub(){
  const x=path();
  dialog('江湖 · 第 '+state.day+' 日',(state.weapon?ascent.name():'尚未觉醒')+'　'+state.coins+' 银铢\n'+factions[x.guild]+'　'+ascent.schools()+'\n'+(ascent.caution(1)||x.news[0]||'出门寻一桩奇遇，或找师父学艺。'),[
   ['山河行 · 组队探索',frontier.map],['魂师修行 · '+ascent.size()+' 环',ascent.hub],['附近奇遇 · '+eventName(),expedition],['宗门 · '+factions[x.guild],sect],['风云榜与故人',rivals],['学院与转学',academy],['江湖消息',()=>dialog('江湖消息',x.news.join('\n')||'尚无消息。',[['返回',hub]])],['回到地图',explore]
  ],'',scene())
 }
 function academy(){
  const x=path(),opts=[['走访八院',()=>campus.browse()]];
  for(const [i,v] of (state.study||[]).entries())if(v&&i!==state.homeSchool)opts.push(['主修改为'+campus.schools[i][0],()=>{
   state.homeSchool=i;years.init().approved=false;done('转入'+ascent.schools()+'，下届需重新通过校队选拔。已开赛的阵容保留。',academy)
  }]);
  if(x.expelled>=0)opts.push(['重新报考 · '+campus.schools[x.expelled][0],()=>fight('champion',{kind:'campus',school:x.expelled})]);
  opts.push(['返回',hub]);
  dialog('求学之路', (state.study?'主修 · '+ascent.schools():'自由身 · 入学后可参加选拔')+'\n满 12 岁可考入高级学院，转学后要重新选拔。'+(x.expelled>=0?'\n落选过的学院接受复试。':''),opts,'',state.study?art('campus'+state.homeSchool,'主修学院'):scene())
 }
 function rivals(){
  const x=path(),order=ids.map((id,i)=>({id,i,lv:x.world[i]+10})).sort((a,b)=>b.lv-a.lv);
  dialog('风云榜','你 · '+ascent.level()+' 级　擂台获胜 '+x.duels+' 次\n他们会独自修炼。知己寄来银铢，大赛我方体力 +3。宿敌修炼更快，大赛对手体力 +3。',order.map(({id,i,lv})=>[friends[id].name+' · '+lv+' 级　'+(invited(id)?['相识','知己','宿敌','和解'][x.allies[i]]:'未结识'),()=>friend(id)]).concat([['返回',hub]]),'',scene())
 }
 function friend(id){
  if(years.init().wounds[ids.indexOf(id)]>state.day)return dialog('暂离','故人还在路上，稍后再来。',[['返回',rivals]]);
  const i=ids.indexOf(id),x=path(),f=friends[id],t=tasks[i],v=x.allies[i];
  const opts=[];
  if(!invited(id))opts.push(['去拜访',()=>friendInfo(id)]);
  else if(!v){
   opts.push([t[1]+' · 用去两天',()=>{advance(2);x.allies[i]=1;state.bond[id]=Math.min(4,affinity(id)+2);done(f.name+t[2]+'。同行时融合技额外伤害 +9。',rivals)}],
    [t[3]+' · +18 银铢',()=>{state.coins+=18;state.bond[id]=1;x.allies[i]=2;frontier.clean();if(state.partner===id)state.partner=null;done(f.name+'与你决裂。在擂台赢一次，才有机会重归于好。',rivals)}])
  }
  if(invited(id))opts.push([v===2?'应战 · 争取和解':'擂台切磋',()=>{advance(1);fight('champion',{kind:'rival',person:id})}]);
  if(invited(id)&&v!==2)opts.push([state.partner===id?'暂时分别':'邀请同行',()=>{state.partner=state.partner===id?null:id;writeCheckpoint();rivals()}]);
  opts.push(['返回风云榜',rivals]);
  dialog(f.name+' · 信赖 '+affinity(id)+'/4',[t[0],f.name+t[2]+'。还记得你帮忙的那一天。','「别跟着我。有本事在擂台上见。」','「这次我认输。往后，我们再走一程？」'][v],opts,'',art('friend'+id,regionNames[f.home]))
 }
 function sect(){
  const x=path(),g=x.guild,opts=[];
  if(!g){
   [1,2,3].forEach(i=>opts.push(['拜入'+factions[i]+' · '+perks[i],()=>{x.guild=i;x.rank=0;x.honor=0;done(teachers[i]+'收你为徒，'+perks[i]+'。',sect)}]));
   opts.push(['自创乌桐宗 · 三环与 30 银铢',()=>{state.coins-=30;x.guild=4;x.rank=3;x.honor=0;done('旧祠堂重新开门。商队与弟子等你调度。',sect)},ascent.size()<3||state.coins<30])
  }else{
   if(g!==4){
    opts.push(['跟随师父 · 传功两天',()=>{advance(2);x.honor+=5;x.jobs++;state.coins+=4;if(g===3)state.herb=true;done('师门贡献 +5，银铢 +4。'+(g===3?'获得药草。':''),sect)}]);
    if(x.rank<3){const fee=10+x.rank*5;opts.push(['晋升'+ranks[x.rank+1]+' · '+fee+' 贡献',()=>{x.rank++;x.honor-=fee;state.rank++;done('升任'+ranks[x.rank]+'，修炼点 +1。'+(x.rank===2?'闭关效率提升。':''),sect)},x.honor<fee])}
   }else opts.push(['派弟子行商 · 三天赚 16 银铢',()=>{advance(3);state.coins+=16;x.honor+=8;done('商队自港口归来，带回 16 银铢。',sect)}]);
   opts.push(['望潮关 · '+(x.cleared.gate===g?'守关':'夺关'),()=>dialog('关门将闭','每七天各宗争夺关隘。获胜后可以布防收税，或向百姓开放关市。失手将损失最多 5 点贡献。',[
    ['迎战',()=>{advance(1);fight('champion',{kind:'war'})}],['返回',sect]
   ],'',art('landcrossing','望潮关'))],
   ['宗门经营与领地',clans.hall],['退出宗门',()=>dialog('离开'+factions[g]+'？','将失去宗门加成、职位、弟子、领地和贡献。已学会的魂技会保留。',[['确认离开',()=>{clans.resign();x.guild=0;x.rank=0;x.honor=0;x.cleared.patrol=0;done('归还令牌，重获自由。',sect)}],['留下',sect]])]);
  }
  opts.push(['返回',hub]);
  dialog(factions[g],(g?(g===4?'宗主':teachers[g]+'门下 · '+ranks[x.rank])+'　贡献 '+x.honor+'\n'+perks[g]+'　胜场 '+x.win:'选择师门，或以自己的名字立宗。')+'\n望潮关 · '+(factions[x.cleared.gate]||'无人镇守'),opts,'',art(['landgorge','landstar','landhall','landsky','landvillage'][g],'宗门'))
 }
 function eventIndex(){
  const x=path(),period=Math.floor((state.day-1)/3);
  if(!x.cleared.seed)x.cleared.seed=1+Math.floor(Math.random()*997);
  return (x.cleared.seed+period*5+lands.indexOf(state.zone))%events.length
 }
 const eventName=()=>path().cleared['site'+state.zone]>state.day?'已探索':events[eventIndex()];
 function marker(){return [{id:'hidden',name:eventName(),color:'#ffdb72',x:state.zone==='gorge'?9:10,y:state.zone==='gorge'?8:4}]}
 function expedition(){
  const x=path(),c=x.cleared,i=eventIndex(),z=state.zone,key='site'+z;
  if(c[key]&&state.day<c[key])return dialog('这里已经探过','第 '+c[key]+' 日会有新的踪迹。换个地方走走吧。',[['去世界地图',openMap],['返回',hub]],'',scene());
  const claims=(label,fn,cost=0)=>[label,()=>{if(cost>state.coins)return;state.coins-=cost;c[key]=state.day+3;advance(1);fn()},cost>state.coins];
  const herb=()=>{x.brew++;done('仙草 +1，下次越阶吸收成功率提高 20 个百分点。')};
  const price=8+(state.day*7+x.jobs)%12;
  const list=[
   ['树根下开着一朵离魂草，旁边的幼兽也在等它成熟。',[claims('采下仙草',herb),claims('留给幼兽 · 山民声望 +2',()=>{state.rep.wild+=2;state.herb=true;done('药师留下了回礼。山民声望 +2，获得药草。')})]],
   ['水下有一扇看不见锁眼的门。轻敲石环，里面有人回敲。',[['推开密门 · 守卫试炼',()=>{advance(1);fight('champion',{kind:'ruin'})}],claims('拓下门纹 · 线索 +1',()=>{state.clue++;done('旧纹指向湖底，线索 +1。')})]],
   ['夜市收摊前的最后一件拍品。台下有人跟你竞价。',[claims('直接买下 · '+price+' 银铢',herb,price),claims('试出半价 · '+Math.ceil(price/2)+' 银铢',()=>{if(Math.random()<.5)return herb();state.coins+=Math.ceil(price/2);done('被人加价买走了。押金已退回。')},Math.ceil(price/2))]],
   ['盲眼老人听出了你的脚步。他只愿意教你一件事。',[claims(c.master?'复习功法 · 名望 +1':'听风辨位 · 每场首防 +7',()=>{if(c.master)state.renown++;c.master=1;done('脚下落叶一响，你已先一步转身。')}),claims('请他指点吸收魂环',herb)]],
   ['两张残卷都说自己是真迹，一张写着山门，一张画着暗河。',[claims('花 5 银铢买下山门图',()=>{state.coins+=16;done('图上有一枚老宗印。换得赏金 16 银铢。')},5),claims('循暗河追查',()=>{state.clue+=2;done('你找到沉船的第二份航路图。线索 +2。')})]],
   ['旧道山洪将至，药师想赶在天黑前出山。',[claims('背他走山路 · 收取酬劳',()=>{state.coins+=10;done('药师赶上了渡船。银铢 +10。')}),claims('放弃报酬换一株仙草',herb)]]
  ][i];
  dialog(events[i],list[0]+'\n行动耗时一天。',list[1].concat([['先离开',explore]]),'',scene())
 }
 function defeat(b,details){
  const x=path(),school=b.kind==='campus';
  if(school)x.expelled=b.school;
  if(b.kind==='war')x.honor=Math.max(0,x.honor-5);
  log(school?campus.schools[b.school][0]+'考核落选。':b.kind==='war'?'守关失利，贡献受损。':'擂台失利。');
  writeCheckpoint();
  dialog(school?'这次落选了':'暂退一步','红圈重击时招架，普攻后接本命技。也可以换一条路继续。',[
   ['重新挑战',()=>fight(b.id,details)],...(school?[['转投别院',()=>campus.browse()],['离校 · 拜入宗门',sect]]:[]),['回到地图',explore]
  ],'',school?art('campus'+b.school,'考核结果'):scene())
 }
 function reward(b){
  const x=path();pendingReward=null;
  if(b.kind==='war'){
   x.win++;x.honor+=12;x.cleared.gate=x.guild;
   x.cleared.patrol=0;
   return dialog('拿下望潮关','贡献 +12。守军在等你下第一道令。',[['驻军 · 下次结算收税 10',()=>{x.cleared.patrol=1;done('弟子已入驻，能守住下一次易主。',sect)}],['开关 · 名望 +3',()=>{state.renown+=3;done('车队连夜过关，名望 +3。',sect)}]],'',art('landcrossing','望潮关'))
  }
  if(b.kind==='ruin'){
   x.cleared['site'+state.zone]=state.day+3;
   const old=x.cleared.relic;x.cleared.relic=1;x.salvage++;state.coins+=12;
   return done('古殿遗物 · '+(old?'旧玉碎片':'破阵印，每场首击 +6')+'。银铢 +12。')
  }
  const id=b.person,i=ids.indexOf(id);x.duels++;state.coins+=6;
  if(x.allies[i]===2)x.allies[i]=3;
  state.bond[id]=Math.min(4,affinity(id)+1);done('战胜'+friends[id].name+'，信赖 +1，银铢 +6。',rivals)
 }
 return {sect,hub,tick,eventName,marker,expedition,friend,defeat,reward}
})();
