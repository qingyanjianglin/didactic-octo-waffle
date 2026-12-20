'use strict';
// One saved outfit per character. Draw palette changes only on garment or hair pixels.
// The original canvases and sprite sheets remain shared by NPCs and previews.
const appearance22=(()=>{
 const fabrics=['行云','金阙','赤岭','碧潮'];
 const dyes=[['原色',''],['海青','#178b8a'],['朱砂','#b33b35'],['靛蓝','#3759af'],['云紫','#8250ac'],['月白','#d9dacd'],['墨竹','#35434d'],['秋杏','#d7953a']];
 const hair=[['原色',''],['乌木','#332739'],['银灰','#bec2d0'],['赤褐','#8c4438'],['黛蓝','#273c73']];
 const head=['素发','桃花簪','鹤羽','金冠'];
 const cloaks=['无','绯云披风','青岚斗篷','霜雪羽衣'];
 const cloth=['#ffffff','#ad2d3a','#188482','#bedcef'];
 const defaults=()=>({outfit:state?.front?.look||0,color:0,hair:0,pin:0,cape:0});
 const valid=d=>d===undefined||!!d&&typeof d==='object'&&!Array.isArray(d)&&[['outfit',4],['color',8],['pin',4],['hair',5],['cape',4]].every(([k,m])=>Number.isInteger(d[k])&&d[k]>=0&&d[k]<m);
 const fresh=(width,height)=>{const c=document.createElement('canvas');c.width=width;c.height=height;return c};
 const rgb=hex=>hex?[1,3,5].map(i=>parseInt(hex.substr(i,2),16)):null;
 function dye(ctx,W,H,d,pose=false,face=false,person=0){
   const robe=rgb(dyes[d.color][1]),head=rgb(hair[d.hair][1]);
   if(!robe&&!head)return;
   let data;try{data=ctx.getImageData(0,0,W,H)}catch{return}
   const p=data.data;
   for(let y=0;y<H;y++){
     const v=pose?(y%156)/156:y/H;
     if(!head&&v<(pose?.305:face?.675:.155))continue;
     if(!robe&&v>(pose?.502:face?.72:.375))continue;
     for(let x=0,at=y*W*4;x<W;x++,at+=4){
       if(p[at+3]<70)continue;
       const r=p[at],g=p[at+1],b=p[at+2];
       const u=pose?(x%132)/132:x/W;
       const l=.29*r+.54*g+.17*b;
       if(l<13||l>248)continue;
       const warm=r>g*1.12&&g>b*1.10&&r>88;
       const flesh=warm&&g>r*.47&&r>134;
       const gold=r>g&&g>b*1.42&&r>105&&g>r*.63;
       let ink=null;
       if(head&&l<116&&!warm&&Math.abs(u-.5)<(pose?.26:.47)&&(
          pose?v<.31||v<.47&&l<36:
          face?v<.48||v<.72&&u>.58:
          v<.18||v<.38&&u<.39)){
         if(face&&(g>r*1.35||b>r*1.64))continue;
         ink=head;
       }else if(robe&&!flesh&&!gold&&(pose?v>.315&&v<.74:face?v>.675:v>.177&&v<.898)){
         if(pose&&v<.42&&Math.abs(u-.5)<.112&&l<85)continue;
         if(face&&u>.37&&u<.68&&v<.76&&r>g)continue;
         if(!pose&&!face&&r>114&&g>r*.54&&b<g)continue;
         if(face&&g>r*1.7&&b>r*1.45&&l<57)continue;
         if(l<28||Math.max(r,g,b)-Math.min(r,g,b)<8&&l<100)continue;
         ink=robe;
       }
       if(!ink)continue;
       const center=ink===head?55:(person===1?166:person===3?97:70);
       const mix=ink===head?.85:.90;
       for(let t=0;t<3;t++){
         const val=ink[t];
         const line=l<=center?val*(.14+.86*l/center):val+(255-val)*(l-center)/(255-center);
         p[at+t]=p[at+t]*(1-mix)+line*mix
       }
     }
   }
   ctx.putImageData(data,0,0)
 }
 function shape(c,path,fill,edge='#332033',line=1.3){
   const p=new Path2D(path);c.fillStyle=fill;c.fill(p);
   if(edge){c.lineWidth=line;c.strokeStyle=edge;c.stroke(p)}
 }
 function pin(c,kind,x,y,s){
   if(!kind)return;c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';
   if(kind===1){
     shape(c,'M-2 0 L-1 13 L-4 19 L-1 17 L1 21 L2 7 L1 0Z','#a62742','#5f2436',.8);
     for(let i=0;i<5;i++){c.rotate(Math.PI*2/5);shape(c,'M0 0 Q-6 -4 -3 -7 Q-1 -8 0 -6 Q4 -9 4 -4 Q4 -2 0 0Z','#f494a4','#652941',.9)}
     c.fillStyle='#ffd792';c.beginPath();c.arc(0,0,2.7,0,2*Math.PI);c.fill()
   }else if(kind===2){
     shape(c,'M-2 6 L0 -6 L-2 -4 L-1 -13 Q0 -21 8 -25 L10 -14 L6 -10 L9 -11 L6 -5 Z','#eefff6','#154052',1.2);
     shape(c,'M-2 7 L7 -19 L1 9 Z','#419ea1','#31525a',.7);
     shape(c,'M-4 1 L0 -2 L3 1 L0 6 Z','#f9d68b','#735037',1);
   }else{
     shape(c,'M-12 -7 L-7 -3 L-1 -13 L5 -3 L11 -8 L9 3 Q0 7 -10 3 Z','#e4a642','#5d3926');
     shape(c,'M-5 0 L-1 -7 L3 0 L-1 4 Z','#4ee2d9','#ffe6a7');
     shape(c,'M-11 3 L11 3 L9 6 L-9 6 Z','#ffdf89','#60371c',.75)
   }
   c.restore()
 }
 function cape(c,kind,row,x,y,cycle,walking){
   c.save();c.translate(x,y);c.scale(kind===2?.94:1,kind===2?.6:1);
   const drift=Math.sin(cycle)*5+(walking?5:0),back=row>2?1:0;
   c.rotate(row===2?.40:row===1||row===3?.21:0);
   const mat=c.createLinearGradient(-17,0,30,36);
   mat.addColorStop(0,cloth[kind]);mat.addColorStop(1,['','#661e37','#0e3e51','#7a90b4'][kind]);
   shape(c,'M-16 -2 Q-25 18 '+(-32-drift)+' 54 L'+(-41-drift)+' 62 Q-22 61 -10 56 Q8 67 29 58 Q20 39 17 2 Q5 -10 -16 -2Z',mat,'#272436',1.4);
   shape(c,'M-13 3 Q-17 42 -26 58 L-12 51 L1 16 L4 56 L19 55 Q10 43 13 5Z','#140c292e',null);
   c.lineWidth=1.8;c.strokeStyle='#f4d489';c.beginPath();c.moveTo(-34-drift,58);c.lineTo(-10,53);c.quadraticCurveTo(5,61,27,55);c.stroke();
   if(back)shape(c,'M-8 21 L-5 27 L0 23 L6 27 L10 21 L5 36 L0 39 L-6 35Z','#ffdfa5','#7a5137',1);
   c.restore()
 }
 function transform(img,d,model,crop){
   const sheet=fresh(crop?132:img.naturalWidth,crop?156:img.naturalHeight);
   const origin=sheet.getContext('2d',{willReadFrequently:true});
   if(crop)origin.drawImage(img,132*crop[0],156*crop[1],132,156,0,0,132,156);
   else origin.drawImage(img,0,0);
   dye(origin,sheet.width,sheet.height,d,true,false,d.outfit);
   for(let j=0;j<(crop?1:5);j++)for(let i=0;i<(crop?1:16);i++){
     const f=crop?crop[0]:i,row=crop?crop[1]:j;
     const walking=f<12,cycle=Math.PI*2*f/(walking?12:4),bob=walking?4+4*Math.sin(cycle*2+1):Math.sin(cycle);
     const x=66+([0,1,-1,-2,0][row]),y=22+bob;
     origin.save();origin.translate(132*i,156*j);origin.beginPath();origin.rect(0,0,132,156);origin.clip();
     if(d.cape){
       if(row<3)origin.globalCompositeOperation='destination-over';
       cape(origin,d.cape,row,x,y+30,cycle,walking);
       origin.globalCompositeOperation='source-over';
       if(row<=1)shape(origin,'M49 '+(y+30)+' Q61 '+(y+42)+' 83 '+(y+30)+' L81 '+(y+36)+' Q67 '+(y+48)+' 51 '+(y+37)+' Z',cloth[d.cape],'#56384b',1);
     }
     if(d.pin)pin(origin,d.pin,x+(d.pin===3?0:row===2?-10:12),y+(d.pin===3?-3:7),.91);
     origin.restore()
   }
   sheet.naturalWidth=sheet.width;sheet.naturalHeight=sheet.height;
   return sheet;
 }
 // Release references on the next outfit or age transition. NPCs never use the dyed sheet.
 let cached=null,cacheKey='';
 function sheet(model,original){
   const d=typeof state==='undefined'?null:state?.appearance22;
   if(!d||!valid(d)||!original?.naturalWidth)return original;
   const k=model-model%4+d.outfit,img=gait.sheet(k);
   if(!img.naturalWidth)return original;
   const code=[k,d.color,d.pin,d.hair,d.cape].join(':');
   if(code===cacheKey&&cached)return cached;
   cacheKey=code;cached=transform(img,d,k);
   return cached;
 }
 function portraitOverlay(image,canvas,d,look){
   const w=canvas.width=image.naturalWidth,h=canvas.height=image.naturalHeight;
   if(!w)return;
   const c=canvas.getContext('2d',{willReadFrequently:true}),face=h<1.3*w;
   c.drawImage(image,0,0);const tint=d.color||((look!==d.outfit)?[3,5,2,1][d.outfit]:0);
   dye(c,w,h,{...d,color:tint},false,face,look);
   c.save();c.scale(w/300,h/(face?300:520));
   if(d.cape){
     const capeColor=cloth[d.cape];
     if(face){
       shape(c,'M25 300 Q46 248 88 246 L109 226 Q136 261 198 244 Q235 242 257 290 L267 300 L211 300 L185 262 Q119 278 87 251 L67 260 L51 300Z',capeColor,'#4b2632',3);
       shape(c,'M103 245 L120 247 L123 261 L110 268 L99 258Z','#f4c369','#614035',2);
       shape(c,'M105 251 L115 251 L117 259 L110 262 L106 258Z','#3c9a99','#fff1aa',1);
     }else{
       c.globalCompositeOperation='destination-over';
       shape(c,'M119 128 Q59 160 35 289 Q20 320 6 341 Q120 317 143 251 L156 149Z',capeColor,'#352538',3);
       c.globalCompositeOperation='source-over';
     }
   }
   if(d.pin){
     const positions=face?[[217,70],[226,76],[218,79],[225,56]]:[[122,49],[164,45],[143,43],[160,48]];
     const pos=positions[look]||positions[0];pin(c,d.pin,pos[0]-(d.pin===3&&face?31:0),pos[1]-(d.pin===3&&face?24:0),face?2.2:1.1)
   }
   c.restore()
 }
 function portrait(img,id){
   const parent=img.parentElement;
   parent.querySelector('.maskLook22')?.remove();img.style.opacity='';
   const d=typeof state==='undefined'?null:state?.appearance22;if(!d||!valid(d)||id!=='me')return;
   const draw=()=>{
     if(!img.isConnected||!img.naturalWidth||img.closest('.talk15')?.dataset.id!=='me')return;
     parent.querySelector('.maskLook22')?.remove();
     const canvas=fresh(1,1);canvas.className='maskLook22';
     portraitOverlay(img,canvas,d,state.front.look);
     img.style.opacity='0';parent.append(canvas);
   };
   if(img.complete)queueMicrotask(draw);else img.addEventListener('load',draw,{once:true})
 }
 function open(back=explore){
   if(!state)return;
   const d={...(state.appearance22||defaults())},face=state.front.look;
   const go=typeof back==='function'?back:explore;
   let pose=0,walk=true;
   mode='dialog';syncMode();overlay.hidden=false;
   const root=document.createElement('section');root.className='atelier22';
   root.innerHTML='<div class="mirror22"><div class="floor22"></div><canvas width="440" height="440" class="tailoring22" aria-label="换装预览"></canvas><canvas class="avatar22" aria-label="对话立绘"></canvas><div class="turn22"><button aria-label="向左转">‹</button><button>行走</button><button aria-label="向右转">›</button></div></div><div class="dresser22"><h2>更衣 <small></small></h2><div class="rack22"></div><div class="dressSave22"><button>取消</button><button>还原</button><button class="primary">穿戴出门</button></div></div>';
   overlay.replaceChildren(root);overlay.scrollTop=0;
   const $q=q=>root.querySelector(q);
   $q('h2 small').textContent=birth16.name()+' · '+years.age()+' 岁';
   const img=new Image(),avatar=$q('.avatar22'),preview=$q('.tailoring22'),c=preview.getContext('2d');
   const rack=$q('.rack22');
   function renderPortrait(){if(img.naturalWidth)portraitOverlay(img,avatar,d,face)}
   img.onload=renderPortrait;img.src=birth16.picture(face);
   const rows=[['outfit','衣装',fabrics],['color','染色',dyes],['hair','发色',hair],['pin','发饰',head],['cape','披风',cloaks]];
   const thumbnail=new Map();
   function reset(){
     thumbnail.clear();renderPortrait();
     for(const b of rack.querySelectorAll('button'))b.setAttribute('aria-pressed',String(d[b.dataset.kind]===Number(b.dataset.value)));
   }
   for(const [kind,title,list] of rows){
     const row=document.createElement('div'),label=document.createElement('span');row.className='rackLine22 row22-'+kind;label.textContent=title;row.append(label);rack.append(row);
     list.forEach((option,i)=>{
       const b=document.createElement('button'),color=Array.isArray(option),text=color?option[0]:option;
       b.dataset.kind=kind;b.dataset.value=i;b.textContent=text;
       if(color&&i){b.className='swatch22';b.style.setProperty('--fabric22',option[1]);b.title=text;b.setAttribute('aria-label',title+' · '+text)}
       b.onclick=()=>{d[kind]=i;reset()};row.append(b)
     })
   }
   reset();const [ccw,motion,cw]=root.querySelectorAll('.turn22 button');
   ccw.onclick=()=>{pose=(pose+7)%8;thumbnail.clear()};cw.onclick=()=>{pose=(pose+1)%8;thumbnail.clear()};
   motion.onclick=()=>{walk=!walk;motion.textContent=walk?'行走':'站立'};
   const [cancel,clear,commit]=root.querySelectorAll('.dressSave22 button');
   cancel.onclick=go;clear.onclick=()=>{Object.assign(d,defaults());reset()};
   commit.onclick=()=>{
     if(!root.isConnected)return;
     state.appearance22={...d};cached=null;writeCheckpoint();go();
   };
   let last=-100;
   const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
   function frame(t){
      if(!root.isConnected||overlay.hidden||mode!=='dialog')return;
      requestAnimationFrame(frame);
      if(t-last<55||document.hidden)return;last=t;
      const model=birth16.model()-face+d.outfit,s=gait.sheet(model);if(!s.naturalWidth)return;
      const [i,j,flip]=gait.frame({cycle:t/900%1,dir:pose,offset:0,walking:walk&&!calm},calm?0:t);
      if(!thumbnail.has(i))thumbnail.set(i,transform(s,d,model,[i,j]));
      c.clearRect(0,0,preview.width,preview.height);c.save();c.translate(220,357);c.scale(flip*2.62,2.62);c.drawImage(thumbnail.get(i),-66,-129);c.restore()
   }
   requestAnimationFrame(frame)
 }
 return {valid,open,portrait,sheet}
})();
