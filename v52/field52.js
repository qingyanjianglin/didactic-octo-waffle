  function page52(title,desc,back=done,style=''){
    return page36(title,desc,back,'hunt52 '+style)
  }
  const huntData52=()=>Hunt52.ensure(state);
  const ctx52=(home=hall52)=>({s:huntData52(),path:ascent.init(),page:page52,save,home,close:done,
   level:()=>ascent.level(),money:()=>state.coins,cash,day:()=>day36,clock:()=>clock,notify:hint49});
  function hall52(){
   const s=huntData52(),n=s.rings.length,limit=Hunt52.tolerance(state),contract=Guild52.contract(s.guild);
   const caption=n<9?'第'+Hunt52.seats[n]+'环 · '+(n+1)*10+'级可吸收　体魄 '+limit.body+'　个人参考上限 '+limit.limit+' 年':'九环齐备';
   const p=page52('猎魂 · '+ascent.name(),caption);
   if(s.loose.length)p.add('待吸收魂环 · '+s.loose.length,()=>loose52(),'最近获得　'+line52(s.loose.at(-1)),'gold36');
   p.add('魂骨',()=>Bones52.open(ctx52()),'已吸收 '+s.bones.worn.filter(Boolean).length+' / 7　未吸收 '+s.bones.bag.length,'gold36');
   p.add('魂环编排',()=>{done();ring29.open(explore)},n?'调整魂技与触发方式':'每逢十级可增加一环');
   p.add('雇人猎魂',()=>Guild52.open(ctx52(),'hire'),contract?contract.name+' · 待出战':'协助击杀，不增加承受力');
   p.add('宗门',()=>Guild52.open(ctx52(),'sect'),'入门、接任务、换暗器');
   p.add('拍卖会',()=>Guild52.open(ctx52(),'auction'),'看拍品与下一期开场时间');
   p.add('交易与兵器',()=>Guild52.open(ctx52()),'交易、换装、查看暗器');
   for(const [i,a] of s.rings.entries()){
    const cfg=ring29.config(state);
    const item=p.add('第'+Hunt52.seats[i]+'环 · '+line52(a),()=>{done();ring29.open(explore,false,i)},cfg.names[i]+'　'+ring29.times[i]);
    paint52(item,a)
   }
  }
  function paint52(b,a){
   const tier=Wild51.tier(a.age);
   b.classList.add('signet52');b.style.setProperty('--ink52',Wild51.swatches[tier]);
   b.dataset.tier=tier
  }
  const line52=a=>a.name+' · '+a.age+'年';
  function loose52(){
   const s=huntData52();
   const p=page52('待吸收魂环','魂环可先收好。每一环都要按吸收时的体魄重新判断。',hall52);
   for(const a of s.loose.slice().reverse()){
    const r=Hunt52.risk(state,a.age,ascent.level());
    paint52(p.add(line52(a),()=>prize52(a),Wild51.labels[Wild51.tier(a.age)]+' · '+(r.n===9?'九环已满':!r.ready?r.needed+' 级后可吸收':'成功 '+r.chance+'%　死亡 '+r.death+'%')),a)
   }
  }
  function prize52(a,news='',confirm=false){
   const s=huntData52();
   if(!s.loose.some(u=>u.uid===a.uid))return hall52();
   const r=Hunt52.risk(state,a.age,ascent.level()),slot=Hunt52.seats[r.n];
   const info=r.n>=9?'九环已满。':('第'+slot+'环　体魄 '+r.body+'　常规 '+r.ref+' 年　个人参考上限 '+r.limit+' 年\n'+
    (r.reason?r.reason+'。':'')+'成功 '+r.chance+'%　重伤 '+(100-r.chance-r.death)+'%　爆体死亡 '+r.death+'%');
   const p=page52(confirm?'强行吸收 · '+a.age+'年':Wild51.labels[Wild51.tier(a.age)]+'魂环 · '+line52(a),
    [news,info,confirm?(r.death===100?'必定爆体死亡。':'有爆体死亡风险。')+'死亡会结束本角色的旅程，自动存档将记录死亡。手动分支保留。':''].filter(Boolean).join('\n'),confirm?()=>prize52(a):done,confirm?'danger52':'prize52');
   const bind=()=>{
     const result=Hunt52.settle(state,a.uid,ascent.level());
     if(result==='dead'){
       log33('强行吸收'+line52(a)+'的魂环，爆体身亡。');save();return Hunt52.end(state)
     }
     if(result==='blocked')return hall52();
     if(result==='hurt'){
       log33('魂环消散，气血受损。');
       const lost=page52('吸收失败','经脉受伤，生命损失 24 点，魂力耗尽。已有魂环不受影响。');
       lost.add('打开药囊',medicine48);lost.add('先歇一歇',done);return
     }
     const cfg=ring29.config(state);
     gameSound.effect('find');log33('第'+slot+'魂环 · '+line52(a)+'。');
     const received=page52('第'+slot+'魂环 · '+a.age+'年',a.name+'的环纹渐渐稳定。'+ascent.name()+'\n'+cfg.names[r.n]+' · '+ring29.times[r.n]);
     received.add('编排魂技',()=>{done();ring29.open(explore,false,r.n)},cfg.names[r.n]+' · '+a.element+'属性','gold36');
     if([...s.bones.bag,...s.bones.worn].some(b=>b?.uid===a.uid))received.add('查看同源魂骨',()=>Bones52.open(ctx52(),a.uid),'来自刚才这只'+a.name);
     received.add('继续探索',done)
   };
   if(confirm){
    p.add('停手',()=>prize52(a),'保留这枚魂环','gold36');
    p.add(r.death===100?'确认强吸，接受死亡':'仍要强行吸收',bind,'爆体死亡 '+r.death+'%','fatal52');return
   }
   if(r.ready){
    const button=p.add(r.death?'强行吸收':'吸收第'+slot+'魂环',r.death?()=>prize52(a,'',true):bind,r.death?'爆体死亡 '+r.death+'%':'成功 '+r.chance+'%'+(r.chance<100?' · 失败会重伤':''),r.death?'fatal52':'gold36');
    if(!r.death)paint52(button,a)
   }
   p.add('先收好',done,r.n===9?'收入魂环册':!r.ready?'升到 '+r.needed+' 级后可再尝试':'在右侧「魂环」里查看');
   if([...s.bones.bag,...s.bones.worn].some(b=>b?.uid===a.uid))p.add('查看魂骨',()=>Bones52.open(ctx52(()=>prize52(a)),a.uid),'与这枚魂环来自同一只魂兽');
   p.add('查看其他魂环',hall52)
  }
  function award52(a,coins=0){
   const {a:loot,news}=Hunt52.collect(state,a);
   if(coins)cash(coins);
   const msg=['击杀'+line52(a)+(coins?'　银铢 +'+coins:''),news].filter(Boolean).join('\n');
   log33(msg);prize52(loot,news||(coins?'银铢 +'+coins:''))
  }
