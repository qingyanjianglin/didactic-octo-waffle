// Years describe a wild animal. Only the adventurer has a soul level and rings.
const Wild51=(()=>{
 const labels=['十年','百年','千年','万年','十万年'];
 const swatches=['#f1f3ed','#ffd558','#d3a3ff','#adbfcd','#ff8679'];
 const moods=['避人','反击','反击','猎食','猎食','猎食','反击','避人'];
 function interp(v,bands){const k=Math.min(4,Math.floor(v));return bands[k]+(bands[k+1]-bands[k])*(v-k)}
 function challenge(age,level,rings){
  // Continuous pressure across the age boundaries. No minimum-level lock or scripted loss.
  const v=Math.max(0,Math.min(5,Math.log10(age/10)));
  const gap=interp(v,[1,10,36,69,112,126])-level-3*rings;
  const over=Math.max(0,gap),under=Math.max(0,-gap);
  const yield51=(1+Math.min(.55,under*.017))/(1+.048*over+(over/14)**2);
  return {gap,enemyHp:Math.round(interp(v,[180,508,1610,4040,8850,12700])),
    wildForce50:interp(v,[.53,.9,1.15,1.39,1.73,1.93])*Math.min(5.5,(1+.023*over+(over/19)**2)/(1+.013*under)),
    wildScale51:Math.max(.018,yield51),wildAge51:age,
    danger:gap>=20?'极险，宜避开':gap>=9?'凶险':gap>=4?'强敌':gap>=-5?'相当':'从容'}
 }
 const tier=age=>age<100?0:age<1000?1:age<10000?2:age<100000?3:4;
 const fmt=a=>a.name+' · '+a.age+'年';
 // Herds share a preferred habitat and age band. A few individuals disperse.
 const kinds=[[0,0,1,1,0,3,7],[1,1,0,7,2,3,1],[2,2,3,6,6,1,7],[5,5,6,2,4,5,7],[4,4,7,3,5,6,4]];
 const low=[10,100,1000,10000,100000,150000];
 function populate(d,C){
   const {W,H,M,lane,rand,zone,animal,quality}=C,r=rand(d.seed),all=[];
   const make=(...args)=>{const a=animal(all.length,...args);a.mood=a.j<2?'反击':moods[a.type];all.push(a)};
   make(0,[1,125],947,M-18,66,49,r()*6,.53,false);
   make(1,[1,168],1525,M+64,91,61,r()*6,.63,false);
   for(let i=0;i<29;i++){
    const x0=1130+765*i,z=zone(x0);
    const herd=kinds[z][Math.floor(r()*7)],band=quality(r,z)[0],generation=.13+.73*((i%6+r()*.4)/6);
    for(let j=0;j<7;j++){
      const x=x0+(r()-.5)*273;
      let y=j===3?lane(x)+(r()-.5)*190:354+581*j+(r()-.5)*348;
      if(i<2&&j===3)y=M-383;
      const t=r()<.75?band:quality(r,z)[0];
      const years=Math.floor(low[t]+(low[t+1]-low[t])*Math.min(.997,Math.max(0,generation+(r()-.5)*.24))**1.45);
      const type=r()<.57?herd:kinds[z][Math.floor(r()*7)];
      make(type,[t,years],x,y,115+229*r(),72+138*r(),r()*6.28,.19+r()*.24,false)
    }
   }
   for(let j=0;j<12;j++){
     const z=j%2?0:4;
     make(kinds[z][Math.floor(r()*7)],quality(r,z),W/2+273,243+j*328,W/2-808,153,r()*6.28,.010+r()*.003,true)
   }
   for(const a of all){a.down=d.down.includes(a.j);a.stamp=d.clocks[a.j]}
   return all
 }
 // Telegraph, pursue, commit to a short lunge, then recover. No combat while reading a menu.
 function watch(npc,pack,dt){
  // Use sentry posts as fixed reference points even while residents back away.
  let close=false;
  for(const beast of pack){
   if(beast.down||beast.x>1115||Math.hypot(beast.x-npc.ox,beast.y-npc.oy)>525)continue;
   if(beast.j<2){
    if(beast.x<956)npc.dir=1;
    continue
   }
   close=true;
   if(!beast.repel51)beast.repel51={x:npc.ox,y:npc.oy};
  }
  if(close)npc.alert51=2.2;
  npc.alert51=Math.max(0,(npc.alert51||0)-dt);
  if(!npc.alert51&&npc.x>=npc.ox-19)return false;
  const goal=npc.ox-(npc.alert51?64:0);
  npc.dir=1;npc.walk=Math.abs(goal-npc.x)>1;
  npc.x+=Math.sign(goal-npc.x)*Math.min(Math.abs(goal-npc.x),dt*(npc.alert51?87:43));
  return true
 }
 function move(a,dt,h,hovered,ctx){
  const {local,position,d}=ctx;
  a.walk=false;
  if(a.down)return;
  const range=Math.hypot(a.x-h.x,a.y-h.y);
  a.safe=Math.max(0,(a.safe||0)-dt);
  let speed=a.migrant?165:125;
  const delta=(x,y,v)=>{
   const dx=x-a.x,dy=y-a.y,dist=Math.hypot(dx,dy),step=Math.min(dist,v*dt);
   if(dist<.01||!step)return;
   let [nx,ny]=local(a.x+dx*step/dist,a.y+dy*step/dist);
   const length=Math.hypot(nx-a.x,ny-a.y);
   if(length>v*dt+1)return;
   if(Math.abs(nx-a.x)>.14)a.dir=nx>a.x?1:-1;
   a.x=nx;a.y=ny;a.walk=length>.03;a.cycle=(a.cycle||0)+length/[105,70,119,86,111,113,103,82][a.type]
  }
  // Only a passive animal will wait while the player approaches it.
  if(a===hovered&&a.mood==='反击'&&!a.repel51){a.action='';return}
  const away=(x,y,v)=>{let dx=a.x-x,dy=a.y-y;if(Math.hypot(dx,dy)<.1)dx=1;delta(a.x+dx*4,a.y+dy*4,v)};
  if(a.repel51){
   const post=a.repel51;
   if(Math.hypot(a.x-post.x,a.y-post.y)<636){
    a.action='';a.safe=2;away(post.x,post.y,154);return
   }
   a.repel51=null
  }
  if(a.action==='冲扑'){
   a.wind-=dt;delta(a.goalX,a.goalY,472);
   if(range<57&&h.x>1160){a.action='';a.safe=8;return true}
   if(a.wind<=0||Math.hypot(a.goalX-a.x,a.goalY-a.y)<3){a.action='';a.safe=2.4}
   return
  }
  if(a.safe>0&&range<230){a.action='';away(h.x,h.y,101);return}
  if(a.mood==='避人'){
   if(range<226||a.action==='逃离'&&range<302){
    a.action='逃离';away(h.x,h.y,185+14*a.type);return
   }
   if((a.action==='逃离'||a.action==='远望')&&range<369){
    a.action='远望';a.dir=h.x>a.x?1:-1;return
   }
  }
  if(a.mood==='猎食'&&a.safe<=0&&h.x>1160&&range<(a.action?418:258)){
   if(!a.action){a.action='戒备';a.wind=1.05}
   if(Math.abs(a.x-h.x)>4)a.dir=h.x>a.x?1:-1;
   if(a.action==='戒备'){
    a.wind-=dt;
    if(a.wind<=0){a.action='追猎';a.wind=3.3}
    return
   }
   if(a.action==='追猎'){
    a.wind-=dt;
    if(range<144){a.action='蓄势';a.wind=.68;a.goalX=h.x;a.goalY=h.y}
    else if(a.wind>0)delta(h.x,h.y,197)
    else {a.action='';a.safe=3}
    return
   }
   if(a.action==='蓄势'){
    if((a.wind-=dt)<=0){a.action='冲扑';a.wind=.44}
    return
   }
  }
  a.action='';
  if(range<130&&a.mood==='反击'){a.dir=h.x>a.x?1:-1;return}
  a.stamp=d.clocks[a.j]=Math.min(1e8,a.stamp+dt);
  const [tx,ty]=position(a,a.stamp);
  delta(tx,ty,speed)
 }
 // The badge uses words as well as colour. Dark tiers carry a pale rim.
 function mark(c,a,scale,close,quiet){
   const t=a.tier,ink=swatches[t],k=Math.max(.78,Math.min(1.75,1/scale));
   const warning=a.mood==='猎食'&&a.action,name=labels[t];
   c.save();c.translate(a.x,a.y);
   if(a.action==='蓄势'||a.action==='冲扑'){
    c.beginPath();c.moveTo(0,0);c.lineTo(a.goalX-a.x,a.goalY-a.y);
    c.strokeStyle='#fb784883';c.lineWidth=21;c.lineCap='round';c.stroke();
    c.lineWidth=2;c.strokeStyle='#ffb389';c.stroke()
   }
   c.beginPath();c.ellipse(0,1,36+3*t,8+1.25*t,0,0,Math.PI*2);
   c.lineWidth=3.8*k;c.strokeStyle='#1622298f';c.stroke();c.lineWidth=(close?2.4:1.45)*k;c.strokeStyle=ink;c.stroke();
   if(!quiet){
    c.translate(0,-(93+8*t));c.scale(k,k);
    const w=t===4?28:22;
    c.beginPath();c.moveTo(-w-4,-10);c.lineTo(-w,-20);c.lineTo(w,-20);c.lineTo(w+4,-10);c.lineTo(w,0);c.lineTo(-w,0);c.closePath();
    c.fillStyle=['#213438ef','#503719f5','#392057f5','#0a0e1bfa','#591b26f2'][t];c.fill();c.strokeStyle=ink;c.lineWidth=1;c.stroke();
    c.fillStyle=ink;c.font='bold 13px serif';c.textAlign='center';c.textBaseline='middle';c.fillText(name,0,-9);
    if(warning||a.action==='逃离'){
     c.font='bold 18px sans-serif';c.lineWidth=3;c.strokeStyle='#182827';c.fillStyle=warning?'#ff795a':'#f6f6b5';
     const icon=warning?'!':'↗';c.strokeText(icon,w+12,-10);c.fillText(icon,w+12,-10)
    }
   }
   c.restore()
 }
 return {tier,challenge,populate,move,watch,labels,swatches,fmt,mark}
})();
