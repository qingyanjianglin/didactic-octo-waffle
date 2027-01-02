"""V50 creation, eight-stat saves, and trait hooks for both battle engines and village play."""
from pathlib import Path
import subprocess, sys
root=Path(sys.argv[1])
def edit(a,b,n=1):
 global s
 assert s.count(a)==n,(a,s.count(a))
 s=s.replace(a,b)
def block(a,b,t):
 global s
 start=s.index(a);end=s.index(b,start+len(a))
 s=s[:start]+t+s[end:]
def finish(file):
 if file.endswith('.js'):subprocess.run(['node','--check'],input=s,text=True,check=True)
 (root/file).write_text(s)
s=(root/'play27.js').read_text()
# Keep original indices in old and new characters; five-stat saves never get a retroactive build.
edit("const skills=['力量','体魄','身法','悟性','魂力'];", """const skills=['力量','体魄','身法','智慧','魂力','仁德','诚信','口才'];
 const groups50=[[1,0,2,4],[3,5,6,7]];
 const pool50=i=>groups50[Number(i===3||i>=5)];
 const left50=(a,g)=>24-g.reduce((n,i)=>n+a[i],0);
 const valid50=a=>Array.isArray(a)&&(
   a.length===5?a.reduce((n,x)=>n+x,0)===30:a.length===8&&groups50.every(g=>left50(a,g)===0)
 )&&a.every(n=>Number.isInteger(n)&&n>=3&&n<=10);""")
edit("Array.isArray(b.stats)&&b.stats.length===5&&b.stats.every(n=>Number.isInteger(n)&&n>=3&&n<=10)&&b.stats.reduce((a,v)=>a+v,0)===30","valid50(b.stats)&&(b.knack<32||b.knack===undefined||b.stats.length===8&&narrative22.ready49(b.stats,b.knack))")
edit("skills.map((s,i)=>s+state.birth.stats[i]).join(' ')", "groups50.map((g,k)=>(k?'人格　':'武力　')+g.filter(i=>state.birth.stats[i]!=null).map(i=>skills[i]+state.birth.stats[i]).join(' ')).join('　')")
edit("const profiles=[[9,7,6,5,3],[4,4,6,7,9],[4,6,10,6,4],[5,6,5,8,6]];", """const profiles=[[9,7,5,5,3,6,7,6],[4,5,5,9,10,7,4,4],[4,6,10,6,4,5,4,9],[5,9,4,4,6,9,8,3]];""")
edit("const paths=['强攻','术法','游击','修行'];","const paths=['强攻','术法','游击','护卫'];")
edit("const points=d=>30-d.stats.reduce((a,v)=>a+v,0);","const points=d=>(d.stats.length===8?48:30)-d.stats.reduce((a,v)=>a+v,0);")
edit("d.stats.fill(3);d.origin48=0;","d.stats=Array(8).fill(3);d.origin48=0;\n  let filter50=1,person50=3;")
edit("const left=()=>30-d.stats.reduce((s,n)=>s+n,0);","const left=()=>points(d);")
edit("const p=characterOrigins.build({...d,stats:[6,6,6,6,6],gift:6});","const p=characterOrigins.build({...d,stats:Array(8).fill(6),gift:6,knack:0});")
edit("if(!choice47)delete p.birth.knack;","if(choice47)p.birth.knack=d.knack;else delete p.birth.knack;")
block("  const cost49=i=>","  function options49()",r"""  const cost49=i=>['攻击 +1.2%','生命 +3 · 减伤 +0.5%','普攻范围 +1.2%','冷却 −'+(d.stats[3]===5||d.stats[3]===8?'2.1':'1.2')+'%','初始魂力 +3','赠礼好感 +1','交差报酬 +1 铢','初谈好感 +1'][i];
  function allocation(){
   return '<section class="stats49 dual50">'+groups50.map((g,k)=>
     '<div class="pool50"><h3>'+(k?'人格':'武力')+'<small>余 '+left50(d.stats,g)+' / 12</small></h3>'+
     g.map(i=>{
       const n=d.stats[i];
       return '<div class="attribute50"><span><b>'+skills[i]+'</b><small>'+cost49(i)+'</small></span>'+
        btn('minus/'+i,'−',false,n<=3)+'<strong>'+n+'</strong>'+btn('plus/'+i,'＋',false,n>=10||!left50(d.stats,g))+'</div>'
     }).join('')+'</div>'
   ).join('')+'</section><div class="presets49"><small>配点</small>'+paths.map((p,i)=>btn('path/'+i,p,profiles[i].every((n,j)=>n===d.stats[j]))).join('')+btn('even','均分',d.stats.every(n=>n===6))+btn('clear','重分')+'</div>'
  }
  const pages50=['机遇 · 开局获得','实战 · 每战生效','每组各加 12 点 · 下列为每点增益','出身 · 六选一','绝活 · 按条件触发','天赋 · 属性达标时生效','武力词条','人格词条'];
  // A deliberate second click can meet a trait gate by redistributing only its own pool.
  function align50(){
   if(!choice47||active49())return;
   const [,i,min]=narrative22.gates49[d.knack-24];
   const pool=pool50(i);
   while(d.stats[i]<min){
     if(!left50(d.stats,pool)){
      const j=pool.filter(j=>j!==i).sort((a,b)=>d.stats[b]-d.stats[a])[0];
      if(d.stats[j]<=3)return;
      d.stats[j]--
     }
     d.stats[i]++
   }
  }
""")
block("   const first=page===4?16:", "  function draw(focus", r"""   const group=groups50[page-6],index=page===6?filter50:person50;
   const first=group?32+4*(groups50.flat().indexOf(index)):page===4?16:page===5?24:page*8;
   const filter=group?'<div class="filters50">'+group.map(i=>btn('filter/'+i,skills[i]+' '+d.stats[i],index===i)).join('')+'</div>':'';
   return filter+'<div class="gates49'+(group?' choices50':'')+'" role="group" aria-label="所有词条中任选一项">'+gifts.slice(first,first+(group?4:8)).map(([label,hint],i)=>{
    const k=i+first;
    return btn('gift/'+k,'<b>'+label+'</b>'+(k>=24?'<em class="'+(ready49(k)?'ok49':'')+'">'+(ready49(k)?(choice47&&d.knack===k?'已选':'可选'):'未达')+'</em>':'')+'<small>'+hint+'</small>',choice47&&d.knack===k)
   }).join('')+'</div>'
  }
""")
edit("[[2,'属性'],[3,'出身'],[4,'绝活'],[5,'天赋'],[1,'实战'],[0,'机遇']]","[[2,'属性'],[3,'出身'],[6,'武力'],[7,'人格'],[5,'天赋'],[4,'绝活'],[1,'实战'],[0,'机遇']]")
edit("['待选词条','绝活、天赋、实战、机遇中共选一项']","['待选词条','武力、人格等六类词条，共 64 项任选一项']")
edit("const goal=!picked?'选择武魂':left()?'分配 '+left()+' 点':!choice47?'选择词条':!active49()?'调整天赋':'确认开始';","""const unmet50=choice47&&!active49();
   const goal=!picked?'选择武魂':unmet50?'配点激活':left()?'分配 '+left()+' 点':!choice47?'选择词条':'确认开始';""")
edit("['机遇 · 确认开局后获得一次','实战 · 每次战斗生效','每加 1 点的基础增益','出身 · 六选一','绝活 · 满足条件时触发','天赋 · 属性达标时生效'][page]", "pages50[page]+(page===2||page===3?'':'　·　64 选 1')")
edit("+'</strong> / 15 点</b>", "+'</strong> / 24 点</b>")
edit("+'<small>开局后锁定本命武魂</small></div></div>');","+'<small>'+(picked&&unmet50?'自动调整同组点数':'开局后锁定本命武魂')+'</small></div></div>');")
edit("if(!choice47){page=4;return draw()}","if(!choice47){page=6;return draw()}")
edit("     if(!active49()){page=5;return draw()}\n","")
edit("     if(left()){page=2;return draw()}","     if(choice47&&!active49()){align50();page=2;return draw()}\n     if(left()){page=2;return draw()}")
edit("if(k==='plus'&&d.stats[v]<10&&left())","if(k==='plus'&&d.stats[v]<10&&left50(d.stats,pool50(+v)))")
edit("if(k==='tab')page=+v;", "if(k==='tab')page=+v;\n    if(k==='filter'){if(page===6)filter50=+v;else person50=+v}")
edit("k==='tab'||k==='path'||k==='clear'||k==='even'?0", "k==='tab'||k==='filter'||k==='path'||k==='clear'||k==='even'?0")
edit("['一叶知秋',2,8,'攻击 ×1.08',c=>c.power*=1.08]",r"""['一叶知秋',2,8,'攻击 ×1.08',c=>c.power*=1.08],
  // [save index, four ascending thresholds]. Snapshot effects use a callback, events
  // dispatch by stable ID even if the text is localised.
  ...[
    [1,['坚如磐石','每战首次受击伤害减半'],['百炼成钢','每次重击命中回复 5 生命'],['强筋健骨','快跑每次精力消耗从 2 降至 1'],['固本培元','打坐每息额外回复 12 生命']],
    [0,['势如破竹','目标生命 ≥70% 时伤害 +20%'],['背水一战','自身生命 ≤40% 时伤害 +32%'],['裂石穿云','重击命中伤害 +40%'],['孤注一掷','每战攻击 ×1.18，生命上限 −14',c=>{c.power*=1.18;c.hp-=14}]],
    [2,['健步如飞','探索手动行走与快跑提速 14%'],['燕掠清波','钓鱼收竿时机延长 0.6 秒'],['移形换影','精准闪避减少魂技冷却 1.2 秒'],['踏风回春','精准闪避回复 10 生命']],
    [4,['气定神闲','打坐每息额外回复 20 魂力'],['化伤为气','每次受伤回复 12 魂力'],['生生不息','每次施放本命技返还 8 魂力'],['一气呵成','每战首次本命技冷却减半']],
    [3,['慧眼识草','雨后采药每次多得 1 株月见草'],['举一反三','打坐每息战技经验从 1 增至 2'],['妙手回春','服回春散多回复 25 生命'],['精研药理','即会配药，回春散只需 1 株月见草']],
    [5,['推己及人','送乡邻偏爱的礼物，好感额外 +5'],['解囊相助','可向桑大夫捐 3 铢换 2 株药草，限一次'],['悬壶济世','雨后采药交差额外得 2 份回春散'],['惠及乡邻','乡邻交差时，其亲友好感额外 +9']],
    [6,['言出必行','完成乡邻委托，好感额外 +8'],['物归原主','归还药篓时额外得 3 份回春散'],['童叟无欺','每笔行会订单多赚 6 铢'],['一诺千金','可付 4 铢代购交差，乡邻好感 +24']],
    [7,['一见如故','初次问起乡邻心事，好感额外 +10'],['妙语连珠','每日「聊两句」好感额外 +6'],['能说会道','找桑大夫买回春散每份少付 2 铢'],['巧舌如簧','走商处每尾河鲫换 4 株月见草']]
  ].flatMap(([attr,...rows])=>rows.map(([name,note,apply],j)=>[name,attr,6+j,note,apply]))""")
edit("['力量','体魄','身法','悟性','魂力'][attr]+' ≥ '+min+' 时，'+bonus","['力量','体魄','身法','智慧','魂力','仁德','诚信','口才'][attr]+' ≥ '+min+' · '+bonus")
edit("if(gates49[mod-24]&&ready49(p.birth.stats,mod))gates49[mod-24][4](c);","if(gates49[mod-24]&&ready49(p.birth.stats,mod))gates49[mod-24][4]?.(c);")
edit("return {ready49,gifts,apply,","return {ready49,gates49,gifts,apply,")
# Arena and field battles
edit("if(type==='heavy'){\n        if(s.soul26===157)", """if(s.knack48===36&&b.hp>=.7*b.max)raw*=1.2;
      if(s.knack48===37&&s.hero.hp<=.4*s.hero.max)raw*=1.32;
      if(type==='heavy'){
        if(s.knack48===33)heal(s,s.hero,5);
        if(s.knack48===38)raw*=1.4;
        if(s.soul26===157)""")
edit("if(s.knack48===21)gain(s,15);","""if(s.knack48===21)gain(s,15);
        if(s.knack48===42)h.skill=Math.max(0,h.skill-1.2);
        if(s.knack48===43)heal(s,h,10);""")
edit("if(hero&&s.seal===13&&", """if(hero&&s.knack48===32&&!s.stone50){damage*=.5;s.stone50=true;hint(s,'坚如磐石 · 伤害减半',.85)}
    if(hero&&s.seal===13&&""")
edit("s.stats.hitsTaken++;s.stats.last=source;","if(s.knack48===45)gain(s,12);\n      s.stats.hitsTaken++;s.stats.last=source;")
edit("h.skill=s.delay;gain(s,awaken?-100:-kit.cost);s.stats.skills++;","""h.skill=s.delay*(s.knack48===47&&!s.stats.skills?.5:1);gain(s,awaken?-100:-kit.cost);
    if(s.knack48===46)gain(s,8);
    s.stats.skills++;""")
finish('play27.js')
s=(root/'blood28.js').read_text()
block("   const radar=el('div','radar46'", "   const figures=el('div','actual46'",r"""   const radar=el('div','radar46 chart50',grid);
   const labels=['力量','体魄','身法','智慧','魂力','仁德','诚信','口才'];
   for(const [title,indices] of [['武力',[1,0,2,4]],['人格',[3,5,6,7]]]){
     const group=el('div','',radar);el('strong','',group,title);
     for(const i of indices){
       const line=el('div','',group,labels[i]);el('b','',line,String(stats[i]??'—'))
     }
   }
""")
edit("   const equip=el('div','kit47',grid);","   const equip=el('div','kit47',grid);")
edit("   el('div','gear46',grid,'武器耐久 '", """   el('div','gift46',grid,stats.length===8?'赠礼好感 +'+bonus50(5)+'　·　乡邻交差 +'+bonus50(6)+' 铢　·　初谈好感 +'+bonus50(7):'沿用旧档五项属性，未分配的人格属性不计加成。');
   el('div','gear46',grid,'武器耐久 '""")
# Shared hooks resolve per current save instead of cached page or combat config.
edit("  function base48(){", """  function trait50(id){return state.birth?.knack===id&&narrative22.ready49(state.birth.stats,id)}
  function bonus50(i){return (state.birth?.stats?.[i]??3)-3}
  function base48(){""")
edit("const villageFields49={reed49:3,", "const villageFields49={aid50:1,reed49:3,")
edit("d.skill=kit.delay*b.cooldown;d.casts++;","d.skill=kit.delay*b.cooldown*(trait50(47)&&!d.casts?.5:1);d.casts++;")
edit("recover48(0,0,0,-kit.cost);","recover48(0,0,0,-kit.cost+(trait50(46)?8:0));")
edit("       d.heavy49=3;", """       d.heavy49=3;
       if(trait50(33))d.hp=Math.min(b.hp,d.hp+5);
       if(trait50(38))dmg*=1.4;""")
edit("    d.damage=Math.round(dmg*b.power);", """    if(trait50(36)&&d.foe>=.7*d.top)dmg*=1.2;
    if(trait50(37)&&d.hp<=.4*b.hp)dmg*=1.32;
    d.damage=Math.round(dmg*b.power);""")
edit("d.steps++;recover48(0,0,0,d.gift==='踏雪无痕'?20:5);","""if(trait50(42))d.skill=Math.max(0,d.skill-1.2);
            if(trait50(43))d.hp=Math.min(b.hp,d.hp+10);
            d.steps++;recover48(0,0,0,d.gift==='踏雪无痕'?20:5);""")
edit("const lost=Math.round((a.i===4?32:26)*(1-b.defense));","""const lost=Math.round((a.i===4?32:26)*(1-b.defense)*(!d.took&&trait50(32)?.5:1));
            if(trait50(45))recover48(0,0,0,12);""")
edit("const sp=(duel49?.65:1)*(legs48()?.86:1)", "const sp=(duel49?.65:!target&&trait50(40)?1.14:1)*(legs48()?.86:1)")
edit("if(!m.stride48)recover48(0,-1,m.pace33===2?-2:-1)", "if(!m.stride48)recover48(0,-1,m.pace33===2&&!trait50(34)?-2:-1)")
edit("period=(fast?.97:1.49)+(m.rod48?.5:0);","period=(fast?.97:1.49)+(m.rod48?.5:0)+(trait50(41)?.6:0);")
edit("+(m.rod48?'　看漂 +0.5 秒':'');", "+(m.rod48?'　看漂 +0.5 秒':'')+(trait50(41)?'　燕掠清波 +0.6 秒':'');")
edit("r.gained+=xp49(1);recover48(4,-2,8,10);", "r.gained+=xp49(trait50(49)?2:1);recover48(trait50(35)?16:4,-2,8,trait50(44)?30:10);")
edit("'每息 3 秒，消耗 2 饱食，获得 1 点战技经验。三息一周天。'", "'每息 3 秒 · 饱食 −2 · 战技经验 +'+(trait50(49)?2:1)+' · 生命 +'+(trait50(35)?16:4)+' · 魂力 +'+(trait50(44)?30:10)+'　每三息提升修为。'")
edit("const know=gift48()==='药炉余温'||m.rainQuest48===2;","const know=gift48()==='药炉余温'||trait50(51)||m.rainQuest48===2,need50=trait50(51)?1:2,heal50=trait50(50)?70:45;")
edit("Math.min(45,m.wound48)", "Math.min(heal50,m.wound48)")
edit("m.wound48?'生命恢复 45':'生命已满'", "m.wound48?'生命恢复 '+heal50:'生命已满'")
edit("!know||count36(2)<2||m.powder48>=99", "!know||count36(2)<need50||m.powder48>=99",2)
edit("add36('i2',-2);m.powder48=", "add36('i2',-need50);m.powder48=")
edit("know?'月见草 2 株 → 回春散 1 份':'选药炉余温或完成雨后采药学会'", "know?'月见草 '+need50+' 株可配一份':'雨后采药、药炉余温或精研药理可习得'")
edit("const n=good48()?2:1;", "const n=(good48()?2:1)+(trait50(54)?2:0);")
edit("(good48()?'和一株紫露草，获回春散 ×2。':'，获回春散 ×1。')", "(good48()?'和一株紫露草':'')+'，获回春散 ×'+((good48()?2:1)+(trait50(54)?2:0))+'。'")
edit("m.herbs48=(m.herbs48||0)|bit;recover48", """const extra50=trait50(48)&&count36(2)<99;
            if(extra50){add36('i2',1);hint49('慧眼识草 · 月见草 +1')}
            m.herbs48=(m.herbs48||0)|bit;recover48""")
edit("if((m.powder48||0)>=99)return voice('腾个地方，我给你带上一包药。');","const amount50=trait50(57)?4:1;if((m.powder48||0)+amount50>99)return voice('先腾出 '+amount50+' 份药的位置。');")
edit("cash(8);m.powder48=(m.powder48||0)+1;log33('河里来的药篓 · 得到回春散 ×1，八铢。');","cash(8);m.powder48=(m.powder48||0)+amount50;log33('河里来的药篓 · 得到回春散 ×'+amount50+'，八铢。');")
edit("+' 这包回春散和八铢你收着。'", "+' 这 '+amount50+' 包回春散和八铢你收着。'")
edit("        opts.push(['买月见草 · 2 铢',()=>{","""        const price50=trait50(62)?3:5;
        if(trait50(53)&&!m.aid50)opts.push(['解囊相助 · 捐 3 铢',()=>{
          if(m.aid50||state.coins<3||count36(2)>97)return voice('留两个空位，带三铢就够了。');
          cash(-3);add36('i2',2);m.aid50=1;log33('解囊相助 · 捐了三铢药钱，得到两株月见草。');
          voice('我替小满谢你。山路远，这两株月见草你带在身上。')
        }]);
        opts.push(['买月见草 · 2 铢',()=>{""")
edit("voice('药材收好。两株能配一份回春散。'", "voice(trait50(51)?'你熟悉药性，一株就够了。':'药材收好。两株能配一份回春散。'")
edit("['买回春散 · 5 铢',()=>{","['买回春散 · '+price50+' 铢',()=>{")
edit("if(state.coins<5||m.powder48>=99)return voice('五铢一份，药囊别装得太满。');","if(state.coins<price50||m.powder48>=99)return voice(price50+' 铢一份，药囊别装得太满。');")
edit("cash(-5);m.powder48=(m.powder48||0)+1;voice('拿好，受伤时可回四十五点生命。'", "cash(-price50);m.powder48=(m.powder48||0)+1;voice((trait50(62)?'好啦，看你这么会讲价，就算三铢。':'拿好。')+'受伤时可回 '+(trait50(50)?70:45)+' 点生命。'")
edit("['一尾河鲫换两株月见草',exchange(1,2,2)]","[trait50(63)?'一尾河鲫换四株月见草':'一尾河鲫换两株月见草',exchange(1,2,trait50(63)?4:2)]")
# Personality stat gains are additive to event-specific perks. Existing relation 100 and item 99 caps remain.
edit("const [i,n,pay,owner]=jobs[get36('orders')%jobs.length];","const [i,n,basePay50,owner]=jobs[get36('orders')%jobs.length],pay=basePay50+(trait50(58)?6:0);")
edit("markTalk49(again?'bond49x':'chat49',i);change37(i,again?4:2);","""const gain50=again?4:2+bonus50(7)+(trait50(60)?10:0);
       markTalk49(again?'bond49x':'chat49',i);change37(i,gain50);
       if(!again&&gain50>2)hint49((trait50(60)?'一见如故':'初谈')+' · '+call49(i)+'好感 +'+gain50);""")
edit("    if(!job)p.add(title,()=>tell(ask,", """    const pay50=(i===6?8:6)+bonus50(6),friend50=trait50(56)?8:0;
    const settle50=(f,pay=pay50)=>{
      m[key]=2;change37(i,f+friend50,true);cash(pay);
      if(trait50(55))change37(j,9);
      addLog('乡邻委托 · '+n+'好感 +'+(f+friend50)+'　银铢 +'+pay+(trait50(55)?'　'+link+'好感额外 +9':''));
    };
    if(job===1&&trait50(59))p.add('一诺千金 · 托人代购',()=>{
      if(m[key]!==1||state.coins<4)return note36('先备好四铢。',show);
      cash(-4);settle50(24);save();tell('跑腿的已经把东西送来了。说到做到，够朋友！')
    },'花 4 铢，报酬 '+pay50+' 铢，好感 +24');
    if(!job)p.add(title,()=>tell(ask,""")
edit("+(i===6?8:6)+' 铢'", "+pay50+' 铢'",2)
edit("m[key]=2;add36('i'+k,-1);cash(i===6?8:6);change37(i,26,true);","add36('i'+k,-1);settle50(26);")
edit("m[key]=2;change37(i,23,true);cash(i===6?8:6);", "settle50(23);",2)
edit("m[key]=2;change37(i,21,true);cash(4);", "settle50(21,4+bonus50(6));")
edit("'用之前做过的事抵，不耗材料，得 4 铢'", "'用之前做过的事抵，不耗材料，得 '+(4+bonus50(6))+' 铢'")
edit("+'　帮忙 +26'", "+'　帮忙 +'+(26+friend50)")
edit("m[stamp]=day;change37(i,4);", "m[stamp]=day;change37(i,trait50(61)?10:4);")
edit("},'每天一次 +4');","},trait50(61)?'妙语连珠 · 每天一次 +10':'每天一次 +4');")
edit("d=Math.max(1,Math.floor((r===g?14:r===k?7:3)/(1+rep)));","d=Math.max(1,Math.floor((r===g?14:r===k?7:3)/(1+rep)))+bonus50(5)+(r===g&&trait50(52)?5:0);")
finish('blood28.js')
s=(root/'index.html').read_text()
edit("/* Character folio */", """/* V50 two independent stat pools and trait filters */
#overlay .creator49 .tabs49 button{padding-inline:.1em;font-size:.94em;white-space:nowrap}
#overlay .creator49 .dual50{grid-template-columns:1fr 1fr;grid-template-rows:1fr;gap:1.65cqw;min-height:152px}
#overlay .dual50>.pool50{display:grid;height:100%;grid-template-columns:1fr;grid-template-rows:.65fr repeat(4,1fr)}
#overlay .dual50 .pool50 h3{display:flex;align-items:center;justify-content:space-between;font:700 1em var(--type);color:#ffd28b;margin:0}
#overlay .dual50 .pool50:nth-child(2) h3{color:#a4dfc4}
#overlay .dual50 .pool50 h3 small{font-weight:500}
#overlay .dual50 .attribute50{display:grid;grid-template-columns:minmax(0,1fr) 17% 14% 17%;align-items:center;border-top:1px solid #cfb98439;height:100%}
#overlay .dual50 .attribute50 span{display:block;padding:0}
#overlay .dual50 .attribute50 b{font:700 1em/1.1 var(--type)}
#overlay .dual50 .attribute50 span small{display:block;line-height:1.21;font-size:clamp(10px,1.29cqw,16px)}
#overlay .dual50 .attribute50 button{font-size:1.15em;min-height:25px;height:80%;padding:0}
@container(max-height:480px){
 #overlay .creator49 .dual50{height:calc(100% - 31px);min-height:122px}
 #overlay .creator49 .dual50>.pool50{grid-template-rows:18px repeat(4,minmax(25px,1fr))}
 #overlay .creator49 .dual50 .attribute50 b{display:block;font-size:.93em;line-height:1.03}
 #overlay .creator49 .dual50 .attribute50 span small{font-size:10px;line-height:1.08}
 #overlay .creator49 .dual50+.presets49{height:30px}
}
#overlay .filters50{display:flex;gap:.45em;height:18%;min-height:30px;margin-bottom:1.2cqh}
#overlay .filters50 button{flex:1;background:#18302c;color:#ffe4ad;border:1px solid #d5bd7c77}
#overlay .creator49 .gates49.choices50{min-height:78%;grid-template-rows:repeat(2,minmax(60px,1fr))}
#overlay .gates49.choices50 small{margin-top:.45em;line-height:1.34}
.world32 .profile46 .chart50{display:grid;grid-template-columns:repeat(2,1fr);gap:.93em;padding:0 .4em}
.world32 .profile46 .chart50 strong{color:#f7c876}
.world32 .profile46 .chart50>div+div strong{color:#8cd7bd}
.world32 .profile46 .chart50>div>div{display:flex;justify-content:space-between;align-items:center;border-top:1px solid #cfb98442;padding:.28em 0;white-space:nowrap}
.world32 .profile46 .chart50 b{color:#ffeac5}
@container(max-width:675px){#overlay .creator49 .tabs49 button{font-size:11px}#overlay .dual50 .attribute50 span small{font-size:9px;white-space:normal}}
/* Character folio */""")
finish('index.html')
