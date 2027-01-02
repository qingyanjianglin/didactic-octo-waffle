  // The pass, terraces, bridges and pasture share the camera and one cached
  // painting. Only surface reflections and airborne petals animate per frame.
  function north51(t){
    const farm=load(sheet36(1)),top=-3750;
    if(!ridgePaint51){
      const f=document.createElement('canvas');f.width=1300;f.height=1875;
      let g=f.getContext('2d');g.imageSmoothingEnabled=false;
      let n=6543;
      const roll=k=>Math.floor(((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)*k);
      const patch=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
      const oval=(x,y,w,h,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()};
      const line=(x,y,u,v,w,col)=>{g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()};
      const grad=g.createLinearGradient(0,0,0,f.height);
      for(const [i,col] of [[0,'#426335'],[.24,'#6a9241'],[.45,'#568348'],[.57,'#679742'],[.75,'#8a9e3b'],[1,'#afbb51']])grad.addColorStop(i,col);
      g.fillStyle=grad;g.fillRect(0,0,f.width,f.height);
      g.scale(.5,.5);g.translate(0,-top);
      for(let j=0;j<2050;j++){
       const x=roll(2550),y=-roll(3640);
       oval(x,y,23+roll(153),8+roll(66),roll(2)?'#0f3a3210':'#fff47c11')
      }
      for(let i=0;i<43000;i++){
       const x=roll(2370),y=-roll(3150),k=roll(9);
       patch(x-4,y,6+k,3,'#23411136');patch(x,y-3,5+k,3,k%2?'#dce84046':'#99c14d8a');
       if(!roll(4)){
         for(let j=0;j<3;j++)patch(x+j*4,y-5-roll(4),3,6,'#a7c85299');
         patch(x+3,y-9,5,3,k===4?'#fff6da':'#e9ec7290')
       }
      }
      // Foot-worn trail and cross paths, with pebble edges, fallen leaves and steps.
      function lane(x,y,u,v,w){
       const h=Math.abs(x-u)>Math.abs(y-v),L=Math.abs(h?u-x:v-y);
       for(let i=0;i<L;i+=3){
        const p=x+(u-x)*i/L,z=y+(v-y)*i/L,
        r=w+roll(9)+Math.sin(i*.016)*3,shift=Math.sin(i/L*Math.PI)*(Math.sin(i*.009)*w*.29+Math.sin(i*.002)*w*.08);
        const f=(a,b,size,col)=>h?patch(p,z+a+shift,4,size,col):patch(p+a+shift,z,size,4,col);
        f(-r-6,0,r*2+12,'#a28f48');f(-r+1,0,r*2-1,'#d2a35f');f(-r+12,0,r*2-23,'#e5b775');
        for(let k=0;k<5;k++)f(roll(2*r)-r,0,roll(8)+3,k%2?'#ffe4a68c':'#97603c49');
        for(const dir of [-1,1])f((r+roll(7)+6)*dir,0,5,'#abca46')
       }
      }
      for(const y of [-2470,-1752,-1260,-464])lane(333,y,1788,y,33);
      for(const x of [449,1539])lane(x,-1810,x,-1240,48);
      lane(905,-3147,905,0,57);lane(905,-243,905,0,29);
      for(let y=-3050;y<-166;y+=15+roll(10)){
       if(y>-1650&&y<-1300)continue;
       const x=901+roll(27)+12*Math.sin(y*.012),w=18+roll(25);
       patch(x-w/2,y+2,w,8,'#88683f');
       patch(x-w/2-2,y,w,8,'#b19973');patch(x-w/2+2,y,w-6,3,'#f8d99f')
      }
      for(let y=-36;y<-16;y+=5)patch(873,y,64,6,'#cfa264');
      // Mountain stream. Its banks line up with the foot collision rectangles.
      for(let x=0;x<2600;x+=4){
       const d=roll(3),r=roll(8);
       patch(x,-1582-d,4,189+d+r,'#505134');
       patch(x,-1573,4,164,'#19575c');patch(x,-1559,4,142,'#1a7c77');
       patch(x,-1545-r,4,101+d+r,'#238e8a');
       for(const y of [-1582,-1401]){
        patch(x,y,6,8,'#686343');patch(x,y-3,4,6,'#c7b882')
       }
      }
      function rock(x,y,w){
        const r=roll(7);
        oval(x,y+5,w*1.14,w*.34,'#13272865');
        for(let j=0;j<w*.89;j+=2){
          const u=Math.round(.25*j-r),l=Math.round(w*(1-.66*(j/w)**2));
          patch(x-l+u,y-j,2*l,2,'#394138');patch(x-l+u+4,y-j,1.5*l,2,j>w*.66?'#bcc0a0':'#6b7767');
          patch(x-l+u+2,y-j,l*.55,2,j>w*.66?'#dad1a6':'#9ea38d');
          if(!roll(3))patch(x+roll(l)-l*.6,y-j,5+roll(7),3,'#47473c83')
        }
        for(let j=0;j<7;j++)patch(x-w*.66+roll(w*1.4),y-w*.81+roll(5),8,5,j%3?'#739437':'#baca4c')
      }
      for(let j=0;j<545;j++){
       const x=roll(2600),y=roll(2)?-1575:-1403;
       rock(x,y+roll(17),7+roll(19));
       if(j%2===0)for(let i=0;i<7;i++)line(x,y,x+roll(33)-16,y-9-roll(24),3,i%2?'#7aab43':'#c8d941')
      }
      for(let j=0;j<510;j++)patch(roll(2600),-1551+roll(128),4+roll(30),1+roll(3),j%2?'#112f4127':'#a9ffe544');
      for(const [l,u] of [[380,522],[816,995],[1458,1620]]){
       patch(l-12,-1582,u-l+34,229,'#13362a67');
       for(let i=0;i<15;i++){
        const y=-1610+i*16,k=roll(4);
        patch(l-4,y,u-l+9,18,'#351c19');patch(l-2,y,u-l+4,14,k%2?'#b4723c':'#aa6032');
        patch(l-1,y,u-l+3,3,'#f4b355');
        for(let j=0;j<11;j++)patch(l+roll(u-l-22),y+5+roll(7),9+roll(15),2,j%3?'#6f3d2766':'#ffa95a77');
        for(const x of [l+8,u-9])patch(x,y+6,4,4,'#361e1a')
       }
       for(const x of [l-7,u]){
        patch(x,-1644,10,252,'#49291b');patch(x+1,-1645,6,249,'#be7541');patch(x+2,-1645,3,249,'#eaa858');
        for(let i=0;i<5;i++){
         const y=-1610+i*59;
         patch(x-4,y-46,17,54,'#3d241c');patch(x-2,y-44,11,49,'#75422b');patch(x,y-41,4,44,'#c07944');
         patch(x-5,y-49,18,7,'#34241f');patch(x-4,y-50,16,5,'#d3a259')
        }
       }
      }
      // Warm stones around the spring. A small outlet feeds the lower stream.
      for(let j=0;j<6;j++)oval(1197,-2019,104-9*j,87-9*j,['#455638','#657b5a','#94ab6f','#60b29c','#327f88','#276474'][j]);
      for(let j=0;j<24;j++){
       const a=j*.262;rock(1197+91*Math.cos(a),-2018+72*Math.sin(a),12+roll(12))
      }
      const pines=['#162f2d','#1a4435','#215634','#307038','#498035','#699942','#97b94b','#cdd759'];
      const peach=['#472935','#643543','#9b4551','#c85e6a','#d77584','#ea8d8e','#ffb1a9','#ffdfc6'];
      function bush(x,y,w,p=pines){
       for(let j=0;j<42;j++){
        const a=roll(628)*.01,r=roll(w)*.83;oval(x+r*Math.cos(a),y+r*Math.sin(a)*.6,8+roll(10),6+roll(7),p[0])
       }
       for(let j=0;j<w*5;j++){
        const a=roll(628)*.01,r=Math.sqrt(roll(w)/w),u=Math.cos(a)*r,v=Math.sin(a)*r;
        const i=cl(Math.round(3.1-u-v*1.7+roll(3)-1),1,6),l=x+u*w,h=y+v*w*.58;
        patch(l,h,5+roll(7),5,p[i-1]);patch(l+2,h-4,8,7,p[i]);patch(l,h-4,4,3,p[i+1])
       }
      }
      function tree(x,y,k,flower=false){
       oval(x+22*k,y,109*k,27*k,'#1c382564');
       const trunk=['#2c2424','#503727','#83502c','#a67041','#ca9054'];
       for(let j=0;j<4;j++){
        const u=x-3*j,z=y-j*2;
        for(const d of [-1,1]){
         line(u,z-21*k,u+d*k*36,z,14-j*3,trunk[j]);
         line(u,z-52*k,u+d*k*49,z-104*k,15-j*4,trunk[j])
        }
        line(u,z-130*k,u,z-10*k,(37-j*10)*k,trunk[j])
       }
       for(const [u,v,w] of [[-41,-108,46],[36,-112,57],[8,-133,55],[-24,-153,52],[32,-167,42],[-4,-188,32]])
         bush(x+u*k,y+v*k,w*k,flower?peach:pines);
       bush(x-15*k,y-8,22*k)
      }
      // Reuse clusters at several sizes for the impassable ridges.
      const main=g;
      const brushes=Array.from({length:9},(_,i)=>{
       const b=document.createElement('canvas');b.width=136;b.height=88;
       g=b.getContext('2d');g.scale(.5,.5);
       bush(136,90,101+i*2);bush(99+roll(64),66,64);
       return b
      });
      g=main;
      const tuft=(x,y,k=1)=>g.drawImage(brushes[roll(9)],x-136*k,y-90*k,272*k,176*k);
      patch(0,-3750,210,3600,'#234735');patch(1974,-3750,630,3600,'#234735');
      for(let y=-3770;y<-130;y+=63+roll(23)){
       for(const x of [0,114,2065,2197,2321,2450,2552])
        tuft(x-23+roll(44),y+roll(24),.91+roll(16)/100);
       if(y<-3078)for(const x of [265,1546,1667,1807,1931])tuft(x,y,1.1)
      }
      for(let x=0;x<2550;x+=88){
        if(x<758||x>1080)bush(x,-3078+roll(28),92+roll(35));
        if(x<782||x>1011)bush(x,-181+roll(18),100+roll(31))
      }
      g.save();g.scale(1,-1);
      g.drawImage(villageExterior45(sheet),0,0,1890,90,0,-1,1890,91);
      g.restore();
      for(let x=0;x<2600;x+=94)if(x<786||x>1008)bush(x,-103,86+roll(30));
      for(let x=1780;x<2600;x+=85)tuft(x,-30);
      tuft(1110,-43);tuft(1240,-59);tuft(991,-47,.47);
      for(const u of [774,1021])for(let y=-177;y<=10;y+=53)bush(u+roll(24),y,79+roll(12));
      for(const [x,y,k] of [[292,-675,.96],[532,-812,1.38],[670,-576,1.22],[1230,-1177,1.13],[1508,-2346,1.44],[1176,-2794,1.24]])
       tree(x,y,k,y>-950);
      for(const [x,y,w] of [[445,-1920,58],[1685,-2743,68]])for(let j=0;j<7;j++)rock(x+roll(w)-w*.55,y+roll(w),19+roll(w*.53));
      // Tea garden's curved rows and woven grain baskets by the drying yard.
      for(let k=0;k<5;k++)for(let i=0;i<12;i++)bush(305+i*22,-2734+k*46+13*Math.sin(i*.5),23);
      for(const [x,y] of [[1318,-678],[1714,-959]]){
       for(const d of [-1,1]){
        patch(x+55*d-4,y-138,8,121,'#543520');
        patch(x+55*d-3,y-135,3,119,'#ce9856')
       }
       patch(x-67,y-126,134,10,'#513427');patch(x-66,y-126,130,4,'#d49754');
       for(let j=0;j<5;j++){
         const u=x-41+j*20,k=y-127+roll(6);
         for(let l=0;l<16;l++){
           const dx=roll(15)-7;
           line(u,k,u+dx,k+50+roll(17),3,['#936029','#d58b34','#f1c15b','#ffdc77'][roll(4)])
         }
         patch(u-6,k+14,12,6,'#63341f');patch(u-6,k+15,12,2,'#b85a35')
       }
       oval(x,y,83,58,'#332b1fa3');oval(x,y-3,77,56,'#a86432');
       for(let k=1;k<=14;k++)oval(x,y-6,76-5*k,54-3*k,k%2?'#c8863d':'#edb95e');
       for(let j=0;j<350;j++){
        const a=roll(628)*.01,r=Math.sqrt(roll(62)/62);patch(x+r*59*Math.cos(a),y-11+r*40*Math.sin(a),4,3,j%3?'#ffda69':'#ffc043')
       }
      }
      for(const y of [-464,-1260,-1752,-2470]){
       for(const x of [330,1787]){
        for(let k=-38;k<38;k+=5){
         const z=roll(24);
         patch(x-z,y+k,2*z+1,5,k%3?'#e1b175':'#d7aa67');
         patch(x+roll(20)-10,y+k,7,3,'#f7d797')
        }
        for(const d of [-1,1])bush(x+roll(70)-35,y+d*66,31+roll(15))
       }
       for(let k=0;k<62;k++){
        const x=362+roll(1390),v=y+roll(57)-30;
        if(Math.abs(x-905)<94)continue;
        const w=roll(17)+9;
        patch(x,v,w,7,'#967448');patch(x+1,v-2,w-2,6,'#c8a477');patch(x+4,v-2,w-7,2,'#ffda93')
       }
      }
      for(let i=0;i<700;i++){
       const x=roll(1730)+224,y=-roll(2470)-396;
       if(!V.free(0,[x,y])||Math.abs(x-905)<138||Math.abs(y+1485)<146||[-2470,-1752,-1260,-464].some(z=>Math.abs(z-y)<70))continue;
       for(let j=0;j<7;j++){
        const u=x+roll(34),v=y+roll(15);
        patch(u,v-5,3,8,'#315729');patch(u+2,v-8,4,8,'#8db341');
        if(!roll(4)){patch(u-3,v-11,8,5,i%3?'#ffdc9a':'#f2acce');patch(u,v-14,3,10,'#fff4b6')}
       }
      }
      ridgePaint51=f
    }
    c.save();c.imageSmoothingEnabled=false;
    c.fillStyle='#274937';c.fillRect(0,-3750,worldW,3750);
    c.drawImage(ridgePaint51,0,top,2600,3750);
    if(farm.naturalWidth&&camY<-3045){
      c.drawImage(farm,305,top,1200,675);
      c.save();c.translate(305,top);
      cottage45((x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)},1);
      c.restore()
    }
    if(camY<-1230&&camY+height/scale>-1630){
      for(let j=0;j<120;j++){
       const x=(j*139+t*(28+j%8))%1930;
       if(Math.abs(x-451)<110||Math.abs(x-905)<120||Math.abs(x-1539)<112)continue;
       c.fillStyle=j%3?'#a2f8e472':'#defcf783';c.fillRect(x,-1550+(j*37%131),7+j%19,2)
      }
    }
    if(camY<-1710&&camY+height/scale>-2160)for(let j=0;j<5;j++){
      const k=(j+t*.76)%5;
      c.strokeStyle='#aee7cf8a';c.lineWidth=2;c.beginPath();c.ellipse(1197,-2019,6+k*9,3+k*4,0,0,6.29);c.stroke()
    }
    for(let j=0;j<43;j++){
      const x=244+j*31%510+15*Math.sin(t*1.3+j*2),y=-972+(t*38+13*j)%466;
      c.fillStyle=j%2?'#ffcfc2ce':'#f7a9a0ad';c.fillRect(x,y,6,3)
    }
    c.restore()
  }
