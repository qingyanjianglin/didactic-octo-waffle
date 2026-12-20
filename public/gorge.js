'use strict';
const gorgeMap={name:'鸣风峡',points:[
  {id:'station',x:3,y:9,name:'药商驿站',color:'#f1ce94'},
  {id:'ford',x:15,y:9,name:'旧渡口',color:'#b9ddd6'},
  {id:'tower',x:4,y:5,name:'听风哨',color:'#e7d4a3'},
  {id:'rhino',x:9,y:3,name:'叠岩场',color:'#ddc49a'},
  {id:'falcon',x:15,y:2,name:'白翎峰',color:'#c1daed'}
]};
const gorgeFoes={
  rhino:{name:'岩背犀',hp:73,age:650,site:'叠岩场',tell:'犀角贴地时架势迎击，反震会让它下一回合露出弱点。'},
  falcon:{name:'风纹隼',hp:64,age:580,site:'白翎峰',tell:'收翼时避开俯冲，下一回合趁它贴地追击。'},
  convoy:{name:'拦路石猿',hp:80,tell:'看到它瞄准药车时，用架势护车或用第二魂技截击。'}
};
const advances={
  vine:{
    rhino:{name:'岩甲藤衣',detail:'造成12点伤害，藤甲使本回合和下一回合各少受9点伤害。'},
    falcon:{name:'回风牵索',detail:'造成13点伤害并避开本回合攻击。下一次命中追加8点。'}
  },
  blade:{
    rhino:{name:'裂岩斩',detail:'造成25点伤害，削去本回合8点来袭伤害。'},
    falcon:{name:'逐风双斩',detail:'造成17点伤害并闪避。迎击重招时追加9点。'}
  }
};
function initGorge(){
  if(!state.gorge)state.gorge={ford:false,tower:false,target:null,ring:null,delivered:false,condition:null};
}
function secondSkill(){return state.gorge?.ring?ascent.second(state.gorge.ring):null}
function gorgeGoal(){
  const g=state.gorge;
  if(!g||g.delivered)return [];
  if(g.ring)return ['station'];
  if(g.target)return [g.target];
  if(g.ford||g.tower)return ['station'];
  return ['ford','tower'];
}
function gorgeQuest(){
  const g=state.gorge;
  if(!g)return '去鸣风峡';
  if(g.ring)return '护送药车';
  if(g.target)return '前往'+gorgeFoes[g.target].site;
  if(g.ford||g.tower)return '去驿站选第二魂环';
  return '救船工或校准哨铃';
}
function passMenu(){
  initGorge();
  const g=state.gorge;
  const options=[];
  if(!g.ford)options.push(['旧渡口 · 营救船工',()=>fieldEvent('ford')]);
  if(!g.tower)options.push(['听风哨 · 校铃',()=>fieldEvent('tower')]);
  if(g.target&&!g.ring)options.push(['追踪'+gorgeFoes[g.target].name,()=>gorgeVisit(g.target)]);
  if(g.ford||g.tower)options.push([g.ring?'护送药车出峡':'比较魂环',()=>gorgeVisit('station')]);
  options.push(['返回峡中',explore]);
  const text=bridge22.live()?{self:'你熟悉路况，开场额外获得 8 魂力。',wang:'渡工替你拴好绳索，受到伤害降低。',dance:'先摸清兽径，削弱了敌人。'}:{self:'亲自带队，首击额外造成 8 点伤害。',wang:'船工布好绳阵，第一次受伤少 8 点。',dance:'摸清兽径，进场削去 6 点敌方生命。'};
  dialog('鸣风峡 · '+gorgeQuest(),scenes.pass.body+'\n'+(text[state.flags.captain]||''),options);
}
function completeField(id){
  const g=state.gorge;
  if(g[id])return explore();
  g[id]=true;
  if(id==='ford')state.herb=true;
  const log=bridge22.live()?(id==='ford'?'船工替药车加固了轮轴。可额外承受一次攻击。':'巡山人画好了兽径图。峡谷战开场魂力 +4。'):id==='ford'?'船工获救，送你一份药草。护送时药车耐久 +8。':'哨铃再次响起。巡山人递来一张兽径图，峡谷战首击 +4。';
  addLog(log);message=log;writeCheckpoint();
  dialog('峡中援手',log,[['查看峡中任务',passMenu],['继续探索',explore]]);
}
function fieldEvent(id){
  if(state.gorge[id])return dialog('已完成',id==='ford'?'船工替药车加固了轮轴。':'巡山人画的兽径图夹在你衣袋里。');
  if(id==='ford')dialog('断绳','船工悬在翻覆的船舷外，怀里紧紧抱着一个没沾水的药包。',[[state.ring==='deer'?'用回春印稳住船工':'用影步沿断桩救人',()=>completeField('ford')],['稍后再来',explore]]);
  else dialog('雾里三声铃','最靠北的树枝先动，随后是桥头的旗子，最后才轮到脚边的草。试着用三枚铃给对岸领路。',[
    ['从迎风到背风依次摇铃',()=>completeField('tower')],
    ['同时摇响三枚铃',()=>dialog('回音混成一片','船灯在雾里停下了。再试一次。',[['重新校铃',()=>fieldEvent('tower')],['离开',explore]])],['离开',explore]
  ]);
}
function previewQuarry(id){
  const foe=gorgeFoes[id],skill=ascent.second(id);
  dialog(foe.name+' · '+foe.age+'年',bridge22.live()?ringInfo22(id):skill.name+' · '+skill.detail+'\n'+foe.tell,[
    ['选定目标 · '+foe.name,()=>{state.gorge.target=id;message='已标记'+foe.site;writeCheckpoint();gorgeVisit(id)}],
    ['回去比较',chooseQuarry]
  ]);
}
function chooseQuarry(){
  dialog('猎魂手记','在战斗开始前可以重新选择。',[
    ['查看岩背犀',()=>previewQuarry('rhino')],['查看风纹隼',()=>previewQuarry('falcon')],['暂缓决定',explore]
  ]);
}
function gorgeVisit(id){
  initGorge();
  const g=state.gorge;
  if(id==='ford'||id==='tower')return fieldEvent(id);
  if(id==='station'){
    if(g.ring)return dialog('药车出峡',bridge22.live()?'沿途掩护药车。受到攻击不超过 '+(g.ford?3:2)+' 次，药箱就能完好送到。':'石猿会在第二回合瞄准药车，之后每三回合再来一次。架势和第二魂技都能护车。',[
      ['护送出峡',()=>fight('convoy')],['查看第二魂技',()=>dialog(secondSkill().name,bridge22.live()?ringInfo22(g.ring):secondSkill().detail)],['再做准备',explore]
    ]);
    return g.ford||g.tower?chooseQuarry():passMenu();
  }
  const foe=gorgeFoes[id];
  if(g.ring||g.target!==id)return passMenu();
  dialog(foe.name,bridge22.live()?(id==='rhino'?'犀角压低时，往侧面闪开，绕到它身后。':'观察它的落点。远离红圈，等它落地后追击。'):foe.tell,[['迎战'+foe.name,()=>fight(id)],['再准备一下',explore]]);
}
function gorgeIntent(b){
  if(b.id==='rhino')return b.turn%3===2?['犀角贴地 · 冲撞',23]:['石肩推顶',11];
  if(b.id==='falcon')return b.turn%2===0?['收翼俯冲',21]:['掠空试探',9];
  return b.turn%3===2?['瞄准药车 · 飞石',15]:['挥臂突进',12];
}
function prepareGorgeFight(b){
  const g=state.gorge,c=state.flags.captain;
  b.lead=gorgeFoes[b.id].tell;
  b.nextHit=(g.tower?4:0)+(c==='self'?8:0);
  b.firstGuard=c==='wang'?8:0;
  if(c==='dance')b.hp-=6;
  if(b.id==='convoy'){b.cart=b.cartMax=g.ford?40:32}
}
function useSecondSkill(b,heavy){
  const g=state.gorge;
  b.sp-=2;
  const text=secondSkill().name+'发动。';
  if(g.ring==='rhino'){
    if(state.weapon==='blade')return {damage:25,reduction:8,text};
    b.armorTurns=2;return {damage:12,reduction:0,text};
  }
  if(state.weapon==='vine'){b.windSnare=true;return {damage:13,reduction:Infinity,text}}
  return {damage:heavy?26:17,reduction:Infinity,text};
}
function gorgeWin(id){
  const g=state.gorge;
  if(id==='convoy'){
    g.delivered=true;pendingReward=null;state.node='cup';state.rank+=2;
    if(g.condition==='whole')state.herb=true;
    message=g.condition==='whole'?'整车药品平安抵达，获得药草。':'药车送达，损失了两箱药。渡工借给你一对护腕。';
    addLog(message);writeCheckpoint();
    return dialog('第四章完 · 药铃归村',message,[['前往赤砂擂台',()=>follow()],['留下探索',explore],['打开世界地图',openMap]]);
  }
  const foe=gorgeFoes[id],skill=ascent.second(id);
  dialog('你的第二魂环',foe.age+'年的黄色魂环浮上来。'+(bridge22.live()?ringInfo22(id):skill.detail),[
    ['吸收 · '+skill.name,()=>{
      const optional=pendingReward?.kind==='pilgrim';
      g.ring=id;ascent.init().steps=0;pendingReward=null;message='习得第二魂技「'+skill.name+'」。';addLog(message);writeCheckpoint();
      if(optional)return dialog('第二魂技 · '+skill.name,(bridge22.live()?ringInfo22(id):skill.detail)+'\n你可以随时回到原来的旅程。');
      dialog('第二魂技 · '+skill.name,(bridge22.live()?ringInfo22(id):skill.detail)+'\n魂力升至二十一级。驿站的人在等你护送药车出峡。',[['返回药商驿站',passMenu],['继续探索',explore]]);
    }]
  ]);
}
// The two crossing paths match the bridges on the illustrated map.
const gorgeTrails=[
  [[3,9],[3,8],[5,7],[6,6],[4,5]],
  [[3,9],[4,10],[8,9],[9,8],[11,7],[14,8],[15,9]],
  [[6,6],[8,7],[9,8]],
  [[6,6],[6,5],[7,4],[9,4],[10,4],[10,3],[9,3]],
  [[10,4],[12,5],[12,6],[11,7]],
  [[12,6],[14,5],[15,4],[16,3],[15,2]]
];
const gorgeGround=new Set();
for(const trail of gorgeTrails){
  for(let i=1;i<trail.length;i++){
    const [ax,ay]=trail[i-1],[bx,by]=trail[i],dx=bx-ax,dy=by-ay;
    for(let y=Math.min(ay,by)-1;y<=Math.max(ay,by)+1;y++){
      for(let x=Math.min(ax,bx)-1;x<=Math.max(ax,bx)+1;x++){
        const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));
        if(Math.hypot(x-ax-t*dx,y-ay-t*dy)<.9)gorgeGround.add(y*20+x);
      }
    }
  }
}

function ringInfo22(id){return id==='rhino'?'岩背犀 · 解锁铁卫、控场。可在战技装备反震，受击时反弹伤害。':'风纹隼 · 解锁御弦、控场。可在战技装备会心，每第五次命中增伤。'}
