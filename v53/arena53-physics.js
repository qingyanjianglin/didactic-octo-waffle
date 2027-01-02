  // The same square drives bounds, attack traces, pointer coordinates and the tree line.
  const court53={x:280,y:32,side:440};
  function furniture53(s,c){
    s.court53=court53;s.species53=c.species53;
    const parity=(s.seed%2===0);
    s.obstacles=[];s.cover53=[];
    function add(x,y,wood,index){
      const flip=(index%2?1:-1)*(parity?1:-1);
      const cover={x,y,wood,flip,r:wood?18:31,fracture:0,gone:false,shake:0};
      s.cover53.push(cover);
      s.obstacles.push({x,y,r:cover.r,cover,main53:true});
      if(wood)for(const dx of [-24,24])s.obstacles.push({x:x+dx,y:y+dx*.27*flip,r:16,cover})
    }
    add(396,136,parity,0);add(590,130,!parity,1);
    add(417,361,!parity,2);add(608,362,parity,3);
    for(const [i,u] of s.allies.entries()){u.x=304;u.y=i?192:304}
    for(const u of s.team)unstick(s,u,15);
    for(const b of s.enemies)unstick(s,b,23,true);
    if(s.wildAge51<100){
      s.veteran=false;s.disciplined=false;s.read46=false;s.grace+=.26
    }
    if(s.wildAge51>=100000){
      s.boss.phase=s.phase=2;
      s.strength*=1.16
    }
  }
  function impact53(s,o,p,strength=1){
    const a=o?.cover;
    if(!a||a.gone)return;
    // A single wave may contain several rays. Simultaneous contacts
    // scatter dust but chip only once at this point in the volley.
    if(a.touched!=null && s.age-a.touched<4)return;
    a.touched=s.age;a.shake=s.elapsed+.17;
    a.fracture+=strength;
    emit(s,'spark',p,.16);
    if(a.fracture>=3){
      a.gone=true;
      s.obstacles=s.obstacles.filter(v=>v.cover!==a);
      emit(s,'ring',a,.29,{radius:37});
      event(s,'guard')
    }
  }
  function stress53(s,hard=false){
    return s.wildAge51>=100000?3:hard&&s.wildAge51>=10000?2:1
  }
  function shadow53(s,p,q,r){
    const obstacle=clip(s,p,q,r);
    return obstacle.blocked53||null
  }
