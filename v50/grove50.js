// The woods use a bounded cache of world-space ground tiles and shared tree sprites.
function Grove50(wood){
 const {W,H,M,lane,distance,zone,rand,cross}=Canopy50;
 const surface=(w,h)=>{let f=document.createElement('canvas');f.width=w;f.height=h;return f};
 const leaf=[
  ['#1e3a32','#255040','#396635','#64853e','#8da544','#b9c944','#ffdf64'],
  ['#472b2e','#633137','#933c28','#bb4e27','#de682c','#fa943a','#ffce66'],
  ['#152f34','#1b4237','#285946','#377654','#58965b','#89b558','#cadd7a'],
  ['#112637','#133d43','#22544e','#246963','#37876d','#62a576','#aed480'],
  ['#202541','#2c3657','#35516c','#396882','#498893','#6cb5ad','#b9e5ba'],
  ['#483125','#6b4526','#906028','#bc7b24','#de9a2d','#f3c144','#fff18d']
 ];
 const tiles=new Map(),sprites=new Map(),sizes=384;
 const oval=(g,col,x,y,w,h)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()};
 function sprite(pal,n,stone=false){
  const key=pal*20+n+(stone?8:0);if(sprites.has(key))return sprites.get(key);
  const art=surface(150,166),g=art.getContext('2d'),r=rand(13013+n*3251),P=leaf[pal];
  const dot=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.floor(x),Math.floor(y),w,h)};
  function line(x,y,u,v,l,col){
   const m=Math.ceil(Math.hypot(x-u,y-v));
   for(let k=0;k<=m;k++)dot(x+(u-x)*k/m-l/2,y+(v-y)*k/m-l/2,Math.max(1,l),Math.max(1,l),col)
  }
  function crown(x,y,w,h){
    // Broken leaf clusters, lit from upper left, with cool occlusion under the lower edge.
    for(let i=0;i<53;i++){
     const a=r()*6.28,f=r()**.46,xx=x+Math.cos(a)*w*f,yy=y+Math.sin(a)*h*f;
     oval(g,P[0],xx,yy+3,5+r()*5,3+r()*5)
    }
    for(let i=0;i<410;i++){
     const a=r()*6.28,f=r()**.52,dx=Math.cos(a)*f,dy=Math.sin(a)*f;
     const u=x+dx*w,v=y+dy*h;
     const k=Math.min(5,Math.max(1,Math.floor(2.5-1.25*dy-dx+.5*Math.sin(u/3+v/4)+1.5*r())));
     dot(u,v,3+Math.floor(r()*5),2+Math.floor(r()*3),P[k-1]);
     dot(u-1,v-2,3,3,P[k]);dot(u+2,v-1,2,2,P[k]);
     if(r()>.6)dot(u+1,v-3,2,1,P[k+1]);
    }
  }
  if(!stone){
   const trunk=['#291f26','#422d2b','#604034','#845237','#ab7446','#d69c58'];
   for(let m=0;m<7;m++){
    const s=m%2?1:-1,l=16+r()*19,y=146+r()*13;
    for(let j=0;j<4;j++)line(75,134-j,75+s*l,y-j,7-j*2,trunk[j])
   }
   let bend=(r()-.5)*34;
   for(let y=148;y>52;y--){
    const v=(148-y)/95,u=75+Math.sin(5*v)*5+v*bend,w=Math.round(8+6*v+Math.max(0,14-(148-y))*.38);
    for(let j=-w;j<=w;j++){
      const l=2.6-1.7*j/w+Math.sin(j+y*.19)*.65+Math.sin(j*1.88+v*.7)*.57+r()*.41;
      dot(u+j,y,1,1,trunk[Math.abs(j)>w-1?0:Math.min(5,Math.max(1,Math.floor(l)))])
    }
   }
   for(let k=0;k<7;k++){
    const s=k%2?1:-1,u=75+s*(17+r()*23),v=73+r()*38;
    for(let j=0;j<3;j++){
     line(75,118-j,u,v-j,9-j*3,trunk[j+1]);
     line(u,v-j,u+s*10,v-27-j,6-j*2,trunk[j+1])
    }
   }
   for(const [x,y,w,h] of [[79,80,40,22],[33,83,20,12],[116,77,18,14],[50,63,26,17],[93,56,31,20],[65,37,28,18],[91,28,15,9]]){
     crown(x+r()*9-5,y+r()*11-5,w,h)
   }
   for(let k=0;k<135;k++){
    const x=75+(r()-.5)*84,y=149+Math.sin(x*.1)*3+r()*8;
    dot(x,y,3,2,P[0]);dot(x,y-1,2,2,P[2+Math.floor(r()*3)])
   }
  }else{
   for(const [x,y,radius] of [[92,146,13],[66,147,17],[80,148,20],[51,152,8]]){
    for(let j=radius;j>0;j--){
     const w=Math.round(radius*(.65+.37*Math.sin(3*j/radius)));
     dot(x-w,y-j,2*w,2,'#30363b');dot(x-w+2,y-j,w*1.52|0,1,j>radius*.78?'#9da399':'#666f6a');
     dot(x-w+3,y-j,w*.43|0,1,'#868a7a');
     for(let i=0;i<4;i++)dot(x+(r()-.6)*w*1.4,y-j,2,1,r()>.5?'#7d867b':'#52575b')
    }
    for(let i=0;i<32;i++)dot(x+(r()-.6)*radius*1.46,y-radius+r()*6-2,4,2,P[1+(r()*5|0)])
   }
  }
  sprites.set(key,art);return art
 }
 function tile(ix,iy){
  const key=iy*100+ix;
  if(tiles.has(key)){const v=tiles.get(key);tiles.delete(key);tiles.set(key,v);return v}
  const n=sizes/2,s=surface(n,n),g=s.getContext('2d'),r=rand(4301+key*377);
  const ox=ix*sizes,oy=iy*sizes;
  const ground=[[115,143,66],[146,137,67],[76,132,73],[54,112,84],[48,95,93]];
  const trail=[[202,166,100],[202,152,88],[171,150,100],[147,135,102],[122,128,106]];
  const im=g.createImageData(n,n),data=im.data;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    let x=ox+i*2,y=oy+j*2,z=Math.max(0,Math.min(4,(x-720)*5/(W-720)-.5));
    const l=z|0,h=Math.min(4,l+1),q=z-l;
    const dist=distance(x,y),grain=r();
    let d=dist+Math.sin(y*.086+x*.042)*5+Math.sin(x*.016-y*.021)*9+(grain-.5)*27;
    const b=Math.min(1,Math.max(0,(60-d)/28));
    const t=(grain-.5)*25+Math.sin(x*.011+y*.009)*8+Math.sin(x*.015-y*.021)*6+
      (1-b)*(Math.sin(y*.05+Math.cos(x*.03)*3)*4-12+Math.max(0,Math.cos(x*.024-y*.012)+Math.sin(x*.02+y*.022))*19);
    const p=(j*n+i)*4;
    for(let k=0;k<3;k++){
      const grass=ground[l][k]+q*(ground[h][k]-ground[l][k]),dirt=trail[l][k]+q*(trail[h][k]-trail[l][k]);
      data[p+k]=grass+b*(dirt-grass)+t*(k===2?.72:1)
    }
    data[p+3]=255
  }
  g.putImageData(im,0,0);
  for(let j=0;j<545;j++){
   const x=r()*n|0,y=r()*n|0,d=distance(ox+x*2,oy+y*2);
   if(d<43){
    if(j>162)continue;
    g.fillStyle='#592f2038';g.fillRect(x,y,4,2);g.fillStyle='#fff5c477';g.fillRect(x,y-1,3,1);continue
   }
   const blossom=j%32===0,P=['#ffe594','#fa9b50','#f5f6d3','#b5fddb','#9aeeff'][zone(ox+x*2)];
   g.fillStyle='#13302352';g.fillRect(x-3,y,8,2);
   for(let k=0;k<3;k++){
    let u=x+(r()*6|0)-3,v=y-1-(r()*3|0);
    g.fillStyle='#dfff911e';g.fillRect(u,v,2,y-v);g.fillStyle=blossom?P:'#f6ff9770';g.fillRect(u-1,v-1,2,1)
   }
  }
  tiles.set(key,s);
  if(tiles.size>32)tiles.delete(tiles.keys().next().value);
  return s
 }
 const grove=wood.allTrees.slice(),r=rand(581);
 for(let x=0;x<W+66;x+=55+r()*45)for(const y of [122+r()*25,H-48+r()*41])grove.push({x,y,mag:.9+r()*.4,key:r()*5|0});
 for(let y=50;y<H+50;y+=65+r()*21)for(const x of [19,W-17])grove.push({x,y,mag:1.1,key:r()*5|0});
 // Frame the forest path with a second row of smaller trees, clear of the trails.
 for(let x=135;x<W;x+=105+r()*103){
   const y=M-162-r()*120;
   if(Math.abs(x-527)<128||Math.abs(x-686)<70||distance(x,y)<82)continue;
   grove.push({x,y,mag:.51+r()*.34,key:r()*5|0})
 }
 grove.sort((a,b)=>a.y-b.y);
 const nodes=[[686,M-103],[2360,M+128],[4160,M-124],[5934,M+143],[7433,M-140],[9836,M+141],[12182,M-135],[13660,M+153],[15120,M-140]];
 function beacon(g,x,y,n,t){
   g.save();g.translate(x,y);const hue=['#ffe3a4','#ff9e4d','#8ce4a8','#74eee0','#8edaff'][zone(x)];
   oval(g,'#172c2e61',-11,0,49,11);
   const bar=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
   for(let j=0;j<3;j++){
    bar(-32+j*6,-10-j*8,64-j*12,9,'#434e4a');bar(-29+j*6,-12-j*8,58-j*12,4,'#98a384')
   }
   bar(-15,-92,30,68,'#323d42');bar(-12,-90,20,64,'#59685b');bar(-15,-90,4,60,'#c5bc85');
   for(let i=0;i<3;i++)bar(-3,-68+i*12,5,5,hue);
   bar(-20,-98,40,10,'#2a3739');bar(-18,-99,36,4,'#a29b69');
   for(let j=0;j<11;j++){const w=Math.round(29-j*2.5);bar(-w,-101-j*2,w*2,2,j>6?'#47675a':'#25393a')}
   bar(-2,-135,4,16,'#e0c074');
   for(const d of [-1,1]){
    let v=Math.sin(n+t*2)*2;
    bar(d*23,-105,2,22,'#41352b');bar(d*23-5,-85+v,12,16,'#a85632');bar(d*23-3,-84+v,8,12,hue);
    bar(d*23,-70+v,2,11,'#a94132')
   }
   g.restore()
 }
 let spring;
 function pool(){
  if(spring)return spring;
  const f=surface(672,350),g=f.getContext('2d'),r=rand(2954);
  const shore=(a)=>1+.032*Math.sin(9*a)+.024*Math.cos(13*a)+.015*Math.cos(18*a);
  const im=g.createImageData(672,350);
  const colors=[[27,77,96],[34,99,119],[43,122,130],[74,154,140],[129,176,147],[119,143,108],[49,91,80]];
  for(let y=0;y<350;y++)for(let x=0;x<672;x++){
    let dx=(x-336)/306,dy=(y-175)/151,a=Math.atan2(dy,dx);
    const d=Math.hypot(dx,dy)/shore(a),k=(672*y+x)*4;
    if(d>1.035)continue;
    const grain=r()*7+Math.sin(.15*x+Math.sin(y*.51))*3+Math.cos(y*.32+x*.02)*3;
    const z=Math.min(5.99,Math.pow(d,3)*4+d*1.25+.04*grain),l=Math.max(0,z|0);
    for(let j=0;j<3;j++)im.data[k+j]=colors[l][j]+(colors[l+1][j]-colors[l][j])*(z-l)+grain;
    im.data[k+3]=Math.min(255,Math.max(0,Math.round(255*(1.035-d)/.09)))
  }
  g.putImageData(im,0,0);
  for(let j=0;j<540;j++){
   const a=r()*6.29,b=shore(a)*(.9+r()*.12),x=336+306*b*Math.cos(a),y=175+151*b*Math.sin(a);
   if(Math.abs(y-214)<40)continue;
   const w=2+r()*9;
   oval(g,'#123f4777',x,y+2,w,w*.55);
   oval(g,j%3?'#386755':'#637665',x,y,w,w*.48);
   oval(g,j%3?'#729455':'#9baa89',x-1,y-2,w*.83,w*.31);
   if(j%13===0)for(let k=0;k<8;k++){
    g.fillStyle=k%2?'#638b56':'#9cb464';g.fillRect(x+r()*13-6,y-10*r(),1,7)
   }
  }
  // A worn stone crossing follows the main trail. The shallows beside it stay open.
  for(let i=0;i<29;i++)for(let j=0;j<3;j++){
   const x=17+22*i+(j%2)*6,y=214+(j-1)*16+Math.round(8*Math.sin(i*.31)+r()*4);
   const w=19+(r()*4|0),h=13+(r()*3|0);
   g.fillStyle='#0f3d4ea8';g.fillRect(x-1,y-4,w+3,h+3);
   g.fillStyle='#374e4a';g.fillRect(x,y-6,w,h+1);
   g.fillStyle=['#849489','#91a08c','#718884'][r()*3|0];g.fillRect(x,y-8,w,h-1);
   g.fillStyle='#b5bda0';g.fillRect(x+1,y-8,w-3,1);
   for(let k=0;k<11;k++){
     g.fillStyle=k%2?'#213f3b40':'#d7e9b64f';g.fillRect(x+r()*(w-3),y-7+r()*(h-4),3,1)
   }
  }
  return spring=f
 }
 function draw(g,left,top,w,h,t,hero,cast){
  g.save();g.imageSmoothingEnabled=false;
  for(let j=Math.floor(top/sizes);j<=(top+h)/sizes;j++)for(let i=Math.floor(left/sizes);i<=(left+w)/sizes;i++)
    g.drawImage(tile(i,j),i*sizes,j*sizes,sizes+.4,sizes+.4);
  const near=grove.filter(a=>a.x>=left-223&&a.x<=left+w+220&&a.y>=top-45&&a.y<=top+h+382);
  const actors=hero?[hero,...cast.filter(a=>!a.down&&a.x>left-140&&a.x<left+w+140&&a.y>top-50&&a.y<top+h+130)]:[];
  for(const a of near){
   const {x,y,mag:k}=a;
   oval(g,'#10232830',x+25*k,y-9*k,97*k,34*k);
   oval(g,'#12233344',x+9*k,y-4*k,66*k,22*k)
  }
  // Clear spring in the deep woods. The shallows remain walkable.
  if(left+w>14160){
   const x=14790,y=M-78;
   g.drawImage(pool(),x-672,y-350,1344,700);
   const r=rand(71);
   for(let j=0;j<168;j++){
     const u=r()*6.28,v=Math.sqrt(r());
     if(Math.abs(241*v*Math.sin(u)-78)<61)continue;
     g.fillStyle=j%8?'#9ee5cc79':'#e9ffe6';
     g.fillRect(x+498*v*Math.cos(u)+Math.sin(t+j*2)*9,y+241*v*Math.sin(u),3+r()*21,1+r()*2);
   }
   g.strokeStyle='#a0f7de88';g.lineWidth=2;
   for(let j=0;j<5;j++){const k=(j+t*.53)%5;g.beginPath();g.ellipse(x,y-52,11+k*19,4+k*7,0,0,6.29);g.stroke()}
   for(const a of actors)if(Math.abs(a.y-M)>64&&Math.hypot((a.x-x)/553,(a.y-y)/289)<1){
    for(let j=0;j<2;j++){let u=(t*1.5+j)%2;g.beginPath();g.ellipse(a.x,a.y,27+u*12,7+u*3,.02,0,6.29);g.stroke()}
   }
  }
  // Small stone markers along the main trail.
  for(const [j,[x,y]] of nodes.entries())if(x>left-66&&x<left+w+66)beacon(g,x,y,j,t);
  for(const a of near){
    const {x,y,mag:k,key:n,stone}=a,z=zone(x),pal=n===0?5:n===1?Math.max(0,z-1):z;
    const sprite50=sprite(pal,n,stone);
    // Fade leaves when a walker passes behind them. Actors stay fully opaque.
    let opacity=1;
    if(!stone)for(const a of actors){
      if(a.y>=y||a.y<y-336*k||Math.abs(a.x-x)>174*k)continue;
      const r=Math.hypot((a.x-x)/(135*k),(a.y-y+153*k)/(143*k));
      opacity=Math.min(opacity,Math.max(.28,.28+1.65*(r-.66)))
    }
    g.globalAlpha=opacity;g.drawImage(sprite50,x-150*k,y-306*k,300*k,332*k);g.globalAlpha=1
  }
  // Moss, low ferns and small clusters of flowers flanking the paths.
  for(let ix=Math.floor((left-50)/56);ix*56<left+w+90;ix++){
    const b=rand((ix+33570)*187);
    for(const dir of [-1,1]){
     const x=ix*56+b()*51,y=lane(x)+dir*(89+b()*72);
     if(x>14180||y<top-15||y>top+h+34||distance(x,y)<55||b()<.3)continue;
     const z=zone(x),col=leaf[z];
     oval(g,'#25382363',x,y,21,5);
     for(let j=0;j<18;j++){
      const dx=(b()-.5)*44,dy=9+b()*15-Math.abs(dx)*.3;
      g.strokeStyle=col[(b()*4|0)+1];g.lineWidth=3;
      g.beginPath();g.moveTo(x+.43*dx,y);g.quadraticCurveTo(x+.55*dx,y-dy-3,x+dx,y-dy*.68);g.stroke();
      if(j%3===1){
       g.fillStyle=['#fff4a7','#ffce61','#badcfe','#dfafff','#8dece1'][z];
       g.fillRect(x+dx-3,y-dy*.68-4,6,4);g.fillRect(x+dx-1,y-dy*.68-6,3,7)
      }
     }
    }
  }
  for(let i=0;i<38;i++){
   const x=left+((i*143.51+t*8+Math.sin(t*.9+i*4)*7)%(w+10)),y=top+((i*277.77+t*13+Math.cos(i*7+t)*5)%(h+10));
   g.fillStyle=zone(x)>2?'#c6ffeb9a':'#ffe5869a';g.fillRect(x,y,2+i%4,2)
  }
  g.restore()
 }
 return {draw}
}
