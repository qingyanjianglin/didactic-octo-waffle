 function fieldStatus51(m,day,clock){
   const today=m.farmDay51===day+1,gate=today&&m.sluice51;
   return i=>{
    if(i===10)return 1;
    const kind=village35.plots51[i][4];
    if(today&&(m[i<8?'grain51':'grainB51']&(1<<(i%8))))return 4;
    if(kind===1&&gate)return clock-gate+1>=24?0:5;
    return kind
   }
 }
 // Render the east bank in the same coordinates as the original village painting.
 // The soil and terraces are cached, while the ears, ripples and wheel move independently.
 const eastArt51=(()=>{
   const seed=n=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
   const surface=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e};
   let base=null,backed=false;
   const crops=new Map(),grainSprays=new Map();
   function kit(g,r){
    const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
    const stroke=(x,y,u,v,w,c)=>{
     const n=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)))||1;
     for(let j=0;j<=n;j++)box(x+(u-x)*j/n,y+(v-y)*j/n,w,w,c)
    };
    const ell=(x,y,u,v,c)=>{
     for(let j=-v;j<=v;j+=2){
      const a=Math.sqrt(Math.max(0,1-j*j/v/v))*u;
      box(x-a,y+j,2*a,2,c)
     }
    };
    const wood=(x,y,w,h)=>{
     box(x,y,w,h,'#40251e');box(x+2,y+1,w-4,h-4,'#955d36');
     box(x+2,y+1,w-5,3,'#e0a35b');box(x+2,y+1,2,h-6,'#c88546');
     for(let j=0;j<3;j++)box(x+3+r()*(w-8),y+r()*(h-5),3,4,'#71422b')
    };
    return {box,ell,wood,stroke}
   }
   function paint(sheet,ref){
    const canvas=surface(1820,1220),g=canvas.getContext('2d'),r=seed(874338);
    g.imageSmoothingEnabled=false;g.translate(-3030,0);
    const {box,ell,wood,stroke}=kit(g,r);
    function tex(im,sx,sy,sw,sh,x,y,w,h,mirror=false){
     if(!im?.naturalWidth)return;
     const k=im.naturalWidth/1000;
     g.save();g.translate(x+(mirror?w:0),y);if(mirror)g.scale(-1,1);
     g.drawImage(im,sx*k,sy*k,sw*k,sh*k,0,0,w,h);g.restore()
    }
    box(3030,0,1820,1220,'#89a849');
    // The verge, road and river use existing brushwork. Vary the direction of each strip.
    for(let x=3030;x<4850;x+=173){
     for(let y=64;y<=811;y+=66){
      if(ref.naturalWidth)tex(ref,310+r()*140,272+r()*24,106,38,x,y,174,67,r()<.5);
      else tex(sheet,385,305,86,35,x,y,176,68,r()<.5)
     }
     tex(sheet,125+r()*85,470,100,92,x,857,175,163,r()<.5);
     tex(sheet,240,256,94,39,x,442,175,114,r()<.5);
     tex(sheet,r()<.6?0:914,0,83,51,x,0,175,87,r()<.5)
    }
    // A continuous packed-earth lane, plus narrower levees between the growing beds.
    const tracks=[[3076,64],[3470,53],[4320,54],[4716,59]];
    for(let x=3030;x<4850;x+=4)for(let y=90;y<887;y+=4){
      const road=Math.abs(y-494)-53+Math.sin(x/73)*7;
      const off=x+6*Math.sin(y*.024+x*.009);
      const levee=Math.min(Math.abs(off-3076)-32,Math.abs(off-3470)-27,Math.abs(off-4320)-27,Math.abs(off-4716)-30);
      const d=Math.min(road,levee,Math.abs(y-853)-26,Math.abs(y-124)-17);
      if(d>r()*12-2)continue;
      if(road>-34||y>793||levee<-12){
       box(x,y,5,5,['#dfae6c','#d4a565','#daae69','#eabe7e','#e4b879'][r()*5|0]);
       if(r()<.065)box(x-3,y,5,2,r()<.45?'#a4744a':'#f4d696')
      }
    }
    for(let j=0;j<380;j++){
     const x=3030+r()*1800,y=468+r()*64,w=8+r()*19;
     if(r()<.4)continue;
     box(x+2,y+2,w,7,'#9a704b');box(x,y,w,7,'#c6a783');box(x+2,y,w-5,2,'#e5c798')
    }
    const deep=g.createLinearGradient(0,934,0,1220);
    for(const [k,v] of [[0,'#0a776e00'],[.28,'#087776'],[.65,'#16636b'],[1,'#174854']])deep.addColorStop(k,v);
    box(3030,933,1820,288,deep);
    for(let j=0;j<2650;j++){
     box(3030+r()*1820,960+r()*260,4+r()*31,1+r()*2,j%2?'#0a2e4336':'#99ebd72b')
    }
    function bush(x,y,k){
      ell(x+12*k,y,36*k,10*k,'#23493277');
      ell(x,y-13*k,26*k,17*k,'#30482b');
      for(let i=0;i<230;i++){
       const dx=(r()-.5)*54,dy=-(r()*16+4+Math.sqrt(Math.max(0,32*32-dx*dx))*.6);
       const shade=Math.min(4,Math.max(0,Math.floor(-dy/7-dx*.044+r()*2.1-2.2)));
       box(x+dx*k,y+dy*k,3+4*k,5*k,['#263f28','#365f2b','#51832d','#72a535','#a8c842'][shade]);
       if(shade>=3&&r()<.29)box(x+dx*k,y+dy*k-2,3*k,2*k,'#c6da57')
      }
    }
    for(let x=3018;x<4850;x+=45+r()*27)bush(x,78+r()*16,1.7+r()*.71);
    // Wild rice and reeds along the bank break up the stonework.
    for(const x of [3104,3252,3360,3662,3823,4010,4049,4221,4458,4568,4810]){
     const y=932+r()*16;
     ell(x+10,y+3,55,11,'#18393189');
     for(let i=0;i<33;i++){
      const px=x+r()*74-37,py=y+r()*16-8,top=py-26-r()*31,dir=r()*28-14;
      stroke(px,py,px+dir,top,4,'#2a462a');
      stroke(px,py-4,px+dir-1,top-3,3,i%2?'#7da13e':'#4e7e32');
      if(i%5===0){box(px+dir,top-13,4,15,'#99512b');box(px+dir,top-12,2,11,'#edcf84')}
      else box(px+dir,top-5,3,7,'#c5d550')
     }
    }
    for(const x of [4817,4778])for(let y=94;y<897;y+=30+r()*18)if(y<433||y>600)bush(x,y,1.2+r()*.73);
    for(let i=0;i<680;i++){
      const x=3040+r()*1730,y=[411,435,568,592,830,135][i%6]+r()*12;
      if(tracks.some(([a])=>Math.abs(x-a)<32))continue;
      ell(x,y,11,3,'#523c2542');
      for(let j=-3;j<4;j++){
       const u=x+j*4,v=y-5-r()*16;
       stroke(x+j*2,y,u,v,2,j%2?'#49652a':'#728b2a');
       box(u,v,3,5,'#acc444');
       if(i%14===0&&j%2){box(u-2,v-3,6,4,i%3?'#fff8c8':'#eaa9df');box(u,v-4,2,4,'#ffb557')}
      }
    }
    // Sluice from the waterwheel and low stone bridge. Both dry foot crossings are open.
    box(3844,0,92,874,'#344c3e');box(3853,0,74,874,'#12494d');box(3859,0,62,874,'#267979');
    for(let j=0;j<300;j++)box(3857+r()*59,r()*814,2+r()*5,4+r()*26,j%2?'#85d6b43c':'#0a424941');
    for(let x of [3839,3925])for(let y=2;y<818;y+=22){
     box(x,y,17,23,'#35413b');box(x+1,y+1,15,19,'#7a8771');box(x+1,y+1,4,18,'#acb592');box(x+1,y,13,3,'#cfce9f');
    }
    for(const [x,y,w,h] of [[3805,414,168,161],[3822,812,139,73]]){
     box(x-3,y+8,w+5,h,'#172f2caa');box(x,y,w,h,'#665c4e');
     for(let row=0;row<Math.floor(h/17);row++)for(let j=0;j<w;j+=36){
      const u=x+j+1,v=y+row*17+2,l=Math.min(34,w-j-2);
      box(u,v,l,15,['#b1a185','#ae9877','#bdae94'][r()*3|0]);box(u+2,v,l-5,2,'#d9c7a0');
      box(u+5+r()*9,v+5,4,2,'#957d5c')
     }
     for(const u of [x,x+w-13])for(const v of [y-4,y+h-7])wood(u,v-14,14,25)
    }
    // Trail boundary is visible at the last clearing. No roadside text.
    for(const x of [4748,4790]){
     for(const y of [430,595]){
      ell(x+6,y,37,9,'#31212360');wood(x-8,y-75,17,77);
      box(x-11,y-81,24,9,'#493125');box(x-9,y-81,19,3,'#daa256');
      for(const i of [0,1,2])box(x-9,y-62+i*4,19,3,'#eec784')
     }
    }
    for(const y of [387,552])wood(4738,y,65,9);
    return canvas
   }
   function spray(kind,variant,id){
    const key=(kind*3+variant+1)*16+id;
    if(grainSprays.has(key))return grainSprays.get(key);
    const image=surface(44,52),gg=image.getContext('2d');
    const r=seed(7901+id*581+kind*881),{box,ell,stroke}=kit(gg,r);
    const u=22,v=43,lean=variant*1.5;
    ell(u+4,v,11,4,'#2a331778');
      if(kind===4){
       for(let i=0;i<7;i++){
        const p=u+(r()-.5)*12;
        box(p,v-10+r()*5,2,8,'#b99943');box(p,v-10+r()*5,2,2,'#f7cf6c')
       }
      }else if(kind===2){
       for(let j=-3;j<4;j++){
        const l=u+j*4,top=v-12+Math.abs(j)*2-r()*11;
        stroke(u,v,l,top,3,'#4c732f');
        ell(l,top,5,6,'#183f2e');ell(l,top-3,5,5,j%2?'#458442':'#659931');box(l-3,top-6,5,2,'#97c447')
       }
       const l=u-3+lean,top=v-22-r()*8;
       stroke(u,v,l,top,2,'#668941');
       for(let k=0;k<5;k++)ell(l+Math.cos(k*1.25)*5,top+Math.sin(k*1.25)*5,3,3,k%2?'#efc8f9':'#d289dd');
       box(l-2,top-1,4,4,'#ffdb66')
      }else{
       for(let j=-2;j<=2;j++){
        const l=u+j*4+lean,top=v-(kind===0?23:12)-r()*12;
        stroke(u+j,v,l,top,3,'#314b23');
        stroke(u+j-1,v-1,l-1,top,2,j%2?'#80a538':'#abc73e');
        if(kind===0){
         const tip=l+5+lean+r()*4;
         stroke(l,top,tip,top+4,4,'#94511c');
         stroke(l,top-2,tip-1,top+2,3,j%2?'#ffce54':'#e9a52f');
         box(l,top-2,6,2,'#fff19a');box(tip-1,top+4,3,4,'#eeba45')
        }else{box(l,top-1,3,4,'#cae75b');box(l-4,top+4,3,6,'#a0cb45')}
       }
      }

    grainSprays.set(key,image);return image
   }
   function crop(w,h,kind,variant){
    const key=[w,h,kind,variant].join('/');
    if(crops.has(key))return crops.get(key);
    const s=surface(w+26,h+62),g=s.getContext('2d'),r=seed(w*31+kind*397),{box,ell,stroke}=kit(g,r);
    g.translate(13,44);
    ell(w/2+6,h,w*.52,13,'#5a432972');
    box(-9,-8,w+18,h+20,'#483529');box(-8,-7,w+16,h+15,'#91623f');
    box(-5,-5,w+10,h+9,'#bc8b4c');box(-3,-3,w+6,h+4,'#786036');
    const wet=kind===5,ground=kind===2?'#735131':kind===0?'#96723e':wet?'#489985':kind===1?'#967450':'#76512d';
    box(0,0,w,h,ground);
    for(let j=0;j<w*h/46;j++){
     box(r()*(w-12),r()*h,3+r()*9,2,r()<.5?'#ffebac33':'#32281740')
    }
    for(let i=0;i<w;i+=6){
     box(i,-7,6,2,r()<.5?'#ecc86c':'#ddb769');
     box(i,h+5,5,4,r()<.5?'#68482e':'#af7940');
     if(i%18===0){box(i,h+1,3,5,'#72903d');box(i+3,h-1,4,4,'#92ac3e')}
    }
    for(let y=12;y<h;y+=kind===2?27:19){
     box(0,y-6,w,9,wet?'#184e4850':'#46282058');
     for(let x=9;x<w-4;x+=kind===2?27:17){
      const u=x+(r()-.5)*4,v=y+r()*4,id=Math.floor(r()*12);
      g.drawImage(spray(kind,variant,id),Math.round(u)-22,Math.round(v)-43)
     }
    }
    crops.set(key,s);return s
   }
   function wheel(g,t,opened){
    g.save();g.translate(3890,807);
    const r=seed(313),{box,wood,ell}=kit(g,r);
    ell(3,18,64,17,'#162f2a69');
    for(let x of [-52,39])wood(x,-88,15,102);
    wood(-64,-75,128,13);
    g.save();g.translate(0,-32);g.scale(1,.88);g.rotate((opened?.61:.13)*t);
    for(let i=0;i<12;i++){
     g.rotate(Math.PI/6);
     box(-4,-58,9,58,'#4e3025');box(-3,-56,4,55,'#bc8044');
     wood(-17,-58,34,10);wood(-11,-66,23,10)
    }
    g.restore();
    ell(0,-32,17,16,'#311f1b');ell(-1,-34,14,12,'#c78440');ell(0,-34,8,7,'#66412b');box(-2,-38,5,5,'#ecd47e');
    if(opened)for(let k=0;k<20;k++){
     const a=(t*1.6+k/20)%1;
     box(-60+a*32+r()*16,-26+a*41,3,5,'#b8eee2')
    }
    g.restore()
   }
   function draw(g,sheet,t,m,day,clock,left,right){
    const phase=fieldStatus51(m,day,clock),flow=m.farmDay51===day+1&&m.sluice51;
    const ref=load('farm35.webp');
    g.save();g.imageSmoothingEnabled=false;
    if(right>3030){
      if(!base||!backed&&ref.naturalWidth){base=paint(sheet,ref);backed=!!ref.naturalWidth}
      g.drawImage(base,3030,0);
      if(left<3158){
       const edge=villageExterior45(sheet).willow51;
       if(edge)g.drawImage(edge,178,0,128,288,3030,566,128,288)
      }
    }
    for(let i=0;i<village35.plots51.length;i++){
     const [x,y,x2,y2]=village35.plots51[i];
     if(x2<left-12||x>right+12||i===1)continue;
     const p=phase(i),w=x2-x,h=y2-y;
     if(i===0&&p!==4)continue;
     const variant=p===4?0:Math.round(Math.sin(t*1.55+i*1.2));
     g.drawImage(crop(w,h,p,variant),x-13,y-44);
     if(i===2||i===9){
      const u=x+w*.69,v=y+h*.43;
      const {box,ell,wood,stroke}=kit(g,seed(67));
      ell(u+8,v,42,9,'#43271d69');
      wood(u-4,v-78,9,78);wood(u-46,v-60,92,8);
      for(let n=-1;n<=1;n++){
       for(const k of [-1,1])stroke(u+k*33+n*3,v-58,u+k*39+n*6,v-45-3*n,3,n===0?'#f5d770':'#874819')
      }
      for(let j=0;j<12;j++){
       const w=13+j*.7;
       box(u-w,v-57+j*3,w*2,4,j%4===0?'#382d35':j%2?'#46626f':'#395364')
      }
      box(u-22,v-34,44,5,'#7d422e');box(u-21,v-34,41,2,'#c5824a');
      ell(u,v-74,18,17,'#533124');ell(u,v-74,15,14,'#edb969');
      for(const k of [-1,1])box(u+k*6,v-77,3,5,'#421e16');
      box(u-5,v-67,10,2,'#994f21');
      ell(u,v-86,33,5,'#512a1b');
      for(let j=0;j<9;j++){
       const w=5+j*3.5;
       box(u-w,v-104+j*2,2*w,2,j%2?'#eeb84c':'#c98c35')
      }
      box(u-14,v-62,28,6,'#b33c2c');
      for(let j=0;j<20;j++)box(u+13+j*2,v-61+Math.sin(t*4-j*.48)*3+j*.25,3,5,'#d85930')
     }
     if(p===5){
       g.fillStyle='#dbfdd587';
       for(let j=0;j<16;j++)g.fillRect(x+((t*27+j*117)%(w-20)),y+14+(j*19)%(h-16),4+j%11,2)
     }
    }
    if(left<3970&&right>3810){
     g.fillStyle='#b3f7da83';
     for(let j=0;j<32;j++){
       const v=804-((t*(flow?68:18)+j*67)%776);
       if(v<410||v>590)g.fillRect(3859+j*23%59,v,2,4+j%9)
     }
     wheel(g,t,flow)
    }
    if(right>3030){
     g.fillStyle='#89e0c578';
     for(let j=0;j<95;j++){
      const y=975+j*157%230;
      g.fillRect(3030+((t*24+j*69)%1790),y,3+j%25,2)
     }
    }
    g.restore()
   }
   return draw
 })();
