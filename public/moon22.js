'use strict';
// Optional adventure. All irreversible choices use persisted stages; dialogue is freely replayable.
const moonPath22=(()=>{
 const prize=['','铜铃 · 开场魂力 +10','灯绳 · 减伤 3.5%','月牙石 · 魂技冷却缩短 4%'];
 const endings=['','路灯一盏','未敲响的钟','回家的渡船'];
 const legends=[
  ['浸水的账簿','你从水里捞起半本账。写着孩子名字的那一页，还温热着。'],
  ['余烬里的名册','火灭了六年，纸角还能烫疼人。排在最后的孩子叫阿荇。'],
  ['冻住的铃','冰下有一小团光。你凿开细缝，听见风雪里有人喊换哨。'],
  ['第七封信','寄件人写着云麓书院。收信人那一栏的墨迹，和你小时候一样歪。']
 ];
 function open(back=explore){
  const p=state;if(!p)return;
  const d=bridge22.moon();
  const art='fox22.webp',f=['village','hall','star','sky'].indexOf(p.birth?.faction);
  const again=()=>open(back);
  function commit(msg){if(msg)addLog('月照雷池 · '+msg);writeCheckpoint()}
  function scene(name,lines,buttons,bg=art){
   encounter.show(name,lines,buttons,{place:'月照雷池',image:bg});
   const el=overlay.querySelector('.talk15');if(el)el.classList.add('foxScene22');
  }
  const ask=(name,t,opts)=>scene(name,[['',t]],[...opts,['稍后再来',back]]);
  const ready=years.age()>=12&&p.ring;
  if(!ready){
   scene('半夜的铃声',[['','门槛外有四枚沾泥的爪印。一只白狐坐在渡口，尾巴尖朝桥那边指了指。'],['纪师','那一头是雷池。等你满十二岁、有了首环，才接得住它交给你的东西。']],[['回去上课',years.school],['回去',back]]);
   return
  }
  if(!bridge22.live())return ask('池中倒影','这里需要实时闪避。可以在设置里把战斗方式切到即时。',[['游玩设置',()=>bridge22.menu(again)]]);
  function trial(where,hard=false){
   if(p!==state||d.step!==where||bridge22.playing())return;
   const gate=where===1,run=where===5,water=d.path===2;
   const bonus=d.favor;
   const conf=gate?{
    bossName:water?'漩涡里的水影':'拦路的巡灯偶',field:water?'crossing':'forest',kind:'elite',count:water?1:2,
    foeModel:10,beast:water?4:-1,variant:water?'surge':'shield',threat:water?1.12:.8,obstacles:!water,
    title:water?'逆水寻铃':'林间的两道影子'
   }:{
    bossName:'霜灯灵狐',kind:'boss',field:'gorge',beast:-2,variant:'mirror',
    title:run?'月下重逢':'雾中辨影',count:hard?3:1,enemyNames:['霜灯灵狐','水中影','镜中影'],
    obstacles:hard,threat:hard?1.3+Math.min(.48,d.clears*.06):1.15-.07*bonus,
    limit:hard?105:180
   };
   conf.seed=(p.day*331+d.attempts*937+where*109+1)>>>0;
   if(!run)d.attempts++;
   bridge22.run(conf,r=>{
    if(state!==p||d.step!==where)return;
    if(r.outcome==='exit')return again();
    if(r.outcome!=='won'){
      if(!run)years.injury();
      commit('退回岸上。');
      return ask('退潮之前',gate?'离开红圈，等对方低头后再还手。':'灵狐冲锋前会停一下。贴着红线往侧面走，别顺着桥跑。',[
       ['再试一次',()=>trial(where,hard)],['换战技',()=>build22.open(again)]
      ])
    }
    if(gate){
      d.step=2;commit('在'+(water?'水下':'林间')+'找到了铜铃。');return again()
    }
    const t=Math.ceil(r.elapsed*10);
    if(!hard&&(!d.best||t<d.best))d.best=t;
    d.clears++;
    if(run){
     const reward=d.day!==p.day;
     if(reward){d.day=p.day;p.front.essence+=hard?4:2}
     commit((hard?'三影':'独影')+' · '+(t/10).toFixed(1)+'秒');
     return scene('潮声又起',[['','白狐用爪尖轻轻碰了碰你。'+(reward?'捎来 '+(hard?4:2)+' 枚灵髓。':'今天的礼物已经收过了。')]],[['回到岸上',again],['离开雷池',back]])
    }
    d.step=4;commit('你驱散了压在灵狐身上的影子。');return again()
   })
  }
  function begin(k){
    if(d.step!==0)return;
    d.path=k;d.step=1;
    if(k===2&&p.ring==='deer'||k===1&&p.ring==='cat')d.favor++;
    commit(k===1?'循着湿脚印进林。':'沿河寻找断掉的铃绳。');again()
  }
  function resolve(k){
    if(d.step!==4)return;
    d.step=5;d.keepsake=d.choice=k;
    p.rep[['','port','wild','school'][k]]+=2;
    p.rank++;p.front.essence+=3;
    if(k===3){p.renown+=2;meet('yin');p.bond.yin=Math.min(4,affinity('yin')+1)}
    commit(endings[k]+' · '+prize[k]);
    scene(endings[k],[['',[
      '','你把铃挂在渡口。每当雾起，最后一班船都会等到铃声停下。','你取下钟里的铁舌。月光下，白狐领着一窝小家伙穿过桥洞。','你把小船还给孩子们。殷渡坐在船头，一遍一遍教他们怎么握桨。'
    ][k]],['',prize[k]+'。已随身佩戴。修炼点 +1，灵髓 +3。']],[['看看雷池',again],['带它回去',back]],'cover22.webp')
  }
  switch(d.step){
   case 0:{
    const [name,desc]=legends[Math.max(0,f)];
    return scene(name,[['',desc],['','白狐衔着一只纸船上岸。船上有血红的爪印，船尾拴着半截断绳。'],['me','铃不见了。你想让我跟你走？']],[
     ['追进金叶林 · 两尊巡灯偶',()=>begin(1),false,p.ring==='cat'?'影步能辨清足印':'提防盾手'],
     ['沿水下行 · 一道急流',()=>begin(2),false,p.ring==='deer'?'回春印护住了船纸':'避开潮涌'],
     ['明天再看',back]
    ])
   }
   case 1:return ask('掉进雾里的声音',d.path===1?'林间两尊木偶把铜铃踩在脚下。它们守的是桥，怎么会在这里？':'纸船绕着漩涡打转。每沉下去一次，水面就多一个孩子的倒影。',[
    ['夺回铜铃',()=>trial(1)],['整理战技',()=>build22.open(again)]
   ]);
   case 2:return cipher(d,()=>{
     d.step=3;commit('你听懂了渡口的暗号。');again()
   },back);
   case 3:{
    return scene('它从未离开',[['','铃在响。身后那些脚印，原来全是从桥上跑回来的。'],['','雷池映着六年前的洪水。灵狐一次次跑回去找人，直到自己的影子也被留在水里。'],['me','我来拦住影子。你只管把他们带回来。']],[
     ['迎战灵狐的倒影',()=>trial(3),false,d.favor?'认出了你的气息 · 倒影减弱':'观察分身'],
     ['调整队伍',()=>build22.open(again)],['暂时离开',back]
    ])
   }
   case 4:return scene('铃还给谁',[['','最后一个孩子踏上河岸。旧钟下，白狐把铃放进你掌心。'],['摆渡人','还把它挂回去吗？从前这只铃一响，整村人就知道要来渡口接人。']],[
    ['挂在渡口 · 开场魂力 +10',()=>resolve(1)],['还给白狐 · 减伤 3.5%',()=>resolve(2)],
    ['留给夜校的船 · 冷却缩短 4%',()=>resolve(3),false,d.favor>=1||p.explore22?.ending?'你读懂了纸船上的记号':'需先完成河灯手记或辨认足迹']
   ].map((v,i)=>{if(i===2)v[2]=!d.favor&&!p.explore22?.ending;return v}).concat([['等一下再决定',back]]));
   case 5:return ask(endings[d.choice],prize[d.keepsake]+'。独影最佳 '+(d.best/10).toFixed(1)+' 秒。每天首次重逢可得灵髓。',[
    ['独影 · 计时挑战',()=>trial(5)],['三影 · 进阶挑战',()=>trial(5,true)],['更换战技',()=>build22.open(again)]
   ])
  }
 }
 function cipher(d,solved,back){
   mode='dialog';syncMode();overlay.hidden=false;
   const root=document.createElement('div');root.className='moonCipher22';
   root.innerHTML='<div><small>月照雷池 · 旧渡口</small><h2>灯船上的暗号</h2><p></p><section></section><output aria-live="polite"></output><footer><button>离开</button><button>重置</button></footer></div>';
   overlay.replaceChildren(root);
   const order=d.path===1?[0,1,2,0]:[1,0,2,1],names=['桥','灯','月'];
   const q=k=>root.querySelector(k);
   q('p').textContent=d.path===1?'过桥，点灯，等月升，再回桥头。依次轻按纸船上的图案。':'第一盏灯在桥边。等月升，再点一盏灯。按线索的顺序轻触。';
   let answer=[],tries=0;
   const show=()=>q('output').textContent=order.map((k,i)=>answer[i]===undefined?(tries>=2?names[k]:'◇'):names[k]).join('  ·  ');
   for(const i of [2,0,1]){
     const b=document.createElement('button');b.innerHTML='<i></i>'+names[i];b.dataset.ink=i;
     b.onclick=()=>{
       if(!root.isConnected||answer.length===4)return;
       if(order[answer.length]!==i){
          if(!d.missed){d.missed=true;writeCheckpoint()}
          tries++;answer=[];show();q('output').textContent=(tries>=2?'提示　':'水纹散了　')+q('output').textContent;gameSound.effect('step');return
       }
       answer.push(i);gameSound.effect('find');show();
       if(answer.length===4){if(!d.missed)d.favor++;solved()}
     };
     q('section').append(b)
   }
   const [leave,reset]=root.querySelectorAll('footer button');
   leave.onclick=back;reset.onclick=()=>{answer=[];show()};show();
 }
 return {open}
})();
