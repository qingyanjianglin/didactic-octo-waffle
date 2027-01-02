  let trailGoal53=null;
  const compass53=(x,y)=>Ecology53.heading(x-hero.x,y-hero.y)+' · '+Math.round(Math.hypot(x-hero.x,y-hero.y)/30)+' 步';
  function trace53(){
    const {M,R,radius}=Canopy50;
    const a=wild.lure;
    if(trailGoal53?.down)trailGoal53=null;
    if(a&&(!trailGoal53||trailGoal53===a))trailGoal53=wild.nearbyBoss(a);
    if(trailGoal53){
      const b=trailGoal53;
      if(post53(b)<125&&!a)trailGoal53=null;
      return (a?'引至':'前往')+b.name+'领地　'+compass53(b.ox,b.oy)
    }
    if(hero.x<740&&Math.abs(hero.y-M)<760)return '向东入林　·　向西离开';
    if(radius(hero.x,hero.y)>R-320)return '走过金色林界，离开森林';
    return radius(hero.x,hero.y)<200?'星潭 · 林心':'林心在'+Ecology53.heading(M-hero.x,M-hero.y)+'　·　深入 '+Math.round(Canopy50.depth(hero.x,hero.y)*100)+'%'
  }
  const post53=a=>Math.hypot(hero.x-a.ox,hero.y-a.oy);
  function groveMap(){
    if(viewing||talking||rest49||film)return;
    done();reset();viewing=true;tile=el('div','atlas46 woodMap50');
    const head=el('div','mapBar46',tile),paper=el('div','paper46',tile),foot=el('div','mapBar46',tile);
    el('strong','',head,'星斗大森林');el('span','mapHere46',head,regionName(hero.x,hero.y));
    btn(head,'魂兽图鉴',()=>Bestiary53.open(ctx52(()=>{done();groveMap()})),'book53');
    btn(head,'世界地图',()=>atlas46(true));btn(head,'返回',done);
    el('span','',foot,'◆ 你的位置　　穿过金色林界即可离开。点选领地可标方向。');
    const {M,R,rand,rs,paths,zones,radius}=Canopy50;
    const holder=el('div','disk53',paper),ca=el('canvas','',holder);ca.width=ca.height=1000;
    const g=ca.getContext('2d'),pt=(x,y)=>[500+(x-M)*461/R,500+(y-M)*461/R],r=rand(71051);
    function circle(x,y,v,color,edge,n=1){
      g.beginPath();g.arc(x,y,v,0,2*Math.PI);
      if(color){g.fillStyle=color;g.fill()}
      if(edge){g.strokeStyle=edge;g.lineWidth=n;g.stroke()}
    }
    const palette=['#778349','#a47a3c','#43805d','#286960','#254858'];
    circle(500,500,477,'#23382b','#ba995e',3);
    const legend=el('div','legend53',paper);
    el('strong','',legend,'林带与常见修为');
    for(let i=0;i<5;i++){
      circle(500,500,461*(i?rs[i-1]:1),palette[i],'#dfc782',2);
      const row=el('div','',legend);
      const sw=el('i','',row);sw.style.background=palette[i];
      el('span','',row,zones[i]);el('b','',row,['十年','百年','千年','万年','万年及以上'][i])
    }
    el('p','',legend,'领兽会追出领地。引它越过另一处领界，等它们分出胜负再出手。');
    for(let j=0;j<1740;j++){
      const t=r()*6.283,q=Math.sqrt(r())*452,x=500+q*Math.cos(t),y=500+q*Math.sin(t),size=4+r()*9;
      g.fillStyle=j%4?'#081f1b38':'#e6edbd38';g.beginPath();g.moveTo(x,y-size);
      g.lineTo(x-size*.65,y+size*.35);g.lineTo(x+size*.65,y+size*.35);g.fill()
    }
    for(const v of paths)circle(500,500,461*v,null,'#ecce809c',4);
    for(let k=0;k<8;k++){
      g.beginPath();g.moveTo(500,500);g.lineTo(500+Math.cos(k*.785398)*461,500+Math.sin(k*.785398)*461);
      g.strokeStyle='#f0cc809f';g.lineWidth=4;g.stroke()
    }
    circle(500,500,461,null,'#ffda87',8);
    for(const [x,y,t] of [[500,26,'北'],[978,510,'东'],[500,996,'南'],[21,510,'西']]){
      g.textAlign='center';g.font='bold 31px serif';g.fillStyle='#ffeab2';g.fillText(t,x,y)
    }
    const locations=wild.bosses.filter(a=>!a.down).sort((a,b)=>post53(a)-post53(b));
    const list=el('div','chiefs53',paper);el('strong','',list,'领地 · '+locations.length+' 处');
    const flag=a=>{trailGoal53=trailGoal53===a?null:a;done();hint49(trailGoal53?'已标记'+a.name+'的领地。':'已取消标记。')};
    for(const a of locations){
      const [x,y]=pt(a.ox,a.oy);
      const hot=a===trailGoal53,ink=hot?'#a1ffff':a.boss===4?'#ffd06e':'#ffb489';
      circle(x,y,461*a.territory/R,'#65212166',ink,hot?7:3);
      const badge=btn(holder,a.boss===4?'王':'◆',()=>flag(a),'sigil53');badge.style.left=x/10+'%';badge.style.top=y/10+'%';
      badge.style.color=ink;badge.setAttribute('aria-label','标记'+a.name);badge.title=a.name+' · '+a.age+'年';
      const button=btn(list,(hot?'✓ ':'')+a.name+' · '+a.age+'年',()=>flag(a));button.style.borderLeftColor=Wild51.swatches[a.tier];
      el('small','',button,(a.boss===4?'森林领主':a.duel?'争夺领地':a.defiant?'负伤 · 不甘':regionName(a.ox,a.oy))+'　'+compass53(a.ox,a.oy))
    }
    for(const a of wild.pack)if(!a.down&&!a.boss&&dis(a,hero)<1650)circle(...pt(a.x,a.y),8,Wild51.swatches[a.tier],'#193226',3);
    for(const a of locations)if(a.duel||a===wild.lure)circle(...pt(a.x,a.y),12,'#ff7c4a','#461b16',3);
    const [hx,hy]=pt(hero.x,hero.y);
    if(trailGoal53){g.setLineDash([15,10]);g.lineWidth=5;g.strokeStyle='#b8ffec';g.beginPath();g.moveTo(hx,hy);g.lineTo(...pt(trailGoal53.ox,trailGoal53.oy));g.stroke();g.setLineDash([])}
    g.save();g.translate(hx,hy);g.rotate(.785398);g.fillStyle='#89fff3';g.fillRect(-14,-14,28,28);g.lineWidth=5;g.strokeStyle='#0a3036';g.strokeRect(-14,-14,28,28);g.restore()
  }
  function wilderness53(g,x,y,w,h,t){
    const {M,R,radius}=Canopy50;
    g.save();
    if(radius(hero.x,hero.y)>R-Math.max(w,h)){
      g.beginPath();g.rect(x-2,y-2,w+4,h+4);g.moveTo(M+R,M);g.arc(M,M,R,0,Math.PI*2);
      g.fillStyle='#162f38aa';g.fill('evenodd');
      for(const [v,color,size] of [[R,'#51492baa',18],[R,'#ffe9a0',5],[R-12,'#e7cb79',2]]){
       g.beginPath();g.arc(M,M,v,0,Math.PI*2);g.strokeStyle=color;g.lineWidth=size;g.stroke()
      }
    }
    for(const b of wild.bosses){
      if(b.down||post53(b)>b.territory+Math.max(w,h))continue;
      g.beginPath();g.arc(b.ox,b.oy,b.territory,0,Math.PI*2);
      g.strokeStyle='#50211888';g.lineWidth=7;g.stroke();g.setLineDash([26,13,6,13]);g.strokeStyle='#ffb67f';g.lineWidth=3;g.stroke();g.setLineDash([]);
    }
    const aim=trailGoal53;
    if(aim&&!aim.down&&post53(aim)>145&&!viewing&&!talking){
     g.translate(hero.x,hero.y-24);g.rotate(Math.atan2(aim.oy-hero.y,aim.ox-hero.x));g.translate(107,0);
     g.lineJoin='round';g.strokeStyle='#192524';g.fillStyle='#ffdf8d';g.lineWidth=4;
     g.beginPath();g.moveTo(16,0);g.lineTo(-10,-10);g.lineTo(-3,0);g.lineTo(-10,10);g.closePath();g.stroke();g.fill()
    }
    g.restore()
  }
  function sprite53(c,a,time,small){
   const k=a.boss===4?1.7:a.boss?1.32:1;
   c.save();
   if(a.duel||a.hunt||a.from){
     c.translate(a.dir*(a.strike?Math.sin(a.strike*11)*24:a.flinch?-7:0),0);
     if(a.strike){
       c.beginPath();c.arc(a.x+a.dir*40,a.y-36,47,a.dir>0?-1.2:2,a.dir>0?1.2:4.3);
       c.strokeStyle='#ffe9a8';c.lineWidth=6;c.stroke()
     }
   }
   Bestiary53.draw(c,a,time,k,small);
   c.restore();
   if(talking||viewing)return;
   const label=a.duel?(a.boss?'争域':'交战'):a.defiant?'负伤 · 不甘':a.boss===4?'森林领主':a.boss?'领兽':a.spirit?'灵种':a.hunt?'追猎':a.from?'逃离':a.vigor<.8?'负伤':'';
   if(label){
     c.save();c.translate(a.x,a.y-(a.boss===4?159:a.boss?120:98)-8*a.tier-37/scale);c.scale(1/scale,1/scale);
     c.font='bold 14px serif';c.textBaseline='middle';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#152420';
     c.strokeText(label,0,0);c.fillStyle=a.duel?'#ffaf81':'#ffe3a4';c.fillText(label,0,0);c.restore()
   }
  }
