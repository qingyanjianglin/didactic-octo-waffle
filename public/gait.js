'use strict';
// Ground-contact animation. The five camera angles are mirrored for the three western directions.
// Each image holds 12 steps of the same two-stride gait and four breathing poses per direction.
const gait=(()=>{
 const images=new Map(),W=132,H=156,baseline=129;
 const npc=id=>4+frontier.ids.indexOf(id);
 function sheet(k){
  if(!images.has(k)){
   const img=new Image();img.src='stride-'+k+'.webp';images.set(k,img)
  }
  return images.get(k)
 }
 function warm(){
  if(typeof document.getElementById!=='function')return;
  sheet(birth16.model());sheet(4);sheet(teacher())
 }
 const teacher=()=>({hall:9,star:11,sky:10,village:8})[characterOrigins.faction()?.art]??8;
 const heading=(dx,dy)=>((Math.round(Math.atan2(dx,dy)/(Math.PI/4))%8)+8)%8;
 function walker(x,y,dir=0){
  return {x,y,dir,cycle:0,walking:false,offset:0}
 }
 function face(w,dx,dy){if(Math.abs(dx)+Math.abs(dy)>.01)w.dir=heading(dx,dy)}
 function move(w,x,y,size,sound=false){
  const dx=x-w.x,dy=y-w.y;
  w.walking=Math.abs(dx)+Math.abs(dy)>.015;
  if(w.walking){
   face(w,dx,dy);
   const before=w.cycle;
   w.cycle+=Math.hypot(dx,dy*1.84)/(size*1.013);
   if(sound&&Math.floor(before*2)!==Math.floor(w.cycle*2))gameSound.effect('step');
   w.cycle%=1
  }
  w.x=x;w.y=y;return w
 }
 function frame(w,now){
  const row=w.dir>4?8-w.dir:w.dir;
  const id=w.walking?Math.floor(12*w.cycle)%12:12+(Math.floor((now+w.offset)/320)%4);
  return [id,row,w.dir>4?-1:1]
 }
 function stamp(g,w,k,size,t,highlight=false){
  if(k>=12)size*=k<16?.71:.87;
  const base=sheet(k),im=highlight&&typeof appearance22!=='undefined'?appearance22.sheet(k,base):base,[f,row,flip]=frame(w,t),s=size/119;
  g.save();g.translate(w.x,w.y);
  for(const [r,l] of [[1,.16],[.75,.20],[.45,.31]]){
   g.fillStyle='rgba(14,15,23,'+l+')';g.beginPath();g.ellipse(0,1,size*.277*r,size*.084*r,0,0,Math.PI*2);g.fill()
  }
  if(highlight){g.strokeStyle='#ffdf9685';g.lineWidth=1.6;g.beginPath();g.ellipse(0,1,size*.282,size*.096,0,0,Math.PI*2);g.stroke()}
  if(im.naturalWidth){
   g.scale(flip,1);g.drawImage(im,f*W,row*H,W,H,-W*s/2,-baseline*s,W*s,H*s)
  }
  g.restore()
 }
 // Record a distance-indexed trail. Each follower rounds a corner only once they reach it.
 function train(x,y,spacing){
  const trail=[[x,y,0]];let total=0;
  const actors=new Map();
  return function(group,px,py,size){
   const a=trail.at(-1),d=Math.hypot(px-a[0],py-a[1]);
   if(d>.1){total+=d;trail.push([px,py,total])}
   while(trail.length>2&&total-trail[1][2]>spacing*(group.length+1))trail.shift();
   return group.map((id,i)=>{
    const at=total-spacing*(i+1);
    let x,y;
    if(at<0){
     const v=-at/spacing;x=trail[0][0]-Math.min(1,v)*spacing*(i%2?-1:1);y=trail[0][1]+Math.min(1,v)*12
    }else{
     const j=trail.findIndex(q=>q[2]>=at),a=trail[j<1?0:j-1],b=trail[Math.max(0,j)],k=(at-a[2])/(b[2]-a[2]||1);
     x=a[0]+(b[0]-a[0])*k;y=a[1]+(b[1]-a[1])*k
    }
    if(!actors.has(id))actors.set(id,walker(x,y));
    const w=actors.get(id);w.offset=id*197;move(w,x,y,size);return {w,k:id,size}
   })
  }
 }
 function crowd(g,list,t){list.sort((a,b)=>a.w.y-b.w.y).forEach(a=>stamp(g,a.w,a.k,a.size,t,a.hero))}
 // Towns use a local canvas at the existing map anchor. Town movement still commits on arrival.
 let body,tail;
 function paintParty(t=performance.now()){
  const board=document.getElementById('partyWalk');if(!board||!state)return;
  const g=board.getContext('2d');g.clearRect(0,0,board.width,board.height);
  const p=body||walker(150,143),list=[{w:{...p,x:150,y:143},k:birth16.model(),size:104,hero:true}];
  if(state.partner){
   const f=(tail||train(p.x,p.y,62))([npc(state.partner)],p.x,p.y,98)[0];
   list.push({...f,w:{...f.w,x:150+f.w.x-p.x,y:143+f.w.y-p.y}})
  }
  crowd(g,list,t)
 }
 function rest(){
  if(typeof document.getElementById!=='function')return;
  body=walker(0,0,body?.dir||0);tail=train(0,0,62);
  for(const id of [birth16.model(),...(state.partner?[npc(state.partner)]:[])]){
   const im=sheet(id);if(!im.complete)im.addEventListener('load',()=>{if(!walking&&state)paintParty()},{once:true})
  }
  paintParty()
 }
 function hike(path,arrive){
  const panel=party.parentElement,unit=panel.clientWidth/20,stepY=panel.clientHeight*40/500;
  const size=party.querySelector('canvas').clientWidth*104/300,scale=104/size;
  body=walker(0,0);tail=train(0,0,62);
  let raf,i=1,clock=performance.now();
  const handle={cancel(){cancelAnimationFrame(raf)}};
  function tick(now){
   if(walking!==handle)return;
   const [x,y]=path[i-1],[u,v]=path[i];
   const dx=(u-x)*unit,dy=(v-y)*stepY;
   const ms=Math.max(76,Math.hypot(dx,1.6*dy)*1000/(size*2.15));
   const k=Math.min(1,(now-clock)/ms);
   const nx=x+k*(u-x),ny=y+k*(v-y);
   party.style.left=(nx*40+20)/8+'%';party.style.top='clamp(32px,'+(ny*40+oy+20)/5+'%,calc(100% - 8px))';
   move(body,(nx-path[0][0])*unit*scale,(ny-path[0][1])*stepY*scale,104,true);paintParty(now);
   if(k>=1){clock=now;if(++i===path.length){arrive();return}}
   raf=requestAnimationFrame(tick)
  }
  raf=requestAnimationFrame(tick);return handle
 }
 return {sheet,heading,teacher,warm,walker,face,move,frame,stamp,train,crowd,npc,rest,hike}
})();
