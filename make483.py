from pathlib import Path
import sys,json,hashlib,re
root=Path(sys.argv[1])
path=Path(__file__).parent
def replace(a,b):
 global s
 assert s.count(a)==1,(s.count(a),a)
 s=s.replace(a,b)
def sub(a,b,replacement=''):
 global s
 i=s.index(a);j=s.index(b,i+len(a))
 s=s[:i]+replacement+s[j:]
p=root/'play27.js'
s=p.read_text()
replace("sigil.textContent='乌 桐 村　·　V48.2'","sigil.textContent='乌 桐 村　·　V48.3'")
sub('  const publicMusic={','  let songLabel=null;')
sub("    if(typeof old?.shuffle482", "    if(typeof old?.enabled")
sub("  // Personal tracks live", "  const embedded482")
replace("  const mix482=()=>tunes482.length>0&&preferences.shuffle482!==false;", """  let musicPaused=false;
  const mix482=()=>tunes482.length>0&&!musicPaused;
  const pending483=new WeakMap();
  async function get483(row){
    if(typeof row[2]!=='function')return row[2];
    if(!pending483.has(row))pending483.set(row,row[2]().then(blob=>row[2]=blob).finally(()=>pending483.delete(row)));
    return pending483.get(row)
  }""")
replace("mode482.textContent=mix482()?'切回场景配乐':'随机轮播';","mode482.textContent=mix482()?'暂停音乐':'继续播放';")
replace('    preferences.shuffle482=on;misses482=0;', '    musicPaused=!on;misses482=0;')
replace("    songLabel.textContent=on?'随机轮播 · 每轮十首':'场景配乐';","    songLabel.textContent=on?'随机轮播 · 每轮十首':'背景音乐已关闭';")
replace('    function advance(){','    async function advance(){')
replace('      const i=pick482(),[label,level,data]=tunes482[i];',"""      const i=pick482(),row=tunes482[i],[label,level]=row;
      track.loading=true;
      songLabel.textContent='正在载入 · '+label;
      let data;
      try{data=await get483(row)}catch{
        if(!valid())return;
        if(++misses482>=tunes482.length){switch482(false);message482.textContent='歌单暂不可用，请检查网络。';return}
        return advance()
      }
      if(!valid())return;
      track.loading=false;
      if(bag482.length)get483(tunes482[bag482.at(-1)]).catch(()=>{});""")
replace('歌单无法播放，已恢复场景配乐。','歌单无法播放，背景音乐已关闭。')
replace('      source.play().then(()=>{\n        if(!valid())return;',"""      if(!preferences.enabled||document.hidden||interrupted||musicPaused)return;
      source.play().then(()=>{
        if(!valid())return;""")
replace('    mode482.onclick=()=>switch482(!mix482());',"""    mode482.onclick=()=>{
      musicPaused=!musicPaused;controls482();
      if(musicPaused){nowPlaying?.source.pause();songLabel.textContent='背景音乐已暂停'}
      else{songLabel.textContent=nowPlaying?'随机轮播 · '+tunes482[last482][0]:'十首随机轮播';unlock();sync()}
    };""")
replace("      message482.textContent='十首一轮 · 跨场景连续播放';return","      songLabel.textContent='你的歌单 · 点击画面开始播放';message482.textContent='十首一轮 · 跨场景连续播放';return")
replace('      tunes482=rows;bag482=[];last482=-1;misses482=0;', '      tunes482=rows;bag482=[];last482=-1;misses482=0;musicPaused=false;')
replace("    access('get').then(rows=>{","""    songLabel.textContent='背景音乐已关闭';
    access('get').then(rows=>{""")
sub("    if(nowPlaying?.key===(mix482()?'mix482':wanted)){","  function unlock(){","""    if(!mix482())return;
    if(!nowPlaying)return start482();
    const next=nowPlaying;
    if(next.loading||!next.source.paused)return;
    if(next.source.ended)return next.advance();
    next.source.play().then(()=>{
      if(next!==nowPlaying||next.disposed)return;
      if(document.hidden||interrupted||!preferences.enabled||musicPaused){next.source.pause();return}
      next.gain.gain.setTargetAtTime(next.level,context.currentTime,.11)
    }).catch(()=>{})
  }
""")
sub('    const target=Number.isInteger(preferred)?preferred%publicMusic','  // Non-tonal effects.',"""    place=next;wanted=key;
    if(nowPlaying)document.body.dataset.score=key;
    updateGains()
  }
""")
sub('  function bindPublicMusic(){','  function bindLocalLibrary(){',"""  function bindPublicMusic(){
    songLabel=document.querySelector('#nowPlayingLabel');
    songLabel.textContent='正在检查歌单…';
    document.querySelector('#musicCredits').remove();
    document.querySelector('#musicCreditList').remove();
    document.querySelector('#nextMusic').onclick=()=>{
      if(!tunes482.length)return;
      if(!preferences.enabled){songLabel.textContent='请先打开声音';return}
      musicPaused=false;controls482();
      if(nowPlaying)nowPlaying.advance();else unlock();
    };
  }
""")
replace("    const errors=new Map(),edited=new Set();","""    toggle.textContent='自选环境声';
    panel.querySelector('small').textContent='替换鸟鸣、鸡叫或雨声，仅保存在本机。';
    panel.querySelectorAll('label[for=exploreTracks],label[for=battleTracks],#exploreTracks,#battleTracks,optgroup[label=专属配乐]').forEach(el=>el.remove());
    choose.value='bird';clear.textContent='还原全部环境声';
    const errors=new Map(),edited=new Set();""")
sub('      const n=Object.keys({...places,...natural})',"       (memoryOnly?", """      const n=Object.keys(natural).filter(k=>lists[k].length).length;
      localStatus.textContent='自选环境声 '+n+' 项。'+
""")
sub('    function restart(){\n      if(mix482())return;', '    function openDB(){')
replace('          if(!edited.has(pool())&&lists[pool()].length)restart();','')
replace("      if(!key||key===pool())restart();",'')
sub("    for(const [key,id] of Object.entries({explore:'exploreTracks'",'    status();\n  }\n  function bind(){',"""    clear.onclick=()=>{
      for(const key of Object.keys(natural)){lists[key]=[];indexes[key]=0}
      changed();
    };
""")
assert 'score-' not in s[s.index('const gameSound='):s.index('/* ascent.js */')] and 'publicMusic' not in s
p.write_text(s)
p=root/'index.html'
s=p.read_text().replace('V48.2</title>','V48.3</title>')
p.write_text(s)
scores=list(root.glob('score-*.mp3'))
assert len(scores)==9
for f in scores:f.unlink()
p=root/'sw.js'
if p.exists():
 sha=lambda b:hashlib.sha256(b).hexdigest()
 files={f.name:sha(f.read_bytes()) for f in sorted(root.iterdir()) if f.name!='sw.js'}
 assert len(files)==781
 data=json.dumps(files,separators=(',',':'))
 s=p.read_text()
 i=s.rindex('})(')
 p.write_text(s[:i+3]+json.dumps(sha(data.encode()))+','+data+');\n')
