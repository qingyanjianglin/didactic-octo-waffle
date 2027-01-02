  function farmNear51(){
   const e=fieldStatus51(m,day36,clock);
   let best=75,what=null;
   for(let i=0;i<11;i++){
    const [x,y,u,v]=i===10?[3850,774,3930,830]:V.plots51[i];
    const px=cl(hero.x,x,u),py=cl(hero.y,y,v),d=Math.hypot(px-hero.x,py-hero.y);
    if(d>=best||!V.clear(0,[hero.x,hero.y],[hero.x+.91*(px-hero.x),hero.y+.91*(py-hero.y)]))continue;
    best=d;
    const type=e(i),name=['收稻','引水','采药','割草','看田','看苗'][type];
    what={field51:i,name:i===10?(m.farmDay51===day36+1&&m.sluice51?'看水车':'开闸'):name,x:px,y:py,local:'paddy51',prop:true,h:34}
   }
   return what
  }
  function farmWork51(i){
   if(duel49||rest49||passing||viewing||room)return;
   const [x,y,u,v]=i===10?[3850,774,3930,830]:V.plots51[i];
   if(Math.hypot(cl(hero.x,x,u)-hero.x,cl(hero.y,y,v)-hero.y)>82)return;
   if(m.farmDay51!==day36+1){m.farmDay51=day36+1;m.grain51=m.grainB51=m.sluice51=0}
   const type=fieldStatus51(m,day36,clock)(i);
   const say=txt=>{gameSound.effect('find');log33(txt);hint49(txt)};
   if(type===4)return hint49('这畦今天已经收过了。');
   if(type===5)return hint49('水已经漫过秧根，再等 '+Math.ceil(24-(clock-m.sluice51+1))+' 秒就能收了。');
   if(type===1){
    if(m.sluice51)return hint49('水车正转着，四块水田都灌好了。');
    m.sluice51=1+Math.floor(clock);
    return say('闸板抬起来了，渠水正流进石桥两侧的四块秧田。')
   }
   let message;
   if(type===3){
    if(m.straw46)return hint49('手里的嫩草还在，先去喂黄牛吧。');
    m.straw46=1;message='割下一把嫩草，可以拿去喂黄牛。'
   }else{
    const id=type===0?0:2;
    if(count36(id)>=99)return hint49('袋子装满了，去集市卖掉些再来吧。');
    const extra=get36('meal')||0;
    const amount=Math.min(99-count36(id),(type===0?2:1)+extra);
    if(extra)put36('meal',0);
    add36('i'+id,amount);add36('x'+id,1,9);
    message=(type===0?'收下了这畦稻子。粳米':'摘好药草，抖落泥土。月见草')+' +'+amount
   }
   const key=i<8?'grain51':'grainB51';m[key]=(m[key]||0)|(1<<(i%8));
   say(message)
  }
  function farmTap51([x,y]){
   let i=V.plots51.findIndex(([l,t,r,b])=>x>=l&&y>=t&&x<=r&&y<=b);
   if(Math.abs(x-3890)<68&&y>726&&y<=880)i=10;
   if(i<0)return false;
   if(passing||duel49||rest49||viewing)return true;
   const [l,t,r,b]=i===10?[3850,774,3930,830]:V.plots51[i];
   const from=[hero.x,hero.y],nx=cl(hero.x,l,r),ny=cl(hero.y,t,b);
   if(Math.hypot(nx-hero.x,ny-hero.y)<75&&V.clear(0,from,[hero.x+.91*(nx-hero.x),hero.y+.91*(ny-hero.y)])){
     reset();farmWork51(i);return true
   }
   let cost=Infinity,path;
   for(const pt of i===10?[[3890,838]]:[[nx,t-19],[nx,b+19],[l-19,ny],[r+19,ny]]){
     if(!V.free(0,pt))continue;
     const line=V.route(0,from,pt);
     if(V.dist(line.at(-1),pt)>1)continue;
     const n=line.slice(1).reduce((n,p,j)=>n+V.dist(line[j],p),0);
     if(n<cost){cost=n;path=line}
   }
   if(!path){hint49('沿田埂绕到另一边试试。');return true}
   reset();
   for(let j=path.length-1;j>0;j--){
    const [x,y]=path[j];target={x,y,next:target,a:j===path.length-1?{x,y,field51:i,prop:true}:null}
   }
   return true
  }
