'use strict';
const arena22=(()=>{
  let active=false;
  const clock=v=>{v=Math.ceil(Math.max(0,v));return Math.floor(v/60)+':'+String(v%60).padStart(2,'0')};
  const colors={break:['#96edff','#459eed'],shadow:['#ffcfff','#965ae4'],guard:['#ffe9a6','#ed9d42'],ranged:['#a7f8ff','#34cbde'],bind:['#bae6ff','#657bef'],heal:['#baffd3','#39e8a3']};
  const shade=(style,n=0)=>(colors[style]||colors.break)[n];
  const cueTips={rush:'冲锋锁定后，横向避开红色轨迹。',wave:'向侧面移动，从两束光线之间穿过。',fall:'落星已经锁定，尽快跑出红圈。',quake:'退到圈外，或在内外圈重合前闪避。'};
  const guides=['集火','跟随','自主'];
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const tau=2*Math.PI;
  function oval(c,x,y,w,h,fill,stroke,width=1){
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  const paths=new Map();
  function shape(c,d,fill,stroke,width=1.6){
    if(!paths.has(d))paths.set(d,new Path2D(d));
    const p=paths.get(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
  }
  function stroke(c,points,ink,width) {
    c.beginPath();c.moveTo(points[0].x,points[0].y);
    for(const p of points.slice(1))c.lineTo(p.x,p.y);
    c.lineWidth=width;c.strokeStyle=ink;c.stroke();
  }
  function glow(c,x,y,r,rgb,alpha=.6) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba('+rgb+','+alpha+')');g.addColorStop(1,'rgba('+rgb+',0)');
    oval(c,x,y,r,r,g);
  }
  function diamond(c,x,y,r,fill) {
    c.save();c.translate(x,y);c.scale(r,r);
    shape(c,'M0 -1 Q.15 -.12 .64 0 Q.12 .1 0 1 Q-.15 .13 -.64 0 Q-.15 -.1 0 -1',fill);
    c.restore();
  }
  function guardian(c,b,t,scale,phase) {
    const running=b.state==='charge', moving=running||b.moving;
    const warning=b.state==='warn', stunned=b.state==='stun';
    const prep=warning?1-b.left/b.duration:0;
    const deep='#243360',mid='#7395c6',pale=c.createLinearGradient(0,-57,0,7);
    pale.addColorStop(0,'#fff9eb');pale.addColorStop(.55,'#f7f7ef');pale.addColorStop(1,'#c8dbec');
    const fire=phase===3?'#ffb488':phase===2?'#cfb9ff':'#77faff';
    c.save();
    c.translate(b.x,b.y);c.scale(Math.cos(b.angle)>0?-scale:scale,scale);
    c.lineJoin='round';c.lineCap='round';
    oval(c,3,1,61,12,'#13243b85');
    oval(c,0,1,43,8,'#10183071');
    const stride=moving?Math.sin(b.stride):0;
    const rise=prep*10+(stunned?11:0)+Math.sin(t*3)*1.9+Math.abs(stride)*3;
    // The paws move in opposing diagonal pairs. The knees flex during the windup.
    function leg(x,front,far) {
      const cycle=(front?1:-1)*(far?1:-1);
      const swing=cycle*stride*(running?24:14);
      const paw=x+swing+(front?-1:1)*(prep*11+4);
      const up=moving?Math.max(0,cycle*Math.cos(b.stride))*11:0;
      const ankle={x:paw,y:-4-up-(far?4:0)};
      const joints=[{x,y:-36+rise},{x:(x+paw)/2+(front?8:-8),y:-18+rise*.48-up*.5},ankle];
      stroke(c,joints,deep,14);stroke(c,joints,far?'#6282b3':'#c6e3e9',10);
      oval(c,paw-3,ankle.y,8,4.6,far?'#799bc1':'#effefb',deep,1.6);
      stroke(c,[{x:paw-5,y:ankle.y-5},{x:paw+4,y:ankle.y-6}],'#e3ae6d',3);
    }
    leg(-20,true,true);leg(31,false,true);
    c.save();c.translate(29,-36+rise*.7);
    for(let k=2;k>=0;k--){
      c.save();c.rotate(-.04-k*.56+Math.sin(t*2.6+k*1.3)*.12+(running?.23:0));
      c.scale(1-.075*k,1);
      const tail=c.createLinearGradient(5,0,90,-20);
      tail.addColorStop(0,'#465785');tail.addColorStop(.38,mid);tail.addColorStop(.7,'#d8f6ee');tail.addColorStop(1,fire);
      shape(c,'M-6 -6 C25 -33 47 -2 69 -16 Q84 -23 90 -44 Q96 -23 84 -8 L96 -13 Q81 15 52 13 L60 18 Q32 23 14 10 L0 5 Z',tail,deep,2);
      shape(c,'M7 -5 Q28 -24 58 -10 Q35 -10 30 -4 Q51 -7 67 -3 Q22 10 7 -5','#bccfe3');
      shape(c,'M50 -11 Q80 -12 90 -42 Q90 -15 69 -8 L78 -9 Q65 0 58 -1 L64 -6 Z',pale);
      shape(c,'M16 1 Q32 9 51 4 Q32 11 25 7 M42 -4 Q70 -3 82 -19 Q78 -9 69 -6 L72 -9 Q65 -4 42 -2 M33 -14 Q41 -16 56 -12 Q40 -13 33 -11','#fff7dc94');
      c.save();c.translate(85,-32);c.rotate(.3*Math.cos(t*3+k));diamond(c,5,-15,7,fire);c.restore();
      c.restore();
    }
    c.restore();
    leg(26,false,false);leg(-24,true,false);
    c.save();c.translate(0,rise);
    shape(c,'M-33 -46 Q-10 -62 23 -54 Q46 -52 43 -29 Q42 -19 29 -15 L27 -23 Q12 -15 4 -15 L8 -22 Q-6 -16 -26 -17 L-39 -29 Z','#c6e0ed',deep,2);
    shape(c,'M-22 -42 Q13 -62 37 -47 L29 -46 L40 -37 Q12 -47 -7 -34 L0 -41 Z','#f7fff7');
    shape(c,'M-7 -33 Q16 -28 34 -43 Q26 -27 19 -26 L21 -32 L7 -25 Z',mid);
    shape(c,'M-53 -66 Q-37 -87 -11 -76 L-18 -69 Q1 -75 13 -60 L1 -61 Q10 -51 21 -47 L4 -45 L11 -33 L-4 -35 Q-5 -22 -25 -12 L-23 -21 L-39 -12 Q-35 -23 -49 -31 Z',pale,deep,2);
    shape(c,'M-9 -63 Q-3 -51 12 -48 L-4 -45 L4 -36 L-12 -39 L-17 -28 L-39 -23 Z','#98bad9');
    shape(c,'M-46 -38 Q-23 -29 -9 -53',null,'#a54f49',6);
    shape(c,'M-49 -39 Q-25 -34 -12 -54',null,'#ffd184',2);
    oval(c,-32,-31,6,7,'#ec9963','#743b48',1.5);
    diamond(c,-32,-31,6,'#fff3ab');
    c.save();c.translate(-39, -54+prep*4);
    c.rotate(stunned?-.18:Math.sin(t*3.2)*.035);
    shape(c,'M-20 -10 L-32 -41 Q-15 -35 -11 -26 L4 -19 Q13 -37 31 -41 L24 -13 Q28 -3 34 1 L26 2 L31 8 Q15 9 13 17 L-5 24 Q-24 17 -32 7 Q-19 5 -20 -10Z',pale,deep,2);
    shape(c,'M-17 -15 L-26 -34 L-11 -20 Z M11 -19 L26 -35 L20 -11 Z','#f0a79e');
    shape(c,'M22 -10 Q20 7 4 14 L15 13 L-5 24 L13 18 L26 8 L21 6 L29 3 Z','#8cb4cd');
    shape(c,'M-28 4 Q-14 12 -11 1 L-24 -7 L-13 -5 L-5 2 L-2 -1 Q6 -10 17 -9 Q13 2 6 5 L10 5 Q6 12 -7 15 L-18 10Z','#375079');
    shape(c,'M-23 9 L-10 8 L-4 4 L-3 12 L6 10 Q3 17 -6 21 Q-15 18 -23 9','#fffcdf');
    shape(c,'M-22 7 Q-18 5 -13 8 L-17 12Z',deep);
    if(stunned)shape(c,'M-19 -1 l5 2 M-2 3 l9 -1',null,deep,2);
    else shape(c,'M-18 -3 Q-15 -1 -12 1 Q-17 2 -18 -3 M-1 2 L10 -4 Q9 5 -1 2',warning?'#ffc878':fire);
    shape(c,'M-6 -25 L-2 -16 L-6 -8 L-10 -16Z','#c73833','#94352a',1);
    shape(c,'M-10 -11 Q-15 -12 -16 -20 L-12 -17 Z M-2 -11 Q3 -12 4 -20 L0 -17 Z','#d75541');
    diamond(c,-6,-15,4,'#ffd29b');
    c.restore();c.restore();
    if(stunned){
      for(let i=0;i<3;i++)diamond(c,-35+22*Math.cos(t*6+i*tau/3),-93+6*Math.sin(t*6+i*tau/3),6,'#ffdc7c');
    }
    if(warning)glow(c,-44,-54+rise,38,'255,153,67',.28+prep*.34);
    c.restore();
  }
  function warnings(c,s,b) {
    if(b.state!=='warn')return;
    const progress=1-b.left/b.duration;
    const red='#ff6843',rim='#ffdd9d';
    const warnDisc=(p,r)=>{
      oval(c,p.x,p.y,r,r,'#ca252b74',red,3);
      oval(c,p.x,p.y,r*progress,r*progress,'#ff724136',rim,1.8);
    };
    c.save();
    if(b.attack==='rush'){
      c.lineCap='round';
      stroke(c,[b,b.target],'#ff794cbb',114);
      stroke(c,[b,b.target],'#6a263e89',108);
      const tip={x:b.x+(b.target.x-b.x)*progress,y:b.y+(b.target.y-b.y)*progress};
      stroke(c,[b,tip],'#ff734480',88);
      c.setLineDash([14,9]);stroke(c,[b,b.target],rim,2);c.setLineDash([]);
      const angle=Math.atan2(b.target.y-b.y,b.target.x-b.x);
      for(let n=48;n<action22.distance(b,b.target);n+=47){
        const p=action22.offset(b,angle,n);
        stroke(c,[action22.offset(p,angle-2.4,12),p,action22.offset(p,angle+2.4,12)],rim,3);
      }
    }
    if(b.attack==='wave'){
      for(const angle of action22.rays(s,b)){
        const end=action22.offset(b,angle,900);
        stroke(c,[b,end],'#d83025a8',12);
        stroke(c,[b,end],'#ffe4b2bf',1.5);
        const marker=action22.offset(b,angle,49+progress*70);
        diamond(c,marker.x,marker.y,8,'#ffed9c');
      }
    }
    if(b.attack==='quake')warnDisc(b,action22.quakeRadius(b.phase)+7);
    if(b.attack==='fall')for(const rock of b.falls){
      warnDisc(rock,74);
      if(s.variant==='rubble'){
        c.save();c.translate(rock.x,rock.y);oval(c,0,0,23*progress,9*progress,'#37251f96');
        c.translate(0,-110+progress*100);
        shape(c,'M-18 -8 L-6 -20 L13 -16 L20 3 L8 15 L-12 11 Z','#796761','#423632',2);
        shape(c,'M-18 -8 L-6 -20 L13 -16 L-1 -2 Z','#c69974');
        c.restore();
      }
    }
    c.restore();
  }
  // Emblems are vector brush shapes at a fixed supersampled resolution.
  const glyphs={
    dodge:'M3 24 L30 3 L24 17 L47 13 L15 45 L21 27 Z M0 32 L12 30 L7 36 Z M3 14 L14 10 L9 16 Z',
    fire:'M5 30 Q13 11 29 6 L22 15 Q11 20 5 30 M8 40 Q17 16 42 6 L35 17 Q19 21 8 40 M18 43 Q28 24 44 22 L39 31 Q29 31 18 43',
    guard:'M24 2 Q33 9 43 9 Q43 34 24 46 Q5 34 5 9 Q15 9 24 2 M24 8 L24 39 Q36 29 37 14 Z',
    swap:'M43 23 L30 15 L36 14 Q23 2 9 21 Q17 -2 39 10 L41 5 Z M5 25 L18 33 L12 34 Q25 46 39 27 Q31 50 9 38 L7 43 Z',
    break:'M27 2 L8 28 L21 26 L15 47 L41 17 L27 19 L38 2 Z',
    shadow:'M38 2 Q8 31 43 34 Q18 53 7 30 Q-1 10 38 2 M35 12 L38 19 L45 21 L38 24 L35 31 L32 24 L25 21 L32 19 Z',
    ranged:'M3 10 Q40 8 39 45 L34 35 L31 22 L18 14 Z M42 3 L38 16 L34 12 L8 43 L5 40 L31 9 L25 7 Z',
    bind:'M23 2 L28 15 L43 6 L34 21 L47 25 L32 28 L42 42 L27 34 L24 47 L19 34 L5 42 L14 28 L2 23 L16 20 L7 6 L21 15 Z M24 16 L17 24 L24 32 L31 24 Z',
    heal:'M24 3 Q36 19 24 37 Q12 19 24 3 M5 12 Q17 16 19 34 Q5 28 5 12 M43 12 Q31 16 29 34 Q43 28 43 12 M2 27 L24 41 L46 27 Q40 43 24 45 Q8 43 2 27',
  };
  function icon(el,key){
    const c=el.getContext('2d');el.width=el.height=120;c.scale(2.5,2.5);
    const g=c.createLinearGradient(0,5,12,42);g.addColorStop(0,'#ffffff');g.addColorStop(1,key==='fire'?'#ffd78a':shade(key));
    c.shadowColor='#121629';c.shadowBlur=7;c.fillStyle=g;
    c.fill(new Path2D(glyphs[key]||glyphs.break),'evenodd');
  }
  function halo(c,x,y,r,t,ink,arc=1){
    c.save();c.translate(x,y);c.scale(1,.43);
    oval(c,0,0,r,r,null,ink+'95',2);
    c.rotate(t);
    for(let i=0;i<4;i++){
      c.rotate(tau/4);
      c.beginPath();c.arc(0,0,r+5,-.47*arc,.47*arc);c.lineWidth=3;c.strokeStyle=ink;c.stroke();
      diamond(c,r,0,6,ink);
    }
    c.restore();
  }
  function sweep(c,x,y,angle,reach,age,wide,ink,back=false){
    if(age<=0||age>=1)return;
    c.save();c.translate(x,y);c.rotate(angle);c.scale(1,back?-1:1);
    c.globalAlpha*=Math.sin(Math.PI*Math.sqrt(age));
    c.rotate(-1.3+age*2.25);
    const len=wide?3.8:2.6;
    for(let j=0;j<3;j++){
      c.beginPath();
      for(let k=0;k<=22;k++){
        const u=k/22,a=1-len*u,b=reach*(1+j*.064-.17*u);
        c.lineTo(b*Math.cos(a),b*Math.sin(a)*.71);
      }
      for(let k=22;k>=0;k--){
        const u=k/22,a=1-len*u,b=reach*(1+j*.064-.17*u)-(j===0?17:4)*Math.sin(u*Math.PI);
        c.lineTo(b*Math.cos(a),b*Math.sin(a)*.71);
      }
      c.closePath();c.fillStyle=j===1?'#fffee9':ink+(j?'a8':'dd');c.fill();
    }
    c.restore();
  }
  function fly(c,f,calm,style){
    const q=clamp(f.left/f.life,0,1),t=1-q;
    const ink=shade(style),gold=f.critical?'#ffe094':ink;
    c.save();c.translate(f.x,f.y);c.globalAlpha=Math.min(1,q*2.2);
    if(f.type==='number'||f.type==='hurt'){
      const bad=f.type==='hurt',k=f.critical?1.12:1;
      const x=bad?-23:f.heal?27:f.critical?18:-8;
      const dy=clamp(f.y-86,18,95);
      c.font='900 '+Math.round((bad||f.critical?28:22)*(calm?1:k+Math.sin(t*Math.PI)*.12))+'px system-ui';c.textAlign='center';
      c.lineWidth=5;c.strokeStyle='#172236';c.fillStyle=bad?'#ff967b':f.heal?'#99ffd9':f.critical?'#ffdb76':'#ffffff';
      const y=-dy-(calm?0:Math.min(32,Math.max(0,f.y-dy-65))*t);c.strokeText(f.label,x,y);c.fillText(f.label,x,y);
    }else if(f.type==='arc'||f.type==='strike'){
      const big=f.type==='strike',dx=f.toX-f.x,dy=f.toY-f.y;
      const d=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);
      c.translate(0,-34);c.rotate(ang);
      const pts=Array.from({length:11},(_,i)=>({x:d*i/10,y:Math.sin(i*Math.PI/10)*Math.sin(i*2.258+f.x)*(big?11:5)}));
      c.globalAlpha*=q;
      stroke(c,pts,shade(style,1)+'88',big?8:4);stroke(c,pts,'#efffff',big?2:1.25);
      if(!calm&&big){
        const n=pts[Math.min(10,Math.floor(t*13))];diamond(c,n.x,n.y,11*q,'#fffbd7');
        for(let j=2;j<=8;j+=2){
          const p=pts[j];diamond(c,p.x,p.y+(j%4===0?-1:1)*(15+18*t),4*q,ink);
        }
      }
    }else if(f.type==='ring'||f.type==='blast'){
      const good=f.type==='ring',color=good?ink:'#ff8858',r=f.radius*(1-q*q);
      oval(c,0,0,r,r,color+(good?'0d':'25'),color+'cd',good?3*q:7*q);
      if(!calm)for(let i=0;i<13;i++){
        const a=i*tau/13;
        diamond(c,Math.cos(a)*r,Math.sin(a)*r,8*q,i%2?color:'#fff8ce');
      }
    }else if(f.type==='spark'){
      if(!calm)glow(c,0,-37,f.critical?75:40,'255,225,159',q*.63);
      c.translate(0,-37);
      for(let j=0;j<(calm?3:11);j++){
        c.rotate(2.4);const r=6+t*(f.critical?75:54)*(1-.35*Math.sin(j*17));
        c.fillStyle=j%3?gold:'#fff';
        c.beginPath();c.moveTo(r+12*q,0);c.lineTo(r,q*3);c.lineTo(r-19*q,0);c.lineTo(r,-q*3);c.closePath();c.fill();
      }
    }
    c.restore();
  }
  // The silhouette is built from separate upper/lower poses. The gripping
  // arm, weapon and slash travel around the shoulder, independently of gait.
  function human(c,u,w,model,size,t,role,style,coarse){
    const friend=role==='ally', hero=role==='hero', enemy=role==='foe', ink=enemy?'#ffb484':friend?'#9df5cb':shade(style);
    const injured=(enemy?u.hit:u.hurt)>0;
    const dash=u.dash>0,block=u.guard,casting=u.action==='skill',heavy=u.action==='heavy';
    const slashing=u.swing>0||enemy&&u.state==='charge';
    const age=slashing?clamp(1-(u.swing||u.left)/(heavy?.36:casting?.32:enemy?u.duration:.24),0,1):0;
    const attack=Math.sin(age*Math.PI),a=u.angle||0;
    const sign=Math.cos(a)<0?-1:1;
    const prep=enemy&&u.state==='warn'?1-u.left/u.duration:0;
    const original=gait.sheet(model),sheet=hero&&typeof appearance22!=='undefined'?appearance22.sheet(model,original):original;
    const [frame,row,flip]=gait.frame(w,t*1000),s=size/128;
    c.save();c.translate(u.x,u.y);
    oval(c,1,2,size*.33,size*.085,'#10243586');
    oval(c,1,2,size*.19,size*.048,'#090d2159');
    if(hero)halo(c,0,0,size*.29,t*1.1,ink,.8);
    if(friend)oval(c,0,1,size*.27,8,'#56dfac38','#a8fbd491',2);
    if(u.immune>0||u.shield>0||block){
      const charge=block&&u.charge>=.55;
      oval(c,0,-size*.43,size*.46,size*.55,charge?'#ffcc5e36':'#affff72b',charge?'#ffda74':'#aefff8',2.5);
      if(block){
        c.beginPath();c.arc(0,-size*.43,size*.49,-Math.PI/2,Math.min(u.charge/.55,1)*tau-Math.PI/2);
        c.lineWidth=5;c.strokeStyle='#ffde83';c.stroke();
      }
    }
    const horizontal=(dash?13:attack*10-(injured?5:0))*Math.cos(a);
    const vertical=(dash?8:attack*6)*Math.sin(a)-(heavy?11:4)*attack+prep*5;
    c.translate(horizontal,vertical);c.scale(s,s);
    const swing=heavy?attack*10:attack*5,lean=coarse?0:dash?.3*sign:injured?-.18*sign:sign*(swing/65-(block?.09:0)-prep*.14);
    if(sheet.naturalWidth){
      const stamp=(f,sy,h)=>{
        c.save();c.scale(flip,1);
        c.drawImage(sheet,f*132,row*156+sy,132,h,-66,sy-129,132,h);c.restore();
      };
      if(!slashing&&!block&&!dash&&!injured&&!prep)stamp(frame,0,156);
      else{
        const pose=dash?0:slashing?Math.min(11,Math.floor(age*12)):frame;
        stamp(pose,82,74);
        c.save();c.translate(0,-44);c.rotate(lean);c.translate(0,44);stamp(pose,0,87);c.restore();
      }
    }else{
      oval(c,0,-53,24,41,'#153446',ink,3);diamond(c,0,-55,19,ink);
    }
    if(slashing||block||prep){
      c.save();c.translate(8*sign,-59);c.rotate(a);
      const lateral=(u.combo%2?-1:1);
      const spread=block?-.9:prep?-.32-1.4*prep:lateral*(age*2.6-1.4);
      const ex=9+7*attack,ey=15*lateral;
      const hand={x:ex+16*Math.cos(spread),y:ey+16*Math.sin(spread)};
      const bones=[{x:0,y:0},{x:ex,y:ey},hand];
      stroke(c,bones,'#091d39',13);stroke(c,bones,enemy?'#855147':'#274069',10);
      oval(c,hand.x,hand.y,6,6,'#ffdbaa','#3f2837',1);
      c.translate(hand.x,hand.y);c.rotate(spread*.9);
      if(block||style==='guard'){
        shape(c,'M-5 -24 Q5 -32 16 -28 L22 0 Q18 29 3 33 L-7 22 Z','#365b70','#ffdf91',3);
        diamond(c,8,0,9,'#fff6ca');
      }else if(style==='heal'){
        shape(c,'M-15 -3 L18 -3 L43 -13 L39 -3 L48 0 L39 3 L43 13 L18 3 L-15 3 Z','#8afcbb','#253949',2);
        diamond(c,30,0,11,'#fffcc6');
      }else if(style==='bind'){
        shape(c,'M-23 -9 L39 -9 L22 0 L39 9 L-23 9 L-10 0 Z','#769de8','#c0f7ff',1.6);
        diamond(c,30,0,11,'#fffcc6');
      }else if(style==='ranged'){
        shape(c,'M0 -40 Q43 0 0 40 L11 16 Q20 0 11 -16 Z',ink,'#22374d',2);
        stroke(c,[{x:0,y:-39},{x:-9,y:0},{x:0,y:39}],ink,1.7);diamond(c,21,0,10,'#fff6dd');
      }else if(style==='shadow'){
        for(let n=-1;n<=1;n++){
          c.save();c.rotate(n*.22);
          shape(c,'M-4 -4 Q29 -11 49 1 Q27 -2 5 4 Z',ink,'#39224b',1.5);c.restore();
        }
      }else{
        shape(c,'M-10 0 L3 -3 L5 -11 L10 -6 L42 -4 L59 0 L40 5 L10 6 L4 12 L3 4 Z',ink,'#273850',1.8);
        shape(c,'M8 0 L52 0 L12 -5 Z','#fff');diamond(c,7,0,6,'#f5b755');
      }
      c.restore();
    }
    if(!coarse&&slashing){
      if(['ranged','heal','bind'].includes(style)){
        const charge=6+15*Math.sin(age*Math.PI);
        const x=Math.cos(a)*43,y=-46+Math.sin(a)*43;
        oval(c,x,y,charge*.7,charge*.7,ink+'30',ink,2);
        diamond(c,x,y,charge,'#fffce4');
      }else sweep(c,0,-47,a,heavy?114:casting?102:78,age,heavy||casting,ink,u.combo%2===0);
    }
    if(hero&&u.domain>0&&!coarse){
      c.save();c.translate(0,-61);
      for(let i=0;i<7;i++){const height=(t*83+i*17)%111;
        diamond(c,39*Math.cos(t*3+i*8),52-height,5*Math.sin(height/111*Math.PI),ink)}
      c.restore();
    }
    if(hero){diamond(c,0,-133,8,'#ffdf93');diamond(c,0,-133,3,'#f6ffff')}
    c.restore();
  }
  function beast(c,b,w,img,type,t,k,calm,edge){
    if(!img?.naturalWidth){
      if(type>=0&&!img.complete){halo(c,b.x,b.y,38,t,'#ffe4aa');return}
      c.save();c.translate(b.x,b.y);
      c.rotate(!calm&&b.hit>0?Math.sin(b.hit*22)*.095:0);
      c.translate(-b.x,-b.y);
      guardian(c,{...b,moving:w.walking,stride:w.cycle*tau},t,k,b.phase);
      c.restore();return;
    }
    // Separate foot pivots beneath a shoulder driven by the windup. Three
    // original sheet slices include the tip of the neighboring creature.
    // Restore just the missing snout, horn or claw at the left boundary.
    const [foot,joint,divs]=[
      [390,292,[0,93,158,241,430]],[376,282,[0,82,174,297,430]],[370,304,[0,145,238,329,430]],
      [380,375,[]],[383,321,[0,90,167,286,430]],[379,290,[0,109,195,293,430]]
    ][type];
    const air=type===3,run=b.state==='charge',pre=b.state==='warn'?1-b.left/b.duration:0;
    const stride=w.cycle*tau,span=calm?0:w.walking?Math.sin(stride):0;
    const hurt=(b.hit>0?1:0),low=b.state==='stun';
    const lift=air?8+Math.sin(t*4)*6:Math.abs(span)*2;
    c.save();c.translate(b.x,b.y);oval(c,3,2,62*k,10*k,'#09152480');
    c.scale((Math.cos(b.angle)>0?-1:1)*k*.337,k*.337);
    c.translate(-215,-foot-lift);
    if(air){
      c.save();c.beginPath();c.rect(0,0,394,427);c.clip();c.drawImage(img,0,0);c.restore();
    }else{
      for(let i=0;i<divs.length-1;i++){
        const x=divs[i],wid=divs[i+1]-x,mid=x+wid/2,shift=span*([1,-1,-1,1][i]);
        c.save();c.translate(mid,joint);c.rotate(shift*(run?.47:.25));
        c.drawImage(img,x,joint-6,wid,foot-joint+11,-wid/2,-6,wid,foot-joint+11);c.restore();
      }
      c.save();c.translate(215,joint);c.rotate(calm?0:pre*-.087+hurt*.08-(low?.09:0));
      c.translate(-215,-joint+Math.sin(t*3)*2);
      const end=type===0?398:type===1?418:430;
      c.drawImage(img,0,0,end,joint+7,0,0,end,joint+7);
      if(edge?.naturalWidth){
        const sx=type===2?418:396,sy=type===1?140:type===2?103:88;
        c.drawImage(edge,sx,sy,430-sx,107,sx-430,sy,430-sx,107);
        if(type===4)c.drawImage(edge,396,340,34,45,-34,340,34,45);
      }
      c.restore();
    }
    c.restore();
    if(pre)glow(c,b.x,b.y-52*k,56*k,'244,106,46',.26+pre*.35);
    if(run&&!calm){
      c.save();c.translate(b.x,b.y-34*k);c.rotate(b.angle);
      for(let i=-2;i<=2;i++){
        c.fillStyle=i%2?'#ffe899a8':'#fff1ca6b';
        c.beginPath();c.moveTo(-12,i*11);c.lineTo(-90-16*Math.abs(i),i*15);c.lineTo(-35,i*11-3);c.fill();
      }
      c.restore()
    }
    if(low) for(let j=0;j<3;j++)diamond(c,b.x+Math.cos(t*5+j*2.09)*26,b.y-k*110+Math.sin(t*5+j*2.09)*5,7,'#ffe099');
  }
  function obstacle(c,o){
    c.save();c.translate(o.x,o.y);c.scale(o.r/32,o.r/32);
    oval(c,0,0,34,29,'#0a151b7f','#aab4a899',2);
    shape(c,'M-31 3 L-21 -24 L-10 -36 L11 -35 L25 -21 L32 5 L20 19 L-12 19 Z','#3c4848','#253838',2);
    shape(c,'M-30 1 L-21 -25 L-7 -36 L10 -36 L22 -24 L-6 -12 Z','#819082');
    shape(c,'M-9 -12 L22 -24 L32 5 L16 12 L1 4 Z','#596c66');
    shape(c,'M-24 -17 L-6 -40 L8 -38 L17 -30 L-11 -25 Z','#a5ae91');
    shape(c,'M-18 -27 L-12 -48 L-5 -28 L5 -44 L1 -24 M-24 -15 L-36 -21 L-28 -11 Z','#456651');
    c.restore();
  }
  function domain(c,s,calm){
    const h=s.hero,ink=shade(s.style),fade=clamp(h.domain*2,0,1);
    c.save();c.translate(h.x,h.y);c.globalAlpha=fade;
    const radial=c.createRadialGradient(0,0,25,0,0,220);
    radial.addColorStop(0,ink+'30');radial.addColorStop(.66,ink+'08');radial.addColorStop(1,ink+'45');
    oval(c,0,0,220,220,radial,ink+'c8',2);
    if(!calm){
      c.rotate(s.elapsed*.54);
      for(let i=0;i<12;i++){
        c.rotate(tau/12);
        c.beginPath();c.arc(0,0,207,-.193,.193);c.strokeStyle=ink;c.lineWidth=2;c.stroke();
        diamond(c,212,0,10,'#ffe9bb');
        c.strokeStyle=ink+'88';c.beginPath();c.moveTo(203,0);c.lineTo(153,41);c.lineTo(175,98);c.stroke();
      }
      c.rotate(-s.elapsed*1.4);
      for(let i=0;i<8;i++){
        c.rotate(tau/8);diamond(c,61,0,6,ink);
      }
    }
    c.restore();
  }
  function puppet(c,b,w,t,calm){
    const wind=b.state==='warn'?1-b.left/b.duration:0;
    const striking=b.state==='charge',fallen=b.state==='stun',hit=b.hit>0;
    const sway=w.walking&&!calm?Math.sin(w.cycle*tau):0,side=Math.cos(b.angle)>0?-1:1;
    const gaitY=Math.abs(sway)*4;
    c.save();c.translate(b.x,b.y);c.scale(side,1);
    oval(c,0,0,42,10,'#09172280');
    const wood=c.createLinearGradient(-17,0,17,0);
    for(const [i,col] of [[0,'#734020'],[.2,'#e4a760'],[.45,'#b16338'],[.78,'#9f4e24'],[1,'#562d21']])wood.addColorStop(i,col);
    const band=c.createLinearGradient(-22,0,22,0);
    band.addColorStop(0,'#122333');band.addColorStop(.33,'#477583');band.addColorStop(.8,'#294453');band.addColorStop(1,'#18242d');
    for(const n of [-1,1]){
      c.save();c.translate(16*n,-17-gaitY);c.rotate(n*(.18+sway*.57));
      shape(c,'M-6 -12 L5 -11 L6 14 L10 19 L-13 19 L-13 13 L-7 10 Z',wood,'#442c26',2);
      shape(c,'M-7 4 L6 4 L7 10 L-7 10 Z',band,'#ca9857',1.4);
      c.restore();
    }
    c.translate(0,-20-gaitY);
    c.rotate(calm?0:fallen?-.5:striking?-.25:hit?.18:wind*.18+sway*.04);
    shape(c,'M-16 -56 L16 -56 L14 0 Q0 8 -14 0 Z',wood,'#42221a',2);
    for(let x=-9;x<16;x+=6){
      c.beginPath();c.moveTo(x,-52);c.quadraticCurveTo(x-4,-10,x,-6);c.strokeStyle='#4b2c1e80';c.lineWidth=1;c.stroke();
    }
    for(const y of [-50,-20,-14]){
      c.save();c.translate(0,y);
      shape(c,'M-18 -2 Q-1 3 18 -2 L18 4 Q0 9 -18 4 Z',band,'#ebb56e',1.25);c.restore();
    }
    c.save();c.translate(-2,-32);
    oval(c,0,0,13,13,'#892d1f','#f3c273',2);oval(c,0,0,8,8,'#f9d994');oval(c,0,0,4,4,'#9d3024');c.restore();
    for(const sign of [1,-1]){
      const reach=sign<0?striking?-.05:wind*.95-.48:wind*1.14-.75;
      c.save();c.translate(18*sign,-42);c.scale(sign,1);c.rotate(reach+sway*.4*sign);
      const elbow={x:16,y:6},end={x:31,y:striking?2:14-wind*29};
      const points=[{x:0,y:0},elbow,end];stroke(c,points,'#492d20',12);stroke(c,points,'#bc7946',8);
      for(const p of points)oval(c,p.x,p.y,6,6,band,'#efb96b',1);
      c.translate(end.x,end.y);c.rotate((sign>0?1:-1)*.3);
      shape(c,'M-6 -9 L10 -9 L14 -4 L14 9 L-5 9 Z',wind>.7?'#ec8450':'#ac4c2e','#42221a',2);
      shape(c,'M-5 -8 L1 -8 L1 8 L-5 8 Z','#eec177');c.restore();
    }
    c.translate(-2,-70);
    c.rotate(fallen?-.34:Math.sin(t*3)*.04);
    const ribbon=6*Math.sin(t*6);
    shape(c,'M11 -5 Q27 -17 46 -9 L39 -5 L46 -1 L24 -2 L14 4 Z','#a53222','#5f1f18',2);
    c.save();c.translate(17,0);c.rotate(ribbon*.03);shape(c,'M0 0 Q14 7 28 8 L20 13 L24 17 Q4 15 0 0','#d2542d','#6b281c',2);c.restore();
    shape(c,'M-19 -13 L-13 -18 L14 -18 L19 -12 L18 10 L11 16 L-14 16 L-19 11 Z',wood,'#4b2417',2.2);
    shape(c,'M-21 -11 Q-3 -8 20 -12 L20 -4 Q0 -1 -21 -4 Z','#cb4028','#60251c',2);
    diamond(c,-5,-7,7,'#fadd8a');
    for(const x of [-12,3]){
      oval(c,x,5,3.5,4.5,'#291c17');
      oval(c,x-1,4,1.6,1.9,wind?'#ffcf6b':'#f8efe3');
    }
    if(wind)glow(c,-5,4,28,'255,128,68',wind*.66);
    c.restore();
  }
  function tide(c,b,t,lite){
    c.save();c.fillStyle='#0a64973b';c.fillRect(-10,-10,1020,480);
    const wave=b.state==='warn'?1-b.left/b.duration:0;
    for(let k=0;k<(lite?2:6);k++){
      const top=(((k*101+t*31)%535)+15);
      c.beginPath();
      for(let i=-20;i<=1020;i+=12)c.lineTo(i,top+7*Math.sin(i*.016+t*3+k)+4*Math.cos(i*.022+t*2));
      c.strokeStyle=k%2?'#81d2fc35':'#85d1ff20';c.lineWidth=k%2?1:8;c.stroke();
    }
    for(let i=0;i<(lite?1:3);i++){
      const r=(i*.333+t*.56)%1;
      oval(c,b.x,b.y,44+132*r,12+52*r,null,'rgba(109,242,255,'+((1-r)*.72)+')',2+wave*2);
    }
    c.restore();
  }
  function surf(c,b,t,calm){
    const n=b.state==='warn'?1-b.left/b.duration:0;
    c.save();c.translate(b.x,b.y);
    for(const k of [-1,1]){
      c.save();c.scale(k,.55+n*.65+(calm?0:Math.sin(t*4+k)*.12));c.translate(20,-3);
      const water=c.createLinearGradient(0,-52,0,6);
      water.addColorStop(0,'#bcffffe6');water.addColorStop(.42,'#4ce5ffe0');water.addColorStop(1,'#1678d934');
      shape(c,'M-21 5 Q17 0 29 -11 Q48 -28 32 -39 Q49 -37 61 -20 Q65 -48 46 -52 Q83 -58 80 -11 Q88 -14 91 -25 Q93 2 64 6 Z',water);
      shape(c,'M41 -54 Q62 -65 77 -40 Q56 -54 55 -43 Q53 -52 41 -54 M15 -10 Q41 -17 32 -40 Q49 -26 38 -19 L32 -21 L32 -17 Z','#e2ffffeb');
      for(let j=0;j<5;j++)oval(c,40+18*Math.sin(j*46+t),-40-18*Math.abs(Math.sin(t*3+j)),1.8,3,'#c4ffffcb');
      c.restore();
    }
    c.restore();
  }
  function plating(c,b){
    c.save();c.translate(b.x,b.y-39);
    const side=Math.cos(b.angle)<0?-1:1;
    c.scale(side,1);c.translate(36,0);
    shape(c,'M-6 -28 L19 -33 L28 -17 L25 10 L13 26 L0 31 L-7 16 L-11 -10 Z','#243d53ec','#f1cc7f',2.2);
    shape(c,'M0 -21 L14 -25 L22 -14 L19 7 L10 19 L4 20 Z','#41909ea1','#badae4',1.5);
    diamond(c,9,-1,13,'#f7d781');diamond(c,9,-1,6,'#fff7dd');c.restore();
  }
  function lunar(c,s,t,calm){
    const b=s.boss;
    c.save();
    c.fillStyle='#12265729';c.fillRect(-10,-10,1020,480);
    if(b.hp){
      c.save();c.translate(b.x,b.y-36);
      glow(c,0,0,119,'113,182,250',.34);
      c.rotate(calm?0:-t*.79);
      for(let j=0;j<3;j++){
        c.rotate(tau/3);c.save();c.translate(89,0);
        shape(c,'M-4 -13 Q17 0 -4 13 Q3 0 -4 -13 Z','#ffe7a5');c.restore();
      }
      c.restore();
    }
    if(s.echo){
      const echo=s.echo;
      c.save();c.globalAlpha=.5;
      guardian(c,{...echo,state:'stalk',stride:t*3},t,.88,2);
      c.restore();
      c.setLineDash([5,9]);stroke(c,[b,echo],'#e9d2f2b0',2);c.setLineDash([]);
      halo(c,echo.x,echo.y,54,t*1.3,'#dfbaff');
    }
    c.restore();
  }
  function renderer(canvas,cfg,s){
    const c=canvas.getContext('2d',{alpha:false}),walk=new Map(),dead=new Map();
    const field=['village','star','sky','hall','cupCity','crossing','gorge','forest'].includes(cfg.field)?cfg.field:'gorge';
    const variant=s.variant||cfg.variant||'';
    const moon=variant==='mirror'||cfg.beast===-2;
    const ground=new Image();ground.src=moon?'moon-field22.webp':'field-'+field+'.webp';
    const type=variant==='surge'?4:variant==='mirror'?-2:Number.isInteger(cfg.beast)?cfg.beast:-2;
    const img=new Image();if(type>=0&&type<6)img.src='beast-'+type+'.webp';
    const edge=new Image();if([1,2,4].includes(type))edge.src='beast-'+(type-1)+'.webp';
    const model=(u,i=0)=>u.model??((Number.isInteger(cfg.foeModel)?cfg.foeModel:9)+i)%12;
    s.team.forEach(u=>gait.sheet(model(u)));
    if(type===-1)s.enemies.forEach((u,i)=>gait.sheet(model(u,i)));
    function walkFor(u,t){
      if(!walk.has(u))walk.set(u,gait.walker(u.x,u.y,Math.cos(u.angle)>0?2:6));
      const w=walk.get(u);
      if(w.age!==s.age){
        gait.move(w,u.x,u.y,98);
        if(!w.walking||u.swing>0||u.guard||u.state==='warn')gait.face(w,Math.cos(u.angle),Math.sin(u.angle));
        w.age=s.age;
      }
      return w;
    }
    const h=s.hero;
    let width=1,height=1;
    function resize(){
      width=canvas.clientWidth||1000;height=canvas.clientHeight||460;
    }
    resize();
    function draw(opt,decay=0){
      const calm=!opt.motion, lite=opt.lite;
      const ratio=lite?1:Math.min(window.devicePixelRatio||1,2,1980/width);
      const x=Math.round(width*ratio),y=Math.round(height*ratio),t=s.elapsed+decay;
      if(x!==canvas.width||y!==canvas.height){canvas.width=x;canvas.height=y}
      c.setTransform(x/1000,0,0,y/460,0,0);
      c.lineCap=c.lineJoin='round';c.save();
      const cam=calm?0:Math.min(1,s.shake*1.5)*Math.max(0,1-decay*5);
      if(cam>0){
        c.translate(500+cam*4*Math.cos(s.age*4),230+cam*3*Math.sin(s.age*5));
        c.scale(1+.016*cam,1+.016*cam);c.translate(-500,-230);
      }
      if(ground.naturalWidth)c.drawImage(ground,-5,moon?-3:-60,1010,moon?466:590);
      else{c.fillStyle='#29484a';c.fillRect(-10,-10,1020,480)}
      c.fillStyle=moon?'#07285122':'#091e3045';c.fillRect(-10,-10,1020,480);
      if(!lite&&!calm){
        for(let i=1;i<=28;i++){
          const x=(i*138.1+Math.sin(t*.6+i)*24)%1000,y=(i*53-t*(i%4+7)+2400)%460;
          c.globalAlpha=.48+.32*Math.sin(t*2+i*.8);diamond(c,x,y,2.4+i%3,'#ffe7a6');
        }
        c.globalAlpha=1;
      }
      if(variant==='surge')tide(c,s.boss,t,calm||lite);
      if(variant==='mirror')lunar(c,s,t,calm||lite);
      if(h.domain>0)domain(c,s,calm||lite);
      for(const b of s.enemies)if(b.hp>0)warnings(c,s,b);
      const foe=action22.target(s),kit=action22.styles[s.style];
      if(foe.hp){
        if(s.style==='shadow'){
          c.beginPath();c.arc(foe.x,foe.y,63,foe.angle+2.02,foe.angle+4.26);c.lineWidth=5;c.strokeStyle=foe.marks===3?'#ffe076':'#a1efff';c.stroke();
        }else if(foe.state==='warn'&&s.style==='break'){
          c.setLineDash([10,9]);oval(c,foe.x,foe.y,kit.reach,kit.reach,null,'#ffe797bf',2.5);c.setLineDash([]);
        }
        if(!h.swing&&!h.guard&&action22.distance(foe,h)>s.range){
          c.beginPath();const a=Math.atan2(foe.y-h.y,foe.x-h.x);c.arc(h.x,h.y,s.range,a-.36,a+.36);
          c.strokeStyle='#fff1bfab';c.lineWidth=2;c.stroke();
        }
      }
      for(const f of s.fx)if(f.type==='after'&&!calm&&!lite){
        const w=walkFor(h,t);c.save();c.globalAlpha=.29*f.left/f.life;
        if(f.echo)guardian(c,{...s.boss,state:'stalk',x:f.x,y:f.y},t,1.06,s.phase);
        else gait.stamp(c,{...w,x:f.x,y:f.y},h.model,100,t*1000);
        c.restore();
      }
      const units=[...s.obstacles,...s.enemies,...s.team].sort((a,b)=>a.y-b.y);
      // Bring the hero above an overlapping creature instead of losing them
      // in a boss's flank or a pile of allies.
      if(units.some(u=>u!==h&&u.hp&&u.y>h.y&&u.y-h.y<88&&Math.abs(u.x-h.x)<77)){
        units.splice(units.indexOf(h),1);units.push(h);
      }
      for(const u of units){
        if(u.r){obstacle(c,u);continue}
        const enemy=s.enemies.includes(u),self=h===u,i=enemy?u.id:0,w=walkFor(u,t);
        if(!u.hp&&!dead.has(u))dead.set(u,t);
        const fade=dead.has(u)?clamp(1-(t-dead.get(u))/.42,0,1):1;
        if(!fade)continue;
        c.save();c.globalAlpha=fade;
        if(fade<1&&!calm){c.translate(u.x,u.y);c.rotate((1-fade)*1.2);c.translate(-u.x,-u.y)}
        if(enemy){
          if(u===foe)halo(c,u.x,u.y,42,-t,'#ffc494');
          else oval(c,u.x,u.y,32,12,null,'#ed896aad',2);
          if(u.slow>0||u.state==='stun')halo(c,u.x,u.y,36,t*3,'#a6e5ff');
          if(variant==='pupil')puppet(c,u,w,t,calm);
          else if(type===-1)human(c,u,w,model(u,i),i?82:97,t,'foe',i===2?'ranged':'break',calm);
          else beast(c,u,w,img,type,t,i?.68:s.kind==='boss'?1.12:.92,calm,edge);
          if(variant==='surge')surf(c,u,t,calm);
          if(u.plated)plating(c,u);
          if(!calm&&u.hit>decay){
            c.save();c.translate(u.x,u.y-38);c.globalAlpha=clamp((u.hit-decay)/.15,0,1)*fade;
            c.rotate(u.id%2?-.8:-.48);
            const width=30+35*(1-c.globalAlpha);
            c.beginPath();c.moveTo(-width,0);c.lineTo(-5,-4);c.lineTo(width,-1);c.lineTo(0,3);c.fillStyle='#fff4c0';c.fill();
            c.rotate(1.8);diamond(c,0,0,width*.58,'#fff');c.restore();
          }
        }else human(c,u,w,u.model,self?(u.model>=12&&u.model<16?82:101):82,t,self?'hero':'ally',self?s.style:u.role,calm);
        if(!self&&(u!==s.boss||s.enemies.length>1)){
          const col=enemy?'#ff9d72':'#7effcf',w=56;
          c.fillStyle='#16212c';c.fillRect(u.x-w/2-1,u.y+11,w+2,7);
          c.fillStyle=col;c.fillRect(u.x-w/2,u.y+12,w*u.hp/u.max,5);
        }
        if(!enemy&&!self&&u.hp&&s.team.length>1&&Math.abs(h.x-u.x)+Math.abs(h.y-u.y)>63){
          c.textAlign='center';c.font='bold 14px system-ui';c.lineWidth=3;c.strokeStyle='#0b1720';
          c.strokeText(u.name,u.x,u.y+34);c.fillStyle='#d6ffea';c.fillText(u.name,u.x,u.y+34);
        }
        if(enemy&&s.style==='shadow'){
          for(let j=0;j<3;j++)oval(c,u.x+16*j-16,u.y+(s.enemies.length>1?25:15),5,5,j<u.marks?'#ffde6b':'#091f37','#ffde90',1.8);
        }
        c.restore();
      }
      for(const p of s.shots){
        const good=p.friendly,col=good?shade(s.style):variant==='surge'?'#ff865e':variant==='mirror'?'#ee68a9':'#ff7447';
        if(!good&&variant==='surge')oval(c,p.x,p.y,15,15,'#3ccbff75','#d9ffff',1);
        if(!lite)glow(c,p.x,p.y,23,good?'111,237,245':'250,96,61');
        c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.vy,p.vx));
        shape(c,'M-35 0 Q-10 -3 0 -7 L0 7 Q-10 3 -35 0 Z',col+'a8');
        oval(c,0,0,p.radius||8,p.radius||8,col,'#fff2d3',2);diamond(c,0,0,5,'#fffad2');c.restore();
      }
      const draws=[];
      for(const fx of s.fx){
        const f=decay?{...fx,left:fx.left-decay}:fx;if(f.left<=0)continue;
        if(f.type==='number'||f.type==='hurt'){
          const q=draws.find(z=>Math.abs(z.x-f.x)<20&&Math.abs(z.y-f.y)<20&&z.type===f.type&&z.heal===f.heal&&Math.abs(z.left-f.left)<.115);
          if(q&&f.type==='number'){q.label=(q.heal?'+':'')+(+q.label+ +f.label);q.critical=q.critical||f.critical;q.left=f.left}
          else draws.push({...f});
        }else if(f.type!=='after')fly(c,f,calm||lite,s.style);
      }
      draws.forEach(f=>fly(c,f,calm||lite,s.style));
      if(h.hurt>0&&!calm){
        const mask=c.createRadialGradient(500,230,120,500,230,520);
        mask.addColorStop(0,'#b3151300');mask.addColorStop(1,'#d4272075');c.fillStyle=mask;c.fillRect(-10,-10,1020,480);
      }
      c.restore();
    }
    return {draw,resize,assets:[ground,img,edge,...s.team.map(u=>gait.sheet(u.model))].filter(im=>im.src)};
  }
  const prefKey='wutong-arena-controls-v22';
  function prefs(){
    let v={};try{v=JSON.parse(localStorage.getItem(prefKey))||{}}catch{}
    return {motion:typeof v.motion==='boolean'?v.motion:!matchMedia('(prefers-reduced-motion:reduce)').matches,
      size:['small','big'].includes(v.size)?v.size:'normal',lite:document.body.classList.contains('eco22'),inset:v.inset===true,
      positions:Object.fromEntries(['move','guard','dodge','fire','skill','swap'].filter(id=>{
        const p=v.positions?.[id];return Array.isArray(p)&&p.length===2&&p.every(x=>Number.isFinite(x)&&x>=0&&x<=1);
      }).map(id=>[id,v.positions[id]]))};
  }
  const text=(node,value)=>{if(node.textContent!==value)node.textContent=value};
  function open(cfg={},done=()=>{}){
    if(active)return false;
    const s=action22.create(cfg),h=s.hero,opt=prefs();
    const root=document.createElement('section');
    root.className='a22';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
    root.setAttribute('aria-label',String(cfg.title||'交锋'));
    root.innerHTML=`<canvas class="a22-field" aria-label="即时战场"></canvas>
      <div class="a22-hud">
       <div class="a22-hero"><img alt=""><div class="a22-me"><div><strong></strong><span></span></div>
        <div class="a22-track"><b></b><i></i></div><div class="a22-track a22-mp"><i></i></div><em></em></div>
       </div>
       <div class="a22-boss"><div class="a22-info"><strong></strong><em></em></div>
         <div class="a22-track"><b></b><i></i></div><small></small></div>
       <div class="a22-time"><time></time><button aria-label="暂停" type="button">Ⅱ</button></div>
       <button class="a22-command" type="button" data-key="command"></button>
       <div class="a22-cue"></div>
       <div class="a22-pad" aria-label="移动摇杆" data-key="move"><i></i></div>
       ${['fire','dodge','skill','guard','swap'].map(k=>'<button class="a22-key a22-'+k+'" data-key="'+k+'" type="button"><canvas></canvas><span></span><b></b></button>').join('')}
      </div>
      <div class="a22-curtain" hidden><div class="a22-panel"></div></div>`;
    const get=q=>root.querySelector(q),hero=get('.a22-me'),bar=get('.a22-boss'),cue=get('.a22-cue'),hud=get('.a22-hud');
    const spiritCard=typeof myths!=='undefined'&&myths.byId?.[cfg.spiritId]?.pic;
    const heroArt=typeof spiritCard==='string'&&/^myth-[0-9]{2,3}\.webp$/.test(spiritCard)?spiritCard:'myth-00.webp';
    root.style.setProperty('--cover22','url('+heroArt+')');
    const key=k=>get('[data-key="'+k+'"]'),keys={},stick=key('move'),knob=stick.firstElementChild;
    const curtain=get('.a22-curtain'),panel=get('.a22-panel'),clockNode=get('time');
    const pic=get('.a22-hero img');
    const fallback=h.model>=12?h.model-12:h.model<4?h.model+8:h.model;
    pic.src=typeof cfg.portrait==='string'&&/^[a-zA-Z0-9_-]+\.webp$/.test(cfg.portrait)?cfg.portrait:'ink-'+fallback+'.webp';
    for(const [id,label] of Object.entries({fire:'连击',dodge:'闪避',skill:'魂技',guard:'格挡',swap:'换魂'})){
      const b=key(id);keys[id]=b;icon(b.firstElementChild,id);b.children[1].textContent=label;
    }
    const command=key('command');command.hidden=!s.allies.length;
    keys.swap.hidden=!s.second;
    let closed=false,screen='loading',raf=0,last=0,debt=0,style='',movingX=0,movingY=0,pressed={};
    const keyboard=new Set(),touches=new Map(),cleanups=[];
    const main=document.querySelector('main'),focus=document.activeElement;
    const oldNodes=[...main.children].filter(el=>!el.inert);
    oldNodes.forEach(el=>el.inert=true);
    main.append(root);active=true;
    const paint=renderer(get('.a22-field'),cfg,s);
    const movable=[stick,...Object.values(keys)];
    let drag=null;
    function place(node,x,y){
      const hi=root.clientHeight,wi=root.clientWidth;
      const half=node.offsetWidth*.5,top=node.offsetHeight*.5;
      if(!hi||!wi||!half||!top)return;
      const cx=clamp(x,half+5,wi-half-5),cy=clamp(y,Math.max(hi*.37,top+6),hi-top-6);
      node.style.left=(cx-half)+'px';node.style.top=(cy-top)+'px';node.style.right=node.style.bottom='auto';
    }
    function positions(){
      for(const el of movable){
        const pos=opt.positions[el.dataset.key];
        if(pos)place(el,pos[0]*root.clientWidth,pos[1]*root.clientHeight);
        else for(const rule of ['left','right','top','bottom'])el.style.removeProperty(rule);
      }
    }
    function overlap(){
      const all=movable.filter(node=>!node.hidden).map(n=>n.getBoundingClientRect());
      return all.some((a,i)=>all.slice(i+1).some(b=>Math.hypot(a.x+a.width/2-b.x-b.width/2,a.y+a.height/2-b.y-b.height/2)<.49*(a.width+b.width)));
    }
    function layout(){
      set('layout');hud.hidden=false;positions();
      tag('small','拖动摇杆或招式键，松手后自动保存。');
      actions([['完成',settings,true],['恢复默认',()=>{opt.positions={};positions();saveOptions()}]]);
    }
    function dragTo(e){
      const box=root.getBoundingClientRect(),turn=document.body.classList.contains('sideways')&&matchMedia('(orientation:portrait)').matches;
      return turn?[e.clientY-box.top,box.right-e.clientX]:[e.clientX-box.left,e.clientY-box.top];
    }
    function saveOptions(){
      document.body.classList.toggle('eco22',opt.lite);
      try{localStorage.setItem(prefKey,JSON.stringify(opt));localStorage.setItem('wt-eco22',opt.lite?'1':'0')}catch{}
    }
    function setOptions(){
      root.dataset.size=opt.size;root.dataset.inset=opt.inset?'yes':'no';
    }
    setOptions();
    function on(el,event,fn,options){
      el.addEventListener(event,fn,options);cleanups.push(()=>el.removeEventListener(event,fn,options));
    }
    function reset(){
      keyboard.clear();touches.clear();pressed={};movingX=movingY=last=debt=0;knob.style.transform='';if(drag){drag.el.classList.remove('moving');drag=null}
      for(const btn of Object.values(keys))btn.classList.remove('held');
    }
    function set(next){
      reset();screen=next;root.dataset.screen=next;
      curtain.hidden=next==='fight';hud.hidden=next!=='fight';
      panel.replaceChildren();panel.scrollTop=0;
    }
    function finish(outcome){
      if(closed)return;
      closed=true;active=false;cancelAnimationFrame(raf);reset();
      cleanups.forEach(fn=>fn());root.remove();oldNodes.forEach(el=>el.inert=false);
      if(focus?.isConnected&&typeof focus.focus==='function')focus.focus({preventScroll:true});
      done({outcome,elapsed:s.elapsed,heroHp:h.hp,stats:{...s.stats},style:s.style,reason:s.end||'exit'});
    }
    function tag(type,caption='',parent=panel,klass=''){
      const node=document.createElement(type);node.textContent=caption;
      if(klass)node.className=klass;parent.append(node);return node;
    }
    function actions(list){
      const row=tag('div','',panel,'a22-actions');
      for(const [title,fn,primary] of list){
        const b=tag('button',title,row,primary?'main22':'');b.type='button';
        b.onclick=()=>{if(b.isConnected)fn()};
      }
    }
    function resume(){
      set('fight');positions();
      if(Object.keys(opt.positions).length&&overlap()){
        const old=opt.positions;opt.positions={};positions();opt.positions=old;
      }
      update();paint.draw(opt)
    }
    function help(start=false){
      set(start?'intro':'help');
      const kit=action22.styles[s.style];
      tag('small',(cfg.title||s.boss.name)+'　·　'+kit.name);
      tag('h2',start?(cfg.practice?'演武场':'初试身手'):'操作指引');
      tag('p','左手移动，右手按住连击。红圈收满前闪避或格挡。按住格挡，金环亮起后松手重击。');
      tag('p',kit.art+'  /  '+s.cost+' 魂力　'+kit.guide);
      if(start&&s.variant==='pupil')tag('small','移步、格挡、闪避或施放魂技，均能解除木人封印。');
      if(!start){
        if(s.veteran)tag('p','精英和首领会布下反击阵。红圈成团时无法打断，及时格挡或闪出阵外。');
        tag('p','魂力满时，魂技消耗全部魂力并附体 4 秒。领域内强化攻防，有同伴时触发合击。');
        tag('small','方向键或 WASD 移动　J 连击　K 闪避　L 魂技　U 格挡'+(s.second?'　I 切换':'')+(s.allies.length?'　O 指令':''));
        if(s.allies.length)tag('p','轻点左上角切换指令。集火攻击你的目标，跟随靠近你，自主则各自选敌。');
      }
      actions(start?[['开始',resume,true],['离开',()=>finish('exit')]]:[['继续',resume,true],['返回',pause]]);
    }
    function settings(){
      set('settings');tag('h2','战斗设置');
      const toggle=k=>()=>{opt[k]=!opt[k];persist()};
      function persist(){setOptions();saveOptions();settings()}
      actions([['按键与摇杆 · '+({normal:'标准',big:'大',small:'小'})[opt.size],()=>{opt.size=({normal:'big',big:'small',small:'normal'})[opt.size];persist()}],
        ['布局 · '+(opt.inset?'靠中':'靠边'),toggle('inset')]]);
      actions([['镜头震动 · '+(opt.motion?'开':'关'),toggle('motion')],['画质 · '+(opt.lite?'省电':'精细'),toggle('lite')]]);
      actions([['继续',resume,true],['拖动按键',layout],['返回',pause]]);
    }
    function pause(){
      if(closed||s.end)return;
      set('pause');
      const kit=action22.styles[s.style];
      tag('small',(cfg.title||s.boss.name)+'　·　剩余 '+clock(s.limit-s.elapsed));
      tag('h2','战斗暂停');
      tag('p',kit.name+' · '+kit.art+'　'+kit.guide);
      actions([['继续',resume,true],['操作',()=>help()],['设置',settings],['撤离',()=>{
        set('quit');tag('h2','离开战斗？');tag('p','本场不会获得胜利奖励。');actions([['继续战斗',resume,true],['确认离开',()=>finish('exit')]])
      }]]);
    }
    function result(){
      const won=s.end==='won',stats=s.stats;
      if(won&&typeof gameSound!=='undefined')gameSound.effect('win');
      root.dataset.outcome=s.end;
      set('result');tag('small',(cfg.title||s.boss.name)+'　·　'+action22.styles[s.style].name+'　'+clock(s.elapsed));
      tag('h2',won?'胜利':s.end==='time'?'时间已到':'败北');
      const list=tag('div','',panel,'a22-stats');
      for(const [name,value] of [['伤害',stats.damage],['受击',stats.hitsTaken],['精准闪避',stats.perfect],s.style==='heal'?['治疗',stats.healing]:s.style==='shadow'?['背击',stats.backs]:s.style==='break'?['打断',stats.breaks]:['弹反',stats.parries]]){
        const cell=tag('div','',list);tag('strong',String(Math.round(value||0)),cell);tag('span',name,cell);
      }
      if(won&&stats.domains)tag('p','武魂附体 '+stats.domains+' 次'+(s.allies.length?'　同伴合击 '+stats.links+' 次':'')+'　剩余体力 '+h.hp+'/'+h.max);
      if(!won)tag('p',s.end==='time'?'连击恢复魂力，抓住敌人收招的空隙释放魂技。':cueTips[stats.last]||action22.styles[s.style].guide);
      actions([['继续',()=>finish(won?'won':'lost'),true]]);
    }
    const timeLabel=hero.querySelector('span'),health=hero.querySelector('i'),healthTail=hero.querySelector('b'),
      resource=hero.querySelector('.a22-mp i'),energy=hero.querySelector('em'),name=hero.querySelector('strong'),
      bossHp=bar.querySelector('i'),bossTail=bar.querySelector('b'),bossName=bar.querySelector('strong'),bossValue=bar.querySelector('em'),
      bossDetail=bar.querySelector('small');
    function fill(el,n){const v='scaleX('+clamp(n,0,1).toFixed(4)+')';if(el.dataset.fill!==v){el.dataset.fill=v;el.style.transform=v}}
    function update(){
      const kit=action22.styles[s.style],b=s.boss.hp?s.boss:action22.target(s);
      if(style!==s.style){
        style=s.style;icon(keys.skill.firstElementChild,style);text(keys.skill.children[1],kit.art);
        text(name,h.name+' · '+kit.name);
      }
      const warn=s.enemies.filter(e=>e.hp&&e.state==='warn').sort((a,b)=>a.left-b.left)[0];
      text(clockNode,clock(s.limit-s.elapsed));
      text(timeLabel,Math.ceil(h.hp)+'/'+h.max);
      const full=h.energy>=100;
      text(energy,'魂力 '+Math.floor(h.energy)+'　'+(h.domain>0?'附体 '+h.domain.toFixed(1)+' 秒':kit.art+' '+(full?100:s.cost)));
      keys.skill.classList.toggle('full',full&&h.skill<=0);
      fill(health,h.hp/h.max);fill(healthTail,h.hp/h.max);fill(resource,h.energy/100);
      health.parentNode.classList.toggle('a22-low',h.hp/h.max<.25);
      text(bossName,b.name+(s.kind==='boss'?' '+['','Ⅰ','Ⅱ','Ⅲ'][b.phase]:''));
      text(bossValue,Math.ceil(b.hp)+' / '+b.max);
      fill(bossHp,b.hp/b.max);fill(bossTail,b.hp/b.max);
      text(bossDetail,b.reprisal&&b.state!=='stun'?'无法打断':b.state==='stun'?'破绽 · '+b.left.toFixed(1)+' 秒':b.slow>0?'迟缓':b.mirrored?'镜身 · 当心换位':s.variantCue&&s.boss.hp?s.variantCue:s.enemies.length>1?'剩余 '+s.enemies.filter(e=>e.hp).length+' 人':'');
      if(s.allies.length)text(command,'队令 · '+guides[s.command]);
      for(const [k,delay] of [['skill',s.delay],['dodge',1.85],['swap',6]]){
        const btn=keys[k],value=h[k]>0?h[k].toFixed(1):k==='skill'&&h.energy<s.cost?'缺魂':'';
        if(btn.dataset.timer!==value){
          btn.dataset.timer=value;text(btn.lastElementChild,value);
          btn.style.setProperty('--rest',Math.round(360*clamp(h[k]/delay,0,1))+'deg');btn.classList.toggle('wait',!!value);
        }
      }
      keys.skill.classList.toggle('ready',action22.ready(s));keys.guard.classList.toggle('ready',h.charge>=.55);
      text(keys.guard.children[1],h.charge>=.55?'松手':'格挡');
      cue.classList.toggle('danger',!!warn);
      const special=warn&&!warn.id?({surge:'潮汐连射',mirror:'月影挪移',rubble:'山崩落石',hunter:'二连突袭',pupil:'木人冲拳'})[s.variant]:'';
      const signature=warn&&special&&(({surge:'wave',mirror:'fall',rubble:'fall',hunter:'rush',pupil:'rush'})[s.variant]===warn.attack);
      text(cue,warn?(warn.reprisal?'反击阵 · 闪避或格挡':warn.tracked?'追魂落星 · 快移动':signature?special+(warn.chain?' · 再击':''):action22.moves[warn.attack].name)+'　'+warn.left.toFixed(1)+' 秒':
        s.textTime>0?s.text:h.charge>=.55?'松开格挡 · 重击':s.elapsed<3?'拖摇杆靠近 · 按住连击':full&&h.skill<=0?'满魂 · 施法展开领域':'');
    }
    const keymap={KeyJ:'fire',Space:'fire',KeyK:'dodge',ShiftLeft:'dodge',KeyL:'skill',KeyE:'skill',KeyU:'guard',KeyI:'swap',KeyO:'command'};
    const held=id=>[...touches.values()].includes(id);
    function aim(e){
      const r=stick.getBoundingClientRect(),turned=document.body.classList.contains('sideways')&&matchMedia('(orientation:portrait)').matches;
      const a=(turned?e.clientY-r.top:e.clientX-r.left)/r.width-.5;
      const b=(turned?r.right-e.clientX:e.clientY-r.top)/r.height-.5;
      const len=Math.hypot(a,b),m=len<.05?0:1/Math.max(.32,len);
      movingX=a*m;movingY=b*m;knob.style.transform='translate('+movingX*72+'%,'+movingY*72+'%)';
    }
    function begin(e){
      if(e.button>0)return;
      if(screen==='layout'&&!drag){
        const el=e.currentTarget;
        if(!movable.includes(el))return;
        const [x,y]=dragTo(e);
        e.preventDefault();drag={el,id:e.pointerId,x:x-el.offsetLeft-el.offsetWidth/2,y:y-el.offsetTop-el.offsetHeight/2};
        el.classList.add('moving');try{if(e.isTrusted)el.setPointerCapture(e.pointerId)}catch{}
        return;
      }
      if(screen!=='fight')return;
      const node=e.currentTarget,id=node.dataset.key;
      if(held(id))return;
      e.preventDefault();touches.set(e.pointerId,id);
      try{if(e.isTrusted)node.setPointerCapture(e.pointerId)}catch{}
      if(id==='move')aim(e);else{pressed[id]=true;keys[id]?.classList.add('held')}
    }
    function release(e){
      if(screen==='layout'&&drag&&drag.id===e.pointerId){
        const {el}=drag;el.classList.remove('moving');drag=null;
        if(e.type==='pointerup'&&!overlap()){
          opt.positions[el.dataset.key]=[(el.offsetLeft+el.offsetWidth/2)/root.clientWidth,(el.offsetTop+el.offsetHeight/2)/root.clientHeight];
          saveOptions();text(panel.firstElementChild,'已保存按键位置。');
        }else{text(panel.firstElementChild,'请避免重叠，已放回原处。');positions()}
        return;
      }
      const id=touches.get(e.pointerId);touches.delete(e.pointerId);
      if(id==='move'){movingX=movingY=0;knob.style.transform=''}else keys[id]?.classList.remove('held');
    }
    for(const el of root.querySelectorAll('[data-key]')){
      on(el,'pointerdown',begin);on(el,'lostpointercapture',release);
    }
    on(window,'pointermove',e=>{if(touches.get(e.pointerId)==='move')aim(e);
      if(drag&&e.pointerId===drag.id){
        const [x,y]=dragTo(e);place(drag.el,x-drag.x,y-drag.y);
      }});
    on(window,'pointerup',release);on(window,'pointercancel',release);on(root,'contextmenu',e=>e.preventDefault());
    on(window,'keydown',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      if(e.code==='Escape'){
        e.preventDefault();e.stopImmediatePropagation();
        if(!e.repeat){if(screen==='fight')pause();else if(screen==='pause')resume();else if(screen==='layout')settings();else if(['help','settings','quit'].includes(screen))pause()}
        return;
      }
      const bound=keymap[e.code];
      if(!bound&&!/^(Arrow(Left|Right|Up|Down)|Key[AWSD])$/.test(e.code))return;
      e.stopImmediatePropagation();
      if(screen!=='fight')return;
      e.preventDefault();keyboard.add(e.code);
      if(!e.repeat&&bound)pressed[bound]=true;
    },true);
    on(window,'keyup',e=>keyboard.delete(e.code),true);
    const autoPause=()=>{if(screen==='fight'&&!s.end)pause()};
    on(window,'blur',autoPause);on(window,'pagehide',autoPause);
    on(document,'visibilitychange',()=>{if(document.hidden)autoPause()});
    on(window,'resize',()=>{
      if(!document.body.classList.contains('sideways')&&matchMedia('(orientation:portrait)').matches)autoPause();
      paint.resize();positions();paint.draw(opt);
    });
    get('.a22-time button').onclick=pause;
    const axis=(code,arrow)=>Number(keyboard.has('Key'+code)||keyboard.has('Arrow'+arrow));
    const sounds={warn:'guard',burst:'hurt',dodge:'step',power:'skill',hurt:'hurt',claw:'hit',guard:'guard',heavy:'strike1',heal:'skill'};
    function loop(t){
      if(closed)return;
      raf=requestAnimationFrame(loop);
      if(document.hidden||screen!=='fight')return;
      debt+=last?Math.min(.12,(t-last)/1000):0;last=t;
      while(debt>=action22.step&&!s.end){
        action22.tick(s,{...pressed,
          x:movingX+axis('D','Right')-axis('A','Left'),y:movingY+axis('S','Down')-axis('W','Up'),
          fire:pressed.fire||held('fire')||keyboard.has('KeyJ')||keyboard.has('Space'),
          guard:pressed.guard||held('guard')||keyboard.has('KeyU')});
        pressed={};debt-=action22.step;
      }
      for(const kind of new Set(s.event))if(sounds[kind]&&typeof gameSound!=='undefined'){
        const impact=kind==='claw'&&h.combo===3||kind==='heavy';
        const school={break:2,shadow:0,heal:4,bind:1,guard:2,ranged:3}[s.style]??0;
        const event=impact?'strike'+school:kind==='power'&&h.domain>3.75?'awaken'+school:sounds[kind];
        gameSound.effect(event);
      }
      s.event.length=0;
      update();paint.draw(opt);
      if(s.end){
        // Brief final impact. Never deliver a second reward if the player
        // backgrounds the game or touches the result button twice.
        screen='impact';hud.hidden=true;
        if(opt.motion){
          const start=performance.now(),left=()=>!closed&&screen==='impact';
          const settle=now=>{
            if(!left())return;
            const time=clamp((now-start)/1000,0,.44);
            paint.draw(opt,time);
            if(time>=.44)result();else requestAnimationFrame(settle);
          };
          requestAnimationFrame(settle);
        }else result();
      }
    }
    for(const asset of paint.assets)on(asset,'load',()=>{if(!closed)paint.draw(opt)});
    if(s.kind==='tutorial'&&!cfg.skipGuide){help(true);paint.draw(opt)}else resume();
    raf=requestAnimationFrame(loop);return true;
  }
  return {open,get active(){return active}};
})();
