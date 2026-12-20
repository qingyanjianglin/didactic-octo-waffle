'use strict';
const dbKey='wutong-world-v5';
const oldSlot='wutong-chapter-save-v1';
const eraKeys=Object.keys(eras);
const clone=value=>JSON.parse(JSON.stringify(value));
const known=(obj,key)=>Object.hasOwn(obj,key);
const emptySlot=()=>({auto:null,books:[null,null,null,null],undo:null});
const emptyDB=()=>({version:5,active:'same',slots:Object.fromEntries(eraKeys.map(id=>[id,emptySlot()]))});
function fresh(era, archive){
  const previous=archive?.slots.early.auto?.flags;
  const contemporary=archive?.slots.same.auto?.flags;
  const flags={};
  if(era!=='early'&&previous?.ending){
    flags.inherit=previous.build;
    flags.grant=previous.grant;
    flags.account=previous.account;
  }
  if(era==='late'&&contemporary?.ending)flags.past=contemporary.legacy;
  return {
    era,flags,zone:era==='same'?'village':'crossing',x:9,y:8,day:1,
    node:{same:'dawn',early:'earlyStart',late:'lateStart'}[era],side:{...threads},
    friends:[],bond:{},partner:null,rep:{school:0,port:0,wild:0},coins:10,clue:0,renown:0,
    weapon:null,ring:null,trail:false,herb:flags.grant==='relief',gorge:null,rank:0,
    traits:{power:0,health:0,focus:0},log:[],battle:null,pendingReward:null,
    practice:{},spot:0,legacy:false,arenaWins:0
  };
}
function migrateV4(old,era,archive){
  if(!old||!['village','forest','notting','gorge','cupCity','crossing','hunting'].includes(old.zone))throw Error('旧档地点无法识别');
  const p=fresh(era,archive);
  p.legacy=true;
  for(const k of ['weapon','ring','herb','trail','x','y','gorge'])if(old[k]!=null)p[k]=clone(old[k]);
  p.zone=old.zone==='hunting'?'forest':old.zone;
  if(old.ally){p.friends.push('lan');p.bond.lan=1}
  if(old.road){
    const r=old.road;
    p.flags.build=r.route?'ferry':'bridge';
    p.flags.grant=r.grant;
    if(r.legacy)p.flags.inherit=r.legacy==='桥学名册'?'bridge':'ferry';
    const early=era==='early';
    if(r.step==='field')p.node=early?(r.route?'earlySail':'earlyTree'):(r.route?'lateDive':'lateHome');
    if(r.step==='seal'||r.step==='final'){
      p.node=early?'earlyTrial':'lateNight';
      p.ring=r.route?'cat':'deer';
    }
    if(r.step==='done')p.node=early?'earlySeal':'lateEnd';
    if(r.decree){p.flags.ending=early?'旧驿留印':'旧规新立';p.node=null}
  }else if(old.ending){
    p.flags.origin=old.ending;
    p.node='ledger';
    if(old.saga){
      const s=old.saga;
      p.flags.captain=s.captain||'self';
      if(s.quarry){p.flags.evidence=s.quarry==='reed'?'tide':'map';p.clue++}
      if(s.promise==='rival')p.flags.rival='yin';
      if(s.step==='ride'||s.step==='scout'||s.step==='hunt')p.node='prints';
      if(s.step==='return'||s.step==='assembly')p.node='council';
      if(['match','settle','duty'].includes(s.step))p.node=({self:'public',dance:'snow',wang:'river'})[p.flags.captain];
      if(s.step==='complete'||old.gorge)p.node=old.gorge?.delivered?'cup':'pass';
    }
    if(old.cup){
      p.flags.style=old.cup.style;
      if(old.cup.step==='scout')p.node='cup';
      if(old.cup.step==='final')p.node='final';
      if(old.cup.step==='done')p.node='offer';
    }
    if(old.college?.route){
      p.flags.route=old.college.route;
      const name=old.college.route==='shrek'?'School':'Port';
      if(old.college.step==='done')p.flags.admission=routes[p.flags.route];
      p.node=(old.college.step==='done'?'new':'exam')+name;
    }
  }
  if(old.battle){
    p.battle={...old.battle,kind:'legacy',lead:'旧战斗已恢复。',heroMax:old.battle.heroMax||62,partnerReady:1};
  }
  if(old.pendingReward)p.pendingReward={id:old.pendingReward,kind:'legacy'};
  p.rank=Math.max(0,currentChapter(p)-1);
  p.log.push('旧版迁入 · 原有武魂、魂环与去向已折算到新旅程，人物关系可以重新选择。');
  return p;
}
function validSave(p,e){
  if(!p||p.era!==e||!known(regionNames,p.zone)||!p.flags||!p.rep||!p.traits||!p.side||!p.practice||!p.bond)return false;
  if([p.flags,p.rep,p.traits,p.side,p.practice,p.bond].some(x=>typeof x!=='object'||Array.isArray(x)))return false;
  if(!chronicle23.valid(p))return false;
  if(p.appearance22!==undefined&&!appearance22.valid(p.appearance22))return false;
  if(p.pack22!==undefined&&!pack22.valid(p.pack22,p))return false;
  if(p.build22!==undefined&&!build22.valid(p.build22))return false;
  if(p.explore22!==undefined&&!explore22.valid(p.explore22))return false;
  if(p.moon22!==undefined&&!bridge22.valid(p.moon22))return false;
  if(p.league!==undefined&&!championship.valid(p.league,p.day))return false;
  if(p.inLeague&&!p.league||p.league?.match&&(!p.inLeague||p.battle||p.pendingReward))return false;
  if(p.node!==null&&(!known(scenes,p.node)||!scenes[p.node].chapter))return false;
  if(!p.node&&!p.flags.ending)return false;
  if(p.weapon!==null&&!['vine','blade'].includes(p.weapon))return false;
  if(p.awakened!==undefined&&(p.birth||typeof p.awakened!=='string'||!Object.hasOwn(myths.byId,p.awakened)||characterOrigins.lookup(p.awakened).base!==p.weapon))return false;
  if(!years.valid(p)||!frontier.valid(p)||!ascent.valid(p)||!campus.valid(p))return false;
  if(p.stance!==undefined&&(!branches.valid(p.stance)||p.stance.reduce((a,b)=>a+b,0)>branches.budget(p)))return false;
  if(!dojo18.valid(p)||!letters18.valid(p)||p.childhood?.found!==undefined&&typeof p.childhood.found!=="boolean")return false;
  if(p.childhood?.promise!==undefined&&![0,1,2,3].includes(p.childhood.promise))return false;
  if(p.childhood&&(!p.birth?.stats||!Number.isInteger(p.childhood.stage)||p.childhood.stage<0||p.childhood.stage>4||![-1,0,1].includes(p.childhood.lesson)))return false;
  if(p.birth!==undefined&&(e!=='same'||!characterOrigins.valid(p)))return false;
  if(p.ring!==null&&!['deer','cat'].includes(p.ring))return false;
  if(p.flags.route&&!known(routes,p.flags.route))return false;
  if((p.flags.admission||p.node==='reunion')&&!known(routes,p.flags.route))return false;
  if(p.node==='pass'&&(!p.weapon||!p.ring))return false;
  if(p.gorge?.ring&&(!p.weapon||!['rhino','falcon'].includes(p.gorge.ring)))return false;
  if(p.cargo&&(!known(regionNames,p.cargo.to)||!Number.isSafeInteger(p.cargo.due)||typeof p.cargo.item!=='string'||!known(regionNames,p.cargo.from)))return false;
  if(p.gorge&&(typeof p.gorge!=='object'||Array.isArray(p.gorge)))return false;
  if(p.node&&((e==='early')!==p.node.startsWith('early')||(e==='late')!==p.node.startsWith('late')))return false;
  if(p.node==='reunion'&&!known(policyText,p.flags.policy))return false;
  if(p.node==='coda'&&!known(floodNews,p.flags.flood))return false;
  if(p.runs!==undefined&&(!Number.isSafeInteger(p.runs)||p.runs<0))return false;
  if(p.gorge?.target&&!['falcon','rhino'].includes(p.gorge.target))return false;
  if(!Array.isArray(p.friends)||p.friends.some(id=>!known(friends,id))||(p.partner&&!p.friends.includes(p.partner)))return false;
  if(!Array.isArray(p.log)||p.log.some(x=>typeof x!=='string'))return false;
  if(![p.x,p.y,p.day,p.rank,p.coins,p.clue,p.renown,p.arenaWins,p.traits.power,p.traits.health,p.traits.focus,p.rep.port,p.rep.wild,p.rep.school].every(v=>Number.isSafeInteger(v)&&v>=0&&v<=1e7))return false;
  if(p.x>19||p.y>11||p.day<1)return false;
  if(Object.keys(threads).some(k=>p.side[k]!==null&&(!known(scenes,p.side[k])||scenes[p.side[k]].chapter)))return false;
  for(const [thread,ids] of Object.entries(riverThreads)){
    const cursor=p.side[thread];
    if(cursor!==undefined&&(e!=='same'||(cursor!==null&&!ids.includes(cursor))))return false;
  }
  if(p.node==='ledger'&&!['academy','altruist','forest'].includes(p.flags.origin))return false;
  if(p.node==='cup'&&!p.gorge?.delivered)return false;
  if(p.ring&&!p.weapon)return false;
  if(e==='same'&&p.node&&p.node!=='dawn'&&!p.ring)return false;
  for(const b of [p.battle,p.pendingReward]){
    if(!b)continue;
    if(b.kind==='apex'&&(!p.gorge?.ring||!Number.isInteger(b.tier)||b.tier!==p.path?.rings.length||b.tier>6||![0,1].includes(b.rare)))return false;
    if(b.kind==='rival'&&!ascent.faces.includes(b.person))return false;
    if(!myths.valid(b)||b.grid&&!tactics16.valid(b.grid))return false;
    if(!p.weapon||(!known(combatants,b.id)&&!known(gorgeFoes,b.id)))return false;
    if(b.kind==='campus'&&(!Number.isInteger(b.school)||!campus.schools[b.school]||p.study?.[b.school]||b.id!=='champion'))return false;
    if(b.kind==='birth'&&(!p.birth||p.node!=='dawn'||p.flags.debut||![0,1].includes(b.birthIndex)))return false;
    if(b.kind==='leagueHunt'&&(!p.league||!['deer','cat','falcon','rhino'].includes(b.id)))return false;
    if(b.kind==='story'&&(!scenes[b.scene]?.options[b.index]||(b.thread==='main'?p.node:p.side[b.thread])!==b.scene))return false;
    if(b.kind==='spar'&&!known(friends,b.person))return false;
    if(known(gorgeFoes,b.id)&&!p.gorge)return false;
  }
  if(p.battle&&![p.battle.hp,p.battle.hero,p.battle.max,p.battle.sp,p.battle.turn].every(n=>Number.isInteger(n)&&n>=0&&n<1e7))return false;
  return true;
}
function validateArchive(data){
  if(!data||typeof data!=='object'||Array.isArray(data))throw Error('请选择游戏导出的存档。');
  if(data.version===5&&data.slots&&eraKeys.includes(data.active)){
    for(const e of eraKeys){
      const s=data.slots[e];
      if(!s||!Array.isArray(s.books)||s.books.length!==4)throw Error('存档栏信息不全。');
      for(const p of [s.auto,s.undo,...s.books]){
        if(p!==null&&!validSave(p,e))throw Error('进度数据有缺失，已中止。');
      }
    }
    return data;
  }
  if(data.zone){
    const next=clone(db),e=eraKeys.includes(data.era)?data.era:'same';
    next.slots[e].undo=next.slots[e].auto;
    next.active=e;next.slots[e].auto=migrateV4(data,e,next);
    return validateArchive(next);
  }
  throw Error('未识别版本，请使用本游戏的 JSON 存档。');
}
let storageAvailable=true,loadError=false;
let lastWritten22=null,saveWarn22='';
function refuseWrite22(message){
  storageAvailable=false;
  if(saveWarn22!==message&&typeof document!=='undefined'&&document.querySelector('main')){
    const notice=document.createElement('div');notice.className='gain22 saveWarn22';notice.setAttribute('role','alert');
    notice.textContent=message;document.querySelector('main').append(notice);setTimeout(()=>notice.remove(),4600);
  }
  saveWarn22=message;return false
}
const checkpointKey=dbKey+'-checkpoint',safeKey=dbKey+'-damaged';
// Only save a previous session that passed the complete archive validator.
function healthy18(raw){
 const data=validateArchive(JSON.parse(raw));
 if(eraKeys.some(e=>data.slots[e].auto)){
  try{localStorage.setItem(checkpointKey,raw)}catch{}
 }
 return data
}
function repair18(raw){
 let data;
 try{data=JSON.parse(raw)}catch{return null}
 if(data?.version!==5||!data.slots)return null;
 const result=emptyDB();
 let count=0,bad=0,reset=0;
 for(const era of eraKeys){
  const src=data.slots[era],dst=result.slots[era];
  if(!src)continue;
  const rescue=p=>{
   if(!p)return null;
   try{
    // Older saves sometimes recorded an allocation after losing a ring.
    if(branches.valid(p.stance)&&p.stance.reduce((a,b)=>a+b,0)>branches.budget(p)){
     p.stance=[0,0,0];reset++
    }
    if(validSave(p,era)){count++;return p}
   }catch{}
   bad++;return null
  };
  dst.auto=rescue(src.auto);dst.undo=rescue(src.undo);
  dst.books=dst.books.map((_,i)=>rescue(src.books?.[i]));
  if(!dst.auto)dst.auto=clone([dst.undo,...dst.books].filter(Boolean).sort((a,b)=>b.day-a.day)[0]||null)
 }
 if(!count)return null;
 result.active=eraKeys.includes(data.active)&&result.slots[data.active].auto?data.active:eraKeys.find(e=>result.slots[e].auto);
 return {data:validateArchive(result),text:'可读取 '+count+' 个存档'+(bad?'，隔离 '+bad+' 个损坏存档':'')+(reset?'，超出点数的配点会重置':'')}
}
function preserve18(raw){
 const old=localStorage.getItem(safeKey);
 const target=!old||old===raw?safeKey:safeKey+'-'+Date.now();
 localStorage.setItem(target,raw);
 if(localStorage.getItem(target)!==raw)throw Error('未能保留原档')
}
function recover18(){
 const opts=[];
 let source=null,partial=null,good=null;
 try{
  source=localStorage.getItem(dbKey);
  partial=repair18(source);
  const older=localStorage.getItem(checkpointKey);
  if(older&&older!==source)good=validateArchive(JSON.parse(older))
 }catch{}
 const offer=(label,data)=>{
  const next=data.slots[data.active].auto;
  if(!next)return;
  opts.push([label,()=>dialog('确认恢复',describe(next)+'。原文件将另存到本机，再写入恢复的进度。',[
   ['保存并恢复',()=>{
    try{
     if(source!==localStorage.getItem(dbKey))throw Error();
     validateArchive(data);if(source)preserve18(source);
     loadError=false;
     if(!persist(data)){loadError=true;throw Error()}
     db=data;title()
    }catch{dialog('无法安全写入','存档已变更或空间不足。未覆盖原文件。',[['返回',recoveryMenu]])}
   }],['取消',recover18]
  ])])
 };
 if(partial)offer('恢复可读取的进度',partial.data);
 if(good)offer('使用上次有效备份',good);
 if(source)opts.push(['下载原始存档',downloadSave]);
 opts.push(['导入其他备份',()=>archiveMenu(recoveryMenu)],['返回',title]);
 dialog('找回存档',partial?.text||(good?'找到一份上次打开游戏时的备份。':'没有找到可用的本机副本，请导入原先导出的文件。'),opts)
}
function export18(){
 if(loadError)try{return localStorage.getItem(dbKey)||JSON.stringify(db)}catch{}
 return JSON.stringify(db)
}
function loadArchive(){
  const initial=emptyDB();
  try{
    const raw=lastWritten22=localStorage.getItem(dbKey);
    if(raw)return healthy18(raw);
    for(const e of eraKeys){
      const id=e==='same'?oldSlot:oldSlot+'-'+e;
      const data=localStorage.getItem(id),book=localStorage.getItem(id+'-branch');
      if(data)initial.slots[e].auto=migrateV4(JSON.parse(data),e,initial);
      if(book)initial.slots[e].books[0]=migrateV4(JSON.parse(book).player,e,initial);
    }
    const active=localStorage.getItem(oldSlot+'-active');
    if(eraKeys.includes(active))initial.active=active;
    return validateArchive(initial);
  }catch(err){
    storageAvailable=false;
    loadError=err.name!=='SecurityError';
    return emptyDB();
  }
}
function persist(next){
  if(loadError)return false;
  try{
    const raw=JSON.stringify(next);
    if(localStorage.getItem(dbKey)!==lastWritten22)
      return refuseWrite22('其他页面已更新进度。请导出本页备份后重新打开。');
    if(raw!==lastWritten22)localStorage.setItem(dbKey,raw);
    lastWritten22=raw;saveWarn22='';
    storageAvailable=true;
    return true;
  }catch{return refuseWrite22('无法自动保存。请从菜单导出备份。')}
}
function writeCheckpoint(){
  if(!state||mode==='title'||mode==='front')return;
  const player=clone({...state,battle,pendingReward});
  let valid=false;
  try{valid=validSave(player,state.era)}catch{}
  if(!valid)return refuseWrite22('进度暂未通过校验，已保留上次有效存档。');
  db.slots[state.era].auto=player;
  db.active=state.era;
  persist(db);
}
function describe(p){
  if(p?.chronicle23?.ascended)return '百级成神 · 第'+p.day+'日';
  if(p?.front?.trial)return '山河战阵 · 第'+p.front.trial.round+'回合';
  if(p?.years?.free)return '山河行 · '+(6+Math.floor((p.day-1+p.years.offset)/12))+' 岁 · 第'+p.day+'日';
  if(p?.inLeague&&p.league)return '魂师大赛 · '+championship.levelName(p.league)+' · 第'+(p.day-(p.league.open||p.league.start)+1)+'日'+(p.league.match?' · 比赛中':'');
  return p?chapterLabel(p)+' · '+regionNames[p.zone]+' · 第'+p.day+'日'+(p.battle?' · 战中':''):'空位';
}
function persistOrWarn(next,ok,back){
  if(!persist(next)){
    dialog('写入未完成','当前浏览器无法保存。你可以先导出备份。',[['导出当前进度',downloadSave],['返回',back]]);
    return;
  }
  db=next;ok();
}
function branchMenu(){
  writeCheckpoint();
  const slot=db.slots[state.era];
  const choices=slot.books.map((p,i)=>['留档 '+(i+1)+' · '+(p?(p.inLeague?championship.levelName(p.league):chapterLabel(p).split(' · ')[1]):'空位'),()=>bookmark(i)]);
  if(slot.undo)choices.push(['撤销上次读档或重开',()=>rewind(slot.undo)]);
  choices.push(['跨网址备份 / 恢复',()=>archiveMenu(branchMenu)],['继续探索',explore]);
  dialog('分支留档 · '+eras[state.era],(storageAvailable?'自动进度已记录。':'仅在本次打开期间保留。')+'\n主线和旧版故事各有四个留档位。读回分支前会保留当前进度，方便撤销。',choices);
}
function bookmark(i){
  const p=db.slots[state.era].books[i];
  const store=()=>{
    const next=clone(db);next.slots[state.era].books[i]=clone(next.slots[state.era].auto);
    persistOrWarn(next,()=>{message='已写入留档 '+(i+1);explore()},branchMenu);
  };
  const choices=[['保存到这里',()=>p?dialog('替换留档 '+(i+1),describe(p),[['确认替换',store],['取消',branchMenu]]):store()]];
  if(p)choices.push(['读取这个分支',()=>rewind(p)]);
  choices.push(['返回',branchMenu]);
  dialog('留档 '+(i+1),describe(p)+'\n\n当前 · '+describe(state),choices);
}
function rewind(p){
  dialog('回到这段旅程？',describe(p)+'\n当前自动进度会存入撤销位。',[
    ['确认读回',()=>{
      const next=clone(db),slot=next.slots[p.era];
      slot.undo=slot.auto;slot.auto=clone(p);
      persistOrWarn(next,()=>resume(p.era),branchMenu);
    }],['返回',branchMenu]
  ]);
}
function downloadSave(){
  const link=document.createElement('a');
  const url=URL.createObjectURL(new Blob([export18()],{type:'application/json'}));
  link.download='乌桐之森-'+new Date().toISOString().slice(0,10)+'.json';
  link.href=url;
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function showCode(back){
  dialog('存档文本','复制到备忘录。在新网址选择「粘贴存档」。',[['选中并复制',async()=>{
    const input=document.querySelector('#code');
    input.focus();input.select();
    try{await navigator.clipboard.writeText(input.value);document.querySelector('.card p').textContent='已复制，可粘贴到备忘录。'}
    catch{document.querySelector('.card p').textContent='已选中全文，请长按选择「拷贝」。'}
  }],['返回',back]],'<textarea aria-label="存档文本" id="code" readonly></textarea>');
  document.querySelector('#code').value=export18();
}
function reviewImport(raw,back){
  try{
    if(raw.length>2000000)throw Error('文件太大，请确认是游戏备份。');
    const imported=validateArchive(JSON.parse(raw));
    const slots=eraKeys.filter(e=>imported.slots[e].auto);
    if(!slots.length)throw Error('备份里没有进度。');
    dialog('确认恢复备份',slots.map(e=>eras[e]+' · '+describe(imported.slots[e].auto)).join('\n')+'\n\n会替换主线和旧版故事的自动进度及留档位。可先下载当前备份。',[
      ['确认恢复',()=>{
        if(loadError){
          try{const original=localStorage.getItem(dbKey);if(original)preserve18(original)}
          catch{dialog('导入未完成','无法保留原始文件，未覆盖原存档。',[['返回',back]]);return}
        }
        const wasBroken=loadError;loadError=false;
        if(!persist(imported)){loadError=wasBroken;dialog('导入未完成','无法写入，本次进度已保留。',[['返回',back]]);return}
        db=imported;state=null;battle=null;pendingReward=null;title();
      }],['先导出当前备份',downloadSave],['取消',back]
    ]);
  }catch{dialog('导入失败','文件版本或内容不完整，当前存档已保留。',[['返回',back]])}
}
function archiveMenu(back=title){
  const again=()=>archiveMenu(back);
  const input=document.querySelector('#restore');
  input.onchange=async()=>{
    const file=input.files[0];if(!file)return;
    try{if(file.size>2000000)throw Error();reviewImport(await file.text(),again)}
    catch{dialog('无法读取','请重新选择存档文件。',[['返回',again]])}
  };
  dialog('跨网址备份','导出包含主线、旧版进度、分支留档与撤销位。换网址前请保存文件，或复制存档文本。\n'+(storageAvailable?'本机自动保存已开启。':saveWarn22||'浏览器存储不可用，离开前请导出。'),[
    ['下载存档文件',downloadSave],['复制存档文本',()=>showCode(again)],
    ['选择存档文件',()=>{input.value='';input.click()}],
    ['粘贴存档',()=>dialog('粘贴存档文本','',[['检查并导入',()=>reviewImport(document.querySelector('#code').value,again)],['返回',again]],'<textarea id="code" aria-label="粘贴存档文本" placeholder="在这里粘贴"></textarea>')],
    ['返回',back]
  ]);
}
