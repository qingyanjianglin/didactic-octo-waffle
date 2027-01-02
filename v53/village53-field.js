  function data53(){return state.vill53??=Village53.fresh()}
  function mark53(i){
   if(!village)return result51('先回村，再从「找人」寻访接引人。');
   const [label,,x,y]=Village53.people[i];
   setMark48({r:0,label,x,y,local:'vill53'+i});
   hint49('寻访'+label+' · '+Village53.people[i][5])
  }
  function track53(i){
   const d=data53();
   return i<3&&d.step[i]===1&&!ascent.init().guild?i+3:i
  }
  function detail53(i){
   const d=data53(),where=Village53.people[i][5];
   let note=d.partner===i?'恋人':d.bond[i]>=3?'相熟':d.bond[i]?'相识':'初见';
   if(i<3)note=ascent.init().guild===i+1?'同门':['初访','找'+Village53.people[i+3][0],'回报见闻','听候回音','受邀入门'][d.step[i]];
   else if(Village53.dates[i]&&d.partner===-1)note+=d.bond[i]<3?' '+d.bond[i]+'/3':years.age()>=18?' · 可谈心':' · 成年后可谈心';
   return where+' · '+(Village53.adults[i]?Village53.adults[i]+' 岁 · ':'')+note
  }
  function posts53(grid){
   Village53.people.forEach(([name,job],i)=>{
    if([0,3,6,11].includes(i))el('div','divider35',grid,({0:'三派接引 · 亲访求师',3:'西街与渡口',6:'东田百工',11:'山道与北坡'})[i]);
    const b=btn(grid,name+' · '+job,()=>mark53(i),'row35');el('small','',b,detail53(i))
   })
  }
  function chat53(a){
   const i=a.post53,d=data53(),P=Village53.people,entry=P[i],whoName=entry[0],x=ascent.init(),v=Village53;
   const leave=['我先走了。',done],again=['再聊两句。',()=>chat53(a)],tick=day36*5+part();
   const follow=j=>{done();mark53(j)};
   if(i<3){
    const [school,intro,ask,,,,prompt,right,wrong,retry,ending]=v.stories[i];
    const visit=['我想听听'+school+'的事。',()=>voice(intro,[again,leave])];
    const partner=P[i+3][0],stage=d.step[i];
    const guild=()=>Guild52.open(ctx52(),'sect');
    if(x.guild)return voice(x.guild===i+1?'腰牌带着吗？门里又有消息了。':entry[6],[...(x.guild===i+1?[['近来门里缺人手吗？',guild]]:[]),visit,leave]);
    const choice=()=>voice(prompt,[[right,()=>{v.step(d,i,2);voice(ending,[['后来呢？',invite],leave])}],[wrong,()=>voice(retry,[['让我再想想。',choice],leave])],leave]);
    function invite(){
     if(d.step[i]===3)v.step(d,i,3);
     voice('这枚腰牌，我留给你了。可愿入我'+school+'？',[
      ['我愿拜入'+school+'。',()=>{
        const ctx=ctx52();
        if(!v.enroll(d,i,ctx.path,ctx.s.guild))return done();
        log33(whoName+'引你拜入'+school+'，领到弟子腰牌。');
        Guild52.open(ctx,'sect')
      }],['容我再想想。',done]
     ])
    }
    if(stage===4)return invite();
    if(stage===3)return voice(ending,[['后来呢？',invite],leave]);
    if(stage===2)return voice('说说你在'+partner+'那儿的见闻。',[['我去看过了。',choice],leave]);
    if(stage===1)return voice(ask,[[partner+'在哪儿？',()=>follow(i+3)],visit,leave]);
    return voice(entry[6],[visit,['您看我能学吗？',()=>voice(ask,[['交给我吧。',()=>{v.step(d,i,0);follow(i+3)}],leave])],leave])
   }
   const opts=[];
   if(i>=3&&i<=5&&d.step[i-3]===1&&!x.guild){
    const j=i-3,story=v.stories[j],name=P[j][0];
    opts.push([story[3],()=>voice(story[4],[['让我再看看。',()=>voice(story[5],[
      ['我回去告诉'+name+'。',()=>{if(v.step(d,j,1))d.bond[i]=Math.min(6,d.bond[i]+1);follow(j)}],leave
    ])],leave])])
   }
   const date=v.dates[i],age=years.age();
   if(d.partner===i&&age>=18){
    if(d.date!==tick)opts.push(['忙完了一起走走？',()=>{d.date=tick;recover48(0,0,15,15);log33(whoName+'与你相伴，恢复休息和精气。');voice(date[2],[leave])}]);
    opts.push(['我想说说我们的事。',()=>voice('你想好了？我会尊重你的决定。',[
      ['往后，我们做回朋友吧。',()=>{d.partner=-1;d.bond[i]=1;voice('好。往后各自珍重。',[leave])}],['我还是想和你在一起。',done]
    ])])
   }else if(v.eligible(d,i,age)){
    opts.push(['我心里一直有你，你呢？',()=>voice('我也喜欢你。你愿意和我结伴吗？',[
     ['我愿意。',()=>{if(v.pair(d,i,years.age()))log33('与'+whoName+'互许心意。');voice('那就说定了。',[leave])}],
     ['我还想再想想。',done]
    ])])
   }
   if(d.shift[i]!==tick)opts.push([entry[7],()=>result51(v.service(d,i,tick,{coins:state.coins,cash,count:count36,add:add36,recover:recover48}))]);
   else opts.push(['你先忙，我晚点来。',done]);
   if(date&&d.bond[i])opts.push(['今天过得怎么样？',()=>voice(date[d.bond[i]<2?0:1],[again,leave])]);
   opts.push(leave);
   voice(d.partner===i?'你来啦。今儿过得还好吗？':entry[6],opts)
  }
