'use strict';
const birth16=(()=>{
 const lands=['village','hall','star','sky'];
 const towns=['天斗边村 · 乌桐','武魂殿 · 星灯分殿','星罗帝国 · 北哨','天斗帝国 · 云麓书院'];
 const hooks=['阿岚和消失的半枚铃','觉醒名册上少了一个人','风雪里迟归的巡哨队','最后一张复试帖'];
 const houses=[
  ['药农之家','药草一份 · 与阿岚相识',0,7,'娘把最后一包止血药塞进你怀里。','别光顾着往前跑。见人受伤，先按住伤口。'],
  ['摆渡人家','港口声望 +2 · 与阿岚相识',0,1,'爹停了半日的船，在你的袖口缝了一枚船票。','回家那一趟，永远不用买票。'],
  ['山中猎户','体魄 +1 · 与阿岚相识',0,5,'你刚学会看兽迹，爹就把巡林的木哨给了你。','听到两短一长，先找一棵树藏好。'],
  ['边城军户','力量 +1 · 与阿岚相识',0,6,'哥哥出哨前，把一只磨旧的护腕系在你手上。','真遇上事，别一个人硬扛。'],
  ['盐商世家','银铢 +40 · 商路与 24 欠款',1,2,'母亲把四十枚银铢交给你，外加一张借据。','拿钱前要看清借据上写的是谁。'],
  ['铸造世家','灵髓 +3 · 商路与 24 欠款',1,4,'炉火熄了，桌上却还留着三枚滚烫的灵髓。','师父说，真正的好材料会挑主人。'],
  ['藏书世家','学院声望 +2 · 灵髓 +2',2,5,'你在家里的藏书楼翻到一本没有写完的游记。','空白页留给你。去看看我没走到的地方。'],
  ['隐谷遗脉','旷野声望 +2 · 灵髓 +2',2,7,'山谷外的雪停了。养大你的老人第一次开了山门。','别告诉别人你从哪里来。记住回家的路。']
  ,['驿卒人家','熟识殷渡 · 与阿岚相识',0,0,'阿爹把一只空信筒塞到你手上。','你要是想家，就把这筒留在驿站。'],
  ['绣坊人家','乡亲民望 +2 · 与阿岚相识',0,0,'姐姐在你的袖口绣了两条鱼，一条红的，一条金的。','看看哪条先游到海里。'],
  ['余烬窑户','修炼点 +1 · 与阿岚相识',0,0,'炉边放着一枚烧歪的瓷鹿，那是你头一次捏泥。','你捏的腿短，倒是站得稳。'],
  ['画舫商家','两条商路 · 欠款 24',1,0,'舱壁上的海图被扯去了一角。母亲递给你一支炭笔。','以后把那里画上。'],
  ['小城旧族','名望 +1 · 商路与欠款 24',1,0,'祖父拄着杖，把褪色的家纹擦得发亮。','有人认得这枚印，但你还得报上自己的名字。'],
  ['山寺寄养','药草一份 · 灵髓 +2',2,0,'师姐把烤熟的栗子塞满你的兜，顺便放了一包药草。','小的自己吃，大的分给朋友。'],
  ['寻星一脉','线索 +1 · 灵髓 +2',2,0,'昨夜你在星图上戳破一个小洞。窗外，一颗星刚好落在那里。','你给这颗星起个名字吧。'],
  ['御兽世家','熟识鹿七 · 灵髓 +2',2,0,'你养的雀一早站在窗外，小爪上还沾着草籽。','带它出去认认路。']
 ];
 const skills=['力量','体魄','身法','悟性','魂力'];
 const help=[n=>'出招伤害 +'+(n-3),n=>'生命上限 +'+(n-3)*6,n=>'每回合可走 '+(2+Math.floor((n-3)/3))+' 格',n=>'闭关效率 · '+(n>=8?'卓越':n>=5?'出色':'普通'),n=>'先天魂力 '+n+' 级'];
 const percent=n=>(n>0?'+':'')+Number(n.toFixed(1))+'%';
 const liveHelp=[n=>'伤害倍率 '+percent((n-3)*1.2),n=>'体力 +'+(n-3)*3+' · 减伤 '+percent((n-3)*.5),n=>'普攻射程 '+percent((n-5)*1.2),n=>'技能冷却 '+percent(-(n-3)*1.2),n=>'先天 '+n+' 级 · 起始魂力 +'+(n*3)];
 const liveTalent=['起始魂力 +5','减伤 +2%','体力 +5'];
 const profiles=[[9,7,6,5,3],[4,4,6,7,9],[4,6,10,6,4],[5,6,5,8,6]];
 const paths=['强攻','术法','游击','修行'];
 const names=['沈砚','黎照','陆衡','苏弦','云岫','温澜','叶归','楚问'];
 const groups=['龙裔','神兵','荒兽','天灵','圣器'];
 const roles=['scout','ward','courier'],talents=['vigor','guard','grit'];
 const goodName=v=>typeof v==='string'&&/^[一-鿿A-Za-z0-9]{1,5}$/u.test(v);
 const name=(d=state.birth)=>goodName(d?.call)?d.call:names[d===state?.birth?frontier.data().alias:d.alias];
 function rename(d,done){
  const box=document.createElement('form');box.className='rename18';
  box.innerHTML='<div><label for="name18">怎么称呼你？</label><input id="name18" autocomplete="off" maxlength="5" enterkeyhint="done"><small aria-live="polite">可用 1 至 5 个汉字、字母或数字</small><section><button type="button">取消</button><button type="button">换一个</button><button type="submit">确定</button></section></div>';
  overlay.append(box);
  const field=box.querySelector('input'),[cancel,roll]=box.querySelectorAll('button');
  let index=d.alias;field.value=name(d);
  const close=()=>{field.blur();box.remove()};
  cancel.onclick=close;roll.onclick=()=>{index=(index+1)%names.length;field.value=names[index]};
  box.onsubmit=e=>{
    e.preventDefault();const value=field.value.trim();
    if(!goodName(value)){box.querySelector('small').textContent='名字里不能含空格和标点，最多五个字。';field.focus();return}
    d.call=value;close();done()
  };
  field.onkeydown=e=>{if(e.key==='Escape')close()};
  field.focus();field.select()
 }
 const valid=b=>narrative22.valid(b)&&(b.call===undefined||goodName(b.call))&&Array.isArray(b.stats)&&b.stats.length===5&&b.stats.every(n=>Number.isInteger(n)&&n>=3&&n<=10)&&b.stats.reduce((a,v)=>a+v,0)===30&&b.gift===b.stats[4]&&[b.look,b.house,b.alias].every(Number.isInteger)&&b.look>=0&&b.look<4&&!!houses[b.house]&&b.alias>=0&&b.alias<names.length;
 const age=()=>state?years.age():6;
 const phase=()=>age()<12?0:age()<18?1:2;
 const face=(i=frontier.figure(),band=phase())=>band===2?'figure-'+i:'ink-'+(i+4*band);
 const picture=(i=frontier.figure())=>face(i)+'.webp';
 const model=()=>frontier.figure()+(phase()===0?12:phase()===1?16:0);
 const factor=()=>[.71,.87,1][phase()];
 const label=()=>state.birth?.stats?houses[state.birth.house][0]+'　'+skills.map((s,i)=>s+state.birth.stats[i]).join(' ')+(bridge22.live()&&state.birth.knack>=8?'　'+narrative22.temperament(state.birth):''):'';
 function seed(p,d){
  if(!valid(d))throw Error('角色属性无效');
  p.front.alias=d.alias;
  p.traits=ascent.innate(p);
  switch(d.house){
   case 0:p.herb=true;break;case 1:p.rep.port+=2;break;
   case 4:p.coins+=40;break;case 5:p.front.essence+=3;break;case 6:p.rep.school+=2;break;case 7:p.rep.wild+=2;break;
   case 8:p.friends.push('yin');p.bond.yin=1;break;case 9:p.front.fame+=2;break;
   case 10:p.rank++;break;case 11:p.front.trade[1]=1;break;case 12:p.renown++;break;
   case 13:p.herb=true;break;case 14:p.clue++;break;case 15:p.friends.push('lu');p.bond.lu=1;break
  }
  narrative22.seed(p,d);
  p.childhood={stage:0,lesson:-1};p.log.push(name(d)+'生在'+towns[lands.indexOf(d.faction)]+' · '+houses[d.house][0])
 }
 function mount(s){
  mode=state?'dialog':'front';syncMode();overlay.hidden=false;gameSound.scene('explore');
  overlay.innerHTML='<section class="start16">'+s+'</section>';overlay.scrollTop=0;return overlay.firstElementChild
 }
 const btn=(key,s,selected=false,disabled=false)=>'<button data-act="'+key+'" class="'+(selected?'selected':'')+'" '+(selected?'aria-pressed="true" ':'')+(disabled?'disabled':'')+'>'+s+'</button>';
 const art=(src,label,sub)=>'<img src="'+src+'" alt=""><span><b>'+label+'</b><small>'+sub+'</small></span>';
 const actions=(root,fn)=>{root.onclick=e=>{const b=e.target.closest('button[data-act]');if(b&&b.isConnected&&!b.disabled)fn(...b.dataset.act.split('/'))}};
 const points=d=>30-d.stats.reduce((a,v)=>a+v,0);
 function create(){
  let step=0,page=0;
  const d={calendar:0,look:0,alias:0,district:0,knack:0,vow:3,faction:'village',house:0,role:'scout',talent:'grit',stats:[3,3,3,3,3],hard:false,spirit:'s30'};
  function render(){
   const live=bridge22.live();
   const f=lands.indexOf(d.faction),count=points(d),m=myths.byId[d.spirit];
   const heads=['故乡','家境','禀赋','武魂','启程'];
   const bg=ink17.land(d.faction);
   const legend=step===0?['自由行者','武魂殿方向','星罗帝国方向','天斗帝国方向'][f]+' · '+narrative22.district(d)[0]:step===1?houses[d.house][1]:step===2?(live?'即时战 · 每项 3–10 点':'回合战 · 每项 3–10 点'):live&&step===4&&d.knack>=8?'即时战 · '+narrative22.temperament(d):(live?'即时战':'回合战')+' · '+m.name;
   let panel='';
   if(!step)panel='<div class="calendar23">'+[-4,0,4].map((n,i)=>btn('calendar/'+i,['早四年','与唐三同期','晚四年'][i],d.calendar===n)).join('')+'</div>'+'<div class="four16 district22">'+lands.map((k,i)=>btn('land/'+i,art(ink17.land(k)+'.webp',towns[i],hooks[i]),i===f)).join('')+'</div>'+narrative22.choose(d);
   if(step===1){
    const views=['land-1','field-crossing','land-6','land-2','interior-1','interior-4','land-3','land-7','field-crossing','land-0','interior-4','land-5','campus1','interior-3','land-4','land-1'];
    panel='<div class="pages22">'+btn('page/0','山村与商路',page===0)+btn('page/1','世家与隐居',page===1)+'</div><div class="homes16">'+houses.map(([n,t],i)=>i>>3===page?btn('home/'+i,art(views[i]+'.webp',n,t),d.house===i):'').join('')+'</div>';
   }
   if(step===2)panel='<div class="build16"><div class="packs16">'+paths.map((n,i)=>btn('pack/'+i,n)).join('')+btn('reset','重置')+'</div>'+skills.map((name,i)=>{
    const n=d.stats[i];
    return '<div class="dots16"><div><b>'+name+'</b><small>'+(live?liveHelp:help)[i](n)+'</small></div><div class="pip16">'+Array.from({length:10},(_,j)=>'<i class="'+(j<n?'lit':'')+'"></i>').join('')+'</div>'+btn('minus/'+i,'−',false,n<=3)+'<strong>'+n+'</strong>'+btn('plus/'+i,'＋',false,n>=10||!count)+'</div>'
   }).join('')+'</div>';
   if(step===3)return book(d.spirit,id=>{d.spirit=id;step=4;render()},()=>{step=2;render()});
   if(step===4)panel='<div class="sum16">'+btn('relic',art(m.pic,m.name,'点击更换武魂'))+'<div><b>'+towns[f]+' · '+narrative22.district(d)[0]+' · '+houses[d.house][0]+'</b><small>'+skills.map((s,i)=>s+' '+d.stats[i]).join('　')+'</small></div></div><div class="sets16">'+['学徒 · 专注','护送学员 · 体魄','信使 · 力量'].map((n,i)=>btn('role/'+i,n,d.role===roles[i])).join('')+(live?liveTalent:['先手 +6','首击减伤 6','生命 +9']).map((n,i)=>btn('talent/'+i,n,d.talent===talents[i])).join('')+'</div>'+narrative22.interests(d)+'<div class="risk16">'+btn('hard',d.hard?'历险 · 战败负伤':'普通 · 战败可重试',d.hard)+'<small>'+(db.slots.same.auto?'旧自动档将移至撤销位':'六岁觉醒，从家中出发')+'</small></div>';
   const node=mount('<div class="wash16" style="background-image:url('+bg+'.webp)"></div><div class="top16">'+btn('back',step?'‹ 上一步':'‹ 首页')+'<nav>'+heads.map((n,i)=>btn('step/'+i,n,i===step,i>step&&i!==step+1||i>=3&&!!count)).join('')+'</nav></div><div class="look16"><img class="portrait16" src="'+face(d.look,0)+'.webp" alt="六岁形象"><div class="alias16">'+btn('alias','<b>'+name(d)+'</b>　改名')+'</div><div class="picks16">'+frontier.robes.map((n,i)=>btn('look/'+i,'<img src="'+face(i,0)+'.webp" alt="'+n+'">',i===d.look)).join('')+'</div></div><div class="buildPane16">'+panel+'</div><div class="foot16"><span>'+(step===2?'<b>剩余 '+count+' / 15</b>　'+legend:legend)+'</span>'+btn('next',step===4?'进入'+towns[f]:['选择家境','分配属性','挑选武魂'][step]+'　›',true,step===2&&!!count)+'</div>');
   const pane=node.querySelector('.buildPane16');
   for(const input of pane.querySelectorAll('[data-origin]'))input.onchange=()=>{
    const pos=pane.scrollTop;d[input.dataset.origin]=Number(input.value);render();
    overlay.querySelector('.buildPane16').scrollTop=pos
   };
   if(step===2)for(const b of node.querySelectorAll('.dots16 button')){const [k,i]=b.dataset.act.split('/');b.setAttribute('aria-label',skills[i]+(k==='plus'?'加点':'减点'))}
   actions(node,(k,v)=>{
    const i=+v,pos=pane.scrollTop;
    if(k==='alias')return rename(d,render);
    if(k==='look'){d.look=i;d.alias=i}
    if(k==='step'){step=i;if(i===1)page=d.house>>3}
    if(k==='land')d.faction=lands[i];
    if(k==='calendar')d.calendar=[-4,0,4][i];
    if(k==='home')d.house=i;
    if(k==='page')page=i;
    if(k==='role')d.role=roles[i];
    if(k==='talent')d.talent=talents[i];
    if(k==='hard')d.hard=!d.hard;
    if(k==='plus'&&count&&d.stats[i]<10)d.stats[i]++;
    if(k==='minus'&&d.stats[i]>3)d.stats[i]--;
    if(k==='pack')d.stats=profiles[i].slice();
    if(k==='reset')d.stats.fill(3);
    if(k==='relic')step=3;
    if(k==='back'){if(!step)return title();step--;if(step===1)page=d.house>>3}
    if(k==='next'){
     if(step===4){
      d.gift=d.stats[4];d.origin=houses[d.house][2];
      return start('same',characterOrigins.build(d),true)
     }
     step++
    }
    render();
    if(['home','role','talent','hard','plus','minus','pack','reset'].includes(k))overlay.querySelector('.buildPane16').scrollTop=pos
   })
  }
  render()
 }
 function book(initial,pick,back){
  let current=myths.byId[initial]||myths.all[0],query='',group=current.family;
  function draw(){
   const m=current;
   const live=bridge22.live();
   const kit=live?action22.styles[['break','shadow','guard','ranged','heal','bind'][build22.school(m)]]:null;
   const spiritInfo=live?'<p><b>'+kit.name+' · '+kit.art+'</b>　'+['会心','汲血','反震','烬火','生息','迟霜'][build22.innate(m)]+'</p><p>'+kit.guide+'</p><p>共鸣 · '+m.ult+'</p>':'<p>'+m.skill+'　'+m.basic+'</p><p><b>'+m.ult+'</b>　'+m.result+'</p>';
   const node=mount('<div class="wash16" style="background-image:url('+m.pic+')"></div><div class="top16">'+btn('back','‹ 返回')+'<nav>'+groups.map((n,i)=>btn('group/'+i,n,i===group)).join('')+'</nav></div><div class="spell16"><button class="soulart16" data-act="flash" aria-label="预览绝技"><img src="'+m.pic+'" alt="'+m.name+'"></button><div><h2>'+m.name+'</h2>'+spiritInfo+'</div></div><section class="catalog16"><div><label>武魂图鉴　'+myths.all.length+'</label><input maxlength="12" type="search" placeholder="搜索全部武魂" aria-label="搜索全部武魂"></div><article></article></section><div class="foot16"><span>'+btn('flash','▷ 预览')+'　'+(live?'即时战 · 第 4 秒后命中共鸣':'回合战 · '+m.condition)+'</span>'+btn('confirm',pick?'觉醒 · '+m.name:'收起图鉴',true)+'</div>');
   const box=node.querySelector('article'),input=node.querySelector('input');input.value=query;
   function list(){
    const items=myths.all.slice().sort((a,b)=>Number(!!b.canonical)-Number(!!a.canonical)||Number(b.index>=100)-Number(a.index>=100)).filter(m=>query?(m.name+m.ult+m.skill+m.group).includes(query):m.family===group);
    box.innerHTML=items.map(a=>btn('soul/'+a.id,art(a.pic,a.name,''),m===a)).join('')||'<small>未找到，换一个字试试</small>';
    box.querySelector('.selected')?.scrollIntoView({block:'nearest'})
   }
   input.oninput=()=>{query=input.value.trim();list()};list();
   actions(node,(k,v)=>{
    if(k==='back')return back();
    if(k==='confirm')return pick?pick(current.id):back();
    if(k==='flash')return myths.flash(m,null);
    if(k==='group'){query='';group=+v;current=myths.all.find(a=>a.family===group)}
    if(k==='soul'){current=myths.byId[v];group=current.family}
    const pos=box.scrollTop;draw();if(k==='soul')overlay.querySelector('.catalog16 article').scrollTop=pos
   })
  }
  draw()
 }
 const chapters={
  village:{
   opening:[['village','今天满六岁了。等觉醒礼结束，你就能和阿岚一起参加书院选拔。'],['lan','我娘去采药了。等她回来，我把另一半铃铛送给你。'],['','午后，采药队的车回来了。车上没有阿岚的娘，只有半枚沾着泥的银铃。商人把它锁在车上，说要抵债。']],
   talk:[['lan','他要走了！娘每次迷路，都会在银铃里留条子。你看，铃缝里塞了张纸。'],['me','上面有个箭头！拿到整张图，我们就能去找她。'],['village','我来拦车。你们想查清欠款，还是先赎回铃铛？']],
   choices:['对照日期，指出重复的利息','垫付三枚银铢，拿回银铃'],
   replies:['你在两行账上认出了相同的墨点。商人划去重复的利息，交还银铃。','商人收下钱，把银铃抛给阿岚。她把那张小地图交给了你。'],
   road:'我认得这条路。她在北边的浅滩等救援。跟我进林，别离开我的视线。',
   find:'河滩石头后面传来一声回应。阿岚的娘靠着药篓坐起来，朝你们招手。',last:'娘找着了！你听，两半铃合在一起，才是这个声音。'
  },
  star:{
   opening:[['star','今天满六岁了。觉醒前，帮我数一数桌上的回营牌。'],['me','老陈叔昨天还答应教我骑马。怎么还不回来？'],['','傍晚，一匹空鞍马冲回北哨。马鞍下压着两个字。金叶。']],
   talk:[['star','巡哨的老陈没归队。今晚一封门，外面的人就过不来了。'],['me','我认得这匹马。老陈教我骑过！'],['star','我带人去找。你能替我做件事吗？']],
   choices:['敲响集合钟，请巡林人带路','用三枚银铢请驿站留一匹快马'],
   replies:['钟声唤来了巡林人。他认得马蹄上的白泥，指向林间浅滩。','马夫翻过马鞍，找到了老陈藏在夹层里的路线图。'],
   road:'你牵着马，跟在我身后。它认得回去的路。遇到魂兽我来挡，你只管照亮路标。',
   find:'浅滩传来三声哨响。老陈托着扭伤的脚坐在树下，手里还攥着最后一块回营牌。',last:'这下齐了。明天点名，你来念最后一个名字。'
  },
  hall:{
   opening:[['hall','六岁的孩子排成一列。听到自己的名字，再把手放上觉醒石。'],['','门边的小满忽然跑了。名册上，他那一行被水晕成了墨团。'],['me','小满说过，林里驿站有底册。他准是往那边去了！']],
   talk:[['hall','小满没在册子上，领不到入学的凭证。你是最后一个见到他的人。'],['me','他怕大人不信，跑去林里找给他登记的老师了。'],['hall','那份原单还在林中驿站。你想怎么帮他？']],
   choices:['先把自己的通行牌留给小满','留下证词，申请调取原单'],
   replies:['许执事把你的牌子包进布里，答应等小满回来就交给他。','许执事收下证词，把八枚外出补贴和一张通行条交给你。'],
   road:'我刚收到驿站的求救信。你认得小满，跟紧我。魂兽交给我来对付。',
   find:'你试着喊了一声“小满”，驿站的木门开了一条缝。小满探出头，手里抱着那张完整的名册。',last:'墨迹能洗掉，今天在场的人可都记得你。来，亲手把名字补上。'
  },
  sky:{
   opening:[['sky','每年觉醒礼过后，外院会收两名旁听生。你和阿澈并列第二，要加试一场。'],['','你刚收手，北墙后就传来一声闷响。'],['me','药房塌了！阿澈在喊人！']],
   talk:[['sky','阿澈刚跟大人们一起把受伤的学徒扶出来。你看，他的手还在抖。'],['me','没有备用药了吗？'],['sky','送药的人困在金叶林。我这就去接。加试只剩一刻钟，你想怎么办？']],
   choices:['放弃优先席位，先帮忙包扎','改考辨药，替学徒找出止痛草'],
   replies:['你扶住学徒，阿澈替他扎好绷带。临走时学徒送了你一包药草。','三种药草里，你一眼认出了止痛草。沈教习记下了你的成绩，还给了你路费。'],
   road:'跟我进金叶林接药车。你辨认药篓上的院徽，我护住你们。',
   find:'被藤蔓遮住的药篓上露出半枚院徽。你喊来沈教习，车夫和药箱都安然无恙。',last:'药送到了。明年外院开课，第一堂我想请你讲讲那天是怎么找到药车的。'
  }
 };
 const school=()=>characterOrigins.faction(),chapter=()=>chapters[school().art];
 function scene(lines,acts,heading,place=school().place,image=ink17.land(school().art)+'.webp'){
  return encounter.show(heading,lines,acts,{place,image,letter:true})
 }
 function prologue(){
  const d=state.birth,h=houses[d.house],m=myths.current(),c=chapter(),who=school().art;
  function awakenWith(teacher){
    if(state.childhood.stage)return;
    const go=direct=>{
      state.childhood.stage=1;
      if(teacher)state.rep.school++;else state.rep.wild++;
      addLog((teacher?'在老师引导下':'独自')+'觉醒了'+m.name);
      explore();if(direct&&typeof document.getElementById==='function')opening.approach()
    };
    gameSound.effect('awaken'+m.family);
    scene([[who,m.name+'，先天魂力 '+d.gift+' 级！'], ...c.opening.slice(1)],[
     ['调查 · '+ink17.clues[who][0],()=>go(false)],['直接去找'+school().contact,()=>go(true)]
    ],'初次觉醒','六岁 · '+name(d),m.pic)
  }
  return scene([['',h[4]+'“'+h[5]+'”'],[who,name(d)+'，'+({village:'过了今天的觉醒礼，你和阿岚就能参加书院试炼了。',star:'老陈的回营牌还空着。觉醒完，跟我去北门等他。',hall:'闻声上前，手放在石头上。下一个，轮到你了。',sky:'你和阿澈并列第二。觉醒后再比一场。'})[who]]],[
   ['自己把手放到觉醒石上',()=>awakenWith(false),false,'旷野声望 +1'],
   ['请'+school().contact+'帮我引导',()=>awakenWith(true),false,'学院声望 +1']
  ],'第一章 · '+hooks[lands.indexOf(who)],narrative22.district(d)[0]+' · '+h[0],ink17.land(who)+'.webp')
 }
 function visit(){
  const s=state.childhood;if(!s.stage)return prologue();
  const f=school(),c=chapter();
  const q=ink17.clues[f.art],found=s.found;
  const lines=found?[['me',q[2]],c.talk.at(-1)]:c.talk;
  if(found)lines[1]=[f.art,({village:'把那收据给我。你认得上面的印章吗？',star:'白石子？好。快去找马夫，他认得这条路。',hall:'这是小满那一页！你愿意把它留下吗？',sky:'这正是急用的草药。你还想参加加试吗？'})[f.art]];
  return encounter.show(f.title,lines,c.choices.map((label,i)=>[found&&i?q[3]:label,()=>{
   if(found&&i){state.coins+=f.paths[i].cost;state.rep.school++}
   s.stage=2;characterOrigins.conclude(i)
  },!found&&state.coins<f.paths[i].cost]).concat([['让我再想想',explore]]),{place:f.place})
 }
 function accepted(index){
  const f=school(),c=chapter();
  message=outcome();addLog(message);writeCheckpoint();
  scene([['',message],[f.art,c.road]],[['跟上'+f.contact+'，去金叶林',()=>travelTo('forest')],['先在附近看看',explore]],'北面的路')
 }
 function forest(){
  const f=school();
  const select=i=>{
   const s=state.childhood;if(s.stage>=3)return;
   s.stage=3;s.lesson=i;
   if(i===0)state.herb=true;else state.rep.wild++;
   const msg=i===0?'你把止血草收进药袋，追上了队伍。':'你拨开湿叶，找到两串新鲜的足印。';
   addLog(msg);writeCheckpoint();
   scene([[f.art,bridge22.live()?'跟紧我，看到红线就往旁边闪。我挡住它，你来帮忙。':'我挡住它。你踩亮两处阵眼，别停在红格里。']],[
    ['左路 · 苔角鹿',()=>fight('deer'),false,bridge22.live()?'灵愈 · 生息':'回春印 · 治疗'],['右路 · 灰爪狸',()=>fight('cat'),false,bridge22.live()?'绕后 · 汲血':'影步 · 闪避'],['跟老师去看看地形',explore]
   ],'林间分岔','金叶林','land-1.webp')
  };
  return scene([[f.art,'浅滩就在前头。你帮我找找脚印，我去探路。']],[
   ['帮忙采药 · 带上药草',()=>select(0)],['辨认足迹 · 旷野声望 +1',()=>select(1)],['稍后再出发',explore]
  ],'初入金叶林','前往浅滩','land-1.webp')
 }
 function endHunt(b){
  const c=chapter(),f=school(),beast=beasts[b.id],d=state.birth;
  const skill=bridge22.live()?(b.id==='deer'?'灵愈':'绕后'):beast.skill;
  const days=Math.ceil(Math.max(0,10-ascent.level())/(1+Math.floor((d.stats[3]+d.gift)/5)));
  const lesson=days?'人已平安。先把浮光封在阵中，等你修炼到十级再来吸收。':'你已经十级了。收拢心神，试着引导阵中的浮光。';
  return scene([['',f.contact+'收阵，魂兽伏地。'],['',c.find],[f.art,lesson]],[
   [(days?'修炼 '+days+' 天，':'')+'吸收第一魂环 · '+skill,()=>{
    if(!pendingReward||state.ring)return;
    if(days){advance(days);addLog('随'+f.contact+'修行 '+days+' 天，魂力升至十级。')}
    state.ring=b.id;ascent.init().steps=0;pendingReward=null;state.childhood.stage=4;
    addLog(c.find+' 获得'+skill);writeCheckpoint();
    scene([[f.art,'我陪你回去试试木人。通过试炼，就能申请推荐信。']],[
     [bridge22.live()?'搭配魂技，再回家':'点亮魂技树 · 2 点',()=>bridge22.live()?build22.open(()=>travelTo('village')):branches.open(()=>travelTo('village'))],['返回'+f.place,()=>travelTo('village')],['留在林里',explore]
    ],beast.ring+' · '+skill,'金叶林','land-1.webp')
   },false,bridge22.live()?(b.id==='deer'?'解锁灵愈战法与生息被动':'解锁绕后战法与汲血被动'):beast.note]
  ],'浅滩的回音','金叶林','land-1.webp')
 }
 function outcome(){
  const i=school().paths.findIndex(p=>p.result===state.flags.debut);
  if(i===1&&state.childhood?.found)return ({village:'商人瞥见收据，松开了手。铃中是一张去浅滩的地图。',star:'马夫指着镫上的白泥，牵来一匹快马。马钱他免了。',hall:'许执事拼回纸角，把小满的凭证和八枚路费放进信封。',sky:'你认出了金线草。沈教习给了你九枚路费，叫你带路。'})[school().art];
  return chapter().replies[i]||''
 }
 const visits={
  village:['阿岚的娘','半幅药道图','娘醒来才说，纸条上的箭头还有下半截。退潮时，她在河床上见过一排小脚印。','她拿炭笔补完了那张图。河床旁的工棚里，十几个孩子正把废木板拼成过河的跳板。','沿药道下滩，替孩子们作证','带药农们去验收那座跳桥'],
  hall:['小满','两份名册','我抄底册时发现一个怪事。昨天刚登记的名字，去年就领过修路钱。','小满把底册浸在清水里。纸背浮出另一排名字，全是没能入学的孩子。','对照纸背的姓名，去找落榜的孩子','请执事公开两份名册'],
  star:['老陈','一枚旧马印','你认得我这匹马吧？它怕水。可上回一到退潮，它自己就往河中央跑。','你把缰绳放松。马绕过浅水，在石缝边停下。白石上有老陈失踪那晚刻下的巡哨记号。','循着巡哨记号，记录退潮时辰','请老陈带队查验界碑'],
  sky:['阿澈','药箱上的封条','药房的账我查过了。每回发药都记成修路。那天救咱们的药也算在里面。','药箱有两层封条。下层写着赈药，上层写着修路。阿澈攥着名单，怕下个月没人再来送药。','先找病人作证，替药房求情','把两层封条都交给院长']
 };
 function returnHome(){
  const art=school().art,person=visits[art],s=state.childhood;
  const pick=i=>{
   if(s.promise!==undefined||state.node!=='letter')return;
   s.promise=i;
   const benefit=i?'灵髓 +2 · 学院声望 +1':'第二章可与'+person[0]+'一起查账';
   if(i){state.front.essence+=2;state.rep.school++}
   addLog(person[0]+' · '+benefit);writeCheckpoint();playEvent('main')
  };
  const intro={village:'阿岚扶着娘走进院子。两半银铃终于扣在一起。',star:'老陈一瘸一拐走来，把最后一块回营牌挂回墙上。',hall:'小满把新凭证举得高高的，上面墨迹还没有干。',sky:'阿澈放下刚救回的药箱，把最上面一张封条递给你。'};
  return scene([['',intro[art]],[art==='village'?'lan':person[0],person[2]]],[
   ['留下'+person[1],()=>pick(0),false,'第二章多一条查证路线'],
   ['托老师转交书院',()=>pick(1),false,'灵髓 +2 · 学院声望 +1']
  ],'试炼之后 · '+person[1])
 }
 function witness(ship){
  const f=school().art,v=visits[f],s=state.childhood;
  if(s.promise!==0||state.node!==(ship?'shipStart':'ledger'))return;
  const wrap=i=>{
   if(s.promise!==0||state.node!==(ship?'shipStart':'ledger'))return;
   s.promise=i+2;
   const key=ship?'shipGuest':({village:'prints',star:'prints',hall:'copy',sky:'copy'})[f];
   state.node=ship?(i?'shipWitness':key):'council';state.rank++;
   if(ship){if(i)state.flags.ink=true;else state.flags.chart=true}
   else state.flags.evidence=i?({star:'map',village:'map',hall:'book',sky:'copy'})[f]:({star:'tide',village:'witness',hall:'witness',sky:'witness'})[f];
   const reward=award(i?{clue:2,school:1}:{friend:ship?'yin':key==='prints'?'lu':'qiu',clue:1});
   addLog(v[0]+' · '+v[1]+'｜'+reward.join(' · '));writeCheckpoint();
   const where=regionNames[sceneWhere(scenes[state.node])];
   scene([['',ship?(i?'殷渡带来了验船人。他愿意替失踪的船主作证。':'殷渡替你扶住舱门。木屑里有个人轻轻打了个喷嚏。'):i?'书院接下证物，第一次同意让孩子们出席议事。':key==='prints'?'巡山的鹿七愿意带你们去书院作证。':'抄书人秋白收好了名单，答应陪你去见院长。']],[
    ['前往'+where,()=>follow('main')],['先在附近看看',explore]
   ],reward.filter(Boolean).join(' · '),regionNames[state.zone],ship?'field-crossing.webp':ink17.land(key==='prints'?'forest':'sky')+'.webp')
  };
  const label=ship?'拿着'+v[1]+'去问船主殷渡。他认出角落的月牙印。这是失踪船主留下的记号，半夜有人在这艘船上点过灯。':v[3];
  return scene([['',label]],[
   [ship?'和殷渡下舱寻人':v[4],()=>wrap(0),false,'结识'+(ship?'殷渡':['star','village'].includes(f)?'鹿七':'秋白')+' · 线索 +1'],
   [ship?'请殷渡找验船人':v[5],()=>wrap(1),false,'线索 +2 · 学院声望 +1'],
   ['收起证物',()=>playEvent('main')]
  ],v[1],regionNames[state.zone],ship?'field-crossing.webp':ink17.land(f)+'.webp')
 }
 return {name,rename,returnHome,witness,visits,outcome,create,book,valid,seed,prologue,visit,forest,endHunt,accepted,model,face,picture,factor,label,phase}
})();
