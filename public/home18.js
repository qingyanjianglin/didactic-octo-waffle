'use strict';
// Foreground maple leaves and fireflies over the new hand-painted river valley.
function square18(p){
 const card=document.querySelector('.titleCard');if(!card)return;
 const root=card.parentNode,copy=card.querySelector('.copy');
 const sigil=document.createElement('div');sigil.className='volume22';
 sigil.textContent='月 下 归 途';copy.prepend(sigil);
 card.classList.toggle('return22',!!p);
 const canvas=document.createElement('canvas');canvas.className='square18';canvas.setAttribute('aria-hidden','true');card.before(canvas);
 const g=canvas.getContext('2d');
 let last=0;
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches||document.body.classList.contains('eco22');
 const leaf=new Path2D('M 0 0 Q -1 -4 -8 -5 L -4 -6 L -7 -12 L -1 -8 L 1 -17 L 4 -8 L 11 -10 L 7 -5 L 11 -3 L 3 -2 L 1 0 Z');
 function frame(now){
  if(!canvas.isConnected||mode!=='title')return;
  if(!calm)requestAnimationFrame(frame);
  if(!calm&&now-last<40||document.hidden)return;
  last=now;
  const w=root.clientWidth,h=root.clientHeight;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const t=calm?0:now*.001;
  g.clearRect(0,0,w,h);
  for(let i=0;i<14;i++){
   const u=((t*.037*(.7+i%4*.21)+.19*i)%1);
   const a=t*(1.1+(i%3)*.5)+i;
   const x=((i*.461+u*.48+.033*Math.sin(a)+.1)%1)*w;
   const y=(u*1.14-.07)*h;
   g.save();g.translate(x,y);g.rotate(a*.75+.4*Math.sin(a));g.scale(.28+.4*Math.sin(a),.34+(i%4)*.09);
   g.globalAlpha=.8;g.fillStyle=['#ba351b','#e58129','#fd6025','#e9a748'][i%4];g.fill(leaf);g.restore()
  }
  for(let i=0;i<55;i++){
   const x=w*((i*.1379+.009*Math.sin(i+t*.62))%1);
   const y=(.35+.75*((i*.781-t*(i%3+1)*.005+20)%1))*h;
   g.fillStyle='#ffe09a';g.globalAlpha=.28+.27*Math.sin(i+t*1.4);
   g.beginPath();g.arc(x,y,1+(i%4)*.32,0,Math.PI*2);g.fill();
  }
  g.globalAlpha=1;
 }
 requestAnimationFrame(frame)
}
