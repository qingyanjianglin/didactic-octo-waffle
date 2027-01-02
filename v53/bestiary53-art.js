 // Local coordinates are anatomical landmarks. Feet stay on the ground while
 // the upper body rocks. Paired limbs stride half a cycle apart.
 const stage=y=>y>=10000?3:y>=1000?2:y>=100?1:0;
 function draw(g,a,time=0,scale=1,small=false){
  const s=list[a.species]||list[a.type]||list[0],{body:f,id}=s,[hide,trim]=s.colors;
  const age=stage(+a.age||10),t=time+id*.33,pace=(a.cycle||0)*6.283185;
  const braced=/戒备|蓄势|warn/.test(a.action),dash=/冲扑|charge/.test(a.action);
  const swing=a.walk?Math.sin(pace):0,bob=Math.sin(t*2)*1.3+(a.walk?Math.abs(swing)*3:0);
  const ink='#251e2a',cream='#fff0c0';
  const shade=(hex,v)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,parseInt(hex.slice(i,i+2),16)+v)).toString(16).padStart(2,'0')).join('');
  const dark=shade(hide,-39),light=shade(hide,42),deep=shade(trim,-57);
  const size=scale*(.82+.079*age)*(a.age>=100000?1.09:1);
  g.save();g.translate(a.x,a.y);g.scale((a.dir<0?-1:1)*size,size);
  g.lineCap='round';g.lineJoin='round';g.globalAlpha*=a.down?.4:1;
  const finish=(c,w)=>{g.fillStyle=c;g.fill();if(w){g.strokeStyle=ink;g.lineWidth=w;g.stroke()}};
  const oval=(x,y,w,h,c,angle=0,b=1.9)=>{
   g.beginPath();g.ellipse(x,y,w,h,angle,0,Math.PI*2);finish(c,b)
  };
  const poly=(c,...p)=>{
   g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();finish(c,1.65)
  };
  const line=(c,w,...p)=>{
   g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()
  };
  const stem=(c,w,...p)=>{line(ink,w+3,...p);line(c,w,...p)};
  const dot=(x,y,r,c=cream)=>oval(x,y,r,r,c,0,0);
  const eye=(x,y,r=3.5)=>{
   oval(x,y,r,r*1.19,braced?'#ff8558':trim,.3,1.8);
   oval(x+.5,y,r*.59,r*.9,ink,0,0);dot(x+1,y-1.8,1.25,'#ffffed')
  };
  const leaf=(x,y,w,h,col,ang=0)=>{
   g.save();g.translate(x,y);g.rotate(ang);
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(w,-h*.48,0,-h);g.quadraticCurveTo(-w,-h*.57,0,0);
   finish(col,1.55);line(cream,.85,0,-1,0,-h*.7);g.restore()
  };
  const fur=(x,y,rx,ry,bg=hide,bend=0)=>{
   oval(x,y,rx,ry,bg,bend,2.35);
   oval(x-rx*.12,y-ry*.37,rx*.83,ry*.45,bg===hide?light:hide,bend,0)
  };
  const bird=s.family==='飞禽',dragon=s.dragon,plant=s.plant;
  const fly=bird||f==='蝶'||f==='翼'||f==='冠';
  const wingBeat=Math.sin(t*(f==='蝶'?8:4)+(a.walk?pace:0));
  const lift=fly?12+wingBeat*3:0;
  g.translate(0,-lift);
  if(a.age>=100000){
   for(let j=0;j<3;j++){
    const x=-29+j*20+Math.sin(t*1.5+j)*5,y=-53-((t*14+j*17)%38);
    g.save();g.globalAlpha*=.74;poly(trim,x-2,y,x,y-4,x+2,y,x,y+4);g.restore()
   }
  }
  // New growth develops in the same places, leaving the silhouette recognisable.
  const crest=(x,y,count=age,base=trim)=>{
   for(let n=0;n<count;n++)leaf(x-n*4,y+Math.abs(n-1),5+n,9+count*3.3+n,base,-.23-n*.45)
  };
  const jewel=(x,y)=>{
   if(age>=1)line(trim,2.1,x-5,y-3,x,y+1,x+5,y-3);
   if(age>=2){poly(trim,x,y-9,x+3,y-5,x,y,x-3,y-5);dot(x-1,y-6,1)}
   if(age>=3){for(const dx of [-8,8])dot(x+dx,y-5,1.8,trim)}
  };
  const wing=(x,y,far=false)=>{
   g.save();g.translate(x,y);g.rotate((far?.57:-.24)+wingBeat*.6+(braced?-.5:0));
   const reach=32+age*4;
   if(dragon){
    poly(far?dark:hide,0,0,-9,-23,-reach,-38,-reach+4,-18,-reach*.83,-8,-reach*.5,-5,-19,2);
    line(trim,2,0,0,-9,-23,-reach,-38);line(deep,1.8,-9,-23,-reach*.83,-8);line(deep,1.7,-9,-23,-19,2)
   }else{
    for(let n=0;n<5;n++){
     leaf(-n*2,-4,8,reach+3-n*3,n%2?(far?dark:hide):trim,-1.84+.31*n)
    }
    oval(-10,-10,14,8,far?dark:light,.61)
   }
   g.restore()
  };
  if(plant){
   const sw=Math.sin(t*1.6)*3,top=-43-age*3-bob+(braced?6:0);
   for(const d of [-1,1]){
    for(let j=0;j<3;j++)stem(j===1?hide:dark,4,0,-14,d*(13+j*3),-12-j*2,d*(17+j*7)-swing*5,-3-Math.max(0,d*swing*4)-j);
    for(let i=0;i<2+age;i++)leaf(d*3,-6,9,22+i*2,i%2?'#72a147':'#457657',d*(.5+i*.32))
   }
   stem('#668445',f==='榕'?15:8,0,-7,sw*.5,-23,sw,top);
   for(let i=0;i<age;i++)leaf(sw,-14-8*i,10,23+i*3,trim,i%2?-1.22:1.21);
   if(f==='藤'||f==='榕'){
    for(const d of [-1,1]){
     const x=d*(34+Math.cos(t*2+d)*3),y=top+Math.sin(t*2+d)*7;
     stem(hide,5+age,0,-13,x*.64,-16,x,-31,x,y,x-9*d,y-7,x-14*d,y+1);
     leaf(x-3*d,y-3,9,13+age*2,trim,d*.55);
     if(f==='榕')for(let i=0;i<3;i++)line(trim,1.5,x-d*i*4,y+4,x-d*i*4+sw,y+14+age*5)
    }
   }
   g.translate(sw,top);g.rotate(sw*.036);
   if(f==='菌'){
    for(const d of [-1,1]){
     stem(cream,4,d*9,24,d*24,11);oval(24*d,9,11,6,hide,d*.32);dot(d*26,7,2,cream)
    }
    oval(0,5,14,18,cream);oval(0,-11,28,15,hide);oval(0,-7,31,8,trim);
    for(const i of [-1,0,1])dot(13*i,-16+Math.abs(i)*3,4,cream)
   }else if(f==='松'||f==='榕'||f==='竹'){
    for(let i=0;i<3+age;i++){
     const d=i%2?1:-1;
     if(f==='松')poly(i%2?hide:light,-30+i*3,-6*i,0,-18-6*i,30-i*3,-6*i,0,8-6*i);
     else if(f==='榕')oval(d*(20-i*3),-10-4*i,19,13,i%2?light:hide);
     else{stem(hide,6,d*14,24,d*18,-19);line(trim,2,d*18,-8,d*12,-8);leaf(d*15,0,9,32,trim,d*(.45+i*.23))}
    }
    fur(0,0,14,13)
   }else if(f==='花'){
    for(const d of [-1,1]){
     oval(d*11,1,16,21,hide,d*.48);oval(d*8,0,8,15,ink);
     for(let j=0;j<4;j++)poly(cream,d*12,-12+7*j,d*1,-9+7*j,d*12,-6+7*j)
    }
    line(deep,4,-9,-14,-7,-23,0,-26,5,-23);dot(7,-21,4,trim)
   }else{
    for(let i=0;i<(f==='藤'?5:9);i++)leaf(0,2,f==='葵'?11:16,25+age*2,i%2?trim:deep,6.283*i/(f==='藤'?5:9)+t*.09);
    fur(0,2,16,15,f==='莲'?cream:hide)
   }
   eye(-6,2);eye(6,2);jewel(0,11);crest(3,-16)
  }else if(f==='蝶'||f==='螳'||f==='蛛'||f==='蝎'||f==='甲虫'){
   const legs=f==='蛛'?4:3;
   for(const d of [-1,1]){
    if(f==='蝶'){
     g.save();g.translate(0,-30);g.scale(d*(.72+wingBeat*.24),1);
     for(const q of [-1,1]){
      oval(28,17*q,28,17,hide,.78*q);oval(31,20*q,18,9,trim,.78*q);
      oval(38,25*q,7,6,dark);dot(39,24*q,2.4,cream);
      for(let i=0;i<age;i++)dot(20+i*5,(24+i*3)*q,1.7,cream)
     }
     g.restore()
    }else for(let j=0;j<legs;j++){
     const step=Math.sin(pace+j*2)*Number(!!a.walk);
     stem(j%2?hide:dark,3,0,-21-j,18*d+j*4*d,-40+j*7,d*(24+5*j)+step*6,-3-Math.max(0,step*5)-Math.abs(2-j)*3)
    }
   }
   if(f==='蝎'){
    stem(dark,9,-12,-19,-32,-29,-37,-48,-25,-61,-10,-59);
    for(let j=0;j<4;j++)oval(-20-j*4,-27-j*7,6,6,hide);
    poly(trim,-13,-65,0,-55,1,-42,-18,-56)
   }
   g.translate(0,-21-bob);
   if(f==='螳'){
    for(const d of [-1,1]){
     stem(hide,4,0,-6,d*23,-14,d*35,-39);
     poly(trim,d*37,-39,d*23,-30,d*16,-11,d*29,-21)
    }
   }
   fur(-4,0,f==='蝶'?9:22,f==='蝶'?22:16,hide);
   if(f==='甲虫'){line(ink,2,-22,2,9,-8);stem(trim,4,15,-4,30,-17,32,-29);line(trim,3,29,-15,40,-22)}
   for(let j=0;j<age;j++)line(trim,2,-15+j*5,-10,-9+j*5,-3,-13+j*5,2);
   const y=f==='螳'?-23:f==='蝶'?-17:0,x=f==='蝶'?0:13;
   if(f!=='蛛')for(const d of [-1,1])stem(dark,1.5,x,y-7,x+d*10,y-18,x+d*14,y-20);
   oval(x,y,13,10,light);eye(x-4,y);eye(x+6,y);crest(x,y-7)
  }else if(bird){
   wing(1,-33,true);
   const peacock=s.blood==='孔雀';
   if(peacock){
    for(let i=-4;i<=4;i++){
     g.save();g.translate(-9,-26);g.rotate(i*.28-.55);
     leaf(0,0,13,51+age*4,i%2?dark:light);oval(0,-39-age*4,4,7,trim);dot(0,-39-age*4,2.5,dark);g.restore()
    }
   }else for(let i=0;i<3;i++)leaf(-6,-24,7,(f==='鸾'?49:22)+i*4+age*2,i%2?hide:trim,-2.21+i*.29);
   for(let i=0;i<2;i++)stem(deep,2,5+i*8,-22,2+i*7,-9,9+i*7,-9);
   fur(1,-30,19,15,hide,-.45);
   const tall=f==='鹤'||peacock,hx=tall?21:15,hy=tall?-65:-44;
   if(tall)stem(light,7,10,-34,18,-44,12,-55,hx,hy);
   if(f==='鸮')for(const d of [-1,1])leaf(hx+d*7,hy-8,9,14,hide,d*.64);
   fur(hx,hy,f==='鸮'?17:13,f==='鸮'?16:12);
   const beak=tall?33:s.blood==='鸦'?24:18;
   poly(trim,hx+9,hy-3,hx+beak,hy+4,hx+12,hy+7);
   if(f==='鸮')eye(hx-6,hy,5);eye(hx+5,hy,f==='鸮'?5:3.8);
   crest(hx,hy-9,age+(f==='鸾'?2:0));wing(3,-28);jewel(11,-23)
  }else{
   const ape=f==='猿'||f==='猩',fox=f==='狐',antler=f==='鹿'||f==='驼',turtle=f==='龟';
   const low=f==='鳄'||f==='甲'||turtle,short=f==='兔'||f==='獐',height=low?19:ape?36:short?26:32;
   const back=-height-bob+(braced?5:0),x=ape?8:low?29:short?13:22,y=back-(low?0:antler?21:ape?17:10)+(dash?6:0);
   if(f==='翼'||f==='冠')wing(3,back,true);
   const tail=fox?(id===21?2:1+age):1;
   for(let j=0;j<tail;j++){
    const sw=Math.sin(t*2+j)*4,ty=back+(fox?-21+j*12:low?4:-4)+sw;
    if(fox||f==='狸'||f==='狼'){
     const u=ty-back;
     g.save();g.translate(-17,back);g.rotate(Math.atan2(-u,25));
     leaf(0,0,17,39,hide,-1.57);leaf(-25,0,9,15,trim,-1.57);
     if(f==='狸')for(let k=0;k<3;k++)line(ink,3,-8-k*6,-6,-9-k*6,6);
     g.restore()
    }else if(dragon||f==='鳄'){
     stem(dark,10,-13,back,-29,back+8,-41,ty+7,-49,ty-4);
     leaf(-44,ty,8,14,trim,-.5)
    }else if(short||antler||turtle)oval(-22,back-2,7,6,cream);
    else{stem(dark,4,-14,back,-32,ty-3,-37,ty-9,-34,ty-15);dot(-34,ty-15,4,trim)}
   }
   const limb=(side,j)=>{
    const dx=(j?13:-14)+(ape&&j?9:0),step=(side===j?1:-1)*swing;
    const px=dx+step*7+(braced?6:0)+(side?0:5),py=-4-Math.max(0,step*6)-side*3;
    const w=ape?10:low||dragon||f==='犀'?8:antler||f==='羚'?4:6;
    stem(side?dark:hide,w,dx,back,dx+(j?-3:3),back*.52,px,py);
    oval(px+2,py,w*.76+2,3.3,side?dark:deep);
    if(age>1)line(trim,2,px-w*.45,py-5,px+w*.42,py-5)
   };
   limb(1,0);limb(1,1);
   if(dragon||f==='猪'||f==='甲')for(let i=0;i<3+age;i++)poly(i%2?trim:deep,-23+i*6,back-6,-24+i*6,back-18-i%3*4,-14+i*6,back-11);
   fur(0,back,short?18:ape?20:24,ape?26:low?13:16);
   if(f==='豹'||f==='虎'||f==='狼'||antler)for(let j=0;j<5;j++){
    if(f==='虎'||f==='狼')poly(ink,-18+j*6,back-11,-15+j*6,back-12,-12+j*6,back+j%2*6);
    else dot(-14+j*5,back-4+j%2*5,2.2,antler?cream:ink)
   }
   if(turtle||f==='甲'||f==='犀'||f==='地'){
    oval(-3,back-6,24,turtle?18:14,dark);
    for(let j=0;j<4;j++)oval(-19+j*11,back-8,7,9,j%2?hide:light,-.3);
    line(trim,2,-23,back,-5,back+5,16,back)
   }
   limb(0,0);limb(0,1);
   if(antler)stem(hide,11,12,back,x,y);
   if(ape)stem(hide,14,-10,back-9,-24,back+4,-23,-8);
   if(f==='狮'||f==='猩'||f==='驼'||f==='冠')for(let n=0;n<10;n++)
    leaf(x-6,y,11,20+age*2,n%2?deep:trim,n*.58);
   if(f==='翼'||f==='冠')wing(0,back);
   if(antler||dragon||f==='羚'||f==='牛'){
    for(const d of [-1,1]){
     const u=x+d*8,v=y-5,w=15+age*4;
     stem(trim,3,u,v,u+5*d,v-w*.52,u+10*d-(dragon?7:0),v-w);
     if(antler||dragon||f==='牛')for(let k=0;k<=age;k++)line(trim,2.5,u+4*d,v-6-k*4,u+(13+k)*d,v-9-k*4)
    }
   }else if(f==='羊'){oval(x-8,y-5,13,13,trim);oval(x-6,y-4,7,7,dark)}
   else if(!turtle&&!low&&!ape){
    for(const d of [-1,1])leaf(x+d*5,y-6,f==='兔'?12:10,f==='兔'?29+age*3:f==='猫'||fox?17:13,hide,d*.52)
   }
   const nose=low||dragon?14:8,fx=x+(low?3:0);
   fur(fx,y,ape?15:short?14:13,low?9:13);
   oval(fx+10,y+4,nose,6,cream);
   if(f==='犀'||f==='猪'||f==='地')poly(trim,x+10,y+2,x+25,y-6-age*3,x+18,y+3);
   if(f==='鳄'||f==='虎'||f==='狮')poly(cream,x+13,y+5,x+19,y+4,x+15,y+12);
   if(s.blood==='猞狸'||id===18)line(dark,2,x-9,y-14,x-15,y-25);
   if(f==='狸')line(ink,5,x-4,y+3,x+7,y);
   eye(fx+5,y-2);dot(fx+nose+8,y+2,2.35,ink);
   if(f==='螭'||f==='蛟'||f==='冠')line(trim,1.7,x+14,y+5,x+26,y+12,x+35,y+6+Math.cos(t)*3);
   if(braced)line(ink,2.3,x,y-9,x+9,y-5);
   if(!antler)crest(x-6,y-9);
   jewel(x-4,y+9);
   if(age>=2)for(let j=0;j<age-1;j++)leaf(4-j*5,back+4,5,13+j*3,trim,-1.5)
  }
  g.restore()
 }
