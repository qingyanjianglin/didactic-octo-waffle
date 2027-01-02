  // Draw the combat clearing independently of the display aspect ratio.
  function frame53(w,h){
    const unit=Math.min(h*.77,w*.53)/440;
    return {unit,x:w*.5-500*unit,y:h*.552-252*unit}
  }
  function clearing53(ground,w,h,view){
    const layer=document.createElement('canvas');
    layer.width=w;layer.height=h;
    const ctx=layer.getContext('2d'),g=ground.naturalWidth;
    ctx.imageSmoothingEnabled=false;
    ctx.fillStyle='#35462b';ctx.fillRect(0,0,w,h);
    if(g)ctx.drawImage(ground,0,0,w,h);
    const shade=ctx.createRadialGradient(w/2,h/2,h*.36,w/2,h/2,w*.66);
    shade.addColorStop(0,'#16272534');shade.addColorStop(.6,'#13272385');shade.addColorStop(1,'#111e1edb');
    ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
    ctx.setTransform(view.unit,0,0,view.unit,view.x,view.y);
    let k=230945;
    const rand=()=>((k=Math.imul(k,1664525)+1013904223>>>0)/4294967296);
    ctx.fillStyle='#19262094';ctx.fillRect(263,17,474,474);
    if(g)ctx.drawImage(ground,g*.283,ground.naturalHeight*.229,g*.42,ground.naturalHeight*.604,280,32,440,440);
    // Amber-grey stone edging set into moss, with glints at the four joints.
    ctx.translate(500,252);
    const flag=['#847550','#776b4c','#736249','#847658','#746d50'];
    for(let i=0;i<4;i++){
      ctx.fillStyle='#1b241c';ctx.fillRect(-232,-232,464,13);
      for(let u=-218;u<218;){
        const n=Math.min(218-u,17+Math.floor(rand()*17));
        ctx.fillStyle='#3c382a';ctx.fillRect(u,-230,n-1,10);
        ctx.fillStyle=flag[Math.floor(rand()*flag.length)];ctx.fillRect(u,-230,n-1,7);
        ctx.fillStyle='#c7b687';ctx.fillRect(u,-230,n-2,1.4);
        ctx.fillStyle='#514935';
        for(let p=0;p<7;p++)ctx.fillRect(u+rand()*(n-4),-229+rand()*4,1+rand()*3,1.4);
        ctx.fillStyle='#e2c88d';ctx.fillRect(u,-222,n-2,.98);
        u+=n
      }
      for(let q=0;q<73;q++){
        const x=432*rand()-216,y=-239+rand()*7;
        const size=2+rand()*4;
        oval(ctx,x+3,y+6,size*1.6,size*.9,'#253420');
        oval(ctx,x,y+3,size*1.65,size,'#4b602d');
        oval(ctx,x-2,y+2,size,size*.66,rand()<.3?'#a19941':'#708435');
        ctx.fillStyle=rand()<.12?'#ffcc69':'#acc055';ctx.fillRect(x+1,y,2,2)
      }
      ctx.save();ctx.translate(-225,-225);ctx.rotate(Math.PI/4);
      for(const [r,col] of [[11,'#302d21'],[9,'#977349'],[7,'#d3b369'],[5,'#453722'],[2,'#fbe08d']]){
        ctx.fillStyle=col;ctx.fillRect(-r,-r,2*r,2*r)
      }
      ctx.restore();
      ctx.fillStyle='#24372637';ctx.fillRect(-220,-220,440,4);
      ctx.rotate(Math.PI/2);
    }
    return layer
  }
  // Chips fall away after the second hit, then only soft rubble remains.
  function coverPaint53(c,a,t,calm){
    const late=a.fracture>=2;
    const jolt=!calm&&a.shake>t;
    c.save();c.translate(a.x+(jolt?Math.cos(t*83)*1.6:0),a.y);
    if(a.wood)c.rotate(a.flip*.264);else c.scale(a.flip,1);
    if(!a.gone){
      if(a.wood){
        oval(c,2,4,47,15,'#18251e99');
        shape(c,'M-15 -7 L-21 -40 L-16 -44 L-10 -34 L-8 -18 L8 -37 L13 -33 L6 -18 L8 -8Z','#6e3c24','#382219',3);
        shape(c,'M-20 -39 L-18 -42 L-14 -32 L-15 -26Z M-4 -23L9 -37L11 -34Z','#deb479');
        shape(c,late?'M-34 -22 L-7 -25 L3 -14 L14 -18 L21 -9 L34 -12 L35 7 L25 10 L-31 10Z':'M-33 -23 L-25 -25 L31 -24 L38 -18 L38 6 L32 9 L-32 10Z','#673e29','#2f2520',3);
        shape(c,late?'M-33 -22 L-9 -23 L-2 -13 L-34 -9 Z':'M-33 -23 L32 -23 L37 -17 L35 -14 L-22 -10 Z','#bf7441');
        shape(c,'M-33 -19L-11 -20M-18 -10L-7 -11 M16 -3L27 -4 M-35 7 L31 5',null,'#402a1f',3);
        shape(c,'M-28 -7L-11 -6M-32 -17L-26 -18M-10 1L3 0 M24 1L33 0',null,'#c6844c',2);
        if(!late){
          shape(c,'M-30 -23 L9 -23M13 -22 L33 -21',null,'#efbf76',2);
          oval(c,33,-7,9,15,'#b37446','#3e2a1e',2);
          oval(c,34,-7,7,12,'#e8b878');oval(c,34,-7,4,9,null,'#955934',1.5);
          shape(c,'M39 -12 L34 -8 L36 -2',null,'#66402a',1.6)
        }else{
          shape(c,'M-7 -22 L-2 -25 L8 -19 L15 -22 L23 -13 L34 -16 L36 -9 L19 -5 L12 -14 L4 -10 Z','#efbb75','#52351d',1.7);
          shape(c,'M-3 -22 L4 -16M16 -18L21 -12M25 -12L33 -14',null,'#b57842',2)
        }
        oval(c,-33,-7,8,16,'#804628','#34231e',2);
        oval(c,-33,-7,6,13,'#edb577');oval(c,-34,-7,3.5,8,'#c3894c','#a96736',1.6);
        if(a.fracture)shape(c,'M-9 -23 L-3 -16 L-9 -10 L-1 -3 L-4 6 M-7 -9 L4 -10 L8 -6',null,'#291c19',3.3)
      }else{
        oval(c,2,5,37,18,'#13242190');
        shape(c,late?'M-33 3 L-29 -23 L-18 -43 L-6 -46 L-6 -29 L8 -31 L9 -14 L22 -15 L32 -3 L28 12 L6 17 L-22 14Z':'M-34 3 L-29 -24 L-16 -43 L5 -48 L24 -34 L35 -10 L29 11 L7 17 L-23 14Z','#495354','#202d34',3);
        shape(c,'M-28 -19 L-17 -41 L-7 -44 L-5 -30 L-15 -9 L-25 5 L-31 3Z','#a6ae99');
        shape(c,'M-26 6 L-8 -27 L6 -29 L7 -15 L-4 -1 L-18 9Z','#7e8c85');
        shape(c,'M-22 12 L6 2 L9 -14 L22 -12 L27 5 L13 12 L1 15Z','#354247');
        shape(c,'M-23 -23 L-17 -39 L-6 -44 M-25 -7 L-15 -21 L-13 -19',null,'#dddbb7',2.4);
        if(!late){
          shape(c,'M-17 -40 L4 -46 L22 -34 L8 -27 L-7 -29Z','#bdc3a9');
          shape(c,'M-6 -28 L22 -33 L31 -11 L7 -14Z','#718181');
          shape(c,'M4 -46 L14 -37 L-11 -38Z','#e6dbbc');
          shape(c,'M12 -28 L22 -30 L24 -24 L18 -19 L9 -19Z','#596467')
        }else{
          shape(c,'M-4 -27 L5 -29 L9 -11 L22 -12 L29 -4 L16 -3 L6 -8Z','#d7cfae');
          shape(c,'M8 -9L23 -5L27 1L12 -2 Z','#95998c')
        }
        if(a.fracture)shape(c,'M-5 -44 L-12 -27 L1 -20 L-6 -12 L-4 -6 L-15 7 M-10 -28L-21 -27 L-28 -19 M-5 -13 L9 -14 L12 -8',null,'#212829',3);
        if(a.fracture===1)shape(c,'M-5 -26 L4 -33 L9 -32 L13 -39',null,'#242829',3)
      }
      for(let i=0;i<7;i++){
        const x=(a.wood?-27:-24)+i*3,y=(a.wood?-23:-36)+Math.cos(i*3)*3;
        if(!a.wood&&x< -18)continue;
        oval(c,x,y,5,3,'#3e542d');oval(c,x-1,y-1,3.5,2,'#87943c');
        c.fillStyle='#c3c356';c.fillRect(x-3,y-2,2,1)
      }
    }
    const chips=a.gone?15:late?6:0;
    for(let i=0;i<chips;i++){
      const x=a.gone?Math.cos(i*1.79)*(14+(i*13)%27):23+Math.sin(6*i)*15;
      const y=a.gone?Math.sin(i*1.79)*17:4+Math.cos(2*i)*16;
      const r=4+(i*5)%7;
      c.save();c.translate(x,y-(jolt?Math.abs(Math.sin((a.shake-t)*18))*(17+3*i):0));c.rotate(i*.82);
      oval(c,0,3,r,5,'#2633236b');
      if(a.wood){
        c.fillStyle='#553321';c.fillRect(-r,0,2*r,4);
        c.fillStyle='#de9d52';c.fillRect(-r,0,2*r-2,2)
      }else{
        c.scale(r/8,r/8);
        shape(c,'M-7 2 L-5 -4 L3 -7 L8 2 L3 5 L-2 5Z','#59666a','#313837',1.4);
        shape(c,'M-6 0 L-5 -4 L3 -7 L6 -3 L-1 -2Z','#b0b49b')
      }
      c.restore()
    }
    c.restore()
  }
