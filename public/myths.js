'use strict';

// The ids are also the keys used by existing saves, training and academy affinities.
const myths=(()=>{
 const groups=['龙裔','神兵','荒兽','天灵','圣器'];
 const ways={
  chain:['连攻两次',c=>c.hit?1:-2],
  brace:['招架两次，挡重击直接蓄满',c=>c.action==='guard'?(c.heavy?2:1):0],
  weave:['普攻和本命技交替打出',c=>c.action==='weapon'||c.action==='attack'?c.last===c.action?0:1:-2],
  dodge:['完全免伤一次',c=>c.incoming===0?2:0],
  hurt:['受伤两次，半血时受伤直接蓄满',c=>c.incoming>0?(c.low?2:1):0],
  focus:['使用两次本命技',c=>c.action==='weapon'?1:0],
  ward:['两次减伤或招架',c=>c.incoming<c.base||c.action==='guard'?1:0],
  ambush:['迎着重击出招或招架',c=>c.heavy&&(c.hit||c.action==='guard')?2:0],
  rhythm:['连续两回合用不同招式',c=>c.action!==c.last?1:0],
  hunt:['将对手打至半血',c=>c.halfFoe?2:0]
 };
 // Damage or mitigation may depend on the telegraphed move and remaining resources.
 const lines=[
 ['s30','九霄雷狱龙','龙爪引雷','万雷朝宗','chain','雷云从来追不上它。你听见的雷声，是它第二次振翅。','三道天雷各劈 9，迎击重招再落一道',c=>({hit:c.heavy?36:27,hits:c.heavy?4:3})],
 ['s27','覆海青龙','逆鳞击','四海倒悬','weave','它曾将整片海托上天空。如今山巅仍能拾到贝壳。','卷起海潮打 22，恢复 2 魂力',()=>({hit:22,sp:2})],
 ['s2','三首碧虺皇','绞魂','百毒归巢','dodge','三颗头轮流入眠，守着同一枚尚未孵化的卵。','噬咬 12，随后两回合各追毒 8',()=>({hit:12,dot:8})],
 ['s28','永夜霜骨龙','霜棺','长夜封王','focus','极北冰盖下露出的不是山脉，是它蜿蜒千里的脊骨。','冰封对手，打 18 并免疫本次来袭',()=>({hit:18,block:99})],
 ['s26','逆命金龙鲤','跃龙门','逆流化龙','hurt','天河有九道关，它撞碎了第十道。','打 15，回复已损生命的一半，最多 22',c=>({hit:15,heal:Math.min(22,Math.ceil(c.lost/2))})],
 ['s19','陨星赤龙','星坠','天外龙陨','ambush','坠星坑中只有一枚龙鳞，鳞上刻着一座城的名字。','砸落 32，自身付出 5 生命，至少留 1',()=>({hit:32,sacrifice:5})],
 ['s29','烛狱炎龙','焚脉','地火开天','chain','它在火山深处翻了一次身，群岛便浮出了海面。','焚击 20，此后两回合各灼烧 5',()=>({hit:20,dot:5})],
 ['s18','吞界冥龙','蚀空','群星俱灭','ward','星图上那片空白，每过一夜便向东延伸一寸。','吞掉本次来袭，返还一半威力加 13 伤害',c=>({hit:13+Math.floor(c.base/2),block:99})],
 ['blade','大荒镇岳锤','叩山','一锤开天','brace','锤柄上有七道刻痕。每多一道，世间便少一座山。','震地 26，蓄力中的敌人额外承受 14',c=>({hit:c.heavy?40:26})],
 ['spear','赤霄凤鸣枪','挑龙','百鸟穿云','ambush','长枪出鞘那年，边城百里之内，飞鸟尽数向北。','连刺三次共 24，下一击加 8',()=>({hit:24,hits:3,next:8})],
 ['shield','玄武负天盾','震甲','山河不动','ward','旧都陷落那夜，整座城的人都躲在一面盾后。','本次免伤，反震来袭威力加 8',c=>({hit:8+c.base,block:99})],
 ['s17','葬月魔镰','刈月','月蚀断魂','hunt','每逢月缺，镰刃上便会多出一线银光。','斩击 25，对手生命不高于三分之一时吸血 12',c=>({hit:25,heal:c.foe*3<=c.max?12:0})],
 ['s6','擎天盘龙棍','升龙','千钧压顶','weave','当年用它撑住天门的人，至今还没有松手。','横扫 22，追击蓄势再加 11',()=>({hit:22,next:11})],
 ['s21','九幽鸦羽扇','鸦阵','黑潮蔽日','rhythm','扇骨轻响三声，昔日王庭的黑鸦便会归巢。','群鸦啄击 18，本回合和下回合减伤 10',()=>({hit:18,block:10,ward:10})],
 ['s20','山河判命笔','点睛','一字定乾坤','weave','凡是被它从舆图上抹去的路，再无人走到尽头。','落笔 19，每点剩余魂力再加 4，不消耗',c=>({hit:19+c.sp*4})],
 ['s32','断海天阙剑','分潮','万里一线','chain','两岸的渔人至今还在等，那一剑分开的海重新合拢。','拔剑 25，满魂力时威力升至 37',c=>({hit:c.sp===3?37:25})],
 ['s25','狱火金猊','狮王吼','万兽俯首','ambush','群兽只听过它吼一声。第二声响起时，山口已空。','震慑 23，削去来袭的 12 点伤害',()=>({hit:23,block:12})],
 ['s1','逐雷苍狼王','雷牙','孤狼啸月','chain','它独自穿过雷原，身后留下的却是一整支狼群的脚印。','群狼袭击 24，独战时再加 8',c=>({hit:c.alone?32:24,hits:4})],
 ['s14','九尾天狐','摄魂','倾城幻境','dodge','她从来不问来客想看什么，只问最怕醒在哪一天。','魅惑 14，本次免伤并恢复 1 魂力',()=>({hit:14,block:99,sp:1})],
 ['s24','裂空雪魇豹','踏霜','无声绝杀','hunt','雪上只留一个爪印。从跃起到落地，它穿过了整座峡谷。','扑杀 26，对手生命不高于三成时打 43',c=>({hit:c.foe*10<=c.max*3?43:26})],
 ['s0','长生玉麒麟','玉露','枯木逢春','hurt','它踏过百年焦土。第二天，死去的桃林开满了花。','回复 20 并打 14，半血时额外减伤 10',c=>({hit:14,heal:20,block:c.low?10:0})],
 ['s15','北冥玄武','龟蛇镇','千年玄甲','ward','山民在它背上筑城，三代人才发现城一直在向北走。','震击 13，今后三次来袭各减 9',()=>({hit:13,block:9,ward:9,rounds:2})],
 ['s12','瀚海龙鲸','崩浪','鲸落长渊','focus','它沉入深渊，海面却升起了千里群岛。','海压 23，补满魂力',()=>({hit:23,sp:3})],
 ['s33','白骨煞虎','裂甲','虎啸千军','hurt','古战场上万面残旗，唯有虎旗还在逆风飘扬。','打 20，每损失 4 生命再加 1，至多加 16',c=>({hit:20+Math.min(16,Math.floor(c.lost/4))})],
 ['s3','不死赤凰','浴火','涅槃重生','hurt','梧桐烧尽的第七夜，灰烬里传来一声心跳。','凰火 19，半血时回血 24，否则回血 8',c=>({hit:19,heal:c.low?24:8})],
 ['kite','金翅裂天鹏','掠影','扶摇九万里','weave','它从海上掠过，一座城的人以为入夜了。','俯冲 23，恢复 1 魂力并蓄势 6',()=>({hit:23,sp:1,next:6})],
 ['s16','焚世金乌','日冕','十日横空','chain','古人筑高塔囚住它的影子，塔顶从此没有冬天。','十缕日光共 30，消耗 1 剩余魂力再加 10',c=>({hit:c.sp?40:30,sp:c.sp?-1:0,hits:10})],
 ['s31','鲲鹏','御风','北海化鹏','brace','它还是鱼的时候，海已经容不下它。','打 18，承受来袭后将其威力存入下一击',c=>({hit:18,next:c.base})],
 ['s13','浮生幻蝶','蝶梦','黄粱一梦','rhythm','梦里过了三百年，醒来时它的双翼还没合拢。','打 16，恢复 2 魂力和 9 生命',()=>({hit:16,sp:2,heal:9})],
 ['vine','通天建木','缚神','万木囚天','dodge','传说天路断绝那日，最后一位归客顺着它的根落回人间。','缚住对手免疫来袭，打 12，下一击加 10',()=>({hit:12,block:99,next:10})],
 ['s5','噬血荆棘皇','刺棘','血色王庭','hurt','王座空了百年，荆棘却还在替旧王收取贡品。','打 18，吸取本次来袭等量生命，至多 21',c=>({hit:18,heal:Math.min(c.base,21)})],
 ['s4','净世冰莲','霜封','莲开千里','ward','北境第一片雪，来自它睁开的第一瓣花。','打 17，今明两回合各减伤 13',()=>({hit:17,block:13,ward:13})],
 ['s8','照世昆仑镜','返照','镜中乾坤','ambush','镜中人总比你早一步回头。他在替你看身后的事。','映回敌招，打出双倍来袭伤害，上限 44',c=>({hit:Math.min(44,2*c.base)})],
 ['s9','岁月流金沙','停刻','逆转光阴','focus','最后一粒沙落下前，守塔人还能再见故乡一面。','打 15，血量和魂力恢复至上回合初，只升不降',c=>({hit:15,heal:Math.max(0,c.prevHp-c.hp),sp:Math.max(0,c.prevSp-c.sp)})],
 ['s10','黄泉引魂灯','渡魂','百鬼夜行','hurt','若在渡口看见两盏灯，千万别跟着叫你名字的那盏走。','打 17，回复 13，此后两回合再追击 4',()=>({hit:17,heal:13,dot:4})],
 ['s11','伏羲琴','七弦','山河共鸣','rhythm','第一根弦取自龙筋，最后一根是故人的白发。','七弦齐鸣打 21，同行时再回复 15，否则回复 7',c=>({hit:21,hits:7,heal:c.alone?7:15})],
 ['s22','天罗万象伞','听雨','乾坤倒转','ward','伞内大雨三年，伞外却是千里荒漠。','伞开免伤，打 11，将来袭转为追击，至多 20',c=>({hit:11,block:99,next:Math.min(20,c.base)})],
 ['bell','幽都丧魂钟','镇魂','九幽长鸣','brace','幽都没有更夫。每逢钟响，城中便少一盏灯。','打 15，回复 11，来袭减伤 14',()=>({hit:15,heal:11,block:14})],
 ['s23','夔牛战鼓','擂山','一鼓震八荒','weave','当年三军尽散，唯有一人听见鼓声，回身守住了关口。','震击 16，下一击加 20 并恢复 1 魂力',()=>({hit:16,next:20,sp:1})],
 ['s7','浮屠镇魂塔','封魂','七重炼狱','dodge','塔有七层。每镇住一头凶兽，塔下便多出一级石阶。','七重封印打 21，削去一半来袭威力并回魂 1',c=>({hit:21,hits:7,block:Math.ceil(c.base/2),sp:1})]
 ];
 const all=lines.concat(relics16.map(r=>r.line)).map(([id,name,skill,ult,way,lore,result,cast],index)=>({
   id,name,skill,ult,way,lore,result,cast,index,family:relics16[index-40]?.family??(index>>3),reaction:relics16[index-40]?.reaction??index,group:groups[relics16[index-40]?.family??(index>>3)],condition:ways[way][0],
   pic:'myth-'+String(index).padStart(2,'0')+'.webp'
 }));
 // Canonical names in selectable, independent player builds. Original icons and
 // battle animations are reused as temporary art; no existing game assets are imported.
 const dlSpirits=[
  ['dl-blue','蓝银草','vine','缠绕','蓝银牢笼',5],
  ['dl-emperor','蓝银皇','s5','蓝银束缚','蓝银领域',5],
  ['dl-hammer','昊天锤','blade','重锤','震地',0],
  ['dl-dragon','蓝电霸王龙','s30','雷霆龙爪','龙威',0],
  ['dl-tiger','邪眸白虎','s33','白虎烈光','白虎战阵',0],
  ['dl-cat','幽冥灵猫','s24','幽冥突刺','幽影连击',1],
  ['dl-rabbit','柔骨兔','s14','柔骨闪击','疾影',1],
  ['dl-tower','七宝琉璃塔','s7','力量增幅','琉璃庇护',4],
  ['dl-begonia','九心海棠','s4','愈合','海棠回春',4],
  ['dl-phoenix','邪火凤凰','s3','凤凰火线','烈焰领域',3],
  ['dl-sword','七杀剑','s32','剑气','剑阵',0],
  ['dl-angel','六翼天使','s16','天使光刃','圣光领域',3],
  ['dl-snake','碧磷蛇皇','s2','毒雾','碧磷封域',5],
  ['dl-spear','破魂枪','spear','贯魂刺','破阵枪势',0],
  ['dl-elephant','钻石猛犸','shield','钻石护甲','磐石防线',2],
  ['dl-polar','冰凤凰','s4','冰羽','寒风锁阵',5],
  ['dl-moon','月刃','s17','月刃回旋','交错弧刃',1],
  ['dl-fox','妖狐','s14','魅惑','幻影封场',5],
  ['dl-bone','骨龙','s28','骨壁','骨甲防线',2],
  ['dl-daisy','奇茸通天菊','s0','花刃','金蕊屏障',5]
 ];
 const canonCast={
  'dl-blue':['缠住目标并积蓄下一击',()=>({hit:13,block:15,next:10})],
  'dl-emperor':['控制力增强，恢复魂力与生命',()=>({hit:18,block:22,sp:1,heal:7})],
  'dl-hammer':['迎击重招时震地增伤',c=>({hit:c.heavy?39:24,block:c.heavy?12:0})],
  'dl-dragon':['雷霆连击，命中追击并短暂灼烧',()=>({hit:28,next:7,dot:5})],
  'dl-tiger':['战阵加护，低生命时爆发',c=>({hit:c.low?35:20,ward:12})],
  'dl-cat':['针对露出破绽的目标追斩',c=>({hit:c.heavy?32:21,next:9})],
  'dl-rabbit':['快速连击并短暂免伤',()=>({hit:22,hits:4,block:99})],
  'dl-tower':['为己方提供增幅和补给',c=>({hit:c.alone?16:24,next:14,heal:9,sp:1})],
  'dl-begonia':['治疗优先，低生命时额外恢复',c=>({hit:12,heal:c.low?30:20,ward:10})],
  'dl-phoenix':['火焰持续伤害，濒危时恢复',c=>({hit:22,dot:8,heal:c.low?12:0})],
  'dl-sword':['重击时剑气连斩',c=>({hit:c.heavy?35:25,hits:3})],
  'dl-angel':['圣光护盾与充能',()=>({hit:25,sp:2,block:10})],
  'dl-snake':['持续毒伤，削减本次来袭',()=>({hit:15,dot:10,block:12})],
  'dl-spear':['穿透防线，下一击强化',()=>({hit:27,next:13})],
  'dl-elephant':['强力防护与反震',c=>({hit:10+Math.floor(c.base*.8),block:99,ward:12})],
  'dl-polar':['冰羽封锁，回复少量魂力',()=>({hit:19,block:99,sp:1})],
  'dl-moon':['目标残血时提高月刃爆发',c=>({hit:c.foe*3<c.max?39:23,hits:2})],
  'dl-fox':['幻惑令攻击落空，回补魂力',()=>({hit:18,block:99,sp:1})],
  'dl-bone':['骨甲护盾和蓄势反攻',()=>({hit:16,ward:22,next:11})],
  'dl-daisy':['金蕊护身与持续追伤',()=>({hit:20,ward:10,dot:5})]
 };
 for(const [id,name,source,skill,ult,school] of dlSpirits){
  const original=all.find(a=>a.id===source),[result,cast]=canonCast[id];
  all.push({...original,id,name,source,skill,ult,school,result,cast,lore:'独立角色可选择的传承武魂。能力按本游戏战斗系统平衡。',canonical:true})
 }
 const byId=Object.fromEntries(all.map(a=>[a.id,a]));
 function bind(spirits){
  for(const entry of all){
   const w=spirits[entry.id]|| (spirits[entry.id]=entry.source?{...spirits[entry.source]}:{...relics16[entry.index-40].stats});
   entry.basic=[w.damage+'伤害',w.stop?'打断':w.reduce?'减伤'+w.reduce:'',w.heal?'回血'+w.heal:'',w.next?'追击+'+w.next:'',w.heavy?'对重击+'+w.heavy:'',w.counter?'挡重击追击+'+w.counter:''].filter(Boolean).join(' · ');
   Object.assign(w,{name:entry.name,skill:entry.skill,note:entry.skill+' · '+entry.basic});
  }
 }
 const current=()=>byId[state?.birth?.spirit||state?.awakened||state?.weapon];
 const ready=b=>b.resonance===2&&!b.unleashed;
 function charge(b,action,base,incoming,attack,before){
   if(b.unleashed)return;
   const m=current();
   const value=ways[m.way][1]({action,hit:attack>0,last:b.lastArt,heavy:base>=18,low:b.hero*2<=b.heroMax,halfFoe:b.hp*2<=b.max,incoming,base});
   if(!ready(b))b.resonance=Math.max(0,Math.min(2,(b.resonance||0)+value));
   b.lastArt=action;b.prevHp=before.hp;b.prevSp=before.sp;
 }
 function unleash(b,base){
   const m=current();
   const e=m.cast({base,heavy:base>=18,hp:b.hero,low:b.hero*2<=b.heroMax,lost:b.heroMax-b.hero,
     max:b.max,foe:b.hp,sp:b.sp,alone:solo(b),prevHp:b.prevHp??b.hero,prevSp:b.prevSp??b.sp});
   b.unleashed=true;b.resonance=0;
   b.hero=Math.max(1,Math.min(b.heroMax,b.hero+(e.heal||0)-(e.sacrifice||0)));
   b.sp=Math.max(0,Math.min(3,b.sp+(e.sp||0)));
   if(e.dot){b.afterBurn=e.dot;b.burnLeft=2}
   if(e.ward){b.afterWard=e.ward;b.wardLeft=e.rounds||1}
   return {attack:e.hit,incoming:Math.max(0,base-(e.block||0)),next:e.next||0,hits:e.hits||1};
 }
 function valid(b){
   return [['resonance',2],['prevHp',1e7],['prevSp',3],['afterBurn',8],['burnLeft',2],['afterWard',13],['wardLeft',2]].every(([k,n])=>b[k]===undefined||(Number.isInteger(b[k])&&b[k]>=0&&b[k]<=n))
   &&(b.unleashed===undefined||typeof b.unleashed==='boolean')&&(b.lastArt===undefined||['path0','path1','path2','attack','weapon','ring','guard','herb','second','formation','partner','fusion','echo','twin','high'].includes(b.lastArt));
 }
 function book(initial,pick,back){
   if(typeof document.getElementById==='function')return birth16.book(initial,pick,back);
   let selected=byId[initial]||all[0];
   function show(m){
    selected=m;
    const group=m.family;
    const list=all.filter(s=>s.family===group);
    mode=state?'dialog':'front';
    const confirm=pick?['觉醒 · '+m.name,()=>pick(m.id)]:['返回',back];
    const options=[['返回',back],...groups.map((g,j)=>[g,()=>show(all[j*8])]),...list.map(item=>[item.name,()=>show(item)]),confirm];
    prompt(pick&&state?'武魂觉醒':m.name,m.lore,options,'','mythBook');
    if(typeof document.getElementById!=='function')return;
    const card=document.querySelector('.mythBook');
    const [returnBtn,...buttons]=card.querySelectorAll('button');
    const nav=document.createElement('div');nav.className='mythNav';
    returnBtn.className='backBook';returnBtn.textContent='‹ 返回';nav.append(returnBtn);
    for(let j=0;j<5;j++){
      const btn=buttons[j];btn.setAttribute('aria-pressed',group===j?'true':'false');nav.append(btn);
    }
    const shelf=document.createElement('div');shelf.className='mythShelf';
    list.forEach((item,j)=>{
      const btn=buttons[5+j];btn.setAttribute('aria-pressed',m===item?'true':'false');
      btn.style.backgroundImage='linear-gradient(0deg,#030711f5,transparent 75%),url('+item.pic+')';
      shelf.append(btn);
    });
    const stage=card.querySelector('.copy');stage.className='mythStage';
    stage.style.setProperty('--art','url('+m.pic+')');
    const tag=state&&m===current()?'已觉醒':m.group+'  /  '+String(m.index+1).padStart(2,'0');
    stage.innerHTML='<div class="mythText"><small>'+tag+'</small><h2>'+m.name+'</h2><p>'+m.lore+'</p><div><b>'+m.skill+'</b>'+m.basic+'</div><div><b>'+m.ult+'</b>'+m.result+'</div></div>';
    const preview=document.createElement('button');preview.className='castPreview';preview.textContent='▷ 预览绝技';
    preview.onclick=()=>flash(m,null);stage.append(preview);
    const foot=document.createElement('div');foot.className='mythFoot';
    const main=buttons.at(-1);main.className='soulSelect';if(!pick){main.textContent='收起图鉴';main.setAttribute('aria-label','收起图鉴')}
    const tip=document.createElement('span');tip.innerHTML='<b>绝技条件</b> '+m.condition+'<small>每战一次 · 重击为 18 伤害以上</small>';
    foot.append(main,tip);
    card.replaceChildren(nav,stage,shelf,foot);
   }
   show(selected);
 }
 function panel(b){
   const m=current();
   return '<div class="soulMeter"><img alt="" src="'+m.pic+'"><div><b>'+m.name+'</b><span>'+(b.unleashed?'绝技已用':ready(b)?m.ult+' · 可释放':m.condition+' '+(b.resonance||0)+'/2')+'</span></div></div>';
 }
 function decorate(b){
  if(typeof document.getElementById!=='function'||b.unleashed)return;
  const btn=document.querySelector('.choices button:nth-child(4)');
  if(btn)btn.classList.add(ready(b)?'ultArmed':'ultCold');
 }
 function flash(m,damage,hits=1){
   if(typeof document.getElementById!=='function')return;
   const slot=document.querySelector('main');
   slot.querySelector('.mythCut')?.remove();
   const el=document.createElement('div');
   el.className='mythCut mythG'+(m.family);
   el.style.setProperty('--art','url('+m.pic+')');
   const label=damage===null?'绝技预览':(hits>1?hits+' 段 · ':'')+'伤害 '+damage;
   el.innerHTML='<div><small>'+m.name+'</small><strong>'+m.ult+'</strong><span>'+label+'</span></div>';
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
     const canvas=document.createElement('canvas');
     canvas.width=1000;canvas.height=500;el.prepend(canvas);
     const ctx=canvas.getContext('2d'),start=performance.now();
     const family=m.family, glow=['#62bcff','#ffae4a','#ff523f','#43ffd3','#c197ff'][family];
     function paint(now){
       if(!canvas.isConnected||!ctx)return;
       const t=Math.min(1,(now-start)/920),power=Math.sin(Math.PI*t);
       ctx.clearRect(0,0,1000,500);ctx.save();
       ctx.shadowBlur=12;ctx.shadowColor=glow;ctx.globalAlpha=power;
       ctx.globalCompositeOperation='lighter';
       const line=(points,width,color)=>{
         ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
         points.forEach(([x,y],n)=>n?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()
       };
       const rand=i=>Math.sin(243.51*i+m.index*6.5);
       if(family===0){
         for(let n=0;n<4;n++){
           const x=440+n*148;const points=[];
           for(let j=0;j<17;j++)points.push([x+rand(j*79+n+Math.floor(t*10))*34-8*j,j*30]);
           line(points,5,glow);line(points,1.8,'#fff');
         }
       }else if(family===1){
         const x=674,y=295;
         if(t<.45)line([[x+109,-8],[x,y*Math.min(1,t*3)]],9,'#fff9e8');
         if(t>.22)for(let j=0;j<9;j++){
           const points=[[x,y]];
           for(let i=1;i<7;i++)points.push([x+(j-4)*i*24*(t-.22),y+i*(8+3*j)+rand(i+j)*13]);
           line(points,3,glow);
         }
       }else if(family===2){
         for(let j=0;j<3;j++)line([[810+55*j,13],[685+j*47,187],[760+j*42-412*Math.min(1,t*2),433]],4,'#ffd5bd');
       }else{
         ctx.save();ctx.translate(681,252);
         for(let j=0;j<12;j++){
           ctx.rotate(Math.PI/6);ctx.beginPath();ctx.strokeStyle=glow;ctx.lineWidth=2.1;
           if(family===3)ctx.ellipse(0,104*power,31,128*power,.2+t*.5,0,2*Math.PI);
           else ctx.arc(0,0,112+14*j+22*t,t*2,t*2+1.7);
           ctx.stroke();
         }ctx.restore();
       }
       for(let n=0;n<55;n++){
         const a=n*2.4,r=32+t*(220+180*rand(n+80));
         line([[665+r*Math.cos(a),260+r*Math.sin(a)],[665+(r+3+n%14)*Math.cos(a),260+(r+3+n%14)*Math.sin(a)]],1+n%3,glow);
       }
       ctx.restore();
       if(t<1)requestAnimationFrame(paint);
     }
     requestAnimationFrame(paint);
   }
   slot.append(el);
   setTimeout(()=>el.remove(),1050);
   gameSound.effect('awaken'+(m.family));
 }
 return {book,bind,all,byId,current,ready,charge,unleash,valid,panel,decorate,flash};
})();
