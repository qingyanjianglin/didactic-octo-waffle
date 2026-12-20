'use strict';
/* Local maps, the river-lamp pilgrimage and a small personal retreat. All inventory
 * changes belong to the current player; legacy saves allocate these fields lazily. */
const explore22=(()=>{
 const districts=['village','forest','notting','gorge','crossing','cupCity'];
 const scenes22=['land-0','land-1','land-3','field-gorge','field-crossing','land-7'];
 const people=[
   ['姜药师','晒药场','这两天没人来领药。我去打听，你替我守摊？','守摊，和他一起分药','露水没干，药包都到了。姜药师塞给你两份新采的花。','野桂','wild'],
   ['小砚','鹿径','那个篮子卡在两棵树之间了。能陪我去捡吗？','绕过兽径，去捡篮子','幼鹿悄悄从身边经过。小砚把篮里的松果分了一半给你。','松子','wild'],
   ['余先生','抄书房','我收了半屋旧书。你会补书脊吗？','帮忙穿好书线','一排旧书重新上了架。余先生把余下的纸送给你。','竹纸','school'],
   ['辛九','哨棚','上一场风把灯罩刮破了。借我一双手？','扶住灯杆，等他换罩','灯光落在峭壁上，归家的药队终于看清了路。','云母','port'],
   ['胡船主','埠头','鱼干收了，最后一篓还在船上。帮我把绳头递过来。','接过绳子，搭手收船','木篮稳稳靠岸。他提起两包海盐，叫你带回去做菜。','海盐','port'],
   ['陈叔','候场棚','看台上最后一个孩子还没走。陪我喊一声他家人的名字吧。','带他找家人','孩子扑进母亲怀里。她留下两段彩绫作谢礼。','彩绫','school']
 ];
 const fragments=[
   ['一扇窗','破窗纸上画着一只小船，船头挂着铃。'],
   ['一双角','鹿角下压着木片，刻有水灯的尺寸。'],
   ['一行字','旧书末页写着，涨潮前，把灯放在桥的上游。'],
   ['一簇火','石壁上的烟痕刚好描出一盏灯的轮廓。'],
   ['一根线','断掉的缆绳里藏着灯芯，竟然还很干燥。'],
   ['一片瓦','看台边的瓦片下，压着最后一张图。']
 ];
 const motifs=['叶','羽','月','云','水','花'];
 const goods=people.map(p=>p[5]);
 const num=(x,m=1e7)=>Number.isSafeInteger(x)&&x>=0&&x<=m;
 const vector=(a,n,max)=>Array.isArray(a)&&a.length===n&&a.every(x=>num(x,max));
 const materials=(p=state)=>getData(p).bag;
 const init=()=>getData(state);
 const getData=p=>p.explore22??=( {
   bag:[0,0,0,0,0,0],visited:0,solved:0,choices:[0,0,0,0,0,0],harvest:[0,0,0,0,0,0],crop:0,cropType:0,
   decor:0,ending:0,brewDay:0,echoDay:0
 });
 const valid=d=>!!d&&typeof d==='object'&&!Array.isArray(d)&&vector(d.bag,6,99)&&num(d.visited,63)&&num(d.solved,63)
    &&vector(d.choices,6,2)&&vector(d.harvest,6,1e7)&&num(d.crop)&&num(d.cropType,5)
    &&num(d.decor,7)&&num(d.ending,2)&&(!d.ending||d.solved===63)&&num(d.brewDay)&&num(d.echoDay)&&(d.bird===undefined||num(d.bird,3));
 const index=()=>Math.max(0,districts.indexOf(state.zone));
 const art=z=>scenes22[districts.indexOf(z)]||'land-0';
 const dayNames=['清晨','正午','黄昏','子夜'];
 const count=mask=>mask.toString(2).replace(/0/g,'').length;
 const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const phase=()=>frontier.data().time;
 const markDay=()=>state.day+' 日 · '+dayNames[phase()]+' · '+frontier.weather();
 const stash=(i,n)=>{const b=init().bag,v=Math.min(99-b[i],n);b[i]+=v;return v};
 function checkpoint(m){message=m;addLog(m);writeCheckpoint();gameSound.effect('find')}
 function story(title,line,acts,artwork='interior-5'){
   return encounter.show(title,[['',line]],acts,{place:regionNames[state.zone],letter:true,image:artwork+'.webp'});
 }
 const backFn=back=>typeof back==='function'?back:explore;
 const returnAction=back=>['返回',backFn(back)];
 function receipt(m,back,artwork){
   checkpoint(m);
   story('已经收好',m,[['继续',backFn(back)],['回到当地',explore]],artwork);
 }
 function showPage(title,copy,bg,style){
    mode='dialog';syncMode();overlay.hidden=false;gameSound.scene('explore');
    const root=document.createElement('section');
    root.className='exc22 '+style;root.style.setProperty('--land22','url('+bg+'.webp)');
    root.innerHTML='<div class="excHead"><h2></h2><small></small><div></div></div><div class="excPlay"></div><div class="excFoot"></div>';
    root.querySelector('h2').textContent=title;
    root.querySelector('small').textContent=copy;
    overlay.replaceChildren(root);overlay.scrollTop=0;
    return [root,root.querySelector('.excPlay'),root.querySelector('.excFoot'),root.querySelector('.excHead div')];
 }
 function btn(to,text,fn,disabled=false,sub='',css=''){
    const b=document.createElement('button');b.className=css;b.type='button';b.textContent=text;b.disabled=disabled;
    if(sub){const sm=document.createElement('small');sm.textContent=sub;b.append(sm)}
    b.onclick=()=>{if(b.isConnected&&!b.disabled)fn()};to.append(b);return b;
 }
 function signpost(node,x,y,label,detail,fn){const b=btn(node,label,fn,false,detail,'houseMark');b.style.left=x+'%';b.style.top=y+'%';return b}
 function walkable(z,x,y){
   if(x<1||x>18||y<2||y>10)return false;
   if(z==='forest')return x>=3&&x<=16&&(x!==12||y===6);
   if(z==='crossing')return x>=3&&x<=15&&!(x===3&&y===2);
   if(z==='gorge')return x>=3&&x<=16&&!(x<=5&&y<3)&&!(x>=15&&y>9);
   if(z==='village')return x>=2&&x<=17&&y>=3&&!(x<=3&&y>=9);
   return x>=2&&x<=17&&!(x<4&&y<4)&&!(x>15&&y>8);
 }
 // Paths are in 20 x 12 ground coordinates, so marker activation and collision share one grid.
 const coordinates=[
   [[9,4],[5,7],[13,7],[15,4]],
   [[9,3],[5,6],[14,4],[10,8]],
   [[6,8],[5,4],[14,8],[14,4]],
   [[4,8],[15,8],[5,5],[9,3],[15,3]],
   [[5,8],[5,4],[14,8],[14,4]],
   [[5,8],[14,4],[11,6],[6,4]]
 ];
 const daily=[
  [[7,6],[6,4],[8,8],[12,4]],[[7,7],[5,4],[14,7],[7,5]],[[7,6],[11,4],[12,8],[5,6]],
  [[7,7],[11,5],[12,8],[4,4]],[[8,8],[12,4],[7,5],[14,6]],[[8,6],[12,8],[12,4],[5,6]]
 ];
 const position=(x,y)=>[(x+.5)*50,(y+.5)*560/12];
 
 function nodes(z){
  const k=districts.indexOf(z),d=init(),when=phase();
  const points=maps[z].points.map((site,j)=>{
    const [x,y]=coordinates[k][j],id='site-'+site.id;
    return {x,y,id,label:site.name,skin:'post',act:()=>{
       if(site.id==='0'&&state.node&&mainRegion()===z)return follow();
       if(site.id==='2'&&z==='village')return questsMenu();
       if(z==='notting'&&site.id==='2')return years.school();
       if(z==='crossing'&&site.id==='3')return outing();
       if(z==='cupCity'&&site.id==='1')return years.age()<12?years.school():championship.enter();
       if(z==='cupCity'&&site.id==='3')return outing();
       visit(site.id)
    }};
  });
  const [x,y]=daily[k][when],hidden=[[11,6],[9,6],[9,6],[9,8],[10,6],[8,8]][k];
  if(d.choices[k]&&when===3){points.push({id:'vigil',x,y,label:'夜灯',skin:'fire',act:()=>lamp(k)})}
  else points.push({id:'caretaker',x,y,label:people[k][0],person:8+(k%4),act:()=>greet(k)});
  if(realm.eventName()!=='已探索')points.push({id:'hidden',x:hidden[0],y:hidden[1],label:realm.eventName(),skin:'fire',act:realm.expedition});
  const [sx,sy]=[[15,8],[15,7],[10,4],[13,6],[10,4],[14,8]][k];
  if(d.harvest[k]<=state.day)points.push({id:'local',x:sx,y:sy,label:goods[k],skin:'goods',act:()=>collect(k)});
  return points;
 }
 function collect(k){
  const d=init();if(d.harvest[k]>state.day)return explore();
  if(d.bag[k]===99)return market();
  const gain=stash(k,(frontier.weather()==='山雨'&&k<2?2:1)+(d.choices[k]===1?1:0)+(d.bird===2?1:0));
  d.harvest[k]=state.day+2;
  const note=goods[k]+' × '+gain+' 已放入行囊';
  checkpoint(note);explore();toast(note);
 }
 function toast(text){
  const el=document.querySelector('#openingField .excNotice');
  if(!el)return;
  el.hidden=false;el.textContent=text;clearTimeout(el.timer);el.timer=setTimeout(()=>{el.hidden=true},2200);
 }
 function greet(k){
  const d=init(),[who,where,line,help,thanks,item,repute]=people[k],back=explore;
  if(d.choices[k])return story(who, d.choices[k]===1?
    '上次多亏有你。往后在这里找'+item+'，我替你多留一份。':'下次再来做生意，我给你留着进货价。',[
      ['问起河灯',()=>lamp(k)],['逛集市',()=>market()],returnAction(back)
    ],art(state.zone));
  const finish=v=>{
   if(d.choices[k])return back();
   d.choices[k]=v;let text;
   if(v===1){
    frontier.clock();state.rep[repute]+=1;const n=stash(k,2);
    text=thanks+' '+schools[repute]+'声望 +1，'+item+' +'+n+'。'
   }else{
    state.coins+=5;text=who+'付清跑腿费。银铢 +5，从此在此买本地物产少花 1 银铢。'
   }
   checkpoint(text);story(who,text,[['打听河灯的事',()=>lamp(k)],['再会',back]],art(state.zone))
  };
  story(who+' · '+where,line,[[help+' · 一时辰',()=>finish(1)],['去找帮手 · 领跑腿费',()=>finish(2)],['稍后再来',back]],art(state.zone));
 }
 function lamp(k){
  const d=init(),done=d.solved&(1<<k);
  story(people[k][0],done?fragments[k][1]:'河灯匠走遍六地，每处都留了道灯谜。记住灯亮的先后次序，再照样点一遍。',[
    [done?'打开河灯手记':'试解灯谜',()=>outing()],['告辞',explore]
  ],art(state.zone))
 }
 function solution(k){
    const seed=ascent.init().cleared.seed||17;
    let a=(seed+53*k+17)>>>0;
    const draw=()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a>>>16};
    const out=[];
    for(let i=0;i<3+Math.floor(k/2);i++){
      let next=draw()%6;if(out.at(-1)===next)next=(next+1)%6;out.push(next)
    }
    return out;
 }
 function puzzle(back){
    const k=index(),d=init(),key=1<<k;if(d.solved&key)return outing(back);
    const order=solution(k),[root,area,foot,bar]=showPage('河灯匠的灯谜',regionNames[state.zone]+' · 记住点灯顺序','interior-3','river22');
    let token=0,hit=0,ready=false;
    const status=document.createElement('div');status.className='echo22';status.setAttribute('aria-live','polite');foot.append(status);
    const lamps=motifs.map((t,i)=>btn(area,t,()=>{
      if(!ready)return;
      if(order[hit]!==i){ready=false;blink(i,true);status.textContent='这盏不对，重新看看灯火。';later(replay,600);return}
      blink(i);hit++;
      status.textContent='点亮了 '+hit+' / '+order.length+' 盏';
      if(hit!==order.length)return;
      ready=false;
      if(d.solved&key)return;
      d.solved|=key;state.front.essence+=2;state.clue+=1;
      const text=fragments[k][1]+' 灵髓 +2，线索 +1。';
      checkpoint(text);
      later(()=>story(fragments[k][0],text,[['查看河灯手记',()=>outing(back)],['继续探索',back]],'interior-3'),360)
    },false,'','lantern22'));
    function later(fn,ms){const current=token;setTimeout(()=>{if(current===token&&root.isConnected&&mode==='dialog'&&!overlay.hidden)fn()},ms)}
    function blink(i,fail=false){
      const el=lamps[i];el.classList.add(fail?'miss':'lit');gameSound.effect(fail?'guard':'find');
      later(()=>el.classList.remove('lit','miss'),fail?400:300);
    }
    function replay(){
      token++;hit=0;ready=false;
      lamps.forEach(l=>{l.disabled=true;l.classList.remove('lit','miss')});
      status.textContent='先看灯光，等待轮到你';
      order.forEach((id,i)=>later(()=>{blink(id);status.textContent='第 '+(i+1)+' 盏 · '+motifs[id]},250+i*730));
      later(()=>{ready=true;lamps.forEach(l=>l.disabled=false);status.textContent='轮到你了 · 依次点 '+order.length+' 盏灯'},250+order.length*730);
    }
    btn(bar,'退出',()=>outing(back));btn(foot,'重新示范',replay);
    btn(foot,'显示次序',()=>{token++;hit=0;ready=true;lamps.forEach(l=>{l.disabled=false;l.classList.remove('lit','miss')});status.textContent=order.map(i=>motifs[i]).join(' → ')});
    replay();
 }
 function finale(back){
    const d=init();if(d.solved!==63||d.ending)return outing(back);
    const finish=v=>{
      if(d.ending)return;
      d.ending=v;
      if(v===1){state.rep.port+=3;state.front.essence+=6}
      else{state.rep.school+=3;state.renown+=3}
      const m=v===1?'六处灯火连成夜航线。往后买各地货物少花 1 银铢。灵髓 +6。':'孩子们把灯谜带进课堂。往后书案制药用的材料减半。名望 +3。';
      checkpoint(m);story('六盏灯',m,[['回到当地',back]],'interior-1')
    };
    story('六盏灯','六张藏图拼成了当年水灯的样子。潮头将至，新灯要送去哪里？',[
      ['沿河点灯 · 渡工声望 +3',()=>finish(1)],['送给夜校 · 书院声望 +3',()=>finish(2)],returnAction(back)
    ],'field-crossing')
 }
 function outing(back=explore){
   back=backFn(back);const d=init(),k=index(),now=1<<k;
   const [root,area,foot,bar]=showPage('河灯手记',count(d.solved)+' / 6 张藏图','interior-5','trails22');
   districts.forEach((z,j)=>{
     const isHere=k===j,won=d.solved&(1<<j),label=regionNames[z];
     const card=btn(area,label,()=>{
        if(isHere&&won)return story(fragments[k][0],fragments[k][1],[['回手记',()=>outing(back)]],art(z));
        if(isHere)return puzzle(back);
        travelTo(z);
        if(mode==='explore')outing(explore);
     },false, (won?'已得 · '+fragments[j][0]:'未解灯谜')+'　'+(isHere?'此地':'前往 · 1 天'),isHere?'here22':'');
     card.style.setProperty('--card22','url('+art(z)+'.webp)');
   });
   btn(bar,'返回',back);
   if(d.solved===63&&!d.ending)btn(foot,'拼好六张图',()=>finale(back),false,'','primary');
   else if(!(d.solved&now))btn(foot,'解开本地灯谜',()=>puzzle(back),false,'','primary');
   else btn(foot,'查看本地图纸',()=>story(fragments[k][0],fragments[k][1],[['返回',()=>outing(back)]],art(state.zone)));
   btn(foot,'本地集市',()=>market(back));btn(foot,'回住处',()=>home(back));
 }
 function price(i,here=index(),day=state.day){
   const same=i===here,bonus=(i+3)%6===here?4:0;
   const sale=(same?4:7)+bonus+((day+i*3+here*2)%3);
   const cut=+(same&&init().choices[here]===2)+(init().ending===1?1:0);
   return [sale+2-cut,sale];
 }
 function market(back=explore){
   back=backFn(back);
   const d=init(),k=index(),[root,area,foot,bar]=showPage(regionNames[state.zone]+' · 集市',state.coins+' 银铢　'+markDay(),'interior-0','market22');
   btn(bar,'返回',back);
   const redraw=()=>market(back);
   goods.forEach((name,i)=>{
     const [buy,sell]=price(i),box=document.createElement('article'),label=document.createElement('strong');
     label.textContent=name+' × '+d.bag[i];box.append(label);
     const hint=document.createElement('small');
     hint.textContent=k===i?'本地出产':k===(i+3)%6?'高价收购':'产地 · '+regionNames[districts[i]];
     box.append(hint);area.append(box);
     const trade=(cost,delta)=>{
       if(state.coins<cost||d.bag[i]+delta<0||d.bag[i]+delta>99)return;
       d.bag[i]+=delta;state.coins-=cost;
       checkpoint((delta>0?'买入':'售出')+name+'，银铢 '+(cost>0?'−':'+')+Math.abs(cost));redraw()
     };
     btn(box,'买 '+buy,()=>trade(buy,1),d.bag[i]>=99||state.coins<buy);
     btn(box,'卖 '+sell,()=>trade(-sell,-1),!d.bag[i]);
   });
   btn(foot,'前往别处',openMap);btn(foot,'河灯手记',()=>outing(back));btn(foot,'回住处',()=>home(back));btn(foot,'驿站',station)
 }
 function home(back=explore){
   back=backFn(back);const again=()=>home(back),d=init(),when=phase();
   const [root,area,foot,bar]=showPage('我的住处',markDay()+'　'+state.coins+' 银铢','interior-1','home22');
   btn(bar,'出门',back);
   const flower=d.crop?d.crop<=state.day?'可采收':(d.crop-state.day)+' 天后成熟':'播种';
   signpost(area,23,53,'床榻','休息一天',()=>{
     story('天亮再出发','睡到明早。比赛、信件和委托的期限也会推进。',[
      ['休息一天',()=>{advance(1);frontier.data().time=0;checkpoint('在住处歇到次日清晨。');again()}],returnAction(again)
     ],'interior-1')
   });
   signpost(area,48,44,'书案','调药与陈设',()=>{
     const p=ascent.init(),cost=d.ending===2?1:2;
     const brew=()=>{if(!d.bag[0]||d.bag[1]<cost||d.brewDay===state.day)return;
       d.bag[0]--;d.bag[1]-=cost;p.brew++;d.brewDay=state.day;receipt('研成一份仙草，越阶吸收时可用。',again,'interior-5')
     };
     const ornaments=['绛纱灯','流萤瓶','桃花枝'];
     story('书案','野桂 '+d.bag[0]+' · 松子 '+d.bag[1]+' · 仙草 '+p.brew+'。购入陈设可装点窗边。',[
       [d.brewDay===state.day?'今日已制药':'制仙草 · 野桂 1、松子 '+cost,brew,d.brewDay===state.day||!d.bag[0]||d.bag[1]<cost],
       ...ornaments.map((name,i)=>[(d.decor&(1<<i)?'已放置 ':'布置 ')+name+' · 8 银铢',()=>{
         if(state.coins<8||d.decor&(1<<i))return;
         state.coins-=8;d.decor|=1<<i;checkpoint('窗前添了'+name);again();
       },state.coins<8||!!(d.decor&(1<<i))]),returnAction(again)],'interior-5');
   });
   signpost(area,78,62,'花盆',flower,()=>{
     if(d.crop&&state.day>=d.crop){
       if(d.bag[d.cropType]===99)return market(again);
       const n=stash(d.cropType,3); d.crop=0;
       receipt('收获 '+goods[d.cropType]+' × '+n,again,'interior-1');return
     }
     if(d.crop)return story('新芽',goods[d.cropType]+'正在发芽，还需 '+(d.crop-state.day)+' 天。',[returnAction(again)],'interior-1');
     const sow=i=>{if(d.crop||state.coins<1)return;state.coins--;d.cropType=i;d.crop=state.day+2;
         checkpoint('种下了'+goods[i]+'，两天后采收。');again()};
     story('窗前花盆','种子每袋 1 银铢。等两天，来收三份材料。',[
       ['种野桂',()=>sow(0),!state.coins],['育松苗',()=>sow(1),!state.coins],returnAction(again)
     ],'interior-1')
   });
   if(d.decor&1)area.insertAdjacentHTML('beforeend','<i class="homeLantern22"></i>');
   if(d.decor&2)area.insertAdjacentHTML('beforeend','<i class="homeSpark22"></i>');
   if(d.decor&4)area.insertAdjacentHTML('beforeend','<i class="homePetals22"></i>');
   btn(foot,'集市',()=>market(back));btn(foot,'河灯手记',()=>outing(back));btn(foot,'存档',branchMenu);
   const guest=state.partner;
   if(guest&&frontier.ids.includes(guest)&&years.init().wounds[frontier.ids.indexOf(guest)]<=state.day){
     const tea=()=>{
       if(!d.bag[0]||d.echoDay===state.day)return;
       d.echoDay=state.day;d.bag[0]--;state.bond[guest]=Math.min(4,affinity(guest)+1);frontier.clock();const value=affinity(guest);
       const words={lan:'风吹过窗边的时候，我老觉得是银铃在响。',yin:'下次坐我的船吧。坐在船头，能看见水底的石桥。',qiu:'要是书里也能夹住这阵桂花香就好了。',lu:'我得把这味道记好，下回进山一闻就知道方向。'};
       checkpoint('和'+friends[guest].name+'喝了桂花茶。信赖 '+value+'/4。');
       encounter.show('一盏桂花茶',[[guest,words[guest]]],[['继续 · 信赖 '+value+'/4',again]],{image:'interior-1.webp',letter:true});
     };
     btn(foot,d.echoDay===state.day?'今日已沏茶':friends[guest].name+' · 沏茶',tea,d.echoDay===state.day||!d.bag[0],d.echoDay===state.day?'':'野桂 1 · 一时辰')
   }
 }
 const palette=['#ffdfa3','#8ce8c4','#e7c2ff','#b9ddff','#9be9eb','#ffbbb7'];
 function halo(g,x,y,r,rgb,opacity){
   const fill=g.createRadialGradient(x,y,0,x,y,r);
   fill.addColorStop(0,'rgba('+rgb+','+opacity+')');fill.addColorStop(1,'rgba('+rgb+',0)');
   g.fillStyle=fill;g.fillRect(x-r,y-r,2*r,2*r)
 }
 let shopper,shopZone='',previous;
 function paint(g,t,z,intro){
   const d=init(),k=index(),r=frontier.data(),n=r.time;
   d.visited|=1<<k;
   const still=reduced(),clock=still?0:t;
   g.save();
   const sky=g.createLinearGradient(0,0,900,560);
   sky.addColorStop(0,['#ffe2aa22','#fff6de08','#fb885543','#051b4e98'][n]);
   sky.addColorStop(1,['#ffefbd0d','#fff7db00','#7f2c4811','#12093870'][n]);
   g.fillStyle=sky;g.fillRect(0,0,1000,560);
   if(n>=2){
     for(let i=0;i<3;i++)halo(g,[168,512,825][i],k===1?286:102,95,'255,155,53',.45+Math.sin(clock/260+i)*.04)
   }
   if(d.bird===2){
     const [hx,hy]=position(state.x,state.y);
     bird(g,Math.min(958,hx+54+9*Math.sin(clock/713)),hy-105,clock,.72);
   }
   if(!intro){
     const weather=frontier.weather();
     if(weather==='薄雾'){
       for(let i=0;i<5;i++)halo(g,(clock*.016+257*i)%1600-260,100+78*i,300,'223,248,245',.24);
     }else if(!still){
       const rain=weather==='山雨',snow=weather==='风雪';
       g.strokeStyle=rain?'#d9f5ff93':snow?'#fffdf3e0':n===3?'#bdffe4bb':'#fff1a490';
       g.lineCap='round';g.lineWidth=rain?1.35:2.7;
       g.beginPath();
       for(let i=0;i<(rain?95:snow?52:23);i++){
         const x=(i*71+clock*(rain?.17:.02)+Math.sin(i+clock/780)*15)%1000;
         const y=(i*183+clock*(rain?.65:snow?.052:.023))%560;
         g.moveTo(x,y);g.lineTo(x+(rain?5:1),y+(rain?17:snow?2:1));
       }
       g.stroke();
     }
     const scene=z+':'+n;
     if(!shopper||scene!==shopZone){
       shopper=gait.walker(320,270);shopZone=scene;previous=t
     }
     if(n<3&&!still){
       const dt=Math.min(50,t-previous||0),progress=(t/8200+k*.7)%1;
       const px=340+300*(1-Math.cos(progress*2*Math.PI))/2;
       const tx=z==='forest'?Math.min(px,536):px;
       const y=255+15*Math.sin(clock/1300);
       const speed=Math.min(1,.108*dt/(Math.hypot(tx-shopper.x,y-shopper.y)||1));
       gait.move(shopper,shopper.x+(tx-shopper.x)*speed,shopper.y+(y-shopper.y)*speed,60);
       gait.stamp(g,shopper,8+(k+1)%4,60,t);
       previous=t
     }
   }
   g.restore()
 }
 function drawNode(g,a,x,y,t,focus){
   const glow=a.skin==='fire'||a.skin==='goods';
   const hue=glow?palette[index()]:focus?'#ffdc8c':a.person?'#b3f3d6':'#fff1c8';
   const wave=reduced()?0:Math.sin(t/360+x);
   g.save();g.translate(x,y);
   if(a.person){
     const w=gait.walker(0,0,1);w.offset=x;
     gait.face(w,state.x-a.x,state.y-a.y);
     gait.stamp(g,w,a.person,86,t);
   }else if(glow){
     halo(g,0,-20,44,'255,212,114',.5);
     g.save();g.translate(0,-19+wave*3);g.rotate(Math.PI/4);
     g.strokeStyle=hue;g.lineWidth=2;g.strokeRect(-11,-11,22,22);g.fillStyle=hue;g.fillRect(-6,-6,12,12);g.restore();
   }else{
     g.fillStyle='#11221c6e';g.beginPath();g.ellipse(4,2,18,6,0,0,2*Math.PI);g.fill();
     g.fillStyle='#613d24';g.fillRect(-3,-43,6,45);
     g.fillStyle='#c59b5d';g.fillRect(-1,-41,3,40);
     const shade=g.createLinearGradient(0,-47,0,-15);
     shade.addColorStop(0,'#fcdf91');shade.addColorStop(.47,focus?'#c55229':'#244643');shade.addColorStop(1,'#44251c');
     g.strokeStyle='#503221';g.lineWidth=2;g.fillStyle=shade;
     g.beginPath();g.moveTo(-18,-42);g.lineTo(16,-42);g.lineTo(21,-39);g.lineTo(21,-17);g.lineTo(16,-14);g.lineTo(-18,-14);g.lineTo(-21,-17);g.lineTo(-21,-39);g.closePath();g.fill();g.stroke();
     g.fillStyle='#364142';g.strokeStyle='#332822';g.beginPath();g.moveTo(-28,-41);g.quadraticCurveTo(-6,-43,0,-54);g.quadraticCurveTo(7,-43,28,-41);g.lineTo(20,-38);g.lineTo(-20,-38);g.closePath();g.fill();g.stroke();
     g.strokeStyle='#f5cf83';g.lineWidth=1.5;g.strokeRect(-17,-38,34,20);
     g.font='bold 15px serif';g.textAlign='center';g.fillStyle='#ffe5a8';g.fillText(a.label.slice(0,1),0,-22);
     if(focus)halo(g,3,-29,41,'255,185,71',.52)
   }
   g.font='600 21px "PingFang SC",sans-serif';const size=g.measureText(a.label).width+24;
   g.fillStyle=focus?'#734628ee':'#0c2223dc';g.strokeStyle=focus?'#ffe4a0':'#ecdfbd70';g.lineWidth=1.35;
   g.beginPath();if(g.roundRect)g.roundRect(-size/2,8,size,32,6);else g.rect(-size/2,8,size,32);g.fill();g.stroke();
   g.textAlign='center';g.textBaseline='middle';g.fillStyle=hue;g.fillText(a.label,0,24);
   g.restore()
 }
 function primary(){
   if(mode!=='explore')return;
   opening.stop();
   if(!state.node)return journal();
   if(state.node!=='dawn')return follow();
   if(characterOrigins.pending()){if(state.zone!=='village')travelTo('village');return characterOrigins.encounter()}
   if(!state.weapon)return firstChapter();
   if(state.ring){if(state.zone!=='village')travelTo('village');return firstChapter()}
   if(state.zone!=='forest')return travelTo('forest');
   return hunt()
 }
 function bind(area){
   if(!area||area.querySelector('.excDock'))return;
   const hud=area.querySelector('.fieldHud');hud.classList.add('chief');hud.setAttribute('role','button');hud.tabIndex=0;
   hud.setAttribute('aria-label','前往主线');hud.onclick=primary;
   hud.onkeydown=e=>{if(e.code==='Enter'||e.code==='Space'){e.preventDefault();primary()}};
   const dock=document.createElement('div');dock.className='excDock';
   btn(dock,'支线',questsMenu);
   btn(dock,'战技',()=>typeof build22!=='undefined'&&state.weapon?build22.open(explore):training(),false,'','combat22');
   btn(dock,'住处',()=>home());
   const trail=btn(dock,'河灯',()=>outing());trail.className='lanternTrail22';
   const toast=document.createElement('div');toast.className='excNotice';toast.hidden=true;toast.setAttribute('role','status');
   area.append(dock,toast);
 }
 function controls(){
   const dock=document.querySelector('#openingField .excDock');if(!dock||!state)return;
   const atlas=document.querySelector('#fieldAtlas');
   atlas.textContent='山河行';
   dock.querySelector('.lanternTrail22').hidden=state.node==='dawn';
   const place=document.querySelector('#fieldPlace');let age=document.querySelector('#fieldAge22');if(!age){age=document.createElement('small');age.id='fieldAge22';place.after(age)}age.textContent=years.age()+'岁 · '+state.day+'日';
   const name=state.zone==='village'&&state.node==='dawn'?characterOrigins.faction()?.place:regionNames[state.zone];
   const d=init();d.visited|=1<<index();
   place.textContent=(name||regionNames[state.zone])+' · '+dayNames[phase()];
 }
 // Once the chick is found on the bridge approach, the school or the valley can take it in.
 const chick=()=>init().bird||0;
 function rescue(){
   const d=init();
   if(chick())return roam.open();
   const wrap=()=>{
     if(chick())return;
     d.bird=1;
     checkpoint('救起一只迷路的青羽雏。去南边书院或北边猎魂山谷安置它。');
     return roam.open()
   };
   story('风里的呼救','一只青羽雏被湿线缠住了脚。书院养过落单的鸟，山谷里也有它的族群。',[
     ['解开湿线，带它走',wrap],['先去探路',roam.open]
   ],'interior-7')
 }
 function settleBird(i,next){
   if(chick()!==1||![1,7].includes(i))return next();
   const keep=i===7;
   const finish=()=>{
     if(chick()!==1)return;
     init().bird=keep?2:3;
     if(!keep){state.rep.wild+=3;ascent.init().brew+=2}
     const m=keep?'书院给雏鸟喂了三天药。它学会了跟着你，采集地方物产时多得一份。':'一阵长鸣过后，鸟群盘旋着落下来。巡山人留下两份仙草，旷野声望 +3。';
     if(keep)advance(3);
     checkpoint(m);story('归巢',m,[['继续赶路',roam.open],['进入'+(keep?'书院':'猎魂山谷'),next]],keep?'interior-5':'interior-7')
   };
   const msg=keep?'教习指了指窗边的鸟架。愿意陪它三天吗？等伤好了，它就能跟着你了。':'领头的青鸟听到雏鸟的叫声，一直不肯飞走。要把它送回鸟群吗？';
   story('雏鸟的去处',msg,[[keep?'留校照料 · 三天':'放回山林 · 仙草两份',finish],['带着它，先进去',next],['换个去处',roam.open]],keep?'interior-5':'interior-7')
 }
 function bird(g,x,y,t,size=1){
   const waves=reduced()?0:t*.014,angle=Math.sin(waves);
   g.save();g.translate(x,y+angle*3);g.scale(size,size);
   g.fillStyle='#08253955';g.beginPath();g.ellipse(2,32-angle*2,13+angle*2,4,0,0,Math.PI*2);g.fill();
   g.strokeStyle='#143047';g.lineWidth=1.2;
   const fill=(x,y,a,b,r,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,r,0,Math.PI*2);g.fill();g.stroke()};
   const wing=(f,near)=>{
     g.save();g.translate(1,1);g.rotate(-.2+f*angle*.71);g.scale(f,1);
     for(let k=0;k<4;k++)fill(11+k,-k*3,10+k,3,-k*.13,near?['#64b3c9','#5cbbd1','#95dddc','#c1fff2'][k]:'#398daf');
     g.restore()
   };
   wing(-1,false);
   fill(8,5,15,3,.53,'#6ed4d4');fill(0,1,12,8,.14,'#4895b7');fill(-5,4,7,5,.14,'#e6fff1');
   fill(-9,-6,7,7,0,'#6dcdd8');fill(-12,-7,1.6,1.6,0,'#102136');
   g.fillStyle='#efb553';g.beginPath();g.moveTo(-15,-7);g.lineTo(-21,-4);g.lineTo(-14,-3);g.closePath();g.fill();
   wing(1,true);g.restore()
 }
 return {materials,goods,bird,chick,settleBird,rescue,bind,controls,valid,home,market,outing,nodes,walkable,art,paint,drawNode,price,primary,collect};
})();
