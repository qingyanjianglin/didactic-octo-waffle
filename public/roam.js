'use strict';
const roam=(()=>{
 // All coordinates refer to the 1536 x 1024 painting. Rivers are only passable on the bridge.
 const spots=[[1140,415,'月渡镇'],[1270,139,'猎魂山谷'],[339,382,'演武台'],[337,174,'宗门'],[737,478,'镜湖桥'],[285,801,'古殿'],[1330,768,'军议堂'],[916,784,'书院']];
 const loot=[[143,494],[379,606],[524,350],[434,227],[178,850],[917,344],[1290,525],[1118,681],[1494,476],[1139,187],[857,821],[1345,247]];
 const ways=[
  [[31,505],[503,493],[731,477],[955,495],[1505,498]],
  [[1104,495],spots[0]],[[1390,495],[1410,380],[1360,230],spots[1],[1268,198],[1000,177],[880,236],[897,385],[990,502]],
  [[335,499],spots[2]],[[513,492],[548,365],[480,220],spots[3]],[[405,500],[312,659],[370,746],spots[5],[165,839]],
  [[1160,499],[1080,600],[1210,777],spots[6]],[[1080,600],[936,636],spots[7],[830,810]]
 ];
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const edges=ways.flatMap((w,k)=>w.slice(1).map(([x,y],i)=>[w[i][0],w[i][1],x-w[i][0],y-w[i][1],k]));
 function can(x,y){
  if(x<19||x>1515||y<95||y>884)return false;
  return edges.some(([a,b,u,v,k])=>{
   const t=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v),0,1);
   return (a+t*u-x)**2+(b+t*v-y)**2<(!k&&x>530&&x<939?19:53)**2
  })
 }
 const foundling=[[893,483]];
 const dens=[[205,494],[1363,476],[495,277],[1005,194],[334,700],[1084,612]];
 function stalk(i){
  if(characterOrigins.pending())return ascent.waitGate(open);
  const r=frontier.data();
  if(!r.herd[i])return open();
  r.track=i;r.trace=2;
  frontier.trail(false)
 }
 let grid;
 const roadTests=new Map();
 function clearLane(i,j){
   const key=Math.min(i,j)*12000+Math.max(i,j);
   if(roadTests.has(key))return roadTests.get(key);
   const a=grid[i],b=grid[j];
   for(let n=1;n<12;n++){
    const t=n/12;
    if(!can(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)){roadTests.set(key,false);return false}
   }
   roadTests.set(key,true);return true
 }
 function route(from,to){
  const W=129,N=W*85;
  if(!grid)grid=Array.from({length:N},(_,i)=>can(i%W*12,Math.floor(i/W)*12)?[i%W*12,Math.floor(i/W)*12]:null);
  function nearest(p){
   let best=Infinity,n=0;
   grid.forEach((q,i)=>{if(q){const d=(p[0]-q[0])**2+(p[1]-q[1])**2;if(d<best){best=d;n=i}}});return n
  }
  const a=nearest(from),b=nearest(to),parent=new Int32Array(N),todo=[a],path=[];
  parent[a]=-1;
  for(let j=0;j<todo.length&&!parent[b];j++){
   const i=todo[j];for(const d of [-1,1,-W,W,W+1,W-1,1-W,-1-W]){
    const k=i+d;if(grid[k]&&!parent[k]&&clearLane(i,k)){parent[k]=i;todo.push(k)}
   }
  }
  for(let i=b;i!==a&&parent[i];i=parent[i])path.unshift(grid[i]);
  if(path.length&&dist(grid[a],from)>1)path.unshift(grid[a]);
  return path
 }
 let close;
 function stop(){if(close){close();close=null}}
 function open(){
  if(!state.weapon)return awaken(open);
  if(typeof document.getElementById!=='function')return;
  stop();mode='roam';syncMode();state.inLeague=false;overlay.hidden=false;
  const y=years.init(),r=frontier.data();
  r.since||=1+Math.floor((state.day-1)/5);y.free=true;
  const player=can(y.x,y.y)?[y.x,y.y]:[1100,501];
  writeCheckpoint();
  overlay.innerHTML='<canvas id="valley" aria-label="山河行走，点地面寻路"></canvas><div class="jourInfo"></div><div class="jourHead"><button>生涯</button><button>学院</button><button>来信</button><button>山河图</button><button>返回</button></div><div id="stick14" aria-label="移动摇杆"><i></i></div><div class="jourFoot"><small></small><button>队伍</button><button>修炼</button><button>全景</button></div><button id="enter14"></button>';
  const cue=document.createElement('button');cue.className='birdCue22';overlay.append(cue);
  const c=$('#valley'),g=c.getContext('2d'),stick=$('#stick14'),interact=$('#enter14'),tip=$('.jourFoot small'),info=$('.jourInfo'),head=[...document.querySelectorAll('.jourHead button,.jourFoot button')];
  const pic=src=>{const im=new Image();im.src=src+'.webp';return im};
  const beasts=frontier.beasts.map((_,i)=>pic('beast-'+i));
  const map=pic('valley14'),hero=gait.walker(...player),follow=gait.train(...player,43),locals=new Map();
  gait.warm();for(let i=4;i<8;i++)gait.sheet(i);
  const dest=[frontier.town,frontier.hills,frontier.arena,clans.hall,frontier.bridge,frontier.ruins,clans.war,years.school];
  const keys=new Set();
  let planned=null,partyOnRoad=[],talkTo=-1,raf,last=0,w,h,z,X,Y,vec=[0,0],path=[],motion=y.step%260,lastSave=0,focus,wide=false,note='',until=0,dirty=false,theme=-1;
  const remember=()=>{y.step=Math.floor(motion);y.x=Math.round(player[0]);y.y=Math.round(player[1]);if(dirty){writeCheckpoint();dirty=false}};
  const turn=()=>document.body.classList.contains('sideways')&&matchMedia('(orientation:portrait)').matches;
  function local(node,e){
   const b=node.getBoundingClientRect();
   return turn()?[(e.clientY-b.top)/b.height,(b.right-e.clientX)/b.width]:[(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]
  }
  function reset(){vec=[0,0];stick.firstChild.style.transform='';keys.clear()}
  function steer(e){
   if(!stick.hasPointerCapture(e.pointerId))return;
   const [u,v]=local(stick,e),a=u-.5,b=v-.5,d=Math.max(.33,Math.hypot(a,b));
   vec=[a/d,b/d];talkTo=-1;planned=null;path=[];stick.firstChild.style.transform='translate('+vec[0]*78+'%,'+vec[1]*78+'%)'
  }
  stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);steer(e)};
  stick.onpointermove=steer;stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=reset;
  const down=e=>{if(e.code==='Space'&&e.target===document.body){e.preventDefault();if(!e.repeat)interact.click();return}
   if(/^(Arrow|Key[WASD])/.test(e.code)){e.preventDefault();talkTo=-1;planned=null;path=[];keys.add(e.code)}};
  const up=e=>keys.delete(e.code);
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',reset);window.addEventListener('pagehide',remember);
  close=()=>{cancelAnimationFrame(raf);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',reset);window.removeEventListener('pagehide',remember);y.free=false};
  const leave=fn=>{remember();stop();fn()};
  const findBird=()=>{
    if(explore22.chick()>1)return;
    if(wide)zoom();
    const choices=dist(player,spots[1])<dist(player,spots[7])?1:7;
    const i=explore22.chick()?choices:0,kind=explore22.chick()?0:4;
    planned=[kind,i];talkTo=-1;path=route(player,(kind===0?spots:foundling)[i])
  };
  cue.onclick=findBird;
  const zoom=()=>{wide=!wide;head[7].textContent=wide?'跟随':'全景'};
  [vocations.hub,years.school,years.events,frontier.map,explore,frontier.team,training].forEach((fn,i)=>head[i].onclick=()=>leave(fn));head[7].onclick=zoom;
  function npcs(dt=0){
   return r.life.flatMap((a,i)=>{
    if(y.wounds[i]>state.day||r.crew.includes(i)||state.partner===frontier.ids[i])return [];
    const [x,b]=spots[a.at],home=[x+(i%2?1:-1)*43,b+(i<2?-7:21)];
    if(!locals.has(i))locals.set(i,{body:gait.walker(...home,i%2?7:1),at:a.at,path:[],delay:2+i*1.6,flip:0});
    const n=locals.get(i),p=n.body;
    if(dt){
     const pos=[p.x,p.y],near=dist(pos,player)<110;
     if(n.at!==a.at){n.at=a.at;n.path=route(pos,home);n.flip=0}
     if(i!==talkTo&&!near&&!n.path.length&&(n.delay-=dt)<0){
      n.flip=1-n.flip;
      const towards=n.flip?[home[0]+(i%2?48:-48),home[1]+(i<2?32:-53)]:home;
      n.path=route(pos,towards);n.delay=3+i*.62
     }
     if(i!==talkTo&&!near&&n.path.length){
      const [u,v]=n.path[0],d=dist(pos,[u,v]),step=Math.min(1,dt*81/(d||1));
      gait.move(p,p.x+(u-p.x)*step,p.y+(v-p.y)*step,72);
      if(step===1)n.path.shift()
     }else{p.walking=false;if(near)gait.face(p,player[0]-p.x,player[1]-p.y)}
    }
    return [[p.x,p.y,frontier.name(i),i,p]]
   })
  }
  c.onclick=e=>{
   const [u,v]=local(c,e),p=[X+w*u/z,Y+h*v/z];
   const mate=!wide&&partyOnRoad.find(a=>dist([a.w.x,a.w.y-37],p)<25);
   if(mate)return leave(()=>encounter.meetAt(mate.k-4));
   const people=npcs(),items=loot.filter((_,i)=>y.finds[i]<=state.day),monsters=dens.filter((_,i)=>r.herd[i]);
   // Prefer the glyph actually touched, then the body or ground marker underneath.
   const nearest=(list,offset,radius)=>list.map(q=>[q,dist(p,[q[0],offset(q)])*z]).filter(([,d])=>d<=radius).sort((a,b)=>a[1]-b[1])[0]?.[0];
   const place=nearest(spots.filter(q=>wide||q[1]>=Y+44/z),q=>wide?q[1]-20:Math.max(Y+66/z,q[1]-89),wide?23:30);
   const nest=!explore22.chick()&&nearest(foundling,q=>q[1]-28,30);
   const target=nest||place||nearest(items,q=>q[1],wide?9:16)||(!wide&&nearest(people,q=>q[1]-34,25))||
    nearest(monsters,q=>q[1]-(wide?0:30),wide?12:24)||(!wide&&nearest(monsters,q=>q[1]-70,24))||
    nearest(spots,q=>q[1],wide?15:22)||(!wide&&nearest(people,q=>q[1]-79,26));
   talkTo=target?.[4]?.dir!==undefined?target[3]:-1;
   planned=target&&talkTo<0?(foundling.includes(target)?[4,0]:spots.includes(target)?[0,spots.indexOf(target)]:loot.includes(target)?[2,loot.indexOf(target)]:[3,dens.indexOf(target)]):null;
   path=route(player,target||p);if(wide)zoom()
  };
  function show(t){note=t;until=performance.now()+2300}
  function arrive([kind,i]){
   path=[];planned=null;talkTo=-1;if(wide)zoom();
   if(kind===0){if(i<7)r.place=i;leave(()=>explore22.settleBird(i,dest[i]))}
   else if(kind===4)leave(explore22.rescue)
   else if(kind===3){if(!r.herd[i]){show('足迹消失了');return}leave(()=>stalk(i))}
   else if(kind===1)leave(()=>encounter.meetAt(i));
   else{
    if(y.finds[i]>state.day)return;
    y.finds[i]=state.day+5;y.deeds++;gameSound.effect('find');
    if(i%2){state.coins+=6;show('拾到钱袋　银铢 +6')}
    else{const gain=vocations.done(4,1)?2:1;r.essence+=gain;show('找到了灵髓　+'+gain)}
    dirty=true;remember();focus=null
   }
  }
  interact.onclick=()=>{
   if(planned||talkTo>=0||path.length){planned=null;talkTo=-1;path=[];show('已停下');return}
   if(!focus){if(!wide)zoom();else show('点地标，自动沿山道前往');return}
   arrive(focus)
  };
  function tag(x,b,text,color){
   g.font='bold 15px sans-serif';g.textAlign='center';const l=g.measureText(text).width/2+10;
   g.fillStyle='#061817e6';g.fillRect(x-l,b-15,l*2,23);g.fillStyle=color;g.fillText(text,x,b+2)
  }
  function frame(t){
   if(mode!=='roam')return;
   raf=requestAnimationFrame(frame);if(t-last<22)return;
   const dt=clamp((t-last)/1000,0,.1);last=t;
   w=c.clientWidth;h=c.clientHeight;if(!w||!h)return;
   const ratio=Math.min(window.devicePixelRatio||1,1.6);
   if(c.width!==Math.round(w*ratio)||c.height!==Math.round(h*ratio)){c.width=Math.round(w*ratio);c.height=Math.round(h*ratio)}
   if(document.hidden||!$('#soundSettings').hidden){reset();return}
   const held=(a,b)=>Number(keys.has('Key'+a)||keys.has('Arrow'+b));
   let dx=vec[0]+held('D','Right')-held('A','Left'),dy=vec[1]+held('S','Down')-held('W','Up');
   const [ox,oy]=player;
   if(talkTo>=0){
    const actor=locals.get(talkTo)?.body;
    if(!actor||y.wounds[talkTo]>state.day||r.crew.includes(talkTo)){talkTo=-1;planned=null;path=[]}
    else if(dist(player,[actor.x,actor.y])<=53){
     const i=talkTo;talkTo=-1;planned=null;path=[];leave(()=>encounter.meetAt(i));return
    }else if(!path.length){talkTo=-1;show('再靠近一点，点交谈')}
   }
   if(planned){
    const [kind,i]=planned,q=(kind===0?spots:kind===4?foundling:kind===3?dens:loot)[i];
    if(dist(player,q)<(path.length?27:64)){arrive(planned);return}
    if(!path.length){planned=null;show('道路不通，已停下')}
   }
   const aim=path.length?[path[0][0]-ox,path[0][1]-oy]:[dx,dy];
   let stride=dt*(path.length?330:215)*(Math.hypot(...aim)||1)/(Math.hypot(aim[0],1.57*aim[1])||1);
   if(path.length){
    while(path.length&&dist(path[0],player)<=stride){
     stride-=dist(path[0],player);
     [player[0],player[1]]=path.shift()
    }
    if(path.length){
     const p=path[0];dx=p[0]-player[0];dy=p[1]-player[1]
    }else{dx=0;dy=0}
   }
   const a=Math.hypot(dx,dy);
   if(a>.08){

    const px=player[0]+stride*dx/a,py=player[1]+stride*dy/a;
    if(path.length||can(px,py)){player[0]=px;player[1]=py}
    else if(can(px,oy))player[0]=px;
    else if(can(ox,py))player[1]=py;
    else path=[]
   }
   const [x,b]=player,moved=dist(player,[ox,oy]);
   gait.move(hero,x,b,81*birth16.factor(),true);
   if(moved){
    dirty=true;motion+=moved;

    if(motion>=260){frontier.clock();motion-=260;if(y.affairs.length)show('有新的来信，留意期限')}
   }
   if(dirty&&(!moved||t-lastSave>1800)){remember();lastSave=t}
   z=wide?Math.min(w/1536,Math.max(140,h-83)/900):Math.max(w/968,h/560);
   X=wide?(1536-w/z)/2:clamp(x-w/z/2,0,1536-w/z);Y=wide?487-h/z/2:clamp(b-h/z/2,0,1024-h/z);
   g.setTransform(z*ratio,0,0,z*ratio,-X*z*ratio,-Y*z*ratio);
   g.fillStyle='#0c211f';g.fillRect(X,Y,w/z,h/z);
   if(map.naturalWidth)g.drawImage(map,0,0,1536,1024);
   g.fillStyle=['#ffcd8707','#00000000','#aa32182b','#06174776'][r.time];g.fillRect(0,0,1536,1024);
   const pick=r.time===3?2:x<530?1:0;if(pick!==theme){gameSound.scene('explore',pick);theme=pick}
   const weather=frontier.weather(),snow=weather.includes('雪'),rain=weather.includes('雨');
   g.fillStyle=snow?'#ffffffe0':rain?'#d1f2ff99':'#fff9bdaa';
   for(let j=0;j<(snow||rain?170:35);j++)g.fillRect((j*493+t/55)%1536,(j*997+t/(rain?2:snow?23:71))%1024,rain?1.4:2.6,rain?14:2.6);
   if(path.length){
    g.save();g.beginPath();g.moveTo(...player);path.forEach(q=>g.lineTo(...q));
    g.lineJoin='round';g.lineCap='round';g.lineWidth=4/z;g.strokeStyle='#1f261599';g.stroke();
    g.lineWidth=2/z;g.setLineDash([6/z,9/z]);g.lineDashOffset=-t*.035/z;g.strokeStyle='#fff3b9';g.stroke();
    g.setLineDash([]);g.beginPath();g.arc(...path.at(-1),(8+2*Math.sin(t/180))/z,0,Math.PI*2);g.stroke();g.restore()
   }
   let near=65,label='寻路';focus=null;
   const offer=(p,k,i,s)=>{const d=dist(p,player);if(d<near){near=d;label=s;focus=[k,i]}};
   spots.forEach((p,i)=>{
    const [sx,sy,n]=p;
    offer(p,0,i,n);
    g.fillStyle='#ffdd96';g.beginPath();g.arc(sx,sy,7+Math.sin(t/200),0,Math.PI*2);g.fill();
    if(!wide&&sy<Y+44/z)return;
    g.save();g.translate(sx,wide?sy-20:Math.max(Y+66/z,sy-89));if(wide){const zoom=clamp(12/(15*z),1.4,3.9);g.scale(zoom,zoom)};tag(0,0,n,'#ffe8ad');g.restore()
   });
   loot.forEach((p,i)=>{
    if(y.finds[i]>state.day)return;
    offer(p,2,i,'拾取');g.save();g.translate(...p);g.rotate(Math.PI/4);g.shadowColor='#fff6b6';g.shadowBlur=13;g.fillStyle=i%2?'#ffe092':'#8ffff5';g.fillRect(-6,-6,12,12);g.restore()
   });
   dens.forEach(([u,v],i)=>{
    if(!r.herd[i])return;
    const bx=u+Math.cos(.0009*t+i*2)*16;
    offer([bx,v],3,i,'追踪');
    if(!wide){
     if(beasts[i].naturalWidth)g.drawImage(beasts[i],bx-32,v-60,64,64);
     tag(bx,v-70,frontier.beasts[i],'#ffc18c')
    }else{g.beginPath();g.arc(bx,v,10,0,Math.PI*2);g.fillStyle='#ff7e42';g.fill()}
   });
   const smallBird=explore22.chick();
   if(!smallBird){
     const [a,j]=foundling[0];offer([a,j],4,0,'救助');
     if(!wide){explore22.bird(g,a,j-21,t);tag(a,j-64,'青羽雏','#b6faff')}
     else{g.fillStyle='#afffee';g.beginPath();g.arc(a,j,11,0,Math.PI*2);g.fill()}
   }else if(!wide&&smallBird===2)explore22.bird(g,x+42,b-66,t,.78);
   cue.hidden=smallBird>1||wide;
   if(!cue.hidden){
     const caption=smallBird?'送雏鸟去书院或山谷　›':'桥头传来鸟鸣　›';
     if(cue.textContent!==caption)cue.textContent=caption;
   }
   const partyIds=new Set(r.crew.map(i=>4+i));
   if(state.partner)partyIds.add(gait.npc(state.partner));
   const people=npcs(dt),actors=follow([...partyIds],x,b,74);
   partyOnRoad=actors.slice();
   people.forEach(([u,v,n,i,w])=>{
    offer([u,v],1,i,'交谈');actors.push({w,k:4+i,size:72})
   });
   if(!moved&&focus?.[0]===1){
    const mate=locals.get(focus[1]).body;gait.face(hero,mate.x-x,mate.y-b)
   }
   if(!wide){
    actors.push({w:hero,k:birth16.model(),size:81,hero:true});gait.crowd(g,actors,t);
    people.forEach(([u,v,n])=>{
     const offset=spots.some(([sx,sy])=>Math.abs(sx-u)<77&&Math.abs((sy-89)-(v-79))<26);
     tag(u,v+(offset?21:-79),n,'#acf2db')
    })
   }else gait.stamp(g,hero,birth16.model(),95,t,true);
   g.fillStyle='#fff0ab';g.beginPath();g.moveTo(x-7,b-96);g.lineTo(x+7,b-96);g.lineTo(x,b-87);g.fill();
   const set=(node,msg)=>{if(node.textContent!==msg)node.textContent=msg};
   set(info,years.age()+' 岁　'+frontier.caption());set(head[2],'来信'+(y.affairs.length?' '+y.affairs.length:''));
   const going=path.length||planned||talkTo>=0;
   const targetName=planned?(planned[0]===0?spots[planned[1]][2]:planned[0]===3?frontier.beasts[planned[1]]:planned[0]===4?'青羽雏':'拾取物品'):talkTo>=0?frontier.name(talkTo):'目的地';
   set(interact,going?'停下':label);set(tip,until>t?note:wide?'点地标自动前往':going?'前往'+targetName+' · 可随时改道':focus?.[0]===4?'发现受伤的青羽雏':focus?.[0]===3?'发现 '+frontier.beasts[focus[1]]:focus?.[0]===1?'与'+frontier.name(focus[1])+'交谈':focus?.[0]===2?'发现了'+(focus[1]%2?'钱袋':'灵髓'):'拖摇杆或点地面移动 · 每四个时辰过一天')
  }
  raf=requestAnimationFrame(frame)
 }
 return {open,stop,can,spots,route,loot,stalk,dens}
})();
