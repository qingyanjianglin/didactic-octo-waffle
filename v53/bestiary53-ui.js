 // A journal entry is a reference, not a travel or reward action.
 function open(ctx,focus){
  const soul=typeof myths==='undefined'?'':myths.current()?.name||'未觉醒';
  const zones=typeof Canopy50!=='undefined'?Canopy50.zones:['林缘','枫溪坡','青苔谷','古木腹地','星潭'];
  const axes=['全部','同脉','龙族','植物','走兽','飞禽','甲兽','虫类','灵种'];
  let filter='全部',offset=0;
  const belongs=b=>filter==='全部'||b.family===filter||filter==='灵种'&&b.spirit||filter==='同脉'&&affinity(b,soul).rank==='同脉';
  function canvas(b,age){
   const c=document.createElement('canvas'),g=c.getContext('2d');
   c.width=272;c.height=248;c.ariaHidden='true';g.scale(2,2);
   g.fillStyle='#0f151f68';g.beginPath();g.ellipse(68,111,33,6,0,0,Math.PI*2);g.fill();
   draw(g,{x:68,y:111,species:b.id,age,dir:1},.8,1,false);
   return c
  }
  const filtered=()=>list.filter(belongs).sort((a,b)=>a.zone-b.zone||a.id-b.id);
  function index(){
   const items=filtered();
   const n=Math.ceil(items.length/8)||1;
   const p=ctx.page('魂兽图鉴　'+soul+' · '+items.length+' 种','',ctx.home,'codex53');
   const tabs=document.createElement('div');tabs.className='index53';
   p.wall.insertBefore(tabs,p.grid);
   const action=(name,fn,active=false)=>{
    const t=document.createElement('button');t.type='button';t.textContent=name;t.setAttribute('aria-pressed',String(active));
    t.onclick=e=>{e.stopPropagation();if(t.isConnected)fn()};tabs.append(t);return t
   };
   for(const f of axes)action(f,()=>{filter=f;offset=0;index()},filter===f);
   if(n>1){action('‹',()=>{offset=(offset+n-1)%n;index()}).setAttribute('aria-label','上一页');
    const counter=document.createElement('span');counter.textContent=offset+1+' / '+n;tabs.append(counter);
    action('›',()=>{offset=(offset+1)%n;index()}).setAttribute('aria-label','下一页')}
   if(!items.length)p.add('暂无同脉记录',()=>{filter='全部';index()},'看看其他血脉的魂技');
   for(const b of items.slice(offset*8,offset*8+8)){
    const a=affinity(b,soul);
    const item=p.add(b.name,()=>detail(b),b.element+' · '+b.mood+' · '+a.rank+'\n'+b.skill,a.rank==='同脉'?'gold36':'');
    item.prepend(canvas(b,1200));item.dataset.species=b.id
   }
  }
  function detail(b){
   const rank=b.spirit?' · 灵种':b.weak?' · 弱种':'';
   const p=ctx.page(b.name+'　'+b.family+' · '+b.element+'属性'+rank,'',index,'codex53 plate53');
   const book=document.createElement('section');p.wall.insertBefore(book,p.grid);
   const text=(tag,line,parent=book)=>{const t=document.createElement(tag);t.textContent=line;parent.append(t);return t};
   const left=text('div',''),right=text('div','');
   for(const [i,y] of [30,125,1250,12500].entries()){
    const tile=text('figure','',left);tile.append(canvas(b,y));text('figcaption',['十年','百年','千年','万年以上'][i],tile)
   }
   text('strong',b.blood+'血脉　·　'+zones[b.zone],right);
   text('p',b.mood+'　'+b.note,right);
   text('strong',b.skill+'　·　魂环技',right);text('p',b.effect,right);
   text('strong',soul+'　'+preview(b,soul),right);
   text('p','吸收时确定属性加成，魂技由魂兽决定。',right);
   const step=d=>{const rows=filtered(),i=rows.findIndex(a=>a.id===b.id);
    const next=(i+d+rows.length)%rows.length;offset=Math.floor(next/8);detail(rows[next])};
   if(filtered().length>1){p.add('‹  前一页',()=>step(-1));p.add('后一页  ›',()=>step(1))}
  }
  if(list[focus]){offset=Math.floor(filtered().indexOf(list[focus])/8);detail(list[focus])}else index()
 }
 return {list,byId,stage,draw,entry,open,affinity,identify,preview,roll,bind,summary,spiritName,valid}
})();
