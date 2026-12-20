'use strict';
// Choices always refer back to the original state transition. Reading and replay are inert.
const encounter=(()=>{
 const people={hall:'许执事',village:'纪师',sky:'沈教习',star:'戚队正',lan:'阿岚',yin:'殷渡',qiu:'秋白',lu:'鹿七'};
 const intro={
  village:[['village','听见车轮底下的响声了吗？阿岚把我那根拐杖塞进去了。'],['lan','你别拔！他们要把我娘留下的半枚银铃拉走。'],['me','可你昨天不是把钱还清了吗？'],['lan','他说还差三枚银铢。你看，这两行利息，连墨点都一样。']],
  hall:[['hall','把名字签这里。今天来觉醒的孩子，齐了。'],['me','等等。窗边那个孩子也上过台，怎么没写他？'],['','窗外的孩子捏着通行牌，朝你拼命摇头。'],['hall','你若执意翻原单，得先把自己的名字留下。想清楚了？']],
  star:[['star','站住。哨册上只有你的名字，你背上那个人不能进。'],['me','他替我守了一夜。换岗时还好好的，怎么就没他了？'],['star','归队只剩一个名额。你要是肯担保，我就把两个名字写在一行。'],['star','药钱三枚银铢，得你自己出。门要关了，想好了吗？']],
  sky:[['sky','复试还剩最后一个席位。你对面的人已经点了头。'],['me','他刚把人从器具房里拖出来，连杯水都端不稳。'],['','墙根下，受伤的学徒拉住你的衣摆，又把手缩了回去。'],['sky','救人，我帮你请假，名额可留不住。若要现在开考，就上台。']]
 };
 const after={
  shelter:['hall','通行牌留下。你带他走吧，出了这扇门我可护不住你们。'],
  witness:['hall','原单在这儿。八枚银铢是分殿补贴。往后谁来查，都能查到你。'],
  escort:['star','把他放到火盆旁。名额我给他了。这包草药，他说一定要留给你。'],
  pledge:['star','三枚银铢收好了。来，挤一挤，两个人的名字总能写下。'],
  aid:['sky','学徒醒了。他托我把这包药给你。今天的席位已经给了别人。'],
  duel:['sky','这一场你赢得干净。拿好推荐信和九枚路费，放榜后再去看看他吧。'],
  ledger:['lan','是他多算了一天！铃铛拿回来了。走吧，这一趟我陪你。'],
  pay:['lan','铃铛我收下了，欠条留给你。下次见面，我会把三枚银铢还上。']
 };
 const chapters={
  letter:[['lan','别急着把推荐信折起来。你再数数，上面有几栏？'],['me','只有一栏……那你怎么办？'],['','阿岚掰开银铃，把半枚扣在你掌心。'],['lan','分开走也没事。哪天听见另一半响，你就知道是我了。']],
  dock:[['yin','低头。再低一点。看见船底钉着的木牌了吗？'],['me','一块一个名字。修路的钱，都是这些人领的？'],['yin','我爹挪的钱。官道早断了，没这条船，两岸的人连米都吃不上。'],['yin','我叫殷渡。要告他，我给你带路。']],
  prints:[['me','走五步就断一截。难道有人偷走了半条路？'],['lu','往下看。你踩到它了。'],['','背竹篓的少年拨开淤泥，一排石头伸向深水。'],['lu','叫我鹿七。路铺在河床上，退潮才走得通。你等不等？']],
  copy:[['qiu','把这页账举到窗边。瞧，纸背还有一行字。'],['me','修路、赈灾……同一笔银子，花了两次？'],['qiu','照章办，今晚就得停船。给我三天，我能把救过的人找齐。']]
 };
 const hello=['你来得正好！帮我听听，这半枚铃是不是比昨天响了些？','上船前先说好，别在船舷上摇铃。我总以为有人落水。','借书要还。地图倒可以送你，南边那条岔路是我昨天才添的。','先把鞋底的泥刮干净。别把外头的种子带进林子。'];
 const tales=[
  [['me','你怎么总把队牌藏在袖子里？'],['lan','上回阿满问我，替补的名字是不是写在背面。'],['lan','我翻过来给他看……背面什么都没有。下次我想带他们一起上场。']],
  [['me','天都黑了，你怎么还不解缆？'],['yin','看对岸，学堂最后一盏灯还亮着。'],['yin','有个学生每天跑着来追船。我晚走一刻，他就能多听完一道题。']],
  [['me','你把这些名字抄两遍做什么？'],['qiu','一份交给院里，一份贴到门外。'],['qiu','落选的人也该知道，挤掉自己的人到底考了几分。']],
  [['me','这串小脚印怎么走到石墙就没了？'],['lu','它在找路。去年这儿还是片林子。'],['lu','等我把山口摸清楚，再把这些小家伙一只只领过去。']]
 ];
 const places={village:'land-0',crossing:'field-crossing',notting:'land-3',forest:'land-1',cupCity:'land-7',gorge:'gorge'};
 function background(){return (state.zone==='village'&&state.birth&&state.node==='dawn'?ink17.land(state.birth.faction):places[state.zone]||'vista-village')+'.webp'}
 function name(id){return id==='me'?birth16.name()+' · 你':people[id]||id||'旁白'}
 function portrait(id){
  if(id==='me')return birth16.picture();
  if(Object.hasOwn(ink17.portraits,id))return 'ink-'+ink17.portraits[id]+'.webp';
  if(frontier.ids.includes(id))return 'actor-'+id+'.webp';
  if(people[id])return 'cast-'+id+'.webp';
  return typeof chronicle23!=='undefined'?chronicle23.portrait(id):''
 }
 function split(who,source){
  const out=[];
  for(const row of String(source).split(/\n+/)){
   let pending=row.trim().replace(/^「(.*)」$/,'$1');
   while(pending){
    let n=pending.length;
    if(n>34){
     const part=pending.slice(0,34),ends=[...part.matchAll(/[。？！…，、」；]/g)];
     n=(ends.at(-1)?.index??-1)+1;
     if(n<10)n=32;
     if(pending[n]==='」')n++;
    }
    out.push([who,pending.slice(0,n)]);pending=pending.slice(n).trim();
   }
  }
  return out
 }
 function narrate(text){
  const lines=[];let id='';
  for(const part of text.split(/(「[^」]+」)/g)){
   if(!part.trim())continue;
   if(part.startsWith('「'))lines.push(...split(id,part));
   else{
    const match=Object.keys(people).filter(k=>part.includes(people[k])).sort((a,b)=>part.lastIndexOf(people[b])-part.lastIndexOf(people[a]))[0];
    id=match||'';lines.push(...split('',part))
   }
  }
  return lines
 }
 function show(title,script,options,opt={}){
  const lines=script.flatMap(([id,s])=>split(id,s));
  if(!lines.length)return false;
  const field=!opt.letter&&mode==='explore'&&opening.active()&&!viewingMap;
  mode=opt.league?'league':'dialog';
  if(typeof document.getElementById!=='function'){
   prompt(title,lines.map(p=>p[1]).join('\n'),options);return true
  }
  const back=opt.snapshot||(!field&&!opt.image&&document.getElementById('valley'))||(!opt.image&&field&&document.querySelector('#fieldCanvas')?.dataset.drawnZone===state.zone&&document.querySelector('#fieldCanvas'));
  const root=document.createElement('section');root.className='talk15';
  root.innerHTML='<canvas class="place15"></canvas><div class="shade15"></div><div class="topic15"><span></span><b></b></div><div class="tools15"><button>回看</button><button>跳过对白</button></div><div class="bust15"><img alt=""></div><button class="line15" aria-label="下一句"><b></b><span aria-live="polite"></span><small></small></button><div class="answers15" hidden></div><section class="record15" hidden><div><h3>对话回顾</h3><button>返回对话</button></div><article></article></section>';
  const get=s=>root.querySelector(s);
  const landscape=get('canvas'),next=get('.line15'),pic=get('img'),text=get('.line15 span'),counter=get('.line15 small'),answers=get('.answers15'),history=get('.record15'),list=get('.record15 article'),skip=get('.tools15 button:last-child');
  if(back&&back.width){landscape.width=back.width;landscape.height=back.height;landscape.getContext('2d').drawImage(back,0,0)}
  else landscape.hidden=true;
  root.style.backgroundImage='url("'+(opt.image||background())+'")';
  get('.topic15 b').textContent=title;
  get('.topic15 span').textContent=opt.place&&opt.place!==title?opt.place:'';
  syncMode();overlay.hidden=false;overlay.replaceChildren(root);overlay.scrollTop=0;
  gameSound.scene('explore');
  let page=0,shown=0,timer=0,busy=false;
  const current=()=>lines[page][1],last=()=>page===lines.length-1;
  function finish(){
   clearTimeout(timer);shown=current().length;text.textContent=current();
   counter.textContent=last()?'请选择回应':(page+1)+' / '+lines.length+'　继续 ◆';
   if(last()){
    answers.hidden=false;skip.hidden=true;root.classList.add('choice15');
    next.setAttribute('aria-label','本句已读');
   }
  }
  function read(instant=false){
   clearTimeout(timer);const [id]=lines[page],src=portrait(id);
   get('.line15 b').textContent=name(id);
   root.dataset.side=id==='me'?'right':'left';
   root.dataset.id=id;root.dataset.young=String(birth16.phase()<2);root.dataset.photo=src.startsWith('cast-')?'round':src?'full':'none';
   pic.hidden=!src;if(src&&pic.getAttribute('src')!==src){pic.src=src;get('.bust15').animate?.([{opacity:.55},{opacity:1}],{duration:240})}
   if(typeof appearance22!=="undefined")appearance22.portrait(pic,id);
   counter.textContent=(page+1)+' / '+lines.length+'　点按显示全句';
   shown=0;
   if(instant||!bridge22.reading()||matchMedia('(prefers-reduced-motion:reduce)').matches)return finish();
   text.textContent='';
   const reveal=()=>{
    if(!root.isConnected||busy)return;
    if(shown>=current().length)return finish();
    text.textContent=current().slice(0,++shown);
    timer=setTimeout(reveal,24);
   };
   reveal()
  }
  function advance(){
   if(!root.isConnected||busy||!history.hidden)return;
   if(shown<current().length)return finish();
   if(!last()){page++;read()}
  }
  root.onclick=e=>{if(!e.target.closest('button,.answers15,.record15'))advance()};
  next.onclick=advance;
  skip.onclick=()=>{page=lines.length-1;read(true)};
  get('.tools15 button').onclick=()=>{
   finish();list.replaceChildren();
   lines.slice(0,page+1).forEach(([id,t])=>{
    const p=document.createElement('p'),b=document.createElement('b');
    b.textContent=name(id);p.append(b,document.createTextNode(t));list.append(p)
   });
   history.hidden=false;list.scrollTop=list.scrollHeight
  };
  get('.record15 button').onclick=()=>{history.hidden=true};
  options.forEach(([label,run,disabled,desc])=>{
   const b=document.createElement('button');b.textContent=label;b.disabled=!!disabled;b.setAttribute('aria-label',label);
   if(desc&&typeof desc==='string'){const hint=document.createElement('small');hint.textContent=desc;b.append(hint)}
   b.onclick=()=>{if(!busy&&!answers.hidden&&history.hidden&&!b.disabled&&root.isConnected){
    busy=true;clearTimeout(timer);run()
   }};
   answers.append(b)
  });
  read();return true
 }
 function meetAt(i,met=false){
  const id=frontier.ids[i],r=ascent.init().allies[i],opts=[];
  const snapshot=typeof document.getElementById==='function'&&(document.querySelector('#valley')||document.querySelector('.place15'));
  const details={place:'江湖偶遇',snapshot:snapshot&&!snapshot.hidden?snapshot:null};
  const title=name(id)+(invited(id)?' · 信赖 '+affinity(id)+'/4':'');
  if(years.init().wounds[i]>state.day)return show(title,[[id,'我还得出去养几天伤。回来咱们再聚。']],[['告辞',roam.open]],details);
  if(!invited(id))opts.push(['互通姓名',()=>{meet(id);writeCheckpoint();meetAt(i,true)}]);
  else if(r!==2)opts.push([state.partner===id?'暂时分别':'邀请同行',()=>{state.partner=state.partner===id?null:id;writeCheckpoint();roam.open()}]);
  if(r!==2)opts.push(['问问近况',()=>show(title,tales[i],[['再聊两句',()=>meetAt(i)],['告辞',roam.open]],details)]);
  opts.push([r===2?'约战和解':'心愿与约定',()=>realm.friend(id)],['告辞',roam.open]);
  const names=[['me','我叫'+birth16.name()+'。你呢？'],[id,['阿岚。听见铃响，叫我就好。','殷渡，摆渡的渡。下次过河记得报我的名字。','秋白。秋天的秋，白纸的白。对了，你会看地图吗？','鹿七，排行第七。林子里认脚印，比记名字管用。'][i]]];
  return show(title,met?names:[[id,greeting(i)]],opts,details)
 }
 function greeting(i){
  const id=frontier.ids[i],ally=ascent.init().allies[i];
  if(ally===2)return '还想说什么？上次你做的事，我没忘。要谈，到擂台上谈。';
  if(ally===3)return '上回输得心服口服。一起走一程？';
  if(ally===1)return ['给你留了个位置。这回可别坐在台下。','这回轮到我等你了。上船吧。','给你抄了一份。翻到最后，那里有你的名字。','山口的路通了。带你去看看？'][i];
  if(state.partner===id)return ['铃声还听得见吗？我就在你身后。','我去问问渡口还剩几条船。','前面的路我认得。跟紧些。','别出声。你听，草里有什么？'][i];
  return hello[i]
 }
 function dialog(title,body,options,v={}){
  v=v||{};const art=v.art||'',opts={place:v.place},f=characterOrigins.faction();
  if(v.speaker&&f&&intro[art]){
   const decisions=options.map((o,i)=>f.paths[i]?.cost?[...o.slice(0,3),'需 '+f.paths[i].cost+' 银铢　现有 '+state.coins]:o);
   return show(title,intro[art],decisions,{...opts,image:'vista-'+art+'.webp'})
  }
  if(title==='开局结果'&&after[state.flags.debut]&&f)
   return show(f.title,[after[state.flags.debut]],options,{...opts,image:'vista-'+art+'.webp'});
  if(v.scene){
   let lines;
   if(v.resolved){
    const parts=body.split('\n');
    const feedback=parts.slice(1).join('　');
    lines=narrate(feedback&&feedback.length<=34?feedback:body);
    if(v.scene==='letter')lines.unshift(['lan',['到了书院给我写信。记得，别只写个好字。','我替你把路记下来。你想来时，我去接你。','钥匙系紧点。林子里的松鼠最爱叼亮东西。','听说潮生港的水是咸的。替我尝一口！'][v.choice]]);
   }else if(v.scene==='ledger')lines=[['',body.split('\n')[0]],['me','白沙镇？有人拿村里孩子的名字领了工钱，可这条路根本没修。'],['me','得先找到是谁领的钱，或者……找到这条路。']];
   else if(v.scene==='council')lines=[['',body.split('\n')[0]],['院长','把队牌拿去吧。只要你肯签字，这支调查队就归你带。'],['台下的声音','慢着！谁拿了这牌子，谁就得找回那辆失踪的药车！']];
   else lines=chapters[v.scene]||narrate(body);
   if(v.scene==='letter'&&!v.resolved&&state.childhood&&f?.art!=='village'){
    const joined={hall:'小满领到了凭证，陪他来道谢的药农姐姐叫阿岚。',star:'老陈把最后一块回营牌挂回墙上。他身旁的采药人叫阿岚，正要去书院。',sky:'阿澈把药还给了赶车人，又领来一位帮忙送药的姑娘。她叫阿岚。'};
    lines=[['',joined[f.art]], [f.art,'木人试炼过关。这封推荐信只能填一个人，你想清楚了再落笔。'],['lan','我也想入学。要不我们把这对铃分了？路上走散了，听到铃就知道是自己人。']]
   }
   return show(title,lines,options,opts)
  }
  if(art.startsWith('friend')){
   const id=art.slice(6),i=frontier.ids.indexOf(id);
   if(i>=0){
    const lines=[[id,greeting(i)]];
    if(title.includes('信赖')){
     if(!ascent.init().allies[i])lines.push(['',body]);
     else if(!body.startsWith('「'))lines.push(['',body]);
    }else lines.push(['',body]);
   return show(title,lines,options,opts)
   }
  }
  if(/^campus[0-7]$/.test(art))return show(title,narrate(body),options,{...opts,image:art+'.webp'});
  const id=Object.keys(people).find(k=>people[k]===title);
  if(id||title.endsWith('的试炼'))return show(title,[[id||f?.art||'village',body]],options,{place:f?.place||regionNames[state.zone]});
  if(/^(浅水滩 · |林下 · |断绳|雾里三声铃|药车出峡|第四章完 · 药铃归村|离魂草|古殿密门|夜市竞拍|山中高人|残卷辨真|护送药师)/.test(title))return show(title,narrate(body),options,opts);
  return false
 }
 function pane(title,body,options,image,style){
  const friend=frontier.ids.find(id=>image==='actor-'+id+'.webp');
  if(friend&&style==='portrait')return show(title,[[friend,greeting(frontier.ids.indexOf(friend))],...narrate(body)],options);
  if(style.startsWith('correspondence-')){
   const who=frontier.ids.find(k=>body.startsWith(name(k)));
   const requests=[
    ['报信人','快来！火已经烧到库房了。里头还有人，账房也快保不住了！'],
    [who,'我想离校。师父说，今天要是走了，这辈子都别再进这个门。'],
    [who,body.replace(/^[^也]+也盯上了/,'我也看中了')+'你愿不愿意让给我？'],
    [who,'这包药是我特意留下来的。你帮我的那回，我一直记着。'],
    [who,'又要我打头阵吗？我行李都收拾好了。这次你另找人吧。'],
    ['弟子','家里过冬的钱还没凑齐。我想请辞下山，又不敢当面告诉您。'],
    ['掌柜','有人正挨家买断盐货，再等两天就要涨价了。咱家的盐怎么卖？'],
    [who,'连赢六场了！擂主说下一场留了个好位置给你。来不来？']
   ];
   const k=Number(style.slice(-1));
   return show(title,[requests[k]||['',body]],options,{image,letter:true,place:'来信'})
  }
  if(title==='一船十七人')return show(title,[['','船夫把一只沉甸甸的钱袋塞进你手里。'],['船夫','三十枚。烧了名单，船底那十七个逃兵就能回家。'],['lan','等等，船尾那个人……我认得他的耳坠。'],['lan','就是他把我弟弟掳走的。你别让他们开船！']],options,{image,place:'镜湖桥'});
  if(title==='行路见闻'&&body.includes('十七个指印'))return show('阿岚的密信',[['lan','他们说今晚最后一班船没人坐。那你看看这封信。'],['','薄纸翻过来，背面密密麻麻，印着十七个指印。'],['lan','下个逢八日之前，到镜湖桥来。别让船夫瞧见信。']],options,{image});
  if(/^(镜湖桥|灯船归来|最后一班船|桥下灯火)$| · (初逢|故人归来)$/.test(title)||title==='行路见闻'&&body.includes('「'))
   return show(title,narrate(body),options,{image});
  return false
 }
 function league(title,body,choices,place){
  const images={hall:'vista-hall',forest:'field-forest',notting:'notting'};
  return show(title,narrate(body),choices,{league:true,image:(images[place]||'arena')+'.webp',place:'魂师大赛'})
 }
 return {show,dialog,pane,meetAt,league,split}
})();
