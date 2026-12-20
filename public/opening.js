'use strict';

/* The first chapter uses the same integer map coordinates as earlier saves. */
const opening=(()=>{
  const width=1000,height=560,cols=20,rows=12;
  const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  const arrows={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
  const hills={
    village:[[3,2,5,5],[13,1,16,4],[16,6,18,8],[7,9,8,10]],
    forest:[[2,0,4,5],[14,0,16,3],[2,8,4,11],[16,7,19,11]]
  };
  const fields={
    village:[
      {id:'mentor',x:9,y:4,label:'纪师',skin:'mentor'},
      {id:'shrine',x:5,y:7,label:'觉醒石',skin:'stone'},
      {id:'lan',x:15,y:6,label:'阿岚',skin:'lan'},
      {id:'woods',x:10,y:1,label:'去金叶林',skin:'gate'}
    ],
    forest:[
      {id:'deer',x:5,y:5,label:'苔角鹿',skin:'deer'},
      {id:'cat',x:15,y:5,label:'灰爪狸',skin:'cat'},
      {id:'herb',x:6,y:9,label:'药草',skin:'herb'},
      {id:'home',x:10,y:10,label:'回乌桐村',skin:'gate'}
    ]
  };
  const factionMaps={
    hall:{foot:[10,8],work:[[9,4],[5,7],[15,6],[10,1]],blocks:[[3,2,5,5],[13,1,16,4],[16,6,18,8]],houses:[[214,232,1],[733,204,1.12],[865,411,.82]]},
    star:{foot:[15,9],work:[[15,4],[10,8],[5,7],[10,1]],blocks:[[2,2,5,4],[5,8,7,10],[15,6,18,7]],houses:[[210,188,.91],[297,480,1.04],[821,345,.89]]},
    sky:{foot:[5,9],work:[[6,4],[14,8],[15,5],[11,1]],blocks:[[1,3,3,6],[15,1,18,3],[12,5,13,7]],houses:[[116,290,.82],[826,168,1.18],[629,348,.72]]}
  };
  const assets=new Map();
  function art(name){
    if(!assets.has(name)){
      const image=new Image();
      assets.set(name,image);image.src=name+'.webp';
    }
    return assets.get(name)
  }
  function sprite(c,x,y,height,name,face){
    const img=art(name);
    if(!img.naturalWidth)return false;
    const w=img.naturalWidth*height/img.naturalHeight;
    disc(c,x,y+2,w*.42,height*.058,'#17121fc4');
    c.save();c.translate(x,y);c.scale(face,1);
    c.drawImage(img,-w/2,-height,w,height);c.restore();
    return true
  }
  const position=(x,y)=>[(x+.5)*width/cols,(y+.5)*height/rows];
  let frame=0,terrain=null,terrainKey='',motion=null,route=[],keys=new Set(),zone='',last=0;
  let walkSelection=null,held=null;
  const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  const filled=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  function disc(c,x,y,rx,ry,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
  }
  function shape(c,points,fill){
    c.fillStyle=fill;c.beginPath();
    for(let i=0;i<points.length;i++){const [x,y]=points[i];if(i)c.lineTo(x,y);else c.moveTo(x,y)}
    c.closePath();c.fill();
  }
  function line(c,points,color,size){
    c.lineWidth=size;c.strokeStyle=color;c.lineCap='round';c.lineJoin='round';c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.stroke();
  }
  const noise=(i,j)=>{const q=Math.sin(293.21*i+183.1*j)*19462.41;return q-Math.floor(q)};
  const firstField=(z)=>state?.node==='dawn'&&!!fields[z];
  function canWalk(z,x,y){
    if(typeof explore22!=='undefined'&&!firstField(z))return explore22.walkable(z,x,y);
    const obstacles=(z==='village'&&factionMaps[characterOrigins.faction()?.art]?.blocks)||hills[z];
    return x>=1&&x<cols-1&&y>=1&&y<rows-1
      &&!obstacles.some(([x0,y0,x1,y1])=>x>=x0&&x<=x1&&y>=y0&&y<=y1)
      &&(z!=='forest'||x!==12||y===4||y===5||y===8);
  }
  function actors(z){
    if(!firstField(z))return explore22.nodes(z);
    const f=characterOrigins.faction();
    return fields[z].filter(a=>z!=='forest'||(a.id!=='deer'&&a.id!=='cat'||!state.ring)&&(a.id!=='herb'||!state.herb))
      .map((a,i)=>{
        const spot=z==='village'&&factionMaps[f?.art]?.work[i];
        const point=spot?{...a,x:spot[0],y:spot[1]}:a;
        if(a.id==='home'&&f)return {...point,label:'回'+f.place};
        return a.id==='mentor'&&f?{...point,label:f.contact}:point;
      }).filter(a=>a.id!=='lan'||state.partner!=='lan').concat([{id:'hidden',x:z==='village'?(f?.art==='sky'?9:12):9,y:6,label:z==='village'&&ink17.mark()?ink17.mark()[0]:realm.eventName(),skin:'secret'}]);
  }
  function spawn(art){return factionMaps[art]?.foot||[9,8]}
  function active(p=state){
    return !!p&&p.era==='same'&&(!!fields[p.zone]||typeof explore22!=='undefined'&&Object.hasOwn(regionNames,p.zone));
  }
  function isDuel(b){
    return !!b;
  }
  function path(z,start,end,avoid=null){
    if(!canWalk(z,end.x,end.y))return [];
    const queue=[start], visited=new Map([[start.y*cols+start.x,null]]);
    const endKey=end.y*cols+end.x;
    for(let i=0;i<queue.length&&!visited.has(endKey);i++){
      const from=queue[i];
      for(const [dx,dy] of Object.values(directions)){
        const x=from.x+dx,y=from.y+dy,key=y*cols+x;
        if((avoid&&x===avoid.x&&y===avoid.y)||!canWalk(z,x,y)||visited.has(key))continue;
        visited.set(key,from);queue.push({x,y});
      }
    }
    if(!visited.has(endKey))return [];
    const steps=[];
    for(let here=end;distance(start,here)>0;here=visited.get(here.y*cols+here.x))steps.unshift(here);
    return steps;
  }
  function nearest(){
    if(walkSelection&&distance(walkSelection,state)<=1)return walkSelection;
    return actors(state.zone).filter(a=>distance(a,state)<=1).sort((a,b)=>distance(a,state)-distance(b,state))[0];
  }
  function target(){
    if(!firstField(state.zone))return 'site-'+goalMarkers()[0];
    if(state.zone==='forest')return state.ring?'home':null;
    if(characterOrigins.pending())return 'mentor';
    return state.ring?'mentor':state.weapon?'woods':'shrine';
  }
  function task(){
    if(!firstField(state.zone))return state.node?chapterTask():'查看旅途纪事';
    if(state.zone==='forest')return state.ring?'返回出发地。':state.childhood?.stage===2?'跟老师去浅滩救援。':'选一条救援路线。';
    const contact=characterOrigins.faction()?.contact||'纪师';
    if(characterOrigins.pending())return ink17.mark()?'查亮光，或找'+contact:'找'+contact+'交出线索';
    return state.ring?'找'+contact+'试用魂技。':state.weapon?'前往金叶林。':'走到觉醒石旁，选择武魂。';
  }
  function names(){
    if(!firstField(state.zone))return regionNames[state.zone];
    return state.zone==='village'?(characterOrigins.faction()?.place||'乌桐村'):'金叶林';
  }
  function interact(){
    if(mode!=='explore'||!active()||viewingMap||motion)return;
    const a=nearest();
    if(!a)return;
    turnTo(a);route=[];keys.clear();held=null;walkSelection=null;autoTalk=false;
    if(a.act)return a.act();
    if(a.id==='hidden')return state.zone==='village'&&ink17.mark()?ink17.examine():realm.expedition();
    if(a.id==='woods'){
      if(characterOrigins.pending())return dialog('先找'+characterOrigins.faction().contact,'门口的人指向院子中央。你还有一件事要在那里处理。',[['回去',explore]]);
      return travelTo('forest');
    }
    if(a.id==='home')return travelTo('village');
    if(a.id==='lan')return friendInfo('lan');
    if(a.id==='shrine')return state.weapon?training():awaken(explore);
    if(a.id==='herb')return pickHerb();
    if(a.id==='mentor'){
      if(characterOrigins.pending())return characterOrigins.encounter();
      if(state.ring)return firstChapter();
      return dialog(characterOrigins.faction()?.contact||'纪师',state.weapon?'北面的森林里有魂兽。苔角鹿的魂环能疗伤，灰爪狸的魂环能帮你躲开攻击。':'觉醒石在晒谷场西侧。来，自己走过去，把手放上去。',[['好',explore]]);
    }
    if(a.id==='deer'||a.id==='cat'){
      if(state.childhood?.stage===2)return birth16.forest();
      if((state.childhood||state.boardPlay)&&years.age()<12)return fight(a.id);
      const deer=a.id==='deer';
      return dialog(deer?'浅水滩 · 苔角鹿':'林下 · 灰爪狸',deer?'鹿角亮起来时先招架，下一击就能抓住破绽。魂环可疗伤。':'灰爪狸会退半步再扑来。挡住扑击，趁它落地反击。魂环可闪避。',[
        ['开始狩猎',()=>fight(a.id,{openingTactics:true})],['退回林间',explore]
      ]);
    }
  }
  function foliage(c,x,y,s,kind){
    disc(c,x+10*s,y+2*s,31*s,12*s,'#122d2870');
    filled(c,x-5*s,y-20*s,10*s,24*s,'#442e24');
    filled(c,x-4*s,y-21*s,3*s,22*s,'#876048');
    const colors=kind==='gold'?['#665638','#a47a42','#d6a858']:['#193931','#2f5c46','#528057'];
    for(const [dx,dy,w,h,k] of [[0,-39,32,27,0],[-20,-40,21,20,0],[18,-42,25,21,0],[2,-57,28,22,1],[-18,-48,20,18,1],[20,-53,19,14,1],[-6,-64,18,11,2]]){
      disc(c,x+dx*s,y+dy*s,w*s,h*s,colors[k]);
    }
    for(let i=0;i<9;i++){
      const lx=x+(noise(i,3)-.49)*48*s,ly=y-(34+noise(i,2)*29)*s;
      disc(c,lx,ly,3*s,1.4*s,kind==='gold'?'#e5bf72a0':'#8da86d91');
    }
  }
  function dwelling(c,x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);
    disc(c,13,12,110,24,'#252f2566');
    filled(c,-91,-68,186,71,'#46342a');filled(c,-84,-64,171,61,'#bc9d64');
    filled(c,-83,-61,168,7,'#ddbd7e');
    for(const px of [-82,-32,29,80])filled(c,px,-65,5,64,'#684a36');
    filled(c,-17,-44,33,45,'#473930');filled(c,-13,-40,26,40,'#755b41');
    for(const px of [-64,43]){
      filled(c,px,-49,23,22,'#6b4f38');filled(c,px+3,-45,17,13,'#f2d68b');
      filled(c,px+10,-46,2,14,'#8b6442');filled(c,px+2,-39,19,2,'#8b6442');
    }
    shape(c,[[-111,-65],[-75,-115],[64,-116],[106,-62],[89,-56],[-106,-57]],'#273a36');
    shape(c,[[-106,-67],[-73,-119],[66,-119],[102,-67]],'#576a58');
    for(let k=1;k<5;k++)line(c,[[-73-k*6,-117+k*11],[66+k*7,-117+k*11]],'#263b37',2);
    for(let k=-60;k<68;k+=11)line(c,[[k,-116],[k*1.32,-66]],'#87927965',1.5);
    line(c,[[-106,-64],[101,-64]],'#af9366',3);
    c.restore();
  }
  function makeTerrain(z){
    const layer=document.createElement('canvas');layer.width=width;layer.height=height;
    const c=layer.getContext('2d'),forest=z==='forest',art=!forest&&characterOrigins.faction()?.art;
    const grass=c.createLinearGradient(0,0,width,height);
    const terrainColors={hall:['#6c7166','#354c45'],star:['#847355','#514739'],sky:['#6c825f','#394e4f']};
    const tones=forest?['#405d3e','#263c34']:terrainColors[art]||['#697a48','#495e3e'];
    grass.addColorStop(0,tones[0]);grass.addColorStop(1,tones[1]);
    filled(c,0,0,width,height,grass);
    for(let i=0;i<3650;i++){
      const x=noise(i,17)*width,y=noise(i,4)*height;
      filled(c,x,y,2+noise(i,2)*8,1+noise(i,7)*3,['#2037212b','#f3e09424','#adad5a26','#183c2580'][i%4]);
    }
    const route=forest?[[502,560],[496,430],[435,315],[352,252],[248,253],[248,145],[176,24]]
      :art==='star'?[[868,560],[748,448],[528,449],[526,325],[516,197],[520,-5]]
      :art==='sky'?[[230,560],[274,433],[323,316],[369,224],[575,190],[575,-9]]
      :[[506,560],[514,429],[507,324],[490,166],[522,-10]];
    const branches=forest?[[[494,430],[617,400],[746,387],[786,311],[777,243],[610,255],[470,264]]]
      :art==='star'?[[[516,198],[643,219],[779,210],[930,186]],[[525,347],[390,318],[270,348],[103,322]]]
      :art==='sky'?[[[320,386],[533,421],[729,387],[825,356]],[[366,223],[500,224],[742,258],[892,245]]]
      :[[[499,325],[355,340],[264,350],[110,329]],[[487,300],[647,317],[775,305],[917,314]],[[495,184],[411,205],[287,212]]];
    for(const p of [route,...branches]){
      line(c,p,forest?'#88805a':'#9c875f',forest?69:72);
      line(c,p,forest?'#9b8b60':'#b8a279',forest?53:56);
      line(c,p,forest?'#aaa17655':'#ded0a364',36);
    }
    if(forest){
      const stream=[[620,-20],[627,105],[618,205],[620,332],[623,442],[610,590]];
      line(c,stream,'#253f37',69);line(c,stream,'#3c716b',56);line(c,stream,'#79a59175',42);
      for(let i=0;i<70;i++){const x=598+noise(i,4)*39,y=noise(i,2)*560;line(c,[[x,y],[x+6+i%12,y-1]],'#b0d3a36e',1)}
      for(const y of [230,398]){
        filled(c,581,y-20,83,40,'#493f2f');
        for(let x=581;x<664;x+=8)filled(c,x,y-17,6,34,'#a18356');
        line(c,[[579,y-21],[663,y-21]],'#d7b485',3);
      }
    }else{
      for(const [x,y,s] of factionMaps[art]?.houses||factionMaps.hall.houses)dwelling(c,x,y,s);
      if(art==='star'){
        for(const x of [735,793,851]){
          line(c,[[x,310],[x,285]],'#b9844a',5);disc(c,x,279,13,10,'#a4674e');
          disc(c,x,279,8,6,'#e0b473');disc(c,x,279,3,3,'#884f40');
        }
      }else if(art==='sky'){
        for(const x of [422,480,537]){
          filled(c,x,319,32,13,'#213d42');filled(c,x+2,317,29,5,'#c5b88f');
        }
      }else{
        disc(c,403,441,61,33,'#394d3a');disc(c,399,436,59,26,'#637c55');
        disc(c,399,435,47,19,'#42685c');
        for(let k=0;k<8;k++)line(c,[[370+k*6,430+k%3*5],[386+k*5,430+k%3*5]],'#a8ba7964',1.3);
        for(const y of [392,409,427,444]){line(c,[[65,y],[203,y-12]],'#3c4834',9);line(c,[[65,y-3],[203,y-15]],'#90a361',4)}
      }
      if(terrainColors[art]){
        const banner={hall:'#723444',star:'#995d32',sky:'#386f75'}[art];
        for(const [x,y] of [[326,245],[665,235],[566,95],[678,387]]){
          line(c,[[x,y],[x,y-79]],'#ddd0a3',4);
          shape(c,[[x,y-72],[x+30,y-73],[x+31,y-19],[x+15,y-30],[x,y-22]],banner);
          line(c,[[x+9,y-47],[x+21,y-47]],'#e2bb76',2);
        }
        if(art==='star'||art==='hall'){
          for(let x=58;x<955;x+=39){
            if(x>440&&x<566)continue;
            filled(c,x,52,30,12,art==='hall'?'#a6a88c':'#846650');
            filled(c,x+2,64,26,29,'#413f37');
          }
        }
      }
    }
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const rim=x===0||x===19||y===0||y===11;
      const cover=forest&&!canWalk(z,x,y)&&x!==12;
      if((rim||cover)&&noise(x,y)>.21&&!(x>=9&&x<=10&&(y===0||y===11))){
        const [px,py]=position(x,y);foliage(c,px+(noise(x,y+2)-.5)*25,py+20,.74+noise(x,y+1)*.53,forest&&noise(x,y)>.66?'gold':'green');
      }
    }
    const shade=c.createRadialGradient(493,300,160,493,300,600);
    shade.addColorStop(0,'#12282200');shade.addColorStop(1,'#10272198');
    filled(c,0,0,width,height,shade);
    return layer;
  }
  function person(c,x,y,scale,id,phase=0,facing=1){
    if(sprite(c,x,y-Math.abs(Math.sin(phase))*3,Math.min(231,100*scale),(id==='hero'?birth16.face():'actor-'+id),id==='champion'?-facing:facing))return;
    const palette={hero:['#476d78','#71aeba','#f7cf8c'],mentor:['#6b5b77','#a59aaf','#ded19e'],lan:['#8a664a','#ba9566','#f5d98c'],trial:['#673e29','#af7950','#efb875']};
    const [shade,light,belt]=palette[id]||palette.hero;
    c.save();c.translate(x,y);c.scale(scale*facing,scale);
    disc(c,0,1,22,7,'#1326207a');
    const stride=Math.sin(phase)*7;
    line(c,[[-7,-16],[-10+stride,-3]],'#322d2d',8);
    line(c,[[6,-16],[9-stride,-3]],'#282d2d',8);
    shape(c,[[-11,-48],[-22,-17],[-12,-13],[15,-14],[23,-21],[12,-48]],shade);
    shape(c,[[-8,-47],[1,-46],[12,-18],[-9,-19]],light);
    line(c,[[-13,-22],[12,-22]],belt,3);line(c,[[1,-43],[11,-32],[8,-25]],belt,2);
    line(c,[[-13,-42],[-19,-28+stride*.45]],light,8);
    line(c,[[13,-42],[20,-31-stride*.45]],shade,8);
    disc(c,0,-55,13,14,id==='trial'?'#af7950':'#e2b387');
    shape(c,[[-14,-53],[-15,-64],[-8,-71],[6,-71],[14,-64],[13,-55],[6,-62],[-7,-61]],id==='mentor'?'#aaa09c':'#253634');
    if(id!=='trial'){disc(c,7,-55,2,2,'#3b4235');filled(c,-4,-55,2,2,'#624e40')}
    if(id==='mentor')line(c,[[-7,-49],[0,-41],[6,-48]],'#d1ccbd',4);
    if(id==='trial')line(c,[[-20,-46],[22,-43]],'#be8a58',5);
    if(id==='hero')line(c,[[14,-54],[28,-11]],'#eedbaa',3);
    c.restore();
  }
  function animal(c,x,y,s,id,phase=0){
    const k=typeof id==='number'?id:({deer:0,cat:1,rhino:2,falcon:3}[id]??5);
    if(sprite(c,x,y-2*Math.sin(phase),Math.min(180,78*s),'beast-'+k,1))return;
    c.save();c.translate(x,y);c.scale(s,s);
    const deer=id==='deer',dx=Math.sin(phase)*3;
    disc(c,0,0,deer?34:29,8,'#102a257d');
    const tan=deer?'#a47a54':'#7f9d90',light=deer?'#d7aa70':'#bdccc0',dark=deer?'#594536':'#364e49';
    for(const k of [-22,-11,11,24])line(c,[[k,-24],[k+dx*(k<0?-1:1),-4]],dark,deer?4:6);
    disc(c,1,deer?-31:-21,deer?35:29,deer?16:13,tan);disc(c,0,deer?-24:-17,25,8,light);
    if(deer){
      shape(c,[[-27,-33],[-38,-61],[-30,-70],[-13,-40]],tan);
      for(const x of [-21,-12,4,17])disc(c,x,-37+x%5,2.5,1.5,light);
      line(c,[[-33,-62],[-40,-80],[-39,-87]],'#f0dba8',3);
      line(c,[[-39,-76],[-49,-82]],'#f0dba8',3);
      line(c,[[-28,-63],[-26,-82],[-22,-88]],'#f0dba8',3);
      line(c,[[-27,-76],[-19,-81]],'#f0dba8',3);
      disc(c,-36,-58,13,9,light);disc(c,-47,-57,3,3,dark);disc(c,-35,-60,2,2,'#142c23');
    }else{
      line(c,[[23,-26],[37,-32],[48,-51],[54,-46]],dark,7);
      disc(c,-22,-25,15,13,light);
      shape(c,[[-35,-29],[-34,-45],[-25,-37],[-15,-37],[-10,-44],[-8,-26]],tan);
      for(const x of [-27,-17])disc(c,x,-27,2.5,1.6,'#554b25');
      disc(c,-28,-21,2,2,dark);
      for(const x of [-3,6,15])line(c,[[x,-31],[x+3,-21]],dark,3);
    }
    c.restore();
  }
  function object(c,x,y,id,time){
    if(id==='herb'){
      disc(c,x,y,15,5,'#243c2e');
      for(const i of [-1,0,1]){line(c,[[x,y],[x+i*10,y-19]],'#90bf76',3);disc(c,x+i*9,y-17,5,7,'#c1d58d')}
    }else if(id==='gate'){
      line(c,[[x-34,y+9],[x-34,y-45],[x+34,y-45],[x+34,y+9]],'#786448',8);
      shape(c,[[x-51,y-44],[x-29,y-63],[x+29,y-63],[x+51,y-44]],'#344a42');
      line(c,[[x-34,y-43],[x+34,y-43]],'#d3a772',3);
      disc(c,x-32,y-31,4,6,'#ffd385');disc(c,x+32,y-31,4,6,'#ffd385');
    }else{
      disc(c,x,y+4,34,13,'#2e483b');disc(c,x,y,29,11,'#a49165');
      shape(c,[[x-15,y-1],[x-11,y-33],[x,y-49],[x+11,y-30],[x+13,y-2]],'#729a87');
      shape(c,[[x-11,y-33],[x,y-49],[x+3,y-15],[x-15,y-1]],'#afd9b5');
      const glow=c.createRadialGradient(x,y-24,1,x,y-24,42);
      glow.addColorStop(0,'#94ffd08c');glow.addColorStop(1,'#94ffd000');
      disc(c,x,y-24,40+Math.sin(time/350)*3,41,glow);
    }
  }
  function paintWorld(c,time){
    const z=state.zone;
    const theme=z+(characterOrigins.faction()?.art||'');
    const tile=art(firstField(z)?ink17.land(z==='village'?characterOrigins.faction()?.art||z:z):explore22.art(z));
    if(!tile.naturalWidth&&c.canvas.dataset.drawnZone)delete c.canvas.dataset.drawnZone;
    if(tile.naturalWidth){c.drawImage(tile,0,0,width,height);if(c.canvas.dataset.drawnZone!==z)c.canvas.dataset.drawnZone=z}
    else if(!firstField(z)){filled(c,0,0,width,height,'#234541')}
    else {if(terrainKey!==theme){terrainKey=theme;terrain=makeTerrain(z)}c.drawImage(terrain,0,0)}
    const wash=c.createLinearGradient(0,0,0,height);wash.addColorStop(0,'#08162150');wash.addColorStop(.48,'#0e162504');wash.addColorStop(1,'#05182480');
    filled(c,0,0,width,height,wash);
    for(let i=0;i<27;i++){
      const a=noise(i,9)*width,b=noise(i,11)*height;
      const alpha=.18+(1+Math.sin(time/580+i))*.16;
      disc(c,a+Math.sin(i+time/1700)*11,b+Math.cos(i+time/2300)*9,1.4+i%3*.45,1.4+i%3*.45,'rgba(251,225,151,'+alpha+')');
    }
    if(firstField(z))ink17.weather(c,time,z,characterOrigins.faction()?.art);
    if(typeof explore22!=='undefined')explore22.paint(c,time,z,firstField(z));
    if(motion||route.length){
      const journey=(motion?[motion,...route]:route);
      c.save();c.beginPath();c.moveTo(...position(state.x,state.y));
      for(const waypoint of journey)c.lineTo(...position(waypoint.x,waypoint.y));
      c.strokeStyle='#1d383caa';c.lineWidth=4;c.lineJoin='round';c.stroke();
      c.strokeStyle='#ffefad';c.lineWidth=2;c.setLineDash([3,10]);c.stroke();c.setLineDash([]);
      const dest=journey.at(-1),[px,py]=position(dest.x,dest.y);
      c.beginPath();c.ellipse(px,py,14+3*Math.sin(time/110),7,0,0,2*Math.PI);c.stroke();c.restore();
    }
    const list=actors(z).map(a=>({...a,py:a.y,px:a.x}));
    const blend=motion?Math.max(0,Math.min(1,(time-motion.start)/motion.ms)):1;
    list.push({id:'hero',py:motion?state.y+(motion.y-state.y)*blend:state.y,px:motion?state.x+(motion.x-state.x)*blend:state.x});
    const goal=target(),close=nearest();
    const friend=state.partner,leader=list.at(-1);
    if(friend){
      const [x,y]=position(leader.px,leader.py);
      if(!trail)trail=gait.train(x,y,67);
      const f=trail([gait.npc(friend)],x,y,99)[0];
      list.push({id:'companion',py:(f.w.y*rows/height)-.5,px:(f.w.x*cols/width)-.5,body:f});
    }else trail=null;
    list.sort((a,b)=>a.py-b.py);
    for(const a of list){
      const [x,y]=position(a.px,a.py);
      if(a.id==='companion'){
        gait.stamp(c,a.body.w,a.body.k,a.body.size,time)
      }else if(a.id==='hero'){
        if(!walker)walker=gait.walker(x,y);
        gait.move(walker,x,y,108*birth16.factor(),true);
        if(!motion&&close)turnTo(close);
        gait.stamp(c,walker,birth16.model(),108,time,true);
      }else if(a.act){
        explore22.drawNode(c,a,x,y,time,a.id===goal||a.id===close?.id)
      }else{
        if(a.skin==='gate'||a.id==='hidden'||a.id===goal||close?.id===a.id||(z==='forest'&&!state.ring&&['deer','cat'].includes(a.id))){
          disc(c,x,y+3,27,10,a.id===close?.id?'#f5dba99b':'#e3bd5b55');
        }
        if(a.skin==='deer'||a.skin==='cat')animal(c,x,y,1,a.skin,time/450);
        else if(a.skin==='lan'||a.skin==='mentor'){
          const n=gait.walker(x,y,a.skin==='mentor'?1:7);n.offset=x;
          if(distance(state,a)<4)gait.face(n,state.x-a.x,state.y-a.y);
          gait.stamp(c,n,a.skin==='mentor'?gait.teacher():4,102,time)
        }
        else if(a.id==='hidden'){
          c.save();c.translate(x,y-10+3*Math.sin(time/410));c.rotate(Math.PI/4);
          c.shadowBlur=14;c.shadowColor='#ffca66';c.strokeStyle='#ffefbc';c.lineWidth=2;c.strokeRect(-11,-11,22,22);
          filled(c,-6,-6,12,12,'#ffdb83');c.restore()
        }else object(c,x,y,a.skin,time);
        if(a.skin==='gate'||a.id==='hidden'||a.id===goal||close?.id===a.id||(z==='forest'&&!state.ring&&['deer','cat'].includes(a.id))){
          c.font='600 21px system-ui';c.textAlign='center';
          const w=c.measureText(a.label).width+18;
          filled(c,x-w/2,y+10,w,27,a.skin==='gate'?'#6d3c1c':'#122b25e5');
          c.fillStyle='#ffe4b2';c.fillText(a.label,x,y+31);
        }
      }
    }
  }
  function syncNearby(){
    const a=nearest(),button=document.querySelector('#fieldUse');
    button.disabled=!a;
    if(typeof explore22!=='undefined')explore22.controls();
    button.textContent=a?(a.id==='deer'||a.id==='cat'?'追踪 '+a.label:a.label):'靠近后互动';
    const hint=document.querySelector('#fieldTask');
    hint.textContent=(state.node?'主线 · ':'')+task()+'  ›';

    document.querySelector('#fieldWeapon').textContent=(characterOrigins.weapon()?.name||'未觉醒')+(state.ring?'  /  '+beasts[state.ring].skill:'');
  }
  let walker=null,trail=null,autoTalk=false,lastActor=null;
  function turnTo(a){
    if(walker&&a)gait.face(walker,a.x-state.x,a.y-state.y)
  }
  function tick(time){
    frame=0;
    if(document.hidden||!$('#soundSettings').hidden){keys.clear();held=null;frame=requestAnimationFrame(tick);return}
    if(!active()||state.zone!==zone||viewingMap||mode!=='explore')return;
    if(motion&&time>=motion.start+motion.ms){
      lastActor=motion;
      state.x=motion.x;state.y=motion.y;motion=null;
      if(!route.length&&!held&&!keys.size)writeCheckpoint();syncNearby();
      if(!route.length&&autoTalk&&walkSelection&&distance(walkSelection,state)<=1){
        autoTalk=false;
        if(walker){[walker.x,walker.y]=position(state.x,state.y);turnTo(walkSelection)}
        paintWorld(document.querySelector('#fieldCanvas').getContext('2d'),time);interact();return
      }
    }
    if(!motion){
      const key=held||Array.from(keys).at(-1);
      let next=route.shift();
      if(key){
        const [dx,dy]=directions[key];
        route=[];walkSelection=null;autoTalk=false;
        next={x:state.x+dx,y:state.y+dy};
      }
      if(next&&canWalk(zone,next.x,next.y)){
        const begin=lastActor?Math.min(time,lastActor.start+lastActor.ms):time;
        motion={...next,start:Math.max(time-55,begin),ms:matchMedia('(prefers-reduced-motion:reduce)').matches&&!key?16:(next.y===state.y?127:165)};
      }
      lastActor=null;
    }
    if(time-last>=25){paintWorld(document.querySelector('#fieldCanvas').getContext('2d'),time);last=time}
    frame=requestAnimationFrame(tick);
  }
  // Prefer a side conversation spot so that both faces stay visible.
  function approachPath(z,start,a){
    if(distance(start,a)<=1)return [];
    const lanes=[[-1,0],[1,0],[0,1],[0,-1]].map(([dx,dy])=>path(z,start,{x:a.x+dx,y:a.y+dy},a)).filter(p=>p.length);
    lanes.sort((l,r)=>l.length-r.length);
    return lanes[0]||path(z,start,a).slice(0,-1)
  }
  function approach(){
    const a=actors('village').find(v=>v.id==='mentor');
    walkSelection=a;route=approachPath('village',state,a);autoTalk=true;
    if(!route.length&&distance(state,a)<=1)interact();
    return route.length
  }
  function pointer(e){
    if(!active()||mode!=='explore'||viewingMap)return;
    const rect=e.currentTarget.getBoundingClientRect();
    const turned=document.body.classList.contains('sideways')&&matchMedia('(orientation: portrait)').matches;
    const x=cols*(turned?(e.clientY-rect.top)/rect.height:(e.clientX-rect.left)/rect.width);
    const y=rows*(turned?(rect.right-e.clientX)/rect.width:(e.clientY-rect.top)/rect.height);
    const at={x:Math.floor(x),y:Math.floor(y)};
    const gate=actors(zone).find(a=>a.skin==='gate'&&Math.abs(a.x+.5-x)<=1.64&&y>=a.y-1.45&&y<=a.y+1.68);
    if(gate){
      stop();
      if(gate.id==='woods'&&characterOrigins.pending())return characterOrigins.encounter();
      return travelTo(gate.id==='woods'?'forest':'village')
    }
    if(state.partner&&trail&&!motion){
      const mate=trail([gait.npc(state.partner)],...position(state.x,state.y),99)[0].w;
      if(Math.abs(x*width/cols-mate.x)<24&&Math.abs(y*height/rows-mate.y+40)<48&&!motion)return friendInfo(state.partner);
    }
    const candidates=actors(zone).map(p=>{
      const dx=Math.abs(p.x+.5-x),dy=y-p.y-.5;
      const sx=p.act||p.id==='hidden'?1.37:.97;
      return {p,d:Math.hypot(dx,dy+.19),ok:dx<sx&&dy>-(p.skin==='mentor'||p.skin==='lan'||p.person?2.13:1.48)&&dy<1.02}
    }).filter(v=>v.ok);
    const a=candidates.sort((aa,bb)=>aa.d-bb.d)[0]?.p;
    const origin=motion||state;
    if(a&&distance(a,state)<=1&&!motion){walkSelection=a;interact();return}
    walkSelection=a||null;
    route=path(zone,origin,a||at);
    autoTalk=!!a&&!!(a.act||['lan','mentor','deer','cat','herb','secret','stone'].includes(a.skin));
    if(autoTalk){
      route=approachPath(zone,origin,a);
      if(!motion&&!route.length&&distance(state,a)<=1){interact();return}
    }
  }
  function stop(){
    if(frame){cancelAnimationFrame(frame);frame=0}
    keys.clear();route=[];motion=null;walkSelection=null;held=null;autoTalk=false;lastActor=null;
  }
  function show(){
    const panel=document.querySelector('#openingField');
    const shown=active()&&!viewingMap;
    document.body.dataset.opening=shown?'yes':'no';
    panel.hidden=!shown;panel.dataset.zone=state?.zone||'';
    if(!shown||mode!=='explore'){stop();return shown}
    if(zone!==state.zone){stop();zone=state.zone;walker=null;trail=null}
    if(!canWalk(zone,state.x,state.y)){
      [state.x,state.y]=hubPoint[zone];writeCheckpoint();
    }
    const [px,py]=position(state.x,state.y);
    if(!walker||walker.x!==px||walker.y!==py){walker=gait.walker(px,py,walker?.dir??0);trail=null}
    gait.warm();document.querySelector('#fieldPlace').textContent=names();
    syncNearby();
    if(typeof requestAnimationFrame==='function'&&!frame)frame=requestAnimationFrame(tick);
    return true;
  }
  function bind(){
    const area=document.querySelector('#openingField');
    if(typeof explore22!=='undefined')explore22.bind(area);
    area.querySelector('#fieldCanvas').addEventListener('click',pointer);
    area.querySelector('#fieldUse').onclick=interact;
    for(const button of area.querySelectorAll('[data-move]')){
      const end=()=>{if(held===button.dataset.move)held=null};
      button.addEventListener('pointerdown',e=>{
        if(!active()||viewingMap||mode!=='explore')return;
        autoTalk=false;walkSelection=null;held=button.dataset.move;button.setPointerCapture?.(e.pointerId);
        const [dx,dy]=directions[held],origin=motion||state;
        route=[{x:origin.x+dx,y:origin.y+dy}];
      });
      for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,end);
      button.addEventListener('click',e=>{
        if(e.detail===0){
          const [dx,dy]=directions[button.dataset.move];const origin=motion||state;
          if(active()&&!viewingMap&&mode==='explore')route=[{x:origin.x+dx,y:origin.y+dy}];
        }
      });
    }
    window.addEventListener('keydown',e=>{
      if(!active()||viewingMap||mode!=='explore'||e.ctrlKey||e.metaKey||e.altKey)return;
      const k=arrows[e.key]||arrows[e.key.toLowerCase()];
      if(k){e.preventDefault();autoTalk=false;walkSelection=null;keys.add(k)}
      else if(e.key.toLowerCase()==='e'&&!e.repeat){e.preventDefault();interact()}
    });
    window.addEventListener('keyup',e=>keys.delete(arrows[e.key]||arrows[e.key.toLowerCase()]));
    window.addEventListener('blur',()=>{keys.clear();held=null});
  }
  const combatPaint=new Map();
  const colors={
    vine:['#90e1a8','#d8ffdc'],blade:['#e2b883','#fff0b9'],spear:['#ff985b','#ffe6a2'],
    bell:['#61c9e9','#caf6ff'],kite:['#9bdbff','#eaf8ff'],shield:['#77d7c4','#defff3'],
    ring:['#b8a3ff','#eee3ff']
  };
  function energyStroke(c,x,y,p,element){
    const family=/^s[0-9]+$/.test(element)?spiritDeck[Number(element.slice(1))]?.[7]:undefined;
    const [base,bright]=[['#65ddff','#fff'],['#9d83ff','#fff'],['#33eba5','#efffc8'],['#ff6232','#fff494'],['#ffc44a','#fff5ca'],['#cd73ff','#ffe7ff']][family]||colors[element]||['#f0ad70','#fff0b5'];
    c.save();c.globalAlpha=1-p;
    if(family!==undefined){
      c.shadowBlur=15;c.shadowColor=base;c.translate(x,y-40);
      for(let j=0;j<8;j++){
        c.rotate(Math.PI/4);
        const r=30+100*p;
        if(family===0)line(c,[[0,0],[8,r*.6],[0,r],[-8,r*.6],[0,0]],bright,3);
        if(family===1)line(c,[[0,0],[25,r*.3],[-9,r*.5],[16,r],[0,r+60]],j%2?bright:base,5);
        if(family===2){c.beginPath();c.ellipse(0,r*.52,14,r*.5,p,0,Math.PI*2);c.strokeStyle=base;c.lineWidth=5;c.stroke()}
        if(family===3)for(let k=0;k<6;k++)disc(c,Math.sin(k+p*6)*12,r+k*6,15-k*2,23-k*3,k<2?bright:base);
        if(family===4)line(c,[[0,r],[r*.71,r*.71],[-r*.71,r*.71],[0,r]],bright,3);
        if(family===5){c.beginPath();c.arc(0,0,r+j*5,p*6,p*6+.7);c.lineWidth=6;c.strokeStyle=j%2?bright:base;c.stroke()}
      }
      c.translate(-x,40-y);
    }else if(element==='vine'){
      for(let n=0;n<3;n++)line(c,[[x-98,y+25-n*7],[x-35,y+8-n*19],[x+14,y-25+n*4],[x+37,y-63-n*10]],n===1?bright:base,6-n);
    }else if(element==='bell'||element==='ring'){
      for(let n=0;n<3;n++){
        c.beginPath();c.ellipse(x,y-23,18+p*94+n*12,12+p*47+n*8,0,0,Math.PI*2);
        c.lineWidth=3;c.strokeStyle=n===1?bright:base;c.stroke();
      }
    }else{
      const size=element==='spear'?184:element==='kite'?138:71;
      for(let n=0;n<3;n++)line(c,[[x-size+p*32,y+14-n*13],[x+25,y-48-n*12]],n===1?bright:base,n===1?6:3);
    }
    for(let i=0;i<17;i++){
      const angle=noise(i,5)*Math.PI*2,radius=(15+p*107)*noise(i,6);
      disc(c,x+Math.cos(angle)*radius,y-34+Math.sin(angle)*radius*.6,2+i%3,1+i%2,i%3===0?bright:base);
    }
    c.restore();
  }
  function paintFight(board,b,fx){
    const c=board.getContext('2d'),woods=b.kind!=='campus'&&b.id!=='trial'&&b.kind!=='birth';
    if(!c)return;
    const start=performance.now(),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
    const mapName=woods?'forest':'village';
    const sceneKey=mapName+(characterOrigins.faction()?.art||'');
    if(!combatPaint.has(sceneKey))combatPaint.set(sceneKey,makeTerrain(mapName));
    const scene=combatPaint.get(sceneKey);
    const monster=b.kind==='apex'?ascent.beast(b)[2]:({deer:0,cat:1,rhino:2,falcon:3})[b.id];
    const actor=b.kind==='birth'?'mentor':b.kind==='rival'||b.kind==='spar'?b.person:b.id==='trial'||b.kind==='ruin'?'trial':'champion';
    const landscape=art('field-'+(b.kind==='war'?'crossing':b.kind==='apex'||b.kind==='ruin'?'gorge':state.zone==='notting'?'sky':state.zone==='village'?characterOrigins.faction()?.art||'village':state.zone));
    const preload=[landscape,art(birth16.face()),art(monster===undefined?'actor-'+actor:'beast-'+monster)];
    preload.forEach(img=>{if(!img.complete)img.onload=()=>requestAnimationFrame(paint)});
    let campusImage;
    if(b.kind==='campus'){
      campusImage=new Image();
      campusImage.onload=()=>requestAnimationFrame(paint);
      campusImage.src='campus'+b.school+'.webp';
    }
    function paint(t){
      if(!board.isConnected)return;
      const p=reduced||!fx?1:Math.min(1,(t-start)/425);
      const strike=Math.sin(p*Math.PI);
      if(campusImage?.naturalWidth)c.drawImage(campusImage,0,0,width,height);else if(landscape.naturalWidth)c.drawImage(landscape,0,0,width,height);else c.drawImage(scene,0,0);
      const light=c.createLinearGradient(0,0,0,height);
      light.addColorStop(0,'#132824e0');light.addColorStop(.56,'#1515243a');light.addColorStop(1,'#112b29ed');
      filled(c,0,0,width,height,light);
      disc(c,510,340,392,94,'#9f865737');disc(c,510,358,369,67,'#d4b88026');
      disc(c,262,337,110,32,'#afded131');disc(c,740,336,120,34,'#f1ae7440');
      if(intent(b)[1]>=20){
        c.beginPath();c.ellipse(785,337,121,36,0,0,Math.PI*2);c.lineWidth=4;c.strokeStyle='#fda06abb';c.stroke();
        c.beginPath();c.moveTo(785,83);c.lineTo(785,105);c.lineWidth=8;c.strokeStyle='#fbb476';c.lineCap='round';c.stroke();
        disc(c,785,114,4,4,'#fbb476');
      }
      const hx=215+(fx?.inflicted?strike*77:0),ex=785-(fx?.taken?strike*64:0);
      person(c,hx,338,2.5,'hero',strike*5);
      if(monster===undefined)person(c,ex,339,2.44,actor,0,-1);else animal(c,ex,338,2.48,monster);
      if(fx&&p<.96&&fx.element){
        c.save();c.globalAlpha=Math.sin(Math.PI*p)*.85;
        const aura=c.createRadialGradient(ex,250,6,ex,250,145);
        aura.addColorStop(0,'#fff4c8');aura.addColorStop(.25,'#f6bb6099');aura.addColorStop(1,'#fbaa4100');filled(c,ex-150,100,300,300,aura);
        for(let i=0;i<24;i++){
          const angle=i*2.4,r=(i%5*19+70)*p;c.strokeStyle=i%2?'#ffe7a3':'#fff9f1';
          c.beginPath();c.moveTo(ex+Math.cos(angle)*r,250+Math.sin(angle)*r);c.lineTo(ex+Math.cos(angle)*(r+12),250+Math.sin(angle)*(r+12));c.stroke()
        }
        c.restore();
      }
      if(fx&&p<.96){
        if(fx.guarded){
          c.save();c.globalAlpha=1-p;
          c.lineWidth=8;c.strokeStyle=colors[fx.element]?.[0]||'#a1e8d0';
          c.beginPath();c.arc(hx,259,63+20*p,-1.35,1.35);c.stroke();
          c.lineWidth=3;c.beginPath();c.arc(hx,259,77+20*p,-1.16,1.16);c.stroke();
          c.restore();
        }
        if(fx.inflicted)energyStroke(c,ex-10,260,p,fx.element);
        c.font='bold 41px system-ui';c.textAlign='center';c.fillStyle='#ffe3a1';
        if(fx.inflicted)c.fillText('−'+fx.inflicted,ex,132-p*36);
        c.fillStyle='#ffad95';if(fx.taken)c.fillText('−'+fx.taken,hx,134-p*34);
      }
      if(p<1)requestAnimationFrame(paint);
    }
    requestAnimationFrame(t=>paint(t));
  }
  function enhanceFight(b,move,damage,fx){
    if(typeof document.getElementById!=='function'||typeof requestAnimationFrame!=='function'||!isDuel(b))return;
    const panel=document.querySelector('.card.openingDuel');
    const board=document.querySelector('#duelBoard');
    if(!panel||!board)return;
    panel.classList.toggle('warning',damage>=20);
    const choices=panel.querySelectorAll('.choices button');
    if(damage>=20&&choices[2])choices[2].classList.add('recommended');
    if(fx&&(fx.inflicted||fx.taken||fx.guarded)){choices.forEach(x=>x.disabled=true);setTimeout(()=>{
      if(!panel.isConnected)return;
      for(const button of choices)button.disabled=button.dataset.blocked==='yes';
    },260)}
    paintFight(board,b,fx);
  }
  function battleFlash(fx){
    if(typeof document.getElementById!=='function')return;
    const card=document.querySelector('#overlay .card');
    if(!card)return;
    if(fx.inflicted)card.classList.add('impact-hit');
    if(fx.taken)card.classList.add('impact-hurt');
    if(fx.guarded)card.classList.add('impact-guard');
    if(fx.element)card.style.setProperty('--strike-color',colors[fx.element]?.[0]||'#f0cf89');
  }
  return {approach,approachPath,active,isDuel,show,stop,bind,enhanceFight,battleFlash,canWalk,path,spawn};
})();
