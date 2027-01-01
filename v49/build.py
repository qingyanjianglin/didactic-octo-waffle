"""Build V49 strictly from the existing public V48.3 release."""
from pathlib import Path
import re,sys,hashlib,json,subprocess
root=Path(sys.argv[1])
files=['index.html','weather45.js','ring29.js','blood28.js','play27.js']
sep='\n/* ============= PART 49 ============== */\n'
s=sep.join((root/f).read_text() for f in files)
assets={}
assets['sheet49.js']=r''' if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.defaultPrevented||e.isComposing||e.repeat||overlay.hidden||overlay.querySelector('.rename18'))return;
  const back=overlay.querySelector(':scope > .atlas49 button[data-act=back],:scope > .creator49 button[data-act=back],:scope > .arts49 button[data-b22=back]');
  if(back){
   e.preventDefault();e.stopPropagation();
   const search=overlay.querySelector('.atlas49 input');
   if(search?.value){search.value='';search.oninput();return}
   back.click()
  }
 });
 function tactic49(m,style){
  const {kit}=skill48(m,style),a=action22.styles;
  const line=kit===a.break?'迎击非霸体蓄力，突进打断并眩晕 1.45 秒。':
    kit===a.shadow?'先普攻挂印，最多三枚。趁收招绕背引爆。':
    kit===a.guard?'镜盾持续 2.75 秒，前 1.73 秒可反弹一次。':
    kit===a.ranged?'直线远击，避开掩体。退到敌人近战范围外起手。':
    kit===a.heal?'全队回复 18% 生命。独行且施法前生命达九成，4 秒内四次普攻增伤 60%。':
    '束缚目标周围 1.7 丈内的敌人，减速 3.6 秒。';
  return line+([156,157,158].includes(m.index)&&(style===undefined||kit===skill48(m).kit)?skill48(m,style).note+'。':'')
 }
 function range49(m,c,style){
  const {kit,pat}=skill48(m,style);
  const row=(title,n)=>'<div><span>'+title+'</span><i style="--len:'+Math.min(100,n/5)+'%"></i><b>'+(n/100).toFixed(2)+' 丈</b></div>';
  return '<section class="range49">'+row('普攻',kit.range*c.reach*(pat.reach||1))+row(kit===action22.styles.heal?'伤敌':'魂技',kit.reach)+'<small>耗魂 '+kit.cost+'　·　冷却 '+(kit.delay*c.cooldown).toFixed(2)+' 秒</small></section>'
 }
/*CREATOR*/
  let before49=null;
  const ready49=i=>narrative22.ready49(d.stats,i);
  const active49=()=>choice47&&ready49(d.knack);
  function figures49(c,m){
   const {kit,pat}=skill48(m);
   return [c.hp,c.energy,+(100*c.power).toFixed(1),+(100*c.defense).toFixed(1),+(kit.range*c.reach*(pat.reach||1)/100).toFixed(2),+(kit.delay*c.cooldown).toFixed(2)]
  }
  function results49(f,prev){
   return ['生命上限','初始魂力','攻击倍率','减伤','普攻距离','技能冷却'].map((label,i)=>{
    const n=f[i],delta=prev?+(n-prev[i]).toFixed(2):0;
    const unit=['','','%','%','丈','秒'][i];
    const good=i===5?delta<0:delta>0;
    return '<div><span>'+label+'</span><strong>'+n+unit+'</strong>'+(delta?'<em class="'+(good?'up49':'down49')+'">'+(delta>0?'+':'')+delta+'</em>':'')+'</div>'
   }).join('')
  }
  const cost49=i=>['攻击倍率 +1.2%','生命 +3 · 减伤 +0.5%','普攻范围 +1.2%','冷却 −'+(d.stats[3]===5||d.stats[3]===8?'2.1':'1.2')+'%','初始魂力 +3'][i];
  function allocation(){
   return '<section class="stats49">'+skills.map((label,i)=>{
    const n=d.stats[i];
    return '<div><b>'+label+'</b><span><small>'+cost49(i)+'</small><i style="--stage:'+n+'"></i></span>'+
     btn('minus/'+i,'−',false,n<=3)+'<strong>'+n+'</strong>'+btn('plus/'+i,'＋',false,n>=10||!left())+'</div>'
   }).join('')+'</section><div class="presets49"><small>配点</small>'+paths.map((p,i)=>btn('path/'+i,p,profiles[i].every((n,j)=>n===d.stats[j]))).join('')+btn('even','均分',d.stats.every(n=>n===6))+btn('clear','重分')+'</div>'
  }
  function options49(){
   if(page===2)return allocation();
   if(page===3)return '<div class="gates49 origins49" role="group" aria-label="选择出身">'+origins48.map(([label,gain,voice],i)=>btn('origin/'+i,'<b>'+label+'</b><strong>'+gain+'</strong><small>'+voice+'</small>',d.origin48===i)).join('')+'</div>';
   const first=page===4?16:page===5?24:page*8;
   return '<div class="gates49" role="group" aria-label="所有词条中任选一项">'+gifts.slice(first,first+8).map(([label,hint],i)=>{
    const k=i+first;
    return btn('gift/'+k,'<b>'+label+'</b>'+(page===5?'<em class="'+(ready49(k)?'ok49':'')+'">'+(ready49(k)?(choice47&&d.knack===k?'已生效':'可选'):'未达')+'</em>':'')+'<small>'+hint+'</small>',choice47&&d.knack===k)
   }).join('')+'</div>'
  }
  function draw(focus,offset=0){
   const restoreFocus=!!document.activeElement?.closest?.('.creator49 button:focus-visible');
   const m=myths.byId[d.spirit],school=['强攻','敏攻','守御','远攻','辅助','控制'][build22.school(m)],c=snapshot();
   const {pat,kit,cost,note}=skill48(m),f=figures49(c,m);
   const ages=[6,7,8,9,10,11].map(n=>btn('age/'+n,n+'岁',age===n)).join('');
   const looks=[0,1,2,3].map(i=>btn('look/'+i,'<img src="ink-'+i+'.webp" alt="形象'+(i+1)+'">',d.look===i)).join('');
   const tabs=[[2,'属性'],[3,'出身'],[4,'绝活'],[5,'天赋'],[1,'实战'],[0,'机遇']].map(([i,v])=>btn('tab/'+i,v,page===i)).join('');
   const family=origin48(d);
   const effect=choice47?gifts[d.knack]:['待选词条','绝活、天赋、实战、机遇中共选一项'];
   const goal=!picked?'选择武魂':left()?'分配 '+left()+' 点':!choice47?'选择词条':!active49()?'调整天赋':'确认开始';
   const node=mount(
    '<div class="ribbon49">'+btn('back','‹ 返回首页')+'<h2>创建角色</h2><div class="looks49">'+looks+btn('name','<b>'+name(d)+'</b> <small>改名</small>')+'</div><div class="ages49" aria-label="开局年龄">'+ages+'</div></div>'+
    '<div class="paper49">'+btn('book',
     '<span class="folio49">'+(picked?'本命武魂':'初见武魂')+'　/　'+school+'</span>'+
     '<span class="etch49">'+wood30.svg(m)+'<em>'+groups[category(m)]+'</em></span><strong>'+m.name+'</strong><b>'+m.skill+' · '+pat.effectLabel+'</b>'+
     '<span class="meta49">'+cost+' · '+f[5]+' 秒</span><span class="guide49">'+tactic49(m)+'</span>'+
     '<span class="pick49">'+(picked?'重新挑选':'翻阅武魂谱')+'　›</span>')+'</div>'+
    '<div class="draft49"><div class="tabs49">'+tabs+'</div><div class="caption49"><span>'+['机遇 · 确认开局后获得一次','实战 · 每次战斗生效','每加 1 点的基础增益','出身 · 六选一','绝活 · 满足条件时触发','天赋 · 属性达标时生效'][page]+'</span><b>剩余 <strong>'+left()+'</strong> / 15 点</b></div>'+
    '<div class="scroll49">'+options49()+'</div></div>'+
    '<div class="results49" aria-live="polite" title="普攻距离倍率上限 130%，初始魂力上限 100，冷却耗时最低 70%。"><b>单人试招</b><div>'+results49(f,before49)+'</div></div>'+
    '<div class="end49"><div><b>'+family[0]+'</b><span>'+family[1]+'</span></div><div><b>'+effect[0]+'</b><span>'+effect[1]+'</span></div><div>'+btn('start',goal+'　›')+'<small>开局后锁定本命武魂</small></div></div>');
   node.classList.add('creator49');
   const actual=node.querySelector('.results49'),result=actual.lastElementChild,marker=actual.firstElementChild;
   node.querySelector('.scroll49').scrollTop=offset;
   for(const e of node.querySelectorAll('.stats49 button')){
    const [a,i]=e.dataset.act.split('/');
    e.setAttribute('aria-label',skills[i]+(a==='plus'?'加点':'减点'))
   }
   if(focus&&typeof focus==='string'){
    const b=node.querySelector('[data-act="'+focus+'"]');
    if(b&&!b.disabled&&restoreFocus)b.focus({preventScroll:true})
   }
   node.onpointerover=e=>{
    const b=e.target.closest('button[data-act]');
    if(!b||b.disabled||b.contains(e.relatedTarget)||e.pointerType!=='mouse')return;
    const [k,v]=b.dataset.act.split('/');
    if(!['plus','minus','path','gift','origin','even','clear'].includes(k)||b.classList.contains('selected'))return;
    const save={...d,stats:d.stats.slice()},chosen=choice47;
    try{
     if(k==='path')d.stats=profiles[v].slice();
     if(k==='plus')d.stats[v]++;
     if(k==='minus')d.stats[v]--;
     if(k==='even')d.stats.fill(6);
     if(k==='clear')d.stats.fill(3);
     if(k==='gift'){d.knack=+v;choice47=true}
     if(k==='origin')d.origin48=+v;
     result.innerHTML=results49(figures49(snapshot(),m),f);
     marker.textContent='悬停预览'
    }finally{Object.assign(d,save);choice47=chosen}
   };
   node.onpointerout=e=>{
    const b=e.target.closest('button[data-act]');
    if(!b||b.contains(e.relatedTarget)||marker.textContent!=='悬停预览')return;
    result.innerHTML=results49(f,before49);marker.textContent='单人试招'
   };
'''
assets['sheet49.css']=r'''/* Character folio */
#overlay .creator49 {
 display:grid; grid-template-columns:35% minmax(0,1fr);
 grid-template-rows:12% minmax(0,1fr) 13% 15%; gap:0;
 padding:max(3px,env(safe-area-inset-top)) max(2%,env(safe-area-inset-right)) max(3px,env(safe-area-inset-bottom)) max(2%,env(safe-area-inset-left));
 background:linear-gradient(110deg,#112622ea,#192e2bfa 64%,#11201ef1),url('village35.webp') center/cover;color:#f5e3bd;
 text-shadow:none;text-align:left;font-variant-numeric:tabular-nums;letter-spacing:0;
}
#overlay .creator49>*{min-width:0;min-height:0;font:500 clamp(13px,min(1.82cqw,3.8cqh),21px)/1.32 system-ui,"Microsoft Yahei",sans-serif}
#overlay .creator49 button{background:transparent;color:inherit;font:inherit;letter-spacing:0;padding:0 .38em;min-height:0;margin:0;border:1px solid transparent;border-radius:1px;box-shadow:none;text-shadow:none;cursor:pointer;touch-action:manipulation}
#overlay .creator49 button:disabled{opacity:.35;cursor:auto}
#overlay .creator49 button:focus-visible,#overlay .atlas49 button:focus-visible{outline:2px solid #d5994d;outline-offset:-3px}
#overlay .creator49 .selected{color:#fbe7c3;background:#77382d;border-color:#dbb17a}
#overlay .creator49 small{font-size:max(11px,.82em);line-height:1.3}
#overlay .creator49 .ribbon49,.looks49,.ages49{grid-column:1/-1;display:flex;align-items:center;gap:.45cqw;white-space:nowrap}
#overlay .creator49 .ribbon49 h2{font:700 1.33em var(--type);letter-spacing:.2em;color:#f6ce91;margin:0 auto 0 1.8cqw}
#overlay .ribbon49 button{height:100%;padding:.2em .43em}
#overlay .ribbon49 button[data-act=back]{border-right:1px solid #cfa35f66;height:50%;padding-right:1em}
#overlay .creator49 .looks49{height:100%}
#overlay .looks49 button:not(:last-child){padding:0;display:grid;place-items:center;background:none;border:0}
#overlay .looks49 img{border-radius:50%;width:min(8.9cqh,4.9cqw);height:min(8.9cqh,4.9cqw);object-fit:cover;background:#14211e;border:1px solid #f9db9880}
#overlay .looks49 .selected img{border:2px solid #ffde94;background:#bb8b4c}
#overlay .looks49 small{color:#ccb381}
#overlay .creator49 .ages49{gap:.12cqw;font-size:.89em;margin-left:2cqw;height:72%}
#overlay .creator49 .paper49{--paper30:#f0e4c7;--clay30:#9c3a29;background:radial-gradient(circle at 50% 31%,#fff8df,#e9d8b4 79%),#eadabd;color:#203a33;border:1px solid #dfcda3;box-shadow:inset 0 0 0 3px #f6ebcd,inset 0 0 0 4px #9a793b75,inset -10px 0 25px -18px #3c270b}
#overlay .paper49 button{width:100%;height:100%;padding:1.8cqh 1.1cqw;display:flex;align-items:center;flex-direction:column;gap:.57cqh;overflow:auto;touch-action:pan-y}
#overlay .paper49 button>*{flex:none}
#overlay .paper49 .folio49{font:700 .9em var(--type);letter-spacing:.24em;color:#825333}
#overlay .paper49 .etch49{flex:1;min-height:10cqh;position:relative;width:90%;background:radial-gradient(circle closest-side,#dab77540,transparent)}
#overlay .paper49 svg{position:absolute;height:100%;width:100%;inset:0}
#overlay .etch49 em{font:700 .79em var(--type);position:absolute;bottom:1%;right:5%;writing-mode:vertical-rl;letter-spacing:.15em;color:#9c3a29;border:1.5px solid;padding:.29em .16em;transform:rotate(-6deg)}
#overlay .paper49 strong{font:800 clamp(18px,min(3.25cqw,6.6cqh),43px)/1.12 var(--type);letter-spacing:.1em}
#overlay .paper49 b{font:700 1em/1.2 var(--type);color:#933e29}
#overlay .paper49 .guide49,#overlay .paper49 .meta49{font-size:max(11px,.84em);line-height:1.3}
#overlay .paper49 .guide49{color:#6d563d}
#overlay .paper49 .pick49{font-weight:700;letter-spacing:.1em;color:#ffedc9;background:#203f36;padding:.28em 1.4em;margin-top:.55cqh}
#overlay .creator49 .draft49{background:#1f3934cf;border-block:1px solid #d7b77f7a;padding:0 1.8cqw 1.2cqh;display:grid;grid-template-rows:17% 13% minmax(0,1fr)}
#overlay .tabs49,#overlay .presets49,#overlay .caption49{display:flex;align-items:stretch}
#overlay .tabs49{border-bottom:1px solid #bba17060}
#overlay .tabs49 button{flex:1;font:700 1.06em var(--type);color:#d9c19d;letter-spacing:.06em}
#overlay .tabs49 button:nth-child(3){margin-left:.7em}
#overlay .tabs49 .selected{background:linear-gradient(#e0c68a08,#e0c68a21);color:#ffe0a4;border-color:transparent;box-shadow:inset 0 -3px #d4ae6a}
#overlay .caption49{align-items:center;justify-content:space-between;color:#c6d1ba;font-size:.88em}
#overlay .caption49 b{font-weight:500;color:#efd7af}
#overlay .caption49 strong{color:#ffda94;font-size:1.35em;font-family:Georgia,serif}
#overlay .creator49 .scroll49,#overlay .creator49 .scroll49 *{touch-action:pan-y}
#overlay .scroll49{overflow:auto;scrollbar-width:thin;overscroll-behavior:contain}
#overlay .stats49{height:82%;min-height:150px;display:grid;grid-template-rows:repeat(5,1fr)}
#overlay .stats49>div{display:grid;grid-template-columns:12% minmax(0,1fr) 11% 10% 11%;align-items:center}
#overlay .stats49 b{font:700 1.1em var(--type);letter-spacing:.07em}
#overlay .stats49 span{padding:0 1.4cqw 0 0;display:flex;align-items:center;gap:1cqw}
#overlay .stats49 span small{min-width:48%;color:#d0d9bb;white-space:nowrap}
#overlay .stats49 i{flex:1;height:clamp(5px,1.35cqh,12px);background:linear-gradient(to right,#cfa766 calc(10% * var(--stage)),#0e2420bd 0);mask:repeating-linear-gradient(to right,black 0 calc(10% - 2px),transparent calc(10% - 2px) 10%)}
#overlay .stats49 strong{text-align:center;font:700 1.23em Georgia,serif}
#overlay .stats49 button{height:88%;color:#ffe9be;background:#e9d2a60d;border-color:#d6b37970;font-size:1.1em}
#overlay .presets49{align-items:center;height:18%;min-height:30px;gap:.3cqw;border-top:1px solid #e9d0a237}
#overlay .presets49 button{flex:1;height:95%;white-space:nowrap;font-size:.89em}
#overlay .presets49 small{width:12%;color:#bdd1ba}
#overlay .presets49 button:last-child{color:#f3ac88}
#overlay .gates49{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:1fr;min-height:100%;gap:.77cqh .6cqw}
#overlay .gates49 button{display:block;color:#f6dfb6;text-align:left;background:#0d241f66;border-left:2px solid #a5b69959;padding:.25em .67em}
#overlay .gates49 button.selected{background:#f2e4c7;color:#763522;border-left:3px solid #a0462c}
#overlay .gates49 b{font:700 1.02em var(--type);letter-spacing:.08em}
#overlay .gates49 small{display:block;color:#c4d0bd;line-height:1.22}
#overlay .gates49 .selected small{color:#304439}
#overlay .gates49 em{float:right;font:500 .75em system-ui;color:#eca27b}
#overlay .gates49 em.ok49{color:#a3e0ba}
#overlay .gates49 button.selected em{color:#883d2a}
#overlay .origins49 strong{display:block;margin:.12em 0;font-size:.9em;color:#a3d6b9}
#overlay .origins49 .selected strong{color:#255640}
#overlay .creator49 .results49{grid-column:1/-1;display:flex;align-items:center;border-bottom:1px solid #d7b77f5c}
#overlay .results49>b{font:700 .9em var(--type);color:#dfc395;width:11%;text-align:center}
#overlay .results49>div{flex:1;display:grid;grid-template-columns:repeat(6,minmax(0,1fr))}
#overlay .results49>div>div{border-left:1px solid #dec88a47;white-space:nowrap;text-align:center}
#overlay .results49 span{display:block;color:#b4c7b5;font-size:.81em}
#overlay .results49 strong{font-size:1em}
#overlay .results49 em{font:600 .78em system-ui;margin-left:.35em}
#overlay .results49 .up49{color:#a5edb1}
#overlay .results49 .down49{color:#ffab84}
#overlay .creator49 .end49{display:grid;grid-column:1/-1;grid-template-columns:24% 1fr 24%;align-items:center;gap:1em}
#overlay .end49>div:not(:last-child){display:flex;flex-direction:column;gap:.43cqh}
#overlay .end49>div:nth-child(2){padding-left:2cqw;border-left:1px solid #d6b88640}
#overlay .end49 b{font:700 1.04em var(--type);letter-spacing:.09em;color:#ffdc98}
#overlay .end49 span{font-size:max(11px,.87em);line-height:1.19}
#overlay .end49>div:last-child{text-align:center;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center}
#overlay .end49 button{width:100%;height:61%;background:#9f422d;border:1px solid #e4bb7c;color:#fff3d4;font:700 1.1em var(--type);letter-spacing:.13em}
#overlay .end49 small{font-size:max(10px,.73em);color:#c5b796;margin-top:.42cqh}
@media(hover:hover){
 #overlay .creator49 button:not(:disabled):hover,#overlay .atlas49 button:not(:disabled):hover{background-color:#ecbd6633;box-shadow:inset 0 0 0 1px #cea255}
 #overlay .creator49 .gates49 button.selected:hover{background:#ffedc5}
 #overlay .creator49 .end49 button:hover{background:#b54c35}
}
@container (max-height:410px){
 #overlay .paper49 button{padding:1.7cqh 1.3cqw;gap:.55cqh}
 #overlay .paper49 .guide49{line-height:1.23}
 #overlay .paper49 .pick49{padding:.16em .7em}
 #overlay .creator49 .draft49{grid-template-rows:16% 12% minmax(0,1fr)}
 #overlay .stats49{min-height:137px}
 #overlay .gates49 button{padding:.2em .42em}
 #overlay .gates49 b{font-size:1em}
 #overlay .creator49 .ribbon49 h2{font-size:1.1em}
 #overlay .creator49 .ages49{margin-left:1cqw}
 #overlay .creator49 .end49{gap:.34em}
}
@container (max-width:675px){
 #overlay .creator49 .ribbon49 h2{display:none}
 #overlay .ribbon49 button[data-act=back]{margin-right:auto}
 #overlay .creator49 .ages49 button{padding:.1em .25em}
 #overlay .stats49 i{display:none}
 #overlay .results49>b{display:none}
}
@media(orientation:portrait){
 body.sideways #overlay .creator49{padding:max(3px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(3px,env(safe-area-inset-left)) max(10px,env(safe-area-inset-top))}
}
/* Soul codex and practical distance scale */
#overlay .atlas49.codex30{--paper30:#eee1c4;--clay30:#933d29;--pine30:#152d29;grid-template-columns:50% 50%}
#overlay .atlas49 .list30{background:#233c37;color:#f0dfc0;padding-inline:1.3cqw;border-left:1px solid #d8b26b}
#overlay .atlas49 .list30 label{border-bottom:1px solid #dbc28e80}
#overlay .atlas49 .list30 label b{color:#f2d59c;font-size:clamp(14px,2.03cqw,23px)}
#overlay .atlas49 .list30 input{background:#142e2a;color:#f4e2bc;border:1px solid #b4b89577}
#overlay .atlas49 .list30 input::placeholder,#overlay .atlas49 .list30 output{color:#b6c5aa}
#overlay .atlas49 article button{color:#f4dfb3;font-size:clamp(13px,min(1.86cqw,4.7cqh),22px);--paper30:#243935;--clay30:#c8885c;border-bottom:1px solid #dfbc8730;gap:.35em}
#overlay .atlas49 article svg{width:3.35cqw;max-width:20%}
#overlay .atlas49 article span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#overlay .atlas49 article small{display:block;color:#bfd0b4;font:500 max(11px,.71em)/1.35 system-ui;margin-top:.15em;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
#overlay .atlas49 article .selected{background:#f0dfba;--paper30:#f0dfba;--clay30:#953b28;color:#873723}
#overlay .atlas49 article .selected small{color:#274139}
#overlay .atlas49 .leaf30{grid-template-columns:38% minmax(0,1fr)}
#overlay .atlas49 .note30{padding:1.6cqh 1.1cqw 1.6cqh 0;font-size:clamp(12px,min(1.62cqw,3.65cqh),19px)}
#overlay .atlas49 .note30 p{font-size:1em;line-height:1.45}
#overlay .atlas49 .note30 h2{margin:.1em 0 .24em}
#overlay .atlas49 .note30 p.awaken49{font-size:.9em;color:#7c492d;border-top:1px solid #98634461;padding-top:.54em}
#overlay .range49{margin:.6em 0;font-variant-numeric:tabular-nums}
#overlay .range49>div{display:grid;grid-template-columns:2.2em minmax(0,1fr) 4.5em;align-items:center;gap:.3em;font-size:.94em}
#overlay .range49>div>b{text-align:right;font:600 1em system-ui;color:inherit}
#overlay .range49 i{height:.43em;background:linear-gradient(to right,#537767 var(--len),#3e544c2b 0)}
#overlay .range49>div+div i{background:linear-gradient(to right,#b05333 var(--len),#76544132 0)}
#overlay .range49 small{display:block;color:#813e2b;font:600 .93em/1.6 system-ui}
#overlay .world32 .board32.soul49{background:#eee2c7;color:#2e3f34;border-color:#bea267;border-radius:2px;width:min(78cqw,39em)}
#overlay .world32 .soul49 .cap32{background:#eee2c7;color:#273e37;border-bottom:1px solid #8d6a3e50}
#overlay .world32 .soul49 .seal49{display:flex;align-items:center;justify-content:center;gap:2em;padding:.5em}
#overlay .world32 .seal49 svg{height:min(18cqh,7em);width:auto;color:#1d3932}
#overlay .world32 .seal49 strong{font:700 1.9em var(--type,serif);display:block;color:#913b2a}
#overlay .world32 .soul49 .spirit32{color:#433a2d;line-height:1.5}
#overlay .world32 .soul49 button{color:#f8e7c3;background:#28473d;text-shadow:none;border:0;border-radius:1px}
#overlay .world32 .moves49 .study49{display:grid;grid-template-columns:19% minmax(0,1fr);align-items:center;gap:1em;grid-column:1/-1;padding:.7em 1.1em;background:#ecdfc2;color:#243e38;margin:.47em 0 0;line-height:1.42}
#overlay .study49 svg{width:100%;height:auto}
#overlay .study49 article>strong{color:#8a3223;font-size:1.15em}
#overlay .study49 p{margin:.1em 0;font-size:.9em}
#overlay .study49 .range49{font-size:.94em;margin:.32em 0}
#overlay .world32 .profile46.board32{background:linear-gradient(127deg,#2c3f39,#152927);border-color:#b39665;border-radius:2px}
#overlay .world32 .profile46 .lifeHead36{background:#243832}
#overlay .world32 .profile46 .gift46{border-left:2px solid #edbb74;background:#d09a6117;border-top:0}
#overlay .b22.arts49{--light:#f5d695;--accent:#f6c787;--muted:#d2d1b2;--line:#d4c19866;background:linear-gradient(95deg,#1f2c25dd,#182b28f5),url('land-5.webp') center/cover}
#overlay .b22.arts49 button{border-radius:1px;background:#1d3832}
#overlay .b22.arts49 button[aria-pressed=true]{background:#803f2e;color:#f6e5c7;border-color:#d5ae71}
#overlay .b22.arts49 button[aria-pressed=true] small{color:#f9d698}
#overlay .b22.arts49 button.b22-go{color:#392919;background:#edcb8c;border-color:#fde8b5}
#overlay .creator49+.rename18{overflow:auto;overscroll-behavior:contain}
@media(orientation:portrait){
 body.sideways #overlay .creator49+.rename18{align-items:center;justify-items:start;padding-left:max(10px,env(safe-area-inset-top))}
 body.sideways #overlay .creator49+.rename18>div{width:min(320px,60%);padding:10px;gap:8px}
}
'''
assets['people49.js']=r''' // Each person remembers one small conversation, plus the current village dispute.
 // Two seven-bit fields keep the save format compatible with the old bounded integers.
 const heard49=(k,i)=>!!(m[k+(i<7?'A':'B')]&(1<<(i%7)));
 const markTalk49=(k,i)=>{ const x=k+(i<7?'A':'B');m[x]=(m[x]||0)|(1<<(i%7)) };
 const call49=i=>name37(i).split('·').pop().trim();
 const moments49=[
  ['网眼这么大，不怕漏鱼？','让小的钻出去。明年这会儿，它可得有我巴掌大了。','那条小的呢？','溜了。明年你来，我留条最大的给你。','来，搭把手。这个结只教自家人。','这鱼不卖你了。'],
  ['袖子里藏的什么？','嘘，蛐蛐。梅婆婆说我晚上打呼噜，明明是它！','昨晚又响了？','嗯。这回我睡着了，它也睡着了。','手给我，它肯站你手上了！','不许碰我的蛐蛐！'],
  ['怎么还留着这把旧锤？','我师父的。敲一下，半条街都听得出是他。','我也听听？','当——听见了？尾音还在梁上绕呢。','来，换你敲。别使蛮劲，认准落点。','炉子烫，远着点。'],
  ['这块布怎么一半深一半浅？','淋了一半的雨。原想剪了，晾开一看，倒像山。','那半座山还在吗？','在呢。我绣了只小船，漂在底下。','那小船里还有个人，你猜我绣的谁？','别把手往布上搁。'],
  ['练枪怎么总看脚下？','往前刺一步。看，脚跟还没稳，枪尖就抖了。','这回站稳了没？','嗯。下回换我来推，看你脚跟还起不起。','把枪给我。我当年也偷偷在鞋里垫过石头。','先把规矩学会，再学枪。'],
  ['替人写信，最难写哪句？','“家里都好”。昨天那位老人家，念了三遍，三遍都没让我写。','后来那封信呢？','写了。就六个字，院里的梨熟了。','有回我给家里去信，也是这六个字。','今天封笔，别问了。'],
  ['窗边的位子怎么空着？','那儿能看见渡船。等人的客人坐这儿，茶凉得慢。','等的人来了吗？','来了。点了一碗面，要了两双筷子。','你哪天要等人，知会一声，窗下给你留着。','这儿已经坐满了。'],
  ['缆绳上怎么打了三个结？','摸到第三个，就该收缆。起雾的时候眼睛不顶事。','雾里怎么找岸？','听。铁铺一开炉，我就知道该往哪儿撑了。','哪天雾大，我给你留一盏船头灯。','别动我的缆绳。'],
  ['袖口怎么又短一截？','收刀收快了。你要是见了师父，就说我长高了。','师父信了吗？','他把我拽到门框边一比，得，跟去年一样高。','哪天你替我在门框上偷偷添道印子？','少拿我打趣。'],
  ['怎么听得见水里的动静？','闭眼试试。右边那一声，听着像谁在拍手？','是鱼打了个挺？','是船底碰了桩。鱼拍水呀，第二声轻得多。','再闭眼听听。我这一刀，能不能听出从哪来？','我想一个人听会儿水。'],
  ['进山得带几支箭？','三支。第一支惊了山鸡，第二支还没中，就该回家了。','第三支留给谁？','给自己壮胆。空着手走夜路，听见树响都怕。','别跟小满说。她老当她爹天不怕地不怕。','山路窄，咱们各走各的。'],
  ['这叶子折来做什么？','折个尖，朝着回家的方向。爹老说自己记得路。','你爹看懂了？','他倒好，把叶子一片片捡了回来，夹在我书里。','你要进山，我也给你折。','不给你看。'],
  ['上工还带着个空饭盒？','有时忘装饭，有时记得。空盒敲两下，徒弟就知道我饿了。','他分你吃的了？','分了个大馒头，里头夹了双份的咸菜。','来，帮我瞧瞧，这回我也给他装了点儿。','我没什么好说的。'],
  ['你怎么挑矿石？','敲一敲。脆的有铜，闷的多半是泥。你来听。','这块怎么没声？','这块是我师父的磨牙石！我拿错袋子啦。','不许告诉师父啊。我回头教你挑最好的。','别挡着车。']
 ];
 function aside49(a){
   const i=a.i,r=moments49[i],again=heard49('chat49',i),close=score37(i)>=20;
   const newBond=again&&close&&!heard49('bond49x',i);
   return [again?r[2]:r[0],()=>{
     if(!again||newBond){
       markTalk49(again?'bond49x':'chat49',i);change37(i,again?4:2);
       addLog(call49(i)+(again?' 肯多说两句了。':' 记住了你。')+'　'+tier37(i))
     }
     voice(r[again?3:1],[
       ...(!again?[aside49(a)]:[]),...(again&&close?[['再听两句',()=>voice(r[4],[['说点别的',()=>talk(a)],bye])]]:[]),
       ['说点别的',()=>talk(a)],bye])
   }]
 }
 const credit49=[3,1,3,2,3,2,3,3,1,2,2,1,2,1];
 const ally49=i=>m['job'+i]===2||score37(i)>=40;
 const rumorName49=()=>call49(m.source49-1);
 const incident49=()=>['','说了伤人的话','拿走了'+names36[+stories37[m.source49-1][2]],'应了差事又反悔','偷偷翻屋里的东西'][m.cause49];
 const remedy49=()=>['','我说重了，去赔个不是。','我去还这笔人情。','是我失约，我去赔礼。','我不该乱翻东西。'][m.cause49];
 const gossip49=()=>!!(m.source49&&m.cause49);
 const rumorAbroad49=()=>{
   if(!gossip49()||![2,3,4,5,6].includes(map))return false;
   const count=stories37.reduce((n,_,i)=>n+Number(heard49('ear49',i)),0);
   return count>=(map===3?5:map===2?8:11)
 };
 function murmurs49(){
   if(!gossip49()||clock%60<42||clock%60>=48)return [];
   const people=residents.filter(a=>a.r===room&&heard49('ear49',a.i)&&dis(hero,a)<182);
   if(people.length<2)return [];
   const [a,b]=people;
   return [[room,part(),42,a.i,b.i,
    a.i===m.source49-1?'我可没添油加醋。':heard49('saw49',a.i)?'我在旁边，全看见了。':rumorName49()+'的事你听说了？',
    heard49('def49',b.i)?'人家帮过我，可别光说坏话。':b.i===m.source49-1?'换了你，你能不生气？':'嘘，人就在跟前。']]
 }
 function clearRumor49(){
   for(const x of ['ear49A','ear49B','saw49A','saw49B','def49A','def49B','source49','cause49','mate49','reach49','back49'])delete m[x]
 }
 function listener49(i,seen=false,kin=false){
   if(heard49('ear49',i))return;
   markTalk49('ear49',i);if(seen)markTalk49('saw49',i);
   const credit=credit49[m.source49-1];
   if(ally49(i)){
     markTalk49('def49',i);
     if(!m.back49)m.back49=i+1;
     addLog(call49(i)+' 替你说了句公道话。')
   }else{
     const cost=Math.max(1,credit*2+(seen?2:0)+(kin?2:0)-(m.back49?2:0));
     change37(i,-cost);addLog(call49(i)+(seen?' 亲眼见到了。':' 听说了这件事。')+'交情 −'+cost)
   }
 }
 function startRumor49(i,cause){
   clearRumor49();m.source49=i+1;m.cause49=cause;
   markTalk49('ear49',i);
   const partner=peer37(i);
   addLog(call49(i)+' 把这件事告诉了'+call49(partner)+'。');
   for(const a of residents)if(a.i!==i&&a.r===room&&!loft46&&dis(hero,a)<=185&&V.clear(room,[hero.x,hero.y],[a.x,a.y]))
     listener49(a.i,true,a.i===partner);
   listener49(partner,false,true);
   m.reach49=[0,3,7,13][credit49[i]];
   const active=squad(m)[0];
   if(active){
     m.mate49=friends.findIndex(f=>f[0]===active.name)+1;
     addLog(active.name+' 有话想单独问你，打开「同行」聊聊。')
   }
 }
 function spread49(prefer=-1){
   if(!gossip49()||!m.reach49)return;
   let choices=stories37.map((_,i)=>i).filter(i=>!heard49('ear49',i));
   if(!choices.length){m.reach49=0;return}
   const i=choices.includes(prefer)?prefer:choices.find(j=>heard49('ear49',peer37(j)))??choices[0];
   listener49(i);m.reach49=Math.max(0,m.reach49-(m.back49?2:1))
 }
 function rumor49(a){
   const i=a.resident?a.i:-1,own=i===m.source49-1;
   if(i>=0&&!heard49('ear49',i))return null;
   const n=rumorName49(),defend=i>=0&&heard49('def49',i),saw=i>=0&&heard49('saw49',i);
   if(own)return ['你跟谁说了？',()=>voice('我跟'+call49(peer37(i))+'提过。你'+incident49()+'，还指望我替你瞒着？',
     [['我该怎么赔礼？',()=>voice('去找一份'+names36[+stories37[i][2]]+'来。这回别再失信。',[people36(a),bye])],people36(a),bye])];
   const heard=!village?'乌桐村的船客都在说，'+n+'跟人闹了别扭。说是你'+incident49()+'？':saw?'我当时就在旁边，你'+incident49()+'，我可没听别人瞎讲。':
      (i===6?'昨儿还在说桃子，今儿茶客都在说你。':a.local==='doctor48'?'刚有人来抓药，提到你了。':a.local==='chief48'?'村里人来找我评理了。':'')+
      n+'说你'+incident49()+'。这事当真？';
   const detail=defend?(m['job'+i]===2?'你帮我办过「'+stories37[i][3]+'」。':'咱俩什么交情！')+'我也跟他们说了，别光记着人家的不好。':
     m.back49?call49(m.back49-1)+'倒是替你说了好话。这事你自己跟'+n+'说清楚吧。':
     (credit49[m.source49-1]===3?n+'平日里说话有分量。再拖下去，半个村都要知道了。':'耳朵听来的，我也只信一半。你自己去说开吧。');
   return [saw?'那会儿你也在？':defend?'听说你替我说了话？':'你听说我和'+n+'的事了？',()=>{
     voice(heard,[[remedy49(),()=>voice(detail,[['去哪里找'+n+'？',()=>locate37(m.source49-1)],bye])],
       [defend?'你怎么跟他们说的？':'你也信了？',()=>voice(saw&&!defend?'我只说我看见的。谁对谁错，你们自己说。':detail,[['指一指'+n+'在哪儿',()=>locate37(m.source49-1)],bye])],bye])
   }]
 }
 function askMate49(){
   const f=friends[m.mate49-1];if(!f||!gossip49())return done();
   done();who={name:f[0],x:hero.x,y:hero.y,h:hero.h};firstGreeting=false;
   voice('咱们一起走，我也被人指指点点。'+rumorName49()+'说你'+incident49()+'，我想听你亲口讲。',[
     [remedy49(),()=>{m.mate49=0;addLog(f[0]+' 愿意再信你一回，助战恢复。');voice('好。走，我陪你去，当面说清楚。',[['标出位置',()=>locate37(m.source49-1)],bye])}],
     ['我现在不想说。',()=>voice('那就等你愿意说了再来找我。')]])
 }
 function reply49(e){
   if(!talking||!root.classList.contains('dialogue49')||answers.hidden)return false;
   if(!/^(?:Digit[1-9]|Numpad[1-9]|Arrow(?:Up|Down|Left|Right)|Enter|Space|KeyE)$/.test(e.code))return false;
   e.preventDefault();e.stopImmediatePropagation();
   if(e.repeat)return true;
   const list=Array.from(answers.children),valid=list.filter(b=>!b.disabled),current=valid.indexOf(document.activeElement);
   if(e.code.startsWith('Arrow')){
     const delta=/Up|Left/.test(e.code)?-1:1;
     const b=valid[current<0?(delta<0?valid.length-1:0):(current+delta+valid.length)%valid.length];
     if(b){b.focus({preventScroll:true});b.scrollIntoView({block:'nearest',inline:'nearest'})}
   }else if(/^(Digit|Numpad)/.test(e.code))list[Number(e.code.slice(-1))-1]?.click();
   else if(current>=0||step||valid.length===1)valid[Math.max(0,current)]?.click();
   else valid[0]?.focus({preventScroll:true});
   return true
 }
'''
assets['people49.css']=r'''.world32.dialogue49{--talkDepth:clamp(124px,33cqh,278px);--talkTone:#f4d397}
.world32.dialogue49 :is(.pad32,.hand32,.back35,.step32,.gate32){visibility:hidden!important}
.world32.dialogue49::before{
 content:'';position:absolute;inset:auto 0 0;height:calc(var(--talkDepth) + 8cqh);pointer-events:none;z-index:4;
 background:linear-gradient(0deg,#101918fa 0%,#15201ff5 53%,#15201edf 77%,transparent 100%);
}
.world32.dialogue49 :is(.say32,.answers32):not([hidden]){
 position:absolute;z-index:5;top:auto!important;bottom:0!important;height:var(--talkDepth);
 background:none!important;box-shadow:none!important;border:0!important;border-radius:0!important;
 margin:0!important;box-sizing:border-box;max-height:none!important;max-width:none!important;overflow-y:auto;
 color:#fff7e4;touch-action:pan-y;overflow-wrap:anywhere;overscroll-behavior:contain;
 scrollbar-width:thin;scrollbar-color:#b8a17855 transparent;
}
.world32.dialogue49 .say32:not([hidden]){
 left:0!important;width:48%!important;padding:3cqh 3cqw 2cqh max(5cqw,env(safe-area-inset-left));
 font:500 clamp(15px,min(2cqw,4.1cqh),27px)/1.63 'Songti SC','STSong','Noto Serif CJK SC',serif;
 letter-spacing:.04em;text-shadow:0 1px 3px #0005
}
.world32.dialogue49 .say32::after{display:none!important}
.world32.dialogue49 .say32 strong{
 display:flex;align-items:baseline;gap:1.2em;letter-spacing:.14em;font-size:1.08em;color:var(--talkTone);margin:0 0 .43em;
}
.world32.dialogue49 .say32 strong small{font:400 .64em/1.4 system-ui,sans-serif;color:#c1cdb4;letter-spacing:.06em}
.world32.dialogue49 .answers32:not([hidden]){
 left:48%!important;right:auto!important;width:52%!important;
 display:grid!important;grid-template-columns:1fr;align-content:safe center;justify-content:stretch;
 pointer-events:auto;padding:1.3cqh max(4cqw,env(safe-area-inset-right)) max(2cqh,env(safe-area-inset-bottom)) 1cqw;
 counter-reset:reply;gap:0
}
.world32.dialogue49 .answers32.long:not([hidden]){grid-template-columns:repeat(2,minmax(0,1fr))}
.world32.dialogue49 .answers32:not([hidden]) button:nth-child(n){
 display:flex;align-items:center;flex-direction:row;justify-content:flex-start;gap:.6em;
 width:100%;max-width:none;min-height:clamp(35px,7.1cqh,54px);height:auto;padding:.42em .4em;
 font:500 clamp(13px,min(1.78cqw,3.65cqh),21px)/1.35 system-ui,sans-serif;letter-spacing:.025em;
 border:0!important;box-shadow:none!important;border-radius:0!important;text-align:left;
 background:none!important;color:#f8eed5;text-shadow:none;white-space:normal;touch-action:pan-y;counter-increment:reply
}
.world32.dialogue49 .answers32 button::before{
 content:counter(reply,decimal-leading-zero);font:normal .75em/1 Georgia,serif;letter-spacing:.06em;color:var(--talkTone)
}
.world32.dialogue49 .answers32:not([hidden]) button:is(:focus-visible,:hover,:active):enabled{
 outline:none;background:linear-gradient(90deg,#eecb9036,transparent)!important;color:#ffdf9c
}
.world32.dialogue49 .answers32 button:disabled small{color:#dfba86}
@container (max-width:650px){
 .world32.dialogue49 .answers32.long:not([hidden]){grid-template-columns:1fr}
 .world32.dialogue49 .say32:not([hidden]){padding-top:1cqh;font-size:14px;line-height:1.4}
 .world32.dialogue49 .say32 strong{gap:.45em;flex-wrap:wrap}
}
.world32 .nav32 button.ask49::after{content:'•';margin-left:.32em;color:#ffc677}
.world32 .board32.life36.peopleMenu49{
 background:linear-gradient(144deg,#263634f5,#121e1dfc);border:0;
 border-radius:4px;box-shadow:0 9px 40px #0c171477;padding:.7em 1.2em 1em
}
.world32 .peopleMenu49 .lifeHead36{background:#233331;color:#f5dca3;border-bottom:1px solid #b4955d66}
.world32 .peopleMenu49 .lifeNote36{color:#d1d8c5}
.world32 .peopleMenu49 .lifeGrid36{gap:.12em 1.1em}
.world32 .peopleMenu49 .lifeGrid36 button{
 align-items:flex-start;border:0;box-shadow:none;border-radius:0;text-align:left;
 background:linear-gradient(90deg,#fff3d509,transparent);color:#fff2d7;min-height:3em
}
.world32 .peopleMenu49 .lifeGrid36 button.gold36{color:#ffd580}
.world32 .peopleMenu49 .lifeGrid36 button small{color:#b7c9ba;font-size:.78em}
.world32 .peopleMenu49 .lifeGrid36 button:is(:hover,:focus-visible){
 background:linear-gradient(90deg,#ebc5852c,transparent);color:#ffdf9c
}
'''
assets['duel49.js']=r'''  // Practice takes place in the active map and uses the same collision mesh.
  let note49,seat49,overlay49;
  function hint49(text){
    note49?.remove();
    const n=note49=el('div','hint49',root,text);
    setTimeout(()=>n.remove(),2500)
  }
  function bar49(end,txt){
    reset();wipe();note49?.remove();root.classList.add('match49');
    const panel=overlay49=el('div','bar49');
    const top=el('div','readout49',panel);
    const title=el('strong','',top),row=el('div','',top),info=el('div','',top);
    const left=el('progress','',row),right=el('progress','',row);
    left.max=right.max=1;
    const controls=el('div','buttons49',panel);
    btn(panel,txt,end,'leave49');
    return {title,left,right,info,controls}
  }
  function exit49(){
    reset();overlay49?.remove();root.classList.remove('match49');save()
  }
  function meditate48(){if(!rest49)hint49('长按「打坐冥想」或 M 入定 · 每三秒耗 2 饱食')}
  function wire49(b){
    seat49=b;b.title='长按 M 或长按此处入定 · 移动或按 Esc 起身';
    b.oncontextmenu=e=>e.preventDefault();
    b.onpointerdown=e=>{
      if(e.button||rest49||duel49||viewing||talking||passing)return;
      b.setPointerCapture(e.pointerId);b.classList.add('held49');hold49={id:e.pointerId,t:0}
    };
    b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{
      b.classList.remove('held49');if(hold49?.id===e.pointerId)hold49=null
    }
  }
  function seatStart49(){
    hold49=null;seat49?.classList.remove('held49');
    if(m.food48<2)return hint49('肚子空着，先去吃点东西。');
    const ui=bar49(rise49,'起身');
    rest49={ui,t:0,k:0,count:0,gained:0,dir:hero.dir};
    hero.face=0;ui.right.hidden=true;ui.left.style.width='60%';
    ui.info.textContent='三息为一周天 · 每息三秒  饱食 −2  战技经验 +1';
  }
  function rise49(){if(rest49)rest49.rising=true}
  function xp49(n){
    const data=state.build22||(state.build22=build22.newData(state)),old=data.xp;
    data.xp=Math.min(1e7,old+n);return data.xp-old
  }
  function breathe49(r,dt){
    const {ui}=r;
    r.k=cl(r.k+dt*(r.rising?-2.5:2),0,1);
    if(r.rising){
      ui.title.textContent='收功';
      if(!r.k){
        rest49=null;exit49();
        if(r.count){
          const note='调息 '+r.count+' 息 · 战技经验 +'+r.gained+(r.level?' · 修为 +'+r.level+' 级':'');
          log33(note);hint49(note)
        }
      }
      return
    }
    if(r.k===1)r.t+=dt;
    if(r.t>=3){
      r.t-=3;r.count++;r.gained+=xp49(1);recover48(4,-2,8,10);
      if(r.count%3===0){r.level=(r.level||0)+train33(1);gameSound.effect('find')}
      if(r.count>=9||m.food48<2)rise49();
      ui.info.textContent='战技经验 +'+r.gained+'　饱食 '+m.food48+'　精力 '+m.rest48+'　魂力 '+m.qi48;
      save()
    }
    ui.title.textContent=(village?V.phases[part()]+' · ':'')+(r.k<1?'凝神':'入定 '+r.count+' / 9 息　'+ascent.level()+' 级');
    ui.left.value=r.t/3
  }
  function can49(a){return a?.resident&&[4,8,9,10].includes(a.i)&&score37(a.i)>-20}
  function fight48(){
    if(film||viewing||talking||duel49||rest49||passing)return;
    const rival=village&&cast.filter(a=>can49(a)&&dis(a,hero)<140&&withinReach471(a)).sort((a,b)=>dis(hero,a)-dis(hero,b))[0];
    if(rival)return begin49(rival);
    if(near?.local==='beast48'||near?.local==='dummy'||near?.id<0)return talk(near);
    hint49(village?'靠近萧骥、叶澜、陆骁或罗满，按 F 当场切磋。':'靠近对手，按 E 交谈约战。')
  }
  function begin49(a,win){
    if(!a||duel49||rest49||passing||film||!here())return;
    if(!cast.includes(a)||dis(a,hero)>160||!withinReach471(a)){done();return hint49('先走到对方身边。')}
    firstGreeting=false;done();recover48();
    const b=base48(),kit=action22.styles[b.style],ui=bar49(()=>finish49('停手'),'收招');
    const top=a.i===4?190:a.i===9?143:152;
    duel49={ui,a,win,b,kit,hp:b.hp,foe:top,top,time:0,wait:1,aim:0,stun:0,lock:0,
      hit:0,hurt:0,guard:0,dodge:0,shield:0,counter:0,slash:0,cut:0,skill:0,fx:0,
      combo:0,link:0,took:0,hits:0,casts:0,parries:0,miss:0,steps:0,consecutive:0,
      gift:gift48(),note:'看清红圈再闪避或弹反',show:1.1,soul:myths.current(),x:a.x,y:a.y};
    a.walk=false;a.caught36=true;a.pass38=null;a.face=hero.face=0;
    hero.dir=hero.x<a.x?1:-1;a.dir=-hero.dir;
    for(const [text,k] of [['侧闪','K'],['弹反','I'],['魂技','L'],['普攻','J']]){
      const b=btn(ui.controls,text,()=>strike49(k));el('small','',b,k);
      if(k==='L'){b.title=duel49.soul.skill+' · 魂力 '+kit.cost;ui.skill=b.lastChild}
    }
    ui.title.textContent='切磋 · '+a.name
  }
  function finish49(result){
    const d=duel49;if(!d)return;
    const {a,hits,casts,parries,took,steps,miss}=d;
    const won=result==='胜',teacher=a.i===4;
    duel49=null;a.walk=false;a.face=hero.face=0;exit49();who=a;
    if(teacher&&casts&&!m.art48){m.art48=1;train33(1);log33('初试锋芒 · 与萧骥拆招')}
    if(won&&d.win){d.win();save();return}
    if(won&&[8,9].includes(a.i)&&!m['duel33'+a.id]){
      change37(a.i,8);m['duel33'+a.id]=1;train33(2);log33('切磋胜过'+a.name+'。可以邀请同行。')
    }
    if(won){xp49(3);gameSound.effect('find');log33('胜过'+a.name+' · 战技经验 +3')}
    const s=teacher?
     parries?'你挡开我'+parries+'次。下回手腕一翻，顺势就往我肋下送。':
     took>=2?'你挨了'+took+'下。别盯枪尖，看我肩膀一沉，立刻往边上挪。':
     steps?'闪得快。下回别退这么远，我收枪时你正好能贴上来。':
     miss>hits?'离我还差半步就出招了。先踩住我前脚，再动手。':
     casts?'这招'+d.soul.skill+'用得好。收势时别把背露给我。':
     hits?'中了'+hits+'下。你拳脚利索，下一轮试试魂技。':'站稳了再来。看我肩头，别看枪尖。':
     parries?'手都被你震麻了。那一下，你是怎么瞧出来的？':
     won?(a.i===9?'你出手比水声还轻。再比一回？':'服了，下回我可换招了。'):
     took?'瞧，你一抬手，肋下就空了。':'歇口气。要不，再走几招？';
    const again=d.win?'再应战':'再来一场';
    voice(s,[[again,()=>begin49(a,d.win)],['接着聊',()=>{done();talk(a)}],['告辞',done]]);
    hint49('切磋 · '+result+'　命中 '+hits+'　弹反 '+parries+(won?'　战技经验 +3':''))
  }
  function key49(e){
    if(film||viewing||talking){hold49=null;return false}
    const k=e.code,up=e.type==='keyup';
    if(k==='KeyM'&&up){if(hold49?.id==='M'){hold49=null;meditate48()}return true}
    if(up)return false;
    if(duel49||rest49){
      if(/^(Arrow|Key[WASD])/.test(k))return false;
      if(!e.repeat){
        if(k==='Escape'){if(duel49)finish49('停手');else rise49()}
        else if(rest49&&k==='KeyM')rise49();
        else if(duel49&&/^Key[IJKLU]$/.test(k))strike49(k==="KeyU"?"I":k.slice(-1))
      }
    }else if(k==='KeyM'){if(!e.repeat)hold49={id:'M',t:0}}
    else if(k==='KeyF'){if(!e.repeat)fight48()}
    else return false;
    e.preventDefault();e.stopImmediatePropagation();return true
  }
  function step49(a,dx,dy){
    const [x,y]=V.slide(room,a.x,a.y,a.x+dx,a.y+dy);
    advance36(a,x,y);a.x=x;a.y=y
  }
  function tip49(d,text,t=.55){d.note=text;d.show=t}
  function strike49(k){
    const d=duel49;if(!d||!here()||viewing||talking||passing||film)return;
    const {a,b,kit,gift}=d;
    const range=dis(hero,a)||1,dx=(a.x-hero.x)/range,dy=(a.y-hero.y)/range;
    if(d.hurt||d.dodge||d.guard)return;
    if(k==='K'||k==='I'){
      if(d.evade>0||m.rest48<4)return tip49(d,d.evade>0?'稳住脚步':'精力不足');
      recover48(0,0,-4);d.evade=.6;
      if(k==='I'){d.guard=.34;return tip49(d,'架招',.28)}
      let x=ux+Number(pressed.has('KeyD')||pressed.has('ArrowRight'))-Number(pressed.has('KeyA')||pressed.has('ArrowLeft'));
      let y=uy+Number(pressed.has('KeyS')||pressed.has('ArrowDown'))-Number(pressed.has('KeyW')||pressed.has('ArrowUp'));
      if(!x&&!y){x=-dy;y=dx||1}
      const len=Math.hypot(x,y);d.slide=[x/len,y/len];d.dodge=.23;return
    }
    const skill=k==='L',style=b.style;
    if(d.lock>.12||(!skill&&d.lock))return;
    if(skill&&(d.skill||m.qi48<kit.cost))return tip49(d,d.skill?'魂技调息中':'魂力不足，普攻积攒');
    const follow=!!d.counter,linked=d.combo>=2&&d.link>0;
    hero.dir=dx<0?-1:1;hero.face=0;
    d.slash=.3;d.lock=skill?.42:kit.rate;d.fx=skill?.39:.23;d.art=skill;
    let dmg,reach;
    if(skill){
      d.skill=kit.delay*b.cooldown;d.casts++;recover48(gift==='枯木逢春'?8:0,0,0,-kit.cost);
      reach=kit.reach;dmg=36;
      if(style==='guard'){d.shield=1.73;dmg=21}
      if(style==='heal'){d.hp=Math.min(b.hp,d.hp+26);dmg=20}
      if(style==='break'&&d.soul.index===158&&linked){reach+=112;step49(hero,dx*Math.min(112,range-40),dy*Math.min(112,range-40))}
      if(style==='shadow')dmg+=d.combo*7;
      if(style==='ranged'&&range>155)dmg+=20;
      if(style==='break'&&d.aim)dmg+=18;
      if(d.soul.index===157&&d.heavy49>0)dmg*=1.5;
      d.combo=0
    }else{
      reach=(follow?158:kit.range*(action22.patterns[d.soul.index]?.reach||1))*b.reach;
      d.combo=d.link?d.combo%3+1:1;d.link=.85;
      dmg=(follow?26:9+d.combo*3)+(follow&&gift==='临阵听风'?30:0);
      d.counter=0
    }
    if(range>reach||!withinReach471(a)){d.miss++;d.combo=0;return tip49(d,'距离太远')}
    if(skill&&['bind','break'].includes(style)){d.stun=style==='bind'?1.7:1.45;d.aim=0;d.wait=.2}
    if(skill&&d.soul.index===156&&!d.grew){d.hp=Math.min(b.hp,d.hp+6);d.grew=true}
    if(!skill){if(d.combo===3)d.heavy49=3;recover48(0,0,0,7);if(!follow&&d.aim)dmg*=.35}
    d.damage=Math.round(dmg*b.power);d.foe-=d.damage;d.hit=.19;d.hits++;
    gameSound.effect('hit');tip49(d,(skill?d.soul.skill:follow?'追击':d.aim?'架住':'连击 ×'+d.combo)+'　−'+d.damage);
    if(d.foe<=0)finish49('胜')
  }
  function tick49(dt){
    if(hold49){
      if(viewing||talking||rest49||duel49||passing||film)hold49=null;
      else if((hold49.t+=dt)>.38)seatStart49()
    }
    if(rest49)return breathe49(rest49,dt);
    const d=duel49;if(!d)return;
    const {a,b,ui,kit}=d;
    for(const k of ['heavy49','wait','stun','lock','hit','hurt','guard','dodge','shield','counter','slash','cut','skill','fx','link','show','evade'])
      d[k]=Math.max(0,(d[k]||0)-dt);
    d.time+=dt;
    if(!d.link)d.combo=0;
    if(d.dodge)step49(hero,d.slide[0]*dt*405,d.slide[1]*dt*405);
    if(Math.floor(d.time)!==Math.floor(d.time-dt))recover48(0,0,2,2);
    const r=dis(a,hero)||.1,dx=r<.2?1:(hero.x-a.x)/r,dy=(hero.y-a.y)/r;
    if(dis(hero,d)>460||d.time>90)return finish49('收势');
    a.walk=false;
    if(!d.stun){
      if(d.aim){
        d.aim=Math.max(0,d.aim-dt);
        if(!d.aim){
          d.cut=.29;d.wait=a.i===4?.52:.8;
          if(d.dodge){
            d.steps++;recover48(0,0,0,d.gift==='踏雪无痕'?20:5);tip49(d,'擦身而过')
          }else if(dis(hero,d.zone)>d.radius||!withinReach471(a)){d.steps++;tip49(d,'避开了')}
          else if(d.guard||d.shield){
            d.stun=.89;d.counter=.9;d.parries++;d.guard=0;
            if(d.shield){d.shield=0;d.foe-=19;if(d.foe<=0)return finish49('胜')}
            recover48(0,0,0,12);tip49(d,'弹反成功 · 按 J 追击',.9);gameSound.effect('find')
          }else{
            const lost=Math.round((a.i===4?32:26)*(1-b.defense));
            d.took++;d.hurt=.22;d.hp-=lost;d.combo=0;
            if(d.hp<=0&&d.gift==='绝处逢生'&&!d.reborn){d.hp=1;d.reborn=true;d.wait=1.1}
            tip49(d,'中招　−'+lost);gameSound.effect('hit');
            if(d.hp<=0)return finish49('负')
          }
        }
      }else{
        a.dir=dx<0?-1:1;
        if(r>95){
          const n=Math.min(r-90,dt*(a.i===8?178:130));
          let vx=dx,vy=dy;
          if(!withinReach471(a)){
            const next=V.route(room,[a.x,a.y],[hero.x,hero.y])[1];
            if(next){const len=Math.hypot(next[0]-a.x,next[1]-a.y)||1;vx=(next[0]-a.x)/len;vy=(next[1]-a.y)/len}
          }
          step49(a,vx*n,vy*n);a.walk=true
        }else if(r<46)step49(a,-dx*dt*76,-dy*dt*76);
        if(!d.wait&&r<114&&withinReach471(a)){
          d.zone={x:hero.x,y:hero.y};d.radius=d.took%2?81:68;
          d.aim=d.maxAim=a.i===4?.68:a.i===8?.76:.94
        }
      }
    }
    ui.left.value=d.hp/b.hp;ui.right.value=d.foe/d.top;
    ui.title.textContent='我 '+d.hp+'　'+(d.aim?'接招':d.stun?'破绽':'切磋')+'　'+a.name+' '+d.foe;
    ui.info.textContent='精力 '+m.rest48+'　魂力 '+m.qi48+'　'+(d.show?d.note:d.aim?'移出红圈或按 I 弹反':d.soul.skill+' · 耗 '+kit.cost);
    ui.skill.textContent=d.skill?d.skill.toFixed(1)+'s':'L'
  }
  function ground49(t){
    if(rest49){
      c.save();c.globalAlpha=rest49.k*.85;
      for(let j=0;j<3;j++){
        const size=(t*.48+j/3)%1;
        c.strokeStyle='rgba(164,247,224,'+(1-size)+')';c.lineWidth=2;
        c.beginPath();c.ellipse(hero.x,hero.y,30+size*44,9+size*16,0,0,7);c.stroke()
      }
      c.restore()
    }
    const d=duel49;
    if(!d?.aim)return;
    c.save();const {x,y}=d.zone;
    c.fillStyle='#cb403342';c.strokeStyle='#ffbe8b';c.lineWidth=2;
    c.beginPath();c.arc(x,y,d.radius,0,7);c.fill();c.stroke();
    c.fillStyle='#f952466d';c.beginPath();c.arc(x,y,d.radius*(1-d.aim/d.maxAim),0,7);c.fill();
    c.restore()
  }
  function pose49(t){
    const {x,y,h}=hero,{k,dir}=rest49;
    const z=h*(years.age()<=8?.91:1)/100;
    c.save();c.beginPath();c.rect(x-h,y-1.6*h,2*h,1.6*h-z*13*k);c.clip();
    actor(c,'hero',x,y+z*k*(19+Math.sin(t*2)),h,dir,'idle',t*1000,0,hero);c.restore();
    c.save();c.translate(x,y);c.scale(z,z*k);c.globalAlpha=Math.min(1,2*k);
    const r=(xx,yy,w,hh,color)=>{c.fillStyle=color;c.fillRect(xx,yy,w,hh)};
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      r(0,-17,25,16,'#19232c');r(14,-20,11,17,'#19232c');r(24,-17,4,11,'#19232c');
      r(2,-15,23,9,'#33435a');r(13,-18,10,8,'#556679');r(16,-17,7,4,'#728298');
      r(5,-10,13,5,'#111a29');r(9,-10,9,2,'#90755a');r(4,-13,4,7,'#c9ac79');
      r(0,-20,8,5,'#774c41');r(0,-20,7,3,'#ebbd92');c.restore()
    }
    c.restore()
  }
  function stance49(a,me,t,act){
    const d=duel49,swing=me?d.slash:d.cut;
    const action=(me?d.hurt:d.hit)?'hit':me&&d.dodge?'dash':swing?'attack':(me?d.guard||d.shield:d.aim)?'guard':act;
    actor(c,a.id,a.x,a.y,a.h,a.dir,action,t*1000,0,{...a,face:0,work36:false,battle39:me,soul:d.soul.index,swing,action:d.art?'skill':'attack',wind:swing>.22});
  }
  function effects49(t){
    if(rest49&&!small){
      c.save();c.globalAlpha=rest49.k;
      for(let i=0;i<13;i++){
        const v=(i*.37+t*.44)%1;
        c.fillStyle=i%2?'#f9dc8b':'#afffec';
        c.fillRect(hero.x+Math.sin(i*12+t*2)*43,hero.y-v*93,2,4)
      }
      c.restore()
    }
    const d=duel49;if(!d)return;
    c.save();c.lineCap='round';
    for(const [src,dest,f,col] of [[hero,d.a,d.fx,d.art?'#70fff1':'#ffe2aa'],[d.a,hero,d.cut,'#ff9569']]){
      if(!f)continue;
      const angle=Math.atan2(dest.y-src.y,dest.x-src.x),reach=dis(src,dest);
      c.globalAlpha=Math.min(1,f*5);c.strokeStyle=col;c.lineWidth=4;
      c.beginPath();c.arc(src.x,src.y-32,Math.min(reach,76),angle-.82,angle+1.1);c.stroke();
      if(src===hero&&d.art){
        c.beginPath();c.moveTo(src.x,src.y-33);c.quadraticCurveTo((src.x+dest.x)/2,src.y-95,dest.x,dest.y-25);c.stroke()
      }
    }
    c.globalAlpha=1;
    if(d.stun||d.aim){
      c.textAlign='center';c.font='bold 20px serif';c.strokeStyle='#302322';c.lineWidth=4;c.fillStyle=d.stun?'#a9ebdc':'#ffba89';
      const args=[d.stun?'破绽':d.aim<.32?'出招！':'蓄势',d.a.x,d.a.y-d.a.h-8];
      c.strokeText(...args);c.fillText(...args)
    }
    c.restore()
  }
'''
assets['duel49.css']=r'''.world32.match49>:not(.field32):not(.pad32):not(.bar49){display:none!important}
.world32.match49>.field32{pointer-events:none}
.world32 .bar49,.world32 .hint49{position:absolute;z-index:42;inset:0;pointer-events:none;text-align:center;font:600 clamp(12px,2.4vh,16px)/1.5 "Songti SC",serif;color:#ffefc9;text-shadow:0 1px 3px #19100c}
.world32 .hint49{inset:auto 8% 28%;background:linear-gradient(90deg,transparent,#191c1bee 19% 81%,transparent);padding:9px}
.world32 .bar49 .readout49{position:absolute;left:50%;top:max(8px,env(safe-area-inset-top));width:min(90%,570px);transform:translateX(-50%);padding:6px 12px;background:linear-gradient(90deg,transparent,#112121eb 12% 88%,transparent)}
.world32 .bar49 strong{font-size:1.1em;letter-spacing:.06em}
.world32 .bar49 progress{width:27%;height:8px;vertical-align:middle;accent-color:#84d8ad;margin:0 6px}
.world32 .bar49 progress+progress{accent-color:#dc875b}
.world32 .bar49 .buttons49{position:absolute;bottom:max(15px,env(safe-area-inset-bottom));right:max(15px,env(safe-area-inset-right));display:flex;align-items:end;gap:6px}
.world32 .bar49 button{pointer-events:auto;display:flex;flex-direction:column;gap:0;justify-content:center;align-items:center;border-radius:50%;min-height:0;padding:0;width:clamp(51px,13vh,78px);aspect-ratio:1;border:2px solid #c6aa77;background:radial-gradient(#473126,#1a1919);box-shadow:inset 0 0 0 2px #211812,0 2px 7px #20110970;color:#fdeccc;font:inherit;cursor:pointer;touch-action:none}
.world32 .bar49 button:last-child{background:radial-gradient(#307e72,#17332f);border-color:#8cd5b0}
.world32 .bar49 button:active{transform:scale(.94)}
.world32 .bar49 button small{display:block;font:11px system-ui;color:#e0c8a1}
.world32 .bar49 .leave49{position:absolute;top:max(10px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));border-radius:4px;aspect-ratio:auto;width:auto;padding:5px 10px}
.world32 .sit48{touch-action:none;-webkit-touch-callout:none}
.world32 .sit48.held49{filter:brightness(1.45)}
@media(max-width:650px){.world32 .bar49 .readout49{width:76%;left:43%;padding:4px 0}.world32 .bar49 .leave49{padding:5px}.world32 .bar49 .buttons49{gap:3px;right:8px}}
'''
assets['river49.css']=r'''.world32 .field32{filter:saturate(.79) brightness(.935) contrast(.99)}
.world32 .life36.angling49{display:flex;flex-direction:column;width:min(96%,1110px,184vh);height:auto;max-height:96%;padding:clamp(7px,1.4vh,18px);gap:6px;background:#152f31;border-radius:8px;border:1px solid #b89760;overflow:hidden}
.world32 .angling49 .lifeGrid36{display:grid;grid-template-columns:1fr auto;grid-template-rows:minmax(0,1fr) auto;gap:6px 14px;overflow:hidden;padding:0;align-items:center}
.world32 .angling49 .river49{display:block;grid-column:1/-1;width:100%;height:auto;max-height:69vh;cursor:crosshair;touch-action:manipulation;image-rendering:pixelated}
.world32 .angling49 .creel49{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:clamp(12px,2.4vh,19px);padding-left:8px;line-height:1.35;color:#e9e7cf}
.world32 .creel49 b{font-size:.86em;color:#99d6be;white-space:nowrap}
.world32 .angling49 .lifeGrid36 button{min-width:120px;min-height:36px;width:auto;text-align:center;justify-content:center;padding:.42em 1em;margin:0}
.world32 .angling49.tug49 .lifeGrid36 button{background:#a83922;color:#fff5c3}
.world32 .angling49.tug49 .creel49 span{color:#ffcc60;font-weight:bold}
@media (hover:hover) and (pointer:fine){
 .world32 .angling49 .lifeGrid36 button:after{content:'  空格';opacity:.76;font-size:.8em}
 .world32 button:hover{border-color:#e7c079;filter:brightness(1.13)}
 .world32 button:focus-visible,.create45 button:focus-visible{outline:2px solid #fbd185;outline-offset:-3px}
 .world32 .hand32.ready32:after{content:'  E';color:#ffe395;font-size:.84em}
}
@media(max-height:470px){.world32 .angling49 .river49{max-height:59vh}.world32 .angling49 .lifeHead36{min-height:26px}}
#overlay .atlas49 article button.selected:is(:hover,:focus,:active){background:#fff1d1;color:#7e2f19}
#overlay .creator49 .etch49 em{width:auto;height:auto;display:block;min-height:0;min-width:0;line-height:1.12;white-space:nowrap;writing-mode:horizontal-tb;letter-spacing:.06em;padding:.25em;bottom:2%}
.world32:has(.cover32,.atlas46,.answers32:not([hidden])) .hint49{display:none}
@media(hover:hover) and (pointer:fine) and (min-width:960px) {
  .world32 .pad32{opacity:0;pointer-events:none}
  .world32:not(.match49):not(.dialogue49):has(.bottom48:not([hidden]))::before{
    content:"W A S D  走动　·　E  交互";position:absolute;z-index:1;bottom:3.4%;left:2%;color:#fff3ce;pointer-events:none;
    font:500 clamp(12px,1.15vw,17px) system-ui;letter-spacing:.05em;padding:.5em .9em;
    background:linear-gradient(90deg,#11231ee0,#19282491);border-left:2px solid #d4ae6a;text-shadow:0 1px #000
  }
  .world32 .combat48 span::after,.world32 .sit48 span::after{opacity:.8;color:#fff5c7;font:500 .78em system-ui;padding-left:.4em}
  .world32 .combat48 span::after{content:'F'}
  .world32 .sit48 span::after{content:'长按 M'}
}
'''
assets['bank49.js']=r'''  let retrieve49=null;
  function flow49(t,fill){
   const u=small?0:t;
   for(let j=0;j<460;j++){
     const y=961+j*59%259,rate=(y<1000?32:48)+(j%9)*3;
     const x=(j*269.13+u*rate)%3140-90;
     if(x<camX-90||x>camX+width/scale+32||y<camY-3||y>camY+height/scale+6)continue;
     if(y<997&&(x<490||x>689&&x<1201||x>1560&&x<1880||x>2560&&x<2709))continue;
     const wave=Math.sin(u*2.4+j),w=9+Math.floor((wave+1)*10)+j%21;
     fill(x,y+wave*2,w,2,j%3?'#b5ffe450':'#133c4e4d');
     if(j%4===0)fill(x+6,y+4,w*.58,2,'#ebf6bc8b')
   }
   const lift=retrieve49,amount=lift?Math.min(1,(performance.now()-lift.start)/1070):0;
   if(lift&&amount>=1)retrieve49=null;
   if(m.reed49>=2&&!lift)return;
   const from=m.reed49===1||lift?.k===3?2882:2210,pull=Math.max(0,(amount-.29)/.71);
   const x=(from+Math.sin(t*1.6)*6)*(1-pull)+(hero.x+27)*pull;
   const y=(972+Math.sin(t*2.9)*3)*(1-pull)+(hero.y-24)*pull-27*Math.sin(pull*Math.PI);
   if(lift?.k===1){
    for(let i=0;i<3;i++){
     const dx=hero.x+20,dy=hero.y-44,sign=i===0?-1:1;
     c.beginPath();c.moveTo(dx,dy);c.strokeStyle=['#56e9cf','#246f83','#5ec7b0'][i];c.lineWidth=4-i;
     const n=Math.min(40,Math.round(amount*138));
     for(let j=0;j<=n;j++){
       let t=j/40,u=dx+(x-dx)*t+Math.sin(t*10+amount*5)*sign*16*Math.sin(t*Math.PI),v=dy+(y-18-dy)*t;
       c.lineTo(u,v);
       if(i!==1&&!(j%6))fill(u-4,v,9,4,'#6fe1c9')
     }
     c.stroke()
    }
   }
   for(let i=0;i<3;i++){
    const r=(t*.62+i/3)%1;c.lineWidth=2;c.strokeStyle='rgba(190,255,210,'+(1-r)+')';c.beginPath();c.ellipse(x+26*r,y,22+38*r,7+r*8,0,0,7);c.stroke()
   }
   fill(x-17,y-25,35,25,'#492b20');fill(x-14,y-23,29,21,'#b66d31');
   for(let i=0;i<4;i++)fill(x-14,y-22+5*i,30,2,'#e1a34c');
   for(let i=-3;i<=3;i++)fill(x+i*4,y-21,2,19,'#65361c66');
   for(let i=-2;i<=2;i++){fill(x+6*i,y-34+Math.abs(i)*3,6,10,'#1b5036');fill(x+i*7,y-35+Math.abs(i)*3,5,6,'#98bf4b')}
   fill(x-20,y-25,40,4,'#efc06a');fill(x+8,y-29,9,20,'#aa3b25');fill(x+10,y-27,3,14,'#ff855d');
   if(m.reed49!==1&&lift?.k!==3){
    c.save();
    if(lift?.k===2){const a=Math.min(1,amount*2.7);c.translate(2156-43*a,898-24*a);c.rotate(-a*.92);c.translate(-2156,-898)}
    fill(2155,897,103,14,'#533326');fill(2158,897,98,8,'#b1773e');fill(2161,898,92,2,'#dfb567');
    for(let i=0;i<3;i++)fill(2162+i*38,895,5,17,'#7d4b31');c.restore()
   }
  }
  function reeds49(a){
    if(m.reed49>=2)return soloLine(m.reed49===2?'药篓捡回来了，去广场交给桑大夫。':'河边只剩空荡荡的柳枝。',m.reed49===2?[['标出桑大夫',()=>pin48('doctor48')],bye]:[bye]);
    function take(k){
      if(m.reed49>=2)return;
      if(!small)retrieve49={start:performance.now(),k};m.reed49=2;m.lift49=k;gameSound.effect('find');
      log33('河里来的药篓 · 送回村口广场的桑大夫手上。');
      soloLine(['','蓝银草顺水缠牢篓把，一点点将它牵回了岸边。','把横木抬上滩头，伸手捞住了篓子。','顺着河堤绕到芦苇滩，药篓果然搁浅了。'][k],[['送回桑大夫那里',()=>pin48('doctor48')],['先收好',done]])
    }
    if(a.local==='reeds49')return m.reed49===1?soloLine('一角红布从苇丛里露了出来。就是它！',[['弯腰捡起',()=>take(3)],bye]):soloLine('芦苇根能拦住顺流漂来的东西。上游那截横木旁，像是挂着个红布头。',[['标出上游横木',()=>pin48('crate49')],bye]);
    if(m.reed49===1)return soloLine('沿河往东。过了木桩，看看芦苇滩。',[['标出芦苇滩',()=>pin48('reeds49')],bye]);
    const grass=myths.current()?.name==='蓝银草',strong=(state.birth?.stats?.[0]||0)>=7||/锤/.test(myths.current()?.name||''),options=[];
    if(grass)options.push(['蓝银草 · 缠住篓把',()=>take(1)]);
    if(strong)options.push(['搬开横木 · '+(state.birth?.stats?.[0]>=7?'力量 ≥ 7':'锤武魂'),()=>take(2)]);
    options.push(['绕岸到下游捡',()=>{m.reed49=1;log33('药篓漂往东边，沿河堤到芦苇滩寻找。');pin48('reeds49')}],bye);
    soloLine('横木外卡着桑大夫的药篓。要是任它漂下去，东边的芦苇滩应当拦得住。'+(!grass&&!strong?'没蓝银草，力气也差些，绕岸去吧。':''),options)
  }
'''
assets['east49.js']=r'''   // East of the square: a cart road through rice terraces, plus a narrow towpath.
   for(let x=2380;x<3030;x+=325){
     for(let j=0;j<4;j++)patch(0,0,80,396,x+j*82,0,84,396);
     patch(480,371,325,470,x,377,325,483);
     patch(1166,858,325,154,x,858);
   }
   // Furrows, alternating stones on the warm and the shaded side of the road.
   for(let x=2210;x<3030;x+=41){
     patch(241+ran(320),464,42,62,x,454,42,91);
     if(x>2375){patch(1125,385,41,39,x,391,42,50);patch(471,548,41,43,x,552,42,63)}
   }
   function dust49(x,y,w){
     for(let i=0;i<w;i+=3){
       let u=x+i-w/2,d=9+ran(6);
       f(u,y,4,d,['#ddae70','#ebbf82','#dca86e','#e3b679'][ran(4)]);
       if(!ran(7))f(u,y+3,4,2,ran(2)?'#f5d396':'#ba8957');
     }
   }
   f(1800,850,1230,33,'#daac6b');
   for(const x of [2416,2890])f(x-35,520,72,341,'#dbaf74');
   for(let x=1804;x<3027;x+=6){
     let y=865+5*Math.sin(x/63);
     for(let k=0;k<4;k++)dust49(x,y-18+k*8+ran(5),9);
     if(!ran(6))flag(x,y-10+ran(15),12+ran(12),9,'#ae9879','#ddc096')
   }
   for(const x of [2416,2890])for(let j=0;j<43;j++){
     const u=x+Math.sin(.155*j)*11,y=524+j*8;
     dust49(u,y,87+ran(21));
     if(!(j%2))flag(u-25+ran(26),y,24+ran(12),12,'#c7ac83','#efd09d')
   }
   for(let x=2250;x<3020;x+=16){
     if(ran(4))flag(x,484+ran(39),23+ran(14),12+ran(4),['#ccb894','#d2ac7e','#c19f78'][ran(3)],'#efce99')
   }
   function rice49(x,y,w,h){
     f(x-9,y-6,w+18,h+17,'#60482c');f(x-7,y-6,w+14,h+9,'#b68643');
     f(x-3,y-4,w+6,h+4,'#49674a');f(x,y,w,h,'#789b72');
     for(let n=0;n<w*h/150;n++){
       f(x+ran(w-14),y+ran(h),3+ran(12),2,ran(2)?'#c5c678':'#527e5c')
     }
     for(let j=0;j<h-8;j+=17)for(let i=4;i<w-7;i+=14){
       const u=x+i+ran(3),v=y+j+7+ran(5);
       f(u-4,v,12,3,'#374f37');f(u,v-12,3,14,'#456324');
       for(const d of [-1,1]){
        f(u+3*d,v-10,3,7,'#6f8a28');f(u+5*d,v-13,4,6,'#b5b538');
        f(u+6*d,v-13,4,3,ran(3)?'#e7cc54':'#d79e2e')
       }
     }
   }
   rice49(2493,607,319,92);rice49(2493,729,319,82);
   for(let i=0;i<4;i++)rice49(2416+i*150,303,121,98);
   for(let j=0;j<560;j++){
    const x=2473+ran(351),y=[599,703,722,819][ran(4)]+ran(9);
    if(j%8===0){ellipse(x,y,6+ran(6),3+ran(3),'#7a744d');f(x-3,y-3,6,2,'#d7c17b')}
    else{f(x,y-6,2,9,j%2?'#9ba43b':'#747f32');f(x+2,y-4,4,3,'#858f32')}
   }
   for(let j=0;j<340;j++){
     let x=2492+ran(303),y=(ran(2)?614:735)+ran(68);
     f(x,y,3,8,'#445e23');f(x-2,y-3,3,4,'#a99a2d');f(x-2,y-4,5,3,'#d1b94d')
   }
   for(let i=0;i<5;i++){
    let x=2512+i*60,y=600;
    f(x-3,y-32,7,43,'#593822');f(x-2,y-30,3,40,'#b4854b');
    for(let k=-2;k<3;k++)f(x-5,y-30+3*k,11,2,'#ead293');
    if(i<4)for(let j=0;j<60;j++)f(x+j,y-31+Math.sin(j*Math.PI/60)*6,2,2,'#b89464')
   }
   function willow49(x,y,sz){
     a.save();a.translate(x,y);a.scale(sz,sz);
     ellipse(24,0,108,28,'#1d353586');
     for(let [x1,y1,x2,y2,d] of [[0,-4,-16,-81,14],[-16,-81,5,-159,10],[-7,-68,69,-124,7],[-13,-90,-67,-134,6],[0,-5,28,0,4]]){
       woodPath(x1,y1,x2,y2,d+3,'#332920');woodPath(x1-1,y1-2,x2-1,y2,d,'#664128');woodPath(x1-d*.4,y1-2,x2-d*.4,y2,3,'#a57639')
     }
     for(let n=0;n<55;n++){
       let x=ran(188)-98,y=-177+Math.abs(x)*.37+ran(40);
       ellipse(x,y,18+ran(13),16+ran(6),['#244f34','#456a2a','#427135'][ran(3)]);
       for(let j=0;j<4;j++){
         let u=x-18+ran(34),v=y+ran(15),h=19+ran(69);
         for(let e=0;e<h;e+=4){
           let xx=u+Math.sin(e*.066)*6;
           f(xx,v+e,3,5,'#35562a');f(xx+(e%8===0?2:-2),v+e,4,6,['#659532','#8ca634','#aabb40','#537d2c'][(j+Math.floor(e/25))%4])
         }
       }
     }
     a.restore()
   }
   willow49(2482,396,1.5);willow49(2791,377,1.8);willow49(2991,810,1.3);
   bench(2531,426);bench(2718,424);
   for(const x of [2927,2970]){
     ellipse(x,417,20,7,'#54372990');
     f(x-9,257,18,162,'#3c2821');f(x-5,264,9,149,'#91643b');f(x-4,264,2,145,'#d49b57')
   }
   sign(2946,329,'东村口');sign(2421,604,'↓ 河堤');
   // Extension of the same river. Feather the transition into deeper water.
   let wave49=a.createLinearGradient(0,967,0,1220);
   for(let [p,c] of [[0,'#07585900'],[.17,'#087776'],[.53,'#16636b'],[1,'#174854']])wave49.addColorStop(p,c);
   f(0,967,3030,253,wave49);
   for(let i=0;i<5600;i++){
     let x=ran(3030),y=992+ran(228);
     f(x,y,4+ran(29),1+ran(3),['#8ccbbc23','#123f4c45','#b6f4db1c','#0a394c22'][ran(4)]);
   }
   for(let x=2605;x<2688;x+=16){
     ellipse(x,958+ran(18),14,6,'#144b52');
     f(x,919,10,42,'#392a21');f(x+2,921,6,34,'#93653b');f(x-1,922,12,3,'#d5a35c')
   }
   // Blue occlusion under the eaves, slanted sun on the street and mottled shade.
   for(let [x,y,w,h] of [[92,329,389,44],[507,336,365,44],[938,324,355,49],[1364,334,391,39],[1998,339,353,42],[92,818,375,48],[1263,816,455,40]]){
     for(let j=0;j<h;j+=2)f(x+j*.82,y+j,w,2,'rgba(32,23,44,'+(.44-j/h*.38)+')');
   }
   for(let [x,y,r] of [[1942,432,176],[1770,390,90],[510,700,70],[1145,731,100],[2446,423,128],[2782,415,169],[2964,824,89],[40,494,82]]){
     ellipse(x,y,r,Math.floor(r*.38),'#162b3527');
     for(let j=0;j<236;j++){
       let u=ran(628)/100,d=Math.sqrt(ran(120)/100);
       ellipse(x+Math.cos(u)*r*d,y+Math.sin(u)*r*.48*d,3+ran(16),2+ran(6),j%7?'#162b3526':'#ffe49338')
     }
   }
   const wash=a.createLinearGradient(0,0,310,1020);
   wash.addColorStop(0,'#1f394741');wash.addColorStop(.55,'#ffdf9207');wash.addColorStop(1,'#2b354729');
   f(0,0,3030,1220,wash);
'''
assets['fish49.js']=r'''  function fish46(spot){
   const fast=spot==='rapid49',period=(fast?.97:1.49)+(m.rod48?.5:0);
   const p=page36(fast?'风汊 · 急水':'柳岸 · 缓水','',done,'angling49');
   const parent=tile,scene=el('canvas','river49',p.grid),status=el('div','creel49',p.grid);
   scene.width=800;scene.height=340;
   scene.setAttribute('aria-label','点水面或按空格抛竿，等漂尖沉没再收竿');
   const msg=el('span','',status,'等红漂整个沉入水下，再收竿。'),amount=el('b','',status);
   msg.setAttribute('aria-live','polite');
   const key=p.add('抛竿',pull,'','gold36');
   scene.onclick=pull;
   const g=scene.getContext('2d');g.imageSmoothingEnabled=false;
   const rect=(x,y,w,h,s)=>{g.fillStyle=s;g.fillRect(x|0,y|0,w,h)};
   function oval(x,y,w,h,s){g.fillStyle=s;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
   function line(x,y,u,v,col,w=1){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
   function ring(x,y,r,a){
    g.strokeStyle='rgba(227,255,216,'+a+')';g.lineWidth=1.5;g.beginPath();g.ellipse(x,y,r,.245*r,0,0,7);g.stroke()
   }
   let t=0,clockF=0,bite=0,phase='ready',caught=0;
   function refresh(){amount.textContent='河鲫 × '+count36(1)+(m.rod48?'　看漂 +0.5 秒':'');scene.dataset.phase=phase}
   function set(next,text,caption){
    phase=next;t=0;msg.textContent=text;key.textContent=caption;
    key.disabled=next==='land'||next==='cast';
    p.wall.classList.toggle('tug49',next==='bite');refresh()
   }
   function pull(){
    if(!live36(parent))return;
    if(phase==='ready'){
      if(count36(1)>=99){msg.textContent='鱼篓满了，去客栈做道鱼吧。';return}
      bite=(fast?1.25:1.95)+Math.random()*2.8;
      set('cast','线往前送，等它落稳。','抛竿中');gameSound.effect('cast46')
    }else if(phase==='wait')set('ready','早了一点，鱼还在试饵。','再抛一竿');
    else if(phase==='bite'){
      caught=Math.min(99-count36(1),m.bay42Bits&4?2:1);
      if(caught){add36('i1',caught);add36('x1',1,9);save();gameSound.effect('find')}
      set('land','提起来了！','提鱼中')
    }
   }
   function carp(x,y,w,color,tail,flop){
    g.save();g.translate(x,y);g.rotate(flop);g.scale(w,w);
    oval(0,0,18,8,color);oval(18,-3,6,4,tail);oval(18,4,6,4,tail);
    rect(-10,-7,16,2,tail);rect(-12,-3,3,3,'#16272e');rect(-3,2,8,3,tail);
    if(phase==='land'){rect(-11,-6,10,1,'#fff5c6');rect(-11,-3,1,1,'#fff')}
    g.restore()
   }
   function draw(){
    const z=clockF,flow=fast?79:24;
    const water=g.createLinearGradient(0,0,0,340);
    for(const [a,col] of [[0,'#223e48'],[.245,'#096b68'],[.36,'#28736c'],[.64,'#286961'],[1,'#183e4b']])water.addColorStop(a,col);
    rect(0,0,800,340,water);
    if(sheet.naturalWidth&&!room){
      g.drawImage(villageExterior45(sheet),fast?2180:70,742,800,210,0,-113,800,200);
      rect(0,0,800,90,'#193e4845');
      for(let i=0;i<12;i++)rect(0,76+i,800,1,'rgba(11,100,98,'+(i/12)+')')
    }
    for(let i=0;i<285;i++){
     let x=(i*137.83+z*flow*(.64+(i%9)*.09))%850-44,y=89+i*79%253+Math.sin(z*1.3+i)*2;
     rect(x,y,5+i%34,1+i%2,i%3?'#8fddd03b':'#183f5036');
     if(i%5===0)rect(x+6,y-3,9,2,'#dcf6be7a')
    }
    for(let i=0;i<3;i++)carp(754-(z*24+i*318)%834,146+59*i+Math.sin(z+i)*11,.84,'#103f485d','#0c41495c',Math.sin(z*4+i)*.12);
    for(let i=0;i<5;i++){
      let x=707+34*Math.sin(i*9)+i*15,y=291+Math.sin(i*2+z*.86)*18;
      oval(x,y,21,8,'#0d4049');oval(x,y-3,20,8,'#53804a');oval(x-4,y-6,12,3,'#8ca953')
    }
    for(let i=0;i<5;i++)oval(730+8*Math.sin(i*1.26),275+4*Math.cos(i*1.26),5,4,'#f0c6ae');
    oval(730,275,4,3,'#efb94d');
    rect(0,248,238,42,'#132d3399');rect(0,241,235,24,'#492d24');
    for(let i=0;i<9;i++){
      let x=i*26;rect(x,204,25,45,i%3?'#9e673d':'#b67c4e');rect(x,204,23,3,'#ddac67');
      for(let j=0;j<4;j++)rect(x+4+j*5,206+(i+j)%6*5,2,11,'#7149319e');
      rect(x+10,243,4,3,'#5f3e2c')
    }
    for(let x of [33,194]){
      rect(x,231,19,40,'#402921');rect(x+3,231,11,38,'#6e4527');
      for(let y of [242,247,252])rect(x-2,y,22,3,'#d1a169');
      oval(x+9,231,10,4,'#d1a568');oval(x+9,231,6,2,'#7b4f30')
    }
    const cast=phase==='cast',land=phase==='land',bit=phase==='bite',wait=phase==='wait';
    const a=cast?Math.min(t/.78,1):phase==='ready'?0:1,k=land?Math.min(1,t/.88):0;
    const swing=cast?Math.min(1,a*1.75):a,angle=.46+(1-swing)*1.02+(cast?Math.sin(a*Math.PI*2)*.59:0)+k*1.04;
    const tipX=185+Math.cos(angle)*164,tipY=181-Math.sin(angle)*164+(bit?16+Math.sin(z*26)*7:0);
    const fx=tipX+(fast?236:188)*a*(1-k)+(wait?Math.sin(t*2)*6:0)+k*39,fy=tipY+63+(228-tipY-63)*a-(cast?Math.sin(a*Math.PI)*116:0)+Math.sin(z*5)*2+(bit?28:0)-k*118+(wait&&bite-t<.7?Math.sin(t*20)*5:0);
    actor(g,'hero',149,227,114,1,'idle',z*1000,0,hero);
    line(153,197,185,181,'#1e2833',12);line(153,196,181,182,'#3a5c77',8);
    oval(181,184,6,6,'#efbf88');
    for(let [w,col] of [[5,'#41241e'],[2.4,'#d7ae67']]){
     g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(173,187);g.quadraticCurveTo((tipX+185)*.5+10,(tipY+181)*.5-(bit?52:12),tipX,tipY);g.stroke()
    }
    g.strokeStyle='#fdf1c7c9';g.lineWidth=1.3;g.beginPath();g.moveTo(tipX,tipY);g.quadraticCurveTo((tipX+fx)*.5,(tipY+fy)*.5+(wait?28:3),fx,fy);g.stroke();
    if(wait||bit||land)for(let i=0;i<3;i++){
      let r=(t*(bit?2.7:1)+i/3)%1;ring(phase==='land'?531:fx,228,8+r*(bit?81:52),1-r)
    }
    if(bit||land||wait&&t<.34)for(let i=0;i<12;i++){
      const r=(t*2.7+i/12)%1;rect((land?532:fx)+(i%2?1:-1)*r*(i+3)*4,228-33*Math.sin(r*3.14),3,3,'#e8f8c3')
    }
    if(land)carp(fx,fy+20,1.3,'#d6c587','#ab6434',1.35+Math.sin(z*21)*.4);
    else if(!bit){rect(fx-2,fy-25,4,27,'#ffdfac');rect(fx-3,fy-25,6,11,'#ff5741');oval(fx,fy-5,5,7,'#f69b38');rect(fx-5,fy-3,10,2,'#fff2ce')}
    if(sky45.rain>.12)for(let i=0;i<38;i++){let x=i*123%800,r=(z*1.4+i/38)%1;ring(x,103+i*83%236,18*r,.58*(1-r))}
   }
   refresh();draw();
   game36={parent,fish46:true,pull,tick(dt){
     if(document.hidden)return;
     t+=dt;clockF+=dt;
     if(phase==='cast'&&t>=.78)set('wait','漂尖轻点是试饵，先别急。','收竿');
     if(phase==='wait'&&t>=bite){set('bite','沉漂了！现在收竿！','提竿！');gameSound.effect('bite46')}
     if(phase==='bite'&&t>period)set('ready','线松了，鱼跑回了深水。','再抛一竿');
     if(phase==='land'&&t>1.18)set('ready','河鲫 × '+caught+' 已入篓，能带去客栈做饭。','再抛一竿');
     draw()
   }}
  }
'''
"""V49. Match the opening draft and the actual real-time battle configuration."""
from pathlib import Path

def sheet49(s):
    def edit(before,after):
        nonlocal s
        assert before in s,before[:90]
        s=s.replace(before,after,1)
    def block(start,end,content):
        nonlocal s
        i=s.index(start)
        j=s.index(end,i+len(start))
        s=s[:i]+content+s[j:]
    def source(ext):
        return assets['sheet49.'+ext]
    edit('</head>', '<style>\n'+source('css')+'\n</style></head>')
    edit("['枯木逢春','施放本命技时回复 8 生命']", """['枯木逢春','施放本命技时回复 8 生命'],
  ...gates49.map(([name,attr,min,bonus])=>[name,['力量','体魄','身法','悟性','魂力'][attr]+' ≥ '+min+' 时，'+bonus])""")
    edit(" const gifts=[\n  ['明察秋毫'", """ const gates49=[
  ['力透千钧',0,9,'攻击 ×1.13',c=>c.power*=1.13],
  ['山岳不移',1,9,'减伤 +8%',c=>c.defense+=.08],
  ['飞鸿踏影',2,9,'普攻范围 +15%',c=>c.reach+=.15],
  ['过目不忘',3,9,'冷却耗时 −10%',c=>c.cooldown-=.10],
  ['沧海纳川',4,9,'初始魂力 +20',c=>c.energy+=20],
  ['金石为骨',0,8,'生命上限 +17',c=>c.hp+=17],
  ['以静制动',1,8,'初始魂力 +16',c=>c.energy+=16],
  ['一叶知秋',2,8,'攻击 ×1.08',c=>c.power*=1.08]
 ];
 const ready49=(stats,i)=>!gates49[i-24]||stats?.[gates49[i-24][1]]>=gates49[i-24][2];
 const gifts=[
  ['明察秋毫'""")
    edit("  switch(mod){\n   case 8:c.power*=1.09;", """  if(gates49[mod-24]&&ready49(p.birth.stats,mod))gates49[mod-24][4](c);
  switch(mod){
   case 8:c.power*=1.09;""")
    pos=s.index(" const gifts=[\n  ['明察秋毫'")
    i=s.index(' return {',s.index(' function apply(p,c){',pos))
    # Export beside the existing trait list.
    j=s.index('gifts,',i)
    assert j-pos<20500
    s=s[:j]+'ready49,'+s[j:]
    edit("     d.gift=d.stats[4];d.bound48=d.spirit;", """     if(!active49()){page=5;return draw()}
     d.gift=d.stats[4];d.bound48=d.spirit;""")
    block('  const hints=[\'攻击倍率 +1.2%', '  function snapshot(){', '')
    helpers,creator=source('js').split('/*CREATOR*/')
    edit(' function create45(d,finish){',helpers+' function create45(d,finish){')
    block('  function preview47(c){','   actions(node,(k,v)=>{',creator)
    edit("    if(k==='minus'&&d.stats[v]>3)d.stats[v]--;", """    before49=figures49(snapshot(),myths.byId[d.spirit]);
    if(k==='path')d.stats=profiles[v].slice();
    if(k==='minus'&&d.stats[v]>3)d.stats[v]--;""")
    edit("    if(k==='tab')page=+v;", """    if(k==='tab')page=+v;
    if(k==='tab'||k==='look'||k==='age')before49=null;""")
    edit("    if(k==='gift'){d.knack=+v;choice47=true}\n    draw()", """    if(k==='gift'){d.knack=+v;choice47=true}
    draw(k+'/'+v,k==='tab'||k==='path'||k==='clear'||k==='even'?0:node.querySelector('.scroll49').scrollTop)""")
    edit(" function book(initial,pick,back){\n  let m=myths.byId", " function book(initial,pick,back,context49){\n  let m=myths.byId")
    for _ in range(2):
        edit("book(d.spirit,id=>{d.spirit=id;picked=true;draw()},draw)", "book(d.spirit,id=>{before49=figures49(snapshot(),myths.byId[d.spirit]);d.spirit=id;picked=true;draw()},()=>draw(),id=>{const old=d.spirit;try{d.spirit=id;return snapshot()}finally{d.spirit=old}})")
    edit("root.classList.add('codex30');", "root.classList.add('codex30','atlas49');")
    block("    root.querySelector('.leaf30').innerHTML=pool.length?", "    for(const act of ['flash','confirm'])", """    const cfg=context49?.(m.id)||{cooldown:1,reach:1};
    root.querySelector('.leaf30').innerHTML=pool.length?'<div class="print30">'+wood30.svg(m)+'<span>'+groups[category(m)]+'</span></div><div class="note30"><small>第 '+String(m.index+1).padStart(3,'0')+' 录　/　'+school[k]+'</small><h2>'+m.name+'</h2><b>'+m.skill+'　·　'+pat.effectLabel+'</b>'+range49(m,cfg)+'<p>'+pat.steps+'</p><p>'+tactic49(m)+'</p><p class="awaken49">满魂耗 100，附体 4 秒。'+(action22.sig26(m)||'')+'</p></div>':'<div class="nil30">没有找到匹配的武魂。'+btn('clear','清空搜索')+'</div>';
""")
    edit("wood30.svg(v)+'<span>'+v.name+'</span>',v===m)", "wood30.svg(v)+'<span>'+v.name+'<small>'+school[build22.school(v)]+' · '+v.skill+'</small></span>',v===m)")
    edit("   input.oninput=()=>{search=input.value.trim();pos=0;if(!search)tab=category(m);list()};", """   input.oninput=()=>{search=input.value.trim();pos=0;if(!search)tab=category(m);list()};
   box.onpointerover=e=>{
     const b=e.target.closest('button[data-act]');
     if(!b||e.pointerType!=='mouse'||b.contains(e.relatedTarget))return;
     const item=myths.byId[b.dataset.act.split('/')[1]];
     if(item)b.title=tactic49(item)+'　'+skill48(item).cost
   };
   box.onkeydown=e=>{
     const n=[...box.children],b=e.target.closest('button'),step=({ArrowLeft:-1,ArrowRight:1,ArrowDown:2,ArrowUp:-2})[e.key];
     if(!step||!b)return;
     e.preventDefault();e.stopPropagation();
     const next=n[n.indexOf(b)+step];if(next){next.focus();next.click()}
   };""")
    edit(" return {detail48,origin48,name,rename,create45,book", " return {range49,tactic49,detail48,origin48,name,rename,create45,book")
    edit("const p=page36('魂技 · '+s.name,birth16.detail48(s,b.style),done,'journal48');", """const p=page36('魂技 · '+s.name,'',done,'moves49');
    const study=el('div','study49',p.grid);
    study.innerHTML='<div>'+wood30.svg(s)+'</div><article><strong>'+s.skill+' · '+action22.patterns[s.index].effectLabel+'</strong>'+birth16.range49(s,b,b.style)+'<p>'+birth16.tactic49(s,b.style)+' 满魂耗 100，附体 4 秒。</p></article>';""")
    edit("el('div','spirit32',wall,'本命已定 · '+s.name+'　'+ascent.name()+'　·　'+ascent.size()+' 环');", """wall.classList.add('soul49');
    const seal=el('div','seal49',wall);
    seal.innerHTML=wood30.svg(s)+'<div><small>本命已定　·　'+ascent.name()+'　'+ascent.size()+' 环</small><strong>'+s.name+'</strong></div>';
    wall.insertBefore(seal,grid);""")
    edit("if(gift)el('div','gift46',grid,'开局词条　'+gift[0]", "if(gift)el('div','gift46',grid,(b.knack>=24?(narrative22.ready49(stats,b.knack)?'已激活　':'未激活　'):'开局词条　')+gift[0]")
    edit("root.className='b22';root.setAttribute('aria-label','即时战斗配置');", "root.className='b22 arts49';root.setAttribute('aria-label','武学与战斗配置');")
    return s

s=sheet49(s)
from pathlib import Path

def people49(s):
    def one(before, after):
        nonlocal s
        assert s.count(before)==1,(s.count(before),before)
        s=s.replace(before,after)
    def file(ext):return assets['people49.'+ext]
    one('</head>', '<style>\n'+file('css')+'\n</style></head>')
    one(" function validLife36(m){", """ const villageFields49={source49:14,cause49:4,mate49:8,back49:14,reach49:13,
   chat49A:127,chat49B:127,bond49xA:127,bond49xB:127,ear49A:127,ear49B:127,saw49A:127,saw49B:127,def49A:127,def49B:127};
 function validLife36(m){
   for(const [key,limit] of Object.entries(villageFields49))if(m[key]>limit)return false;
   if(!!m.source49!==!!m.cause49||(!m.source49&&(m.reach49||m.mate49||m.back49)))return false;""")
    one("k=>k!=='bay42Gate'", "k=>!Object.hasOwn(villageFields49,k)&&k!=='bay42Gate'")
    one("model:id32%10,power:.68}))", "model:id32%10,power:friends[m.mate49-1]?.[0]===name ? .56 : .68}))")
    one(" function change37(i,d,share=false){",file('js')+" function change37(i,d,share=false,reason49=1){")
    one("   if(share&&v!==old){", """   if(m.source49===i+1&&old<=-20&&v>-20){
     clearRumor49();addLog(call49(i)+' 愿意替你把事情说开，闲话不再传了。')
   }
   if(share&&v!==old&&d<0&&v<=-20){startRumor49(i,reason49);return}
   if(share&&v!==old){""")
    one("change37(owner,-18,true)", "change37(owner,-18,true,4)")
    one("  const stories35=()=>[", "  const stories35=()=>[\n    ...murmurs49(),")
    one("+tier37(j)+'）',done);", "+tier37(j)+'）',done,'peopleMenu49');")
    one("const blocked=viewing||talking||!!passing;", """const blocked=viewing||talking||!!passing;
      crew.classList.toggle('ask49',!!m.mate49);""")
    for delta,cause in [(-55,2),(-32,3)]:
        one(f'change37(i,{delta},true)',f'change37(i,{delta},true,{cause})')
    one("   prevPart36=workPeriod36();\n   const job=", """   prevPart36=workPeriod36();
   if(m.reach49){spread49();save()}
   const job=""")
    one("     friends.forEach((f,i)=>{\n      const can=friendOK", """     if(m.mate49&&gossip49())btn(grid,friends[m.mate49-1][0]+'想私下问你几句 · 助战减弱',askMate49,'at32');
     friends.forEach((f,i)=>{
      const can=friendOK""")
    one("    if(!m.greet48){m.greet48=1;", "    const new49=!m.greet48;if(!m.greet48){m.greet48=1;")
    one("return voice('头回进村吧？萧教习在武馆等你。',", """return voice(new49?'头回进村吧？萧教习在武馆等你。':m.rainQuest48===2?'药送到了。小满刚还跑来跟我要糖呢。':part()===4?'进来坐。大晚上的，什么事这么急？':'找萧教习？他在武馆。还是要找别人？',""")
    one("   firstGreeting=village&&!!a.resident;", """   firstGreeting=village&&!!a.resident;
   greeting49=village&&(a.resident||/^(?:chief48|doctor48|trader48|chat48|fisher48|folk46[0-2])$/.test(a.local))?a:null;
   if(!village&&a.id>=0&&rumorAbroad49())greeting49=a;
   if(village&&greeting49&&m.reach49&&(!a.resident||!heard49('ear49',a.i)))spread49(a.resident?a.i:-1);""")
    one("i===1||i===11?'你走开！':'我今天不想跟你说话。'", "moments49[i][5]")
    one("let firstGreeting=false;", "let firstGreeting=false,greeting49=null;")
    one("function wipe(){wakeUntil=0;", "function wipe(){root.classList.remove('dialogue49');greeting49=null;wakeUntil=0;")
    one("el('strong','',bubble,a.name+(known?' · '+tier37(a.i):''))", """const title49=el('strong','',bubble,a.name);
    if(known)el('small','',title49,[a.job,tier37(a.i)].filter(Boolean).join('　'))""")
    one("   el('span','',bubble,text);bubble.hidden=false;", """   if(a===hero&&root.classList.contains('dialogue49'))el('strong','',bubble,'我');
   el('span','',bubble,text);bubble.hidden=false;""")
    one("     opts=opts.slice();opts.splice(Math.max(0,opts.length-1),0,people36(friend),['闲聊 · '+friend.job,()=>voice(daily(friend))])", """     // Keep each quest answer and its follow-ups next to the line it answers.
     if(room===7&&friend.i===6){
       const peach49=lines,options49=opts.slice(5);
       lines=[[friend.name,sky45.rain>.2?'帕子在柜上，先擦擦雨水。灶上还有热汤。':m.inn46?'楼上房间给你留着。先吃一口，还是回房？':part()===4?'还好你赶得巧，炉火还没撤。要宿一晚？':'里边坐，窗边能望见河。想吃点什么？']];
       opts=[...opts.slice(0,5),['那筐桃子呢？',()=>say(peach49,options49)],bye]
     }
     opts=opts.slice();opts.splice(Math.max(0,opts.length-1),0,aside49(friend),people36(friend),['闲聊 · '+friend.job,()=>voice(daily(friend))])""")
    one("   reset();wipe();talking=true;\n   const parts=lines.flatMap", """   if(greeting49&&greeting49===who&&gossip49()){
     const opt49=rumor49(who);
     if(opt49)opts=[opt49,...opts]
   }
   reset();wipe();talking=true;
   root.classList.toggle('dialogue49',!!(!film&&who&&!who.prop&&!who.pet&&who!==hero&&!(who.id<0)));
   const parts=lines.flatMap""")
    one("   if(e.type==='keyup'){pressed.delete(e.code);return}", """   if(e.type==='keyup'){pressed.delete(e.code);return}
   if(reply49(e))return;""")
    return s

s=people49(s)
from pathlib import Path
import re

def duel49(s):
    base=Path(__file__).parent
    def edit(a,b):
        nonlocal s
        assert s.count(a)==1, (a,s.count(a))
        s=s.replace(a,b)
    s=s[:s.index('  function meditate48(){')]+assets['duel49.js']+s[s.index('  function dummy48(local=true){'):]
    edit('</head>','<style>\n'+assets['duel49.css']+'\n</style></head>')
    edit('  let wakeUntil=0;', '  let wakeUntil=0,duel49=null,rest49=null,hold49=null;')
    edit('      const pinned=target?.a===a', '      if(duel49?.a===a){cast.push(a);continue}\n      const pinned=target?.a===a')
    edit('if(!passing&&!viewing&&!talking)watchHome41();','if(!duel49&&!rest49&&!passing&&!viewing&&!talking)watchHome41();')
    edit('if(slot>=20&&slot<34&&!talking&&!viewing)for','if(!duel49&&slot>=20&&slot<34&&!talking&&!viewing)for')
    edit("el('span','',sit,'打坐冥想');","el('span','',sit,'打坐冥想');wire49(sit);fight.title='就地切磋 · F';")
    edit('   if(!here()||passing||e.altKey||e.ctrlKey||e.metaKey)return;', '   if(!here()||passing||e.altKey||e.ctrlKey||e.metaKey)return;\n   if(key49(e))return;')
    edit('  const hide=e=>{\n    reset();','  const hide=e=>{\n    reset();hold49=null;')
    edit("if(village){life(dt);ambience36(dt)}","tick49(dt);\n   if(village){life(rest49&&!rest49.rising?dt*6:dt);ambience36(dt)}")
    edit('const steering45=village&&!target','const steering45=!duel49&&!rest49&&village&&!target')
    edit('   if(!film&&!viewing&&target){','   if(rest49){if(vx||vy)rise49();vx=vy=0}\n   if(!film&&!viewing&&target){')
    edit('const sp=(legs48()?.86:1)*','const sp=(duel49?.65:1)*(legs48()?.86:1)*')
    edit('   if(!film&&!viewing&&!talking)for(const a of cast){','   ground49(time);\n   if(!film&&!viewing&&!talking)for(const a of cast){\n    if(duel49?.a===a)continue;')
    edit('    const atWork=!a.pass38&&a.resident','    const atWork=duel49?.a!==a&&!a.pass38&&a.resident')
    edit('    actor(c,a.id,x,a.y,a.h,d,act,time*1000,me?hero.face:0,a);', '''    if(me&&rest49)pose49(time);
    else if(duel49&&(me||a===duel49.a))stance49(a,me,time,act);
    else actor(c,a.id,x,a.y,a.h,d,act,time*1000,me?hero.face:0,a);''')
    edit('    if(!passing&&!loft46)eavesdrop();shade36()\n   }','    if(!passing&&!loft46)eavesdrop();shade36()\n   }\n   effects49(time);')
    edit(re.search(r"if\(room===9&&friend.i===4\)opts=.*",s)[0],"""if(can49(friend)&&![8,9].includes(friend.i))opts=[[friend.i===4?'请教习陪练':'切磋',()=>begin49(friend)],...opts];""")
    start=s.index("    voice(words,[['切磋',()=>spar(")
    s=s[:start]+"    voice(words,[['切磋',()=>begin49(a)],bye])\n"+s[s.index('  }\n  function port33(a)',start):]
    edit('   const foe=enemy.id,id=who.name;',"""   if(village&&enemy?.resident&&!ally&&!rule33&&/恩怨/.test(title))return begin49(enemy,win);
   const foe=enemy.id,id=who.name;""")
    return s

s=duel49(s)
def edit(a,b,n=1):
 global s
 assert n==0 or s.count(a)==n,(a,s.count(a))
 s=s.replace(a,b)
edit('</head>','<style>\n'+assets['river49.css']+'\n</style></head>')
edit('V48.3','V49',0)
edit("dbKey=legacyKey45+'-v48.1'","dbKey=legacyKey45+'-v49'")
edit("const prior45=localStorage.getItem(legacyKey45+'-v48')","const prior45=localStorage.getItem(legacyKey45+'-v48.1')||localStorage.getItem(legacyKey45+'-v48')")
edit('ext.width=2380;ext.height=1012','ext.width=3030;ext.height=1220')
edit('[2380,1012]','[3030,1220]')
edit('room34?2380:1200','room34?3030:1200')
edit('room34?1012:675','room34?1220:675')
edit('45,262,2335,946','45,262,2990,946')
edit('1800,764,2380,1012],[2020,714,2380,1012','1800,764,2373,818],[2020,714,2373,818],[2377,0,3030,417],[2473,585,2828,823],[2951,592,3030,813')
edit('871,887,1800,1012','871,887,3030,1220')
edit('2261,588,2380,718','2261,588,2356,718')
edit('2290','2940',0)
edit('hero.x>2285','hero.x>2935')
edit('2240,499','2890,499')
edit("[2204,449,'出村 →']","[2858,447,'出村 →'],[2212,449,'东村口 →　河堤 ↘']")
edit('   facade45=ext;',assets['east49.js']+'\n   facade45=ext;')
edit("['柳岸钓位',626,878,'bank46']","['柳岸钓位',626,878,'bank46'],['河里的药篓',2210,880,'crate49'],['芦苇滩',2880,880,'reeds49'],['风汊钓位',2510,880,'rapid49']")
edit('    waterfront46(t,fill);','    flow49(t,fill);waterfront46(t,fill);')
edit('  function waterfront46(t,fill){',assets['bank49.js']+'\n  function waterfront46(t,fill){')
edit("if(a.local==='bank46')return fish46();","""if(['crate49','reeds49'].includes(a.local))return reeds49(a);
    if(['bank46','rapid49'].includes(a.local))return fish46(a.local);""")
edit("opts.push(['买月见草 · 2 铢',()=>{","""if(m.reed49===2)opts.unshift(['归还药篓',()=>{
          if(m.reed49!==2)return;
          if((m.powder48||0)>=99)return voice('腾个地方，我给你带上一包药。');
          m.reed49=3;cash(8);m.powder48=(m.powder48||0)+1;log33('河里来的药篓 · 得到回春散 ×1，八铢。');
          voice(['','这把手还缠着蓝银草呢。幸亏你出手快，药叶都没湿透。','那根木头我推了半天也没动，你一人就抬起来了？','一裤腿的芦花，跑到下游去啦？辛苦了。'][m.lift49||3]+' 这包回春散和八铢你收着。')
        }]);
        else if(!m.reed49||m.reed49===1)opts.push(['河边丢了东西？',()=>voice('我洗药材的时候水涨了，系红布的药篓被冲走了。沿东边田埂下去，帮我看一眼？',[[m.reed49?'标出芦苇滩':'标出横木',()=>pin48(m.reed49?'reeds49':'crate49')],bye])]);
        opts.push(['买月见草 · 2 铢',()=>{""")
edit('if((m.basket41||0)>1','if((m.reed49||0)>3||(m.lift49||0)>3||!!m.lift49!==(m.reed49>=2))return false;\n   if((m.basket41||0)>1')
edit('if(back35)back35.hidden=',"""if(!near&&village&&!room&&hero.y>=850&&!viewing&&!talking&&!film){
      near={x:hero.x,y:hero.y,name:hero.x>2370?'风汊钓鱼':'岸边钓鱼',local:hero.x>2370?'rapid49':'bank46',prop:true,h:50}
    }
    if(back35)back35.hidden=""")
edit('const chartWidth48=world?1800:2380;', 'const chartWidth48=world?1800:3030,chartH49=world?1012:1220;')
edit('bg.height=fg.height=1012','bg.height=fg.height=chartH49')
edit('Math.round(1012*(turn?', 'Math.round(chartH49*(turn?')
edit('100*y/1012','100*y/chartH49')
edit('paper.clientWidth*1012','paper.clientWidth*chartH49')
edit(',2380,1012);',',3030,1220);',2)
edit("[272,872],[1483,872]","[272,872],[2890,872]],[[2416,492],[2416,872]],[[2890,492],[2890,872]")
edit("['柳岸钓位','bank46',626,878,[615,725]]","""['柳岸钓位','bank46',626,878,[615,725]],['横木','crate49',2210,880,[2110,858]],['风汊钓位','rapid49',2510,880,[2510,752]],['芦苇滩','reeds49',2880,880,[2870,942]]""")
edit("id==='dock'||id==='bank46'||id==='square48'","['dock','bank46','square48','crate49','rapid49','reeds49'].includes(id)")
s=s[:s.index('  function fish46(){')]+assets['fish49.js']+s[s.index('  function pets46('):]
edit('if(key49(e))return;',"""if(key49(e))return;
   if(e.type==='keydown'&&game36?.fish46&&live36(game36.parent)&&['Space','KeyE','Enter'].includes(e.code)){
     e.preventDefault();if(!e.repeat)game36.pull();return
   }""")
edit('if(!film&&!viewing&&/^(Arrow|Key[WASD])/.test(e.code))','if(!film&&!viewing&&!talking&&/^(Arrow|Key[WASD])/.test(e.code))')
edit("   if(x>2220)return '东村口';", """   if(y>816&&x>1800)return x>2750?'芦苇滩':x>2375?'风汊':'河堤';
   if(x>2840&&y<585)return '东村口';if(x>2350)return '稻田埂';""")
edit("bank46:'柳岸钓位'}","bank46:'柳岸钓位',rapid49:'风汊钓位',crate49:'横木',reeds49:'芦苇滩'}")
edit("['河埠头',826,943],['柳岸钓位',626,878]]:[];", "['河埠头',826,943],['柳岸钓位',626,878],['风汊',2510,880],['芦苇滩',2880,880]]:[];")
edit("    if((m.pinSide48||m.rainQuest48===2)","""    if(!m.defer49&&m.reed49===1)return ['河里来的药篓','到芦苇滩捡回药篓','沿堤往东走，越过风汊钓位，留意水面上的红布。','reeds49'];
    if(!m.defer49&&m.reed49===2)return ['河里来的药篓','把药篓交给桑大夫','回广场找树下的桑大夫，归还系着红布的药篓。','doctor48'];
    if((m.pinSide48||m.rainQuest48===2)""")
edit("      if(m.rainQuest48===1&&!good48())p.add", """      if([1,2].includes(m.reed49))p.add(m.defer49?'追踪药篓':'暂缓药篓，查看其他支线',()=>{m.defer49=m.defer49?0:1;journal48(true)});
      if(!m.reed49&&village)p.add('河里来的药篓',()=>pin48('crate49'),'沿东边田埂到河堤横木旁');
      if(m.rainQuest48===1&&!good48())p.add""")
edit('const key=[m.food48,m.rest48,m.qi48,','const key=[m.reed49,m.defer49,m.food48,m.rest48,m.qi48,')
edit('m.reed49=2;m.lift49=k;', 'm.defer49=0;m.reed49=2;m.lift49=k;')
edit("!film&&who&&!who.prop&&!who.pet&&who!==hero&&!(who.id<0)", "!film&&who&&(!who.prop||['crate49','reeds49'].includes(who.local))&&!who.pet&&who!==hero&&!(who.id<0)")
edit("limitLines(text,25).map(s=>[id,s])","limitLines(text,root.classList.contains('dialogue49')&&width>=1050&&height>=570?49:25).map(s=>[id,s])")
edit("const villageFields49={source49:14","const villageFields49={reed49:3,lift49:3,defer49:1,source49:14")
edit("if(key49(e))return;","""if(!document.getElementById('soundSettings')?.hidden){
     if(e.code==='Escape'&&e.type==='keydown')document.getElementById('soundClose')?.click();
     if(e.type==='keyup')pressed.delete(e.code);return
   }
   if(key49(e))return;
   if(e.type==='keydown'&&!e.repeat&&!viewing&&!talking&&!film&&!rest49&&!duel49){
     const k=['KeyC','KeyH','KeyB','KeyN','KeyR','KeyT'].indexOf(e.code);
     if(k>=0){e.preventDefault();root.querySelectorAll('.right48 button')[k]?.click();return}
     if(e.code==='KeyG'){e.preventDefault();atlas46();return}
   }""")
edit("n.setAttribute('aria-label',txt);ico(n,icons[i])", "n.setAttribute('aria-label',txt);n.title=txt+' · '+'CHBNRT'[i];ico(n,icons[i])")

edit("const enabled48=a=>a.local==='chief48'?", """const enabled48=a=>['crate49','reeds49'].includes(a.local)&&m.reed49>=2?false:a.local==='chief48'?""")
edit('const talkZoom=film||(talking&&room!==14);',"""const onBank49=talking&&['crate49','reeds49'].includes(who?.local);
   const talkZoom=film||(talking&&room!==14&&!onBank49);""")
edit('const aim=village&&!talkZoom?',"""const aim=onBank49?.38:talking&&!film?.49:village&&!talkZoom?""")
edit("if(!document.getElementById('soundSettings')?.hidden)", "if(document.getElementById('soundSettings')?.hidden===false)")
edit("if(teacher&&casts", "if(teacher&&casts",0)

assert 'window.music482=' not in s and not list(root.glob('*.m4a'))
assert len(s.split(sep))==len(files)
for name,txt in zip(files,s.split(sep)):
 p=root/name
 p.write_text(txt)
 if name.endswith('.js'):subprocess.run(['node','--check',str(p)],check=True)
p=root/'sw.js'
if p.is_file():
 sha=lambda b:hashlib.sha256(b).hexdigest()
 hashes={f.name:sha(f.read_bytes()) for f in sorted(root.iterdir()) if f.name!='sw.js'}
 assert len(hashes)==781
 data=json.dumps(hashes,separators=(',',':'))
 sw=p.read_text()
 p.write_text(sw[:sw.rindex('})(')+3]+json.dumps(sha(data.encode()))+','+data+');\n')
 subprocess.run(['node','--check',str(p)],check=True)
