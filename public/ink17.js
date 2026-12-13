'use strict';
const ink17=(()=>{
 const land=key=>'land-'+({village:0,forest:1,star:2,sky:3,hall:4}[key]??0);
 const portraits={village:8,hall:9,star:10,sky:11,lan:12,yin:13,qiu:14,lu:15};
 const clues={
  village:['半张收据','银铃押给了药铺，收据上却盖着“已清”！','阿岚，你看这里！他们收过钱了。','出示收据，拿回银铃'],
  hall:['洇湿的纸角','斜着对光看，纸上还能读出“小满”两字。','那行字被雨水冲掉了，纸上还有印子。','交出残页，替小满作证'],
  star:['带泥的马镫','马镫上嵌着白石子，只有林中浅滩才有。','马走过浅滩！我认得这白石头。','让马夫辨认白石，免去马钱'],
  sky:['一片药叶','叶背有一道金线。是医馆用来止痛的金线草。','阿澈，我在门口找到了止痛草！','认出药叶，申请改考辨药']
 };
 const mark=()=>state?.childhood?.stage===1&&!state.childhood.found?clues[state.birth.faction]:null;
 function examine(){
  const q=mark();if(!q)return explore();
  state.childhood.found=true;addLog(q[1]);writeCheckpoint();gameSound.effect('find');
  encounter.show(q[0],[['me',q[1]]],[['带给'+characterOrigins.faction().contact,()=>{explore();opening.approach()}],['继续找找',explore]])
 }
 let last=-1;
 function weather(c,t,z,art){
  const forest=z==='forest',snow=!forest&&art==='star';
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  c.save();
  const k=Math.floor(t/6200);
  if(k!==last){last=k;gameSound.effect(forest?'stream':snow?'wind':'bird')}
  if(forest){
   c.fillStyle='#a6ffea99';
   for(let i=0;i<28;i++){
    const y=(t*.032+i*83)%560;if(y>256&&y<308)continue;
    c.fillRect(613+Math.sin(i*83)*14,y,6+i%10,2)
   }
  }
  for(let i=0;i<(snow?64:22);i++){
   const x=(i*173+Math.sin(t*.001+i)*22+t*.015)%1000,y=(i*97+t*(.026+i%4*.007))%560;
   c.fillStyle=snow?'#f4fdffdc':forest?'#dcff7eb0':art==='village'?'#fb6b30cf':'#ffd358da';
   c.fillRect(x,y,snow?3:6+4*Math.cos(t*.004+i),3);if(!snow)c.fillRect(x+2,y-2,3,3)
  }
  c.restore()
 }
 function burst(field,b,fx){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const g=b.grid,src=field.children[g.p],target=field.children[g.e],ally=fx.kind==='cover';
  const family=myths.current().family;
  const color=['#8ed8ff','#ffd46f','#ff825a','#83f7b5','#c0a1ff'][myths.current().family];
  const hit=fx.inflicted,def=fx.taken||fx.guarded||fx.kind;
  const layer=document.createElement('canvas');
  layer.width=field.offsetWidth*2;layer.height=field.offsetHeight*2;layer.className='impact17';
  field.append(layer);
  const c=layer.getContext('2d');c.scale(2,2);
  const at=tile=>[tile.offsetLeft+tile.offsetWidth/2,tile.offsetTop+tile.offsetHeight*.5];
  const [a,d]=at(src),[x,y]=at(target),start=performance.now();
  const len=Math.max(1,Math.hypot(x-a,y-d)),nx=(x-a)/len,ny=(y-d)/len;
  if(hit||fx.taken){
   const hurt=hit?target:src,unit=hurt.querySelector('.unit16'),sign=hit?1:-1;
   unit?.animate?.([{filter:'brightness(1)'},{filter:'brightness(2.1)',translate:sign*nx*8+'px '+sign*ny*8+'px'},{translate:'0 0'}],{delay:76,duration:208});
   if(hit){
    const actor=src.querySelector('canvas.unit16');
    actor?.animate?.([{translate:'0 0'},{translate:-4*nx+'px '+(-4*ny)+'px'},{translate:nx*12+'px '+ny*12+'px',offset:.37},{translate:'0 0'}],{duration:286})
   }
   gameSound.effect(hit?'strike'+family:'hurt')
  }
  function drawArt(f){
   const u=Math.min(f*3.7,1);
   c.save();c.lineJoin='round';c.lineCap='round';c.shadowColor=color;c.shadowBlur=7;c.translate(a,d);c.rotate(Math.atan2(y-d,x-a));
   c.strokeStyle=color;c.lineWidth=2;
   if(family===0){
    for(let pass=0;pass<2;pass++){
     c.beginPath();c.moveTo(0,0);
     for(let j=1;j<=12;j++)c.lineTo(len*u*j/12,j===12?0:(4+pass*5)*Math.sin(j*19.37+Math.floor(f*16)*1.6+pass*3));
     c.stroke();c.strokeStyle='#effaff';c.lineWidth=1
    }
   }else if(family===1){
    for(let j=0;j<2;j++){
     c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.56,(-46+j*28)*u,len*u,0);
     c.quadraticCurveTo(len*.62,(-34+j*27)*u,0,0);c.fillStyle=j?color:'#ffeecd';c.fill()
    }
   }else if(family===2){
    c.translate(len,0);c.rotate(-.58);
    for(let j=-1;j<=1;j++){
     c.beginPath();c.moveTo(-26,j*10-5);c.quadraticCurveTo(10,12*j+8,37*u,8*j);
     c.quadraticCurveTo(9,12*j,-26,j*10-5);c.fillStyle=j?color:'#fff2d7';c.fill()
    }
   }else if(family===3){
    for(let j=0;j<3;j++){
     c.beginPath();c.moveTo(0,0);c.bezierCurveTo(len*.2,-50+j*48,len*.68,60-j*61,u*len,0);c.stroke();
    }
    c.translate(len*u,0);c.rotate(f*2);c.fillStyle='#e7ffce';
    for(let j=0;j<7;j++){c.rotate(Math.PI*2/7);c.beginPath();c.ellipse(15+27*f,0,7,3,0,0,Math.PI*2);c.fill()}
   }else{
    c.translate(len*u,0);c.rotate(f*2.3);
    for(let j=0;j<3;j++){
     c.rotate(Math.PI/3);c.beginPath();c.rect(-19,-19,38,38);c.stroke()
    }
    c.fillStyle='#fff7da';c.fillRect(-5,-5,10,10)
   }
   c.restore()
  }
  function frame(now){
   const f=Math.max(0,(now-start)/470);
   if(f>=1||!field.isConnected){layer.remove();return}
   c.clearRect(0,0,layer.width,layer.height);
   c.globalAlpha=Math.min(1,1.8*(1-f));
   c.lineWidth=2;c.strokeStyle=hit?color:ally?'#8ce2ff':'#ffcf77';
   if(hit)drawArt(f);
   if(ally||fx.action==='guard'||fx.action==='path2'){
    c.save();c.translate(a,d);c.rotate(Math.atan2(y-d,x-a));
    c.strokeStyle=ally?'#a8f9ff':'#ffe697';c.lineWidth=3;c.beginPath();c.arc(0,0,26+f*9,-1.25,1.25);c.stroke();
    c.lineWidth=1;c.beginPath();c.arc(0,0,32+f*16,-1,1);c.stroke();c.restore()
   }
   for(const [cx,cy,on] of [[x,y,hit],[a,d,def]]){
    if(!on)continue;
    c.beginPath();c.ellipse(cx,cy,15+29*f,(ally?24:10)+20*f,0,0,Math.PI*2);c.stroke();
    for(let j=0;j<19;j++){
     const theta=j*2.4,r=(19+9*(j%5))*Math.sqrt(f);
     c.fillStyle=j%3?c.strokeStyle:'#fffbe3';c.fillRect(cx+Math.cos(theta)*r,cy+Math.sin(theta)*r-f*10,4,3)
    }
   }
   requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
 }
 return {weather,land,portraits,clues,mark,examine,burst}
})();
