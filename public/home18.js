'use strict';
// The same directional sprites and footfall spacing used on the road, positioned on the village square.
function square18(p){
 if(typeof document.getElementById!=='function')return;
 const c=document.createElement('canvas'),card=document.querySelector('.titleCard');
 if(!card)return;
 c.className='square18';c.setAttribute('aria-hidden','true');card.before(c);
 const g=c.getContext('2d'),reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const face=p?.front?.look||0,age=p?.years?6+Math.floor((p.day-1+p.years.offset)/12):6;
 const lines=[
  [8,92,[[728,199,2],[601,223,4],[674,201,3],[728,199,2]]],
  [4,91,[[642,290,4],[698,254,1],[609,240,2],[642,290,3]]],
  [face+(age<12?12:age<18?16:0),141,[[537,311,2],[587,275,2],[537,311,4]]],
  [6,61,[[396,131,1],[486,143,2],[427,159,3],[396,131,1]]]
 ];
 const cast=lines.map(([k,size,route],i)=>{
  const [x,y,pause]=route[0];gait.sheet(k);
  return {w:gait.walker(x,y,i===2?2:6),k,route,size,step:0,pause,hero:i===2}
 });
 let last=0,origin;
 function frame(now){
  if(!c.isConnected||mode!=='title')return;
  requestAnimationFrame(frame);
  if(now-last<(reduced?220:33)||document.hidden)return;
  const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;
  origin??=now;const t=reduced?0:now-origin,dt=reduced?0:Math.min(.1,(now-last)/1000);last=now;
  const z=Math.max(w/832,h/466),r=Math.min(1.75,window.devicePixelRatio||1);
  if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r)}
  g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);
  g.setTransform(z*r,0,0,z*r,.5*(w-z*832)*r,.25*(h-z*466)*r);
  for(const a of cast){
   const w=a.w;
   if((a.pause-=dt)>0||!dt){
    w.walking=false;
    const b=cast[a.hero?1:2].w;gait.face(w,b.x-w.x,b.y-w.y);
   }else{
    const n=(a.step+1)%a.route.length,[x,y,delay]=a.route[n];
    const d=Math.min(1,.88*a.size*dt/(Math.hypot(w.x-x,1.65*(w.y-y))||1));
    gait.move(w,w.x+(x-w.x)*d,w.y+(y-w.y)*d,a.size*(a.k>=12?a.k>=16?.87:.71:1));
    if(d===1){a.step=n;a.pause=delay}
   }
  }
  gait.crowd(g,cast.slice(),t);
  for(let j=0;j<36;j++){
   const x=(j*271+Math.sin(t*.00061+j)*13+t*.019)%850,y=(j*143+t*(.018+.003*(j%4)))%470;
   g.save();g.translate(x,y);g.rotate(t*.002+j);g.fillStyle=['#b53521','#efa839','#ffe7a0'][j%3];g.fillRect(-3,-1.4,5.5,2.8);g.restore()
  }
 }
 requestAnimationFrame(frame)
}
