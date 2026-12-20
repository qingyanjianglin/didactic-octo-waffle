'use strict';
// A single transaction boundary shared by field encounters, league matches and expeditions.
// A reload in the middle of a duel restarts that duel from a pre-combat snapshot.
const bridge22=(()=>{
 let token=null,preference='live',quick=false,reading=false;
 try{
  preference=localStorage.getItem('wt-combat22')==='turn'?'turn':'live';
  quick=localStorage.getItem('wt-easy22')==='1';
  reading=localStorage.getItem('wt-type22')==='1';
 }catch{}
 const live=()=>preference==='live'&&typeof arena22!=='undefined'&&typeof action22!=='undefined';
 const savePref=(key,v)=>{try{localStorage.setItem(key,v)}catch{}};
 const valid=m=>!!m&&['step','path','favor','keepsake','clears','best','day','attempts','route','choice'].every((k,i)=>Number.isSafeInteger(m[k])&&m[k]>=0&&m[k]<=[5,2,3,3,1e7,1e7,1e7,1e7,2,3][i])&&(m.tint===undefined||Number.isInteger(m.tint)&&m.tint<=6&&m.tint>=0)
    &&(m.missed===undefined||typeof m.missed==='boolean')
    &&(m.step===0?m.path===0:m.path>0)
    &&m.choice===m.keepsake&&(m.step===5?m.choice>0:m.choice===0)
    &&(m.step>=4?m.clears>0&&m.best>0:m.clears===0&&m.best===0);
 function moon(){return state.moon22??={step:0,path:0,favor:0,keepsake:0,clears:0,best:0,day:0,attempts:0,route:0,choice:0,tint:0}}
 function bonuses(p,c){
  narrative22.apply(p,c);
  const charm=p.moon22?.keepsake;
  if(charm===1)c.energy=Math.min(100,c.energy+10);
  if(charm===2)c.defense=Math.min(.6,c.defense+.035);
  if(charm===3)c.cooldown=Math.max(.7,c.cooldown-.04);
  return c
 }
 function field(){
  return state.zone==='village'?characterOrigins.faction()?.art||'village':state.zone==='notting'?'sky':state.zone;
 }
 function run(options,done){
  if(token||arena22.active)return;
  const original=mode,p=state;
  const config={field:field(),beast:-1,foeModel:9,kind:'normal',portrait:birth16.picture(),...build22.config(state,options),...options};
  bonuses(p,config);
  if(p.chronicle23&&years.age()>=12&&config.kind==='normal'&&!options.practice)config.discipline=true;
  if(quick&&!options.fixedDifficulty)config.difficulty='easy';
  if(options.solo)config.allies=[];
  if(Number.isInteger(options.avoid))config.allies=config.allies.filter(a=>a.model!==4+options.avoid);
  if(!options.enemyHp&&options.kind!=='tutorial'){
   const hp={normal:675,elite:1160,boss:2140}[config.kind];
   const squad=1+.18*config.allies.length;
   config.enemyHp=Math.round(hp*(options.threat||1)*squad*(1+.028*ascent.size()));
  }
  const id=token={};
  mode='action';syncMode();if(!options.practice)writeCheckpoint();
  const oldHidden=overlay.hidden;overlay.inert=true;overlay.hidden=true;
  gameSound.scene('battle',config.kind==='boss'?2:config.kind==='elite'?1:0);
  const restore=()=>{
   token=null;overlay.inert=false;overlay.hidden=oldHidden;
   mode=original;syncMode();gameSound.scene('explore')
  };
  try{
   arena22.open(config,result=>{
    if(token!==id||state!==p)return;
    restore();
    result.maxHp=config.hp;
    if(result.outcome==='won'&&!options.practice){
     const text=build22.reward(p,{...result,kind:config.kind,config});
     if(text){
      addLog(text);
      const tag=document.createElement('div');tag.className='gain22';tag.textContent=text;
      document.querySelector('main').append(tag);setTimeout(()=>tag.remove(),2200)
     }
    }
    done(result);
    if(state===p&&!token&&!options.practice)writeCheckpoint()
   })
  }catch(e){
   if(token===id){restore();done({outcome:'exit',stats:{},elapsed:0});}
   throw e;
  }
 }
 const beastTypes={deer:0,cat:1,rhino:2,falcon:3,kite:3,owl:3,swift:1,serpent:4,convoy:5,reed:0};
 const high=new Set(['wall','champion','tempest','tide','surge','convoy','scholars','sailors']);
 const twin=new Set(['pair','sailors','scholars','teamGate','openGate','surge']);
 const waters=new Set(['whirlpool','tide','surge','tempest','rower','openGate']);
 function options(b){
  const child=years.age()<12,escort=b.grid?.escort,apex=b.kind==='apex',duel=['rival','spar'].includes(b.kind);
  const base=apex?ascent.beast(b):null;
  const beast=base?base[2]:waters.has(b.id)?4:beastTypes[b.id]??-1;
  const level=child||b.id==='trial'?'tutorial':apex||high.has(b.id)&&!duel&&b.kind!=='campus'?'boss':
   ['campus','war','rival','ruin'].includes(b.kind)||b.max>=78?'elite':'normal';
  const name=duel?friends[b.person].name:base?base[0]:b.kind==='campus'?campus.schools[b.school][0]+' · 主考':b.kind==='war'?'望潮守将':b.kind==='ruin'?'古殿守卫':foeInfo(b.id).name;
  const variant=waters.has(b.id)?'surge':b.id==='trial'?'pupil':['wall','warden','sentinel','rhino','teamGate'].includes(b.id)?'shield':b.id==='convoy'?'rubble':beast>=0||duel?'hunter':'';
  const c={variant,kind:level,bossName:name,title:escort?'金叶林 · 随师救援':b.id==='convoy'?'护送药车 · 受击不超过 '+(state.gorge.ford?3:2)+' 次可保全药箱':name,
   count:child?1:b.kind==='war'?3:twin.has(b.id)&&b.kind!=='practice'?2:1,
   beast,foeModel:duel?gait.npc(b.person):b.id==='trial'?11:b.kind==='campus'?8+(b.school%4):8+b.id.length%4,
   obstacles:!child&&['convoy','owl','sentinel','ward','rhino'].includes(b.id),
   seed:((state.years.seed^state.day*1531^b.max*67)>>>0)||1,
   threat:Math.max(.7,1+(apex?b.tier*.055+b.rare*.15:0)-(b.max-b.hp)/Math.max(b.max,100)*.6),
   avoid:duel?frontier.ids.indexOf(b.person):undefined};
  if(waters.has(b.id))c.bossName='潮灵 · '+name;
  if(escort||child&&b.id!=='trial'&&!duel){
   c.allies=[{model:gait.teacher(),name:characterOrigins.faction()?.contact||'教习',role:'guard',power:1.65}];
   c.enemyHp=790;c.power=.63;
  }else if(b.id==='trial'){c.enemyHp=940;c.solo=true;c.power=.84;}else if(duel||['trial','bellTest','flank'].includes(b.id)||['examFree','star'].includes(b.scene))c.solo=true;
  if(b.nextHit||b.firstGuard){
   const base=build22.config(state,c);
   c.defense=base.defense+Math.min(.1,(b.firstGuard||0)*.005);
   c.energy=Math.min(100,base.energy+Math.min(24,b.nextHit||0))
  }
  return c;
 }
 function challenge(b){
  if(token||battle!==b)return;
  b.realtime22=true;
  run(options(b),r=>{
   if(battle!==b)return;
   battle=null;
   if(r.outcome==='won'){
    b.hp=0;b.hero=Math.max(1,Math.round(b.heroMax*r.heroHp/r.maxHp));
    if(b.id==='convoy')state.gorge.condition=r.stats.hitsTaken<=(state.gorge.ford?3:2)?'whole':'damaged';
    pendingReward=b;writeCheckpoint();return victory(b)
   }
   const details={};
   for(const k of ['tier','rare','kind','school','thread','scene','index','person','openingTactics','birthIndex'])if(b[k]!==undefined)details[k]=b[k];
   const retry=()=>fight(b.id,details);
   const leave=b.kind==='leagueHunt'?championship.map:explore;
   if(r.outcome==='exit'){writeCheckpoint();return leave()}
   years.injury();writeCheckpoint();
   if(['campus','war','ruin','rival'].includes(b.kind))return realm.defeat(b,details);
   dialog('整备再战',years.injured()?'负伤三天，去药庐可提前恢复。':'保留全部养成进度。试试换流派或调整阵容。',[
    ['重新挑战',retry],['调整战技',()=>build22.open(()=>dialog('准备好了？','战技配置已更新。',[['再次挑战',retry],['回到地图',leave]]))],
    ['回到地图',leave],...(years.injured()?[['药庐',years.clinic]]:[])
   ])
  })
 }
 function squad(b,label,settle,back){
  const chief=b.units[b.n],beast=chief.id.startsWith('beast')?Number(chief.id.slice(5)):-1;
  const cfg=build22.config(state);
  const allies=b.units.slice(1,b.n).map(u=>cfg.allies.find(x=>x.id===u.id)||{model:gait.npc(u.id),name:friends[u.id].name,role:'break',id:u.id});
  const kind=['tower','seal','siege','rescue'].includes(b.type)?'boss':['rank','twin','relic'].includes(b.type)?'elite':'normal';
  run({kind,allies,beast,variant:beast>=0?'hunter':b.type==='tower'?['shield','rubble','hunter'][b.k%3]:'',bossName:label(chief),enemyNames:b.units.slice(b.n).map(label),count:b.units.length-b.n,
   foeModel:frontier.ids.includes(chief.id)?gait.npc(chief.id):8+(+chief.id.at(-1)%4),
   obstacles:['tower','seal','rescue','relic'].includes(b.type),seed:state.years.seed+b.k*73+state.day*11,
   threat:.83+Math.min(.75,(chief.max-37)*.006),title:label(chief)+' · '+b.n+' 人出战'},
    r=>{
     if(state.front.trial!==b)return;
     if(r.outcome==='exit'){state.front.trial=null;writeCheckpoint();return back()}
     settle(b,r.outcome==='won')
    })
 }
 function menu(back){
  const again=()=>menu(back);
  dialog('游玩设置','即时战中离开网页会重回本场起点。轻松辅助降低敌人伤害和体力，不影响棋盘演练。',[
   ['战斗方式　'+(live()?'即时':'回合战术'),()=>{preference=live()?'turn':'live';savePref('wt-combat22',preference);again()}],
   ['即时辅助　'+(quick?'轻松':'标准'),()=>{quick=!quick;savePref('wt-easy22',quick?'1':'0');again()},!live()],
   ['对白　'+(reading?'逐字':'整句'),()=>{reading=!reading;savePref('wt-type22',reading?'1':'0');again()}],
   ['画质　'+(document.body.classList.contains('eco22')?'省电':'精细'),()=>{savePref('wt-eco22',document.body.classList.toggle('eco22')?'1':'0');again()}],
   ['声音与曲目',()=>{if(document.querySelector('#soundSettings').hidden)document.querySelector('#soundButton').click()}],
   ...(cache22.available?[['离线资源',()=>cache22.panel(again)]]:[]),
   ['返回',back]
  ])
 }
 try{if(localStorage.getItem('wt-eco22')==='1')document.body.classList.add('eco22')}catch{}
 return {run,live,bonuses,options,challenge,squad,menu,moon,valid,reading:()=>reading,playing:()=>!!token};
})();
