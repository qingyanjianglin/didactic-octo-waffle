  // Personal tracks live only in the standalone file or in this browser.
  const embedded482=Array.isArray(window.music482);
  let tunes482=embedded482?window.music482:[],bag482=[],last482=-1,misses482=0;
  let message482,mode482;
  const mix482=()=>tunes482.length>0&&preferences.shuffle482!==false;
  function pick482(){
    if(!bag482.length){
      bag482=tunes482.map((_,i)=>i);
      for(let i=bag482.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [bag482[i],bag482[j]]=[bag482[j],bag482[i]];
      }
      const n=bag482.length-1;
      if(n>0&&bag482[n]===last482){
        const j=Math.floor(Math.random()*n);
        [bag482[n],bag482[j]]=[bag482[j],bag482[n]];
      }
    }
    return last482=bag482.pop()
  }
  function controls482(){
    mode482.hidden=!tunes482.length;
    mode482.textContent=mix482()?'切回场景配乐':'随机轮播';
    if(mix482())document.querySelector('#nextMusic').textContent='下一首'
  }
  function switch482(on){
    preferences.shuffle482=on;misses482=0;
    request++;stop(nowPlaying);nowPlaying=null;
    controls482();save();
    songLabel.textContent=on?'随机轮播 · 每轮十首':'场景配乐';
    unlock();sync();
  }
  function start482(){
    // Reuse one media element and graph across successive songs on mobile.
    const source=new Audio(),gain=context.createGain();
    source.preload='auto';source.playsInline=true;source.loop=false;
    gain.gain.value=0;
    let link=null;
    try{
      link=context.createMediaElementSource(source);link.connect(gain);gain.connect(musicGain)
    }catch{}
    const track={source,gain,link,key:'mix482',sourceType:'shuffle',advance,level:1};
    nowPlaying=track;
    function advance(){
      if(nowPlaying!==track||track.disposed)return;
      const ticket=++track.ticket;
      const valid=()=>track===nowPlaying&&!track.disposed&&ticket===track.ticket;
      const i=pick482(),[label,level,data]=tunes482[i];
      track.level=level;
      source.onerror=source.onended=null;
      source.pause();
      if(track.object)URL.revokeObjectURL(track.object);
      track.object=typeof data==='string'?null:URL.createObjectURL(data);
      source.dataset.tune='tune'+String(i+1).padStart(2,'0')+'.m4a';
      source.src=track.object||data;
      gain.gain.cancelScheduledValues(context.currentTime);
      gain.gain.value=0;
      const fail=e=>{
        if(!valid())return;
        if(e?.name==='NotAllowedError'){
          songLabel.textContent='点一下画面继续播放';return
        }
        if(e?.name==='AbortError'&&!source.error)return;
        if(++misses482>=tunes482.length){
          switch482(false);message482.textContent='歌单无法播放，已恢复场景配乐。';return
        }
        advance()
      };
      source.onerror=()=>{if(source.error)fail(source.error)};
      source.onended=()=>{
        if(!valid()||!source.ended)return;
        if(!preferences.enabled||document.hidden||interrupted){stop(track);nowPlaying=null;return}
        advance()
      };
      songLabel.textContent='随机轮播 · '+(tunes482.length-bag482.length)+'/'+tunes482.length+' · '+label;
      document.body.dataset.playlist='shuffle';
      document.body.dataset.score=wanted;
      updateGains();
      source.play().then(()=>{
        if(!valid())return;
        misses482=0;
        if(!preferences.enabled||document.hidden||interrupted){source.pause();return}
        gain.gain.setTargetAtTime(level,context.currentTime,.11)
      }).catch(fail)
    }
    track.ticket=0;advance()
  }
  function setup482(openDB){
    const row=document.createElement('div'),input=document.createElement('input');
    message482=document.createElement('small');
    message482.setAttribute('aria-live','polite');
    message482.id='mixStatus482';message482.style.color='#a8e0cf';
    const button=(id,text)=>{
      const b=document.createElement('button');b.type='button';b.id=id;b.textContent=text;
      row.append(b);return b
    };
    mode482=button('mode482','随机轮播');
    mode482.onclick=()=>switch482(!mix482());
    songLabel.after(row,message482);controls482();
    if(embedded482){
      message482.textContent='十首一轮 · 跨场景连续播放';return
    }
    let edited=false;
    const choose=button('load482','导入歌单'),clear=button('remove482','移除歌单');
    choose.style.color='#ffe2a8';
    clear.hidden=true;
    input.hidden=true;input.type='file';input.id='import482';row.append(input);
    message482.textContent='选择本机的 .wtmusic 文件，十首随机轮播。';
    choose.onclick=()=>input.click();
    async function access(action){
      const db=await openDB();
      return new Promise((resolve,reject)=>{
        const tx=db.transaction('lists',action==='get'?'readonly':'readwrite');
        const s=tx.objectStore('lists');
        const op=action==='put'?s.put(tunes482,'mix482'):s[action]('mix482');
        tx.oncomplete=()=>resolve(op.result);
        tx.onabort=tx.onerror=()=>reject(tx.error)
      })
    }
    function install(rows){
      tunes482=rows;bag482=[];last482=-1;misses482=0;
      clear.hidden=!rows.length;choose.textContent=rows.length?'更换歌单':'导入歌单';
      controls482()
    }
    access('get').then(rows=>{
      if(edited||!Array.isArray(rows)||rows.length!==10||!rows.every(r=>r[2] instanceof Blob))return;
      install(rows);
      message482.textContent='本机歌单 · 十首一轮';
      if(mix482()){request++;stop(nowPlaying);nowPlaying=null;sync()}
    }).catch(()=>{});
    clear.onclick=async()=>{
      edited=true;install([]);switch482(false);
      try{await access('delete');message482.textContent='已移除本机歌单。'}
      catch{message482.textContent='本次已清空，未能更新本机存储。'}
    };
    async function load(file){
      if(!file||choose.disabled)return;
      choose.disabled=clear.disabled=true;message482.textContent='正在读取本机歌单…';
      try{
        if(!file.size||file.size>36*1024*1024)throw Error();
        const pack=JSON.parse(await file.text());
        if(pack?.v!==1||!Array.isArray(pack.songs)||pack.songs.length!==10)throw Error();
        const rows=pack.songs.map(([label,gain,b64])=>{
          if(typeof label!=='string'||!label.length||label.length>80||!Number.isFinite(gain)||gain<=0||gain>1||
            typeof b64!=='string'||b64.length>6*1024*1024)throw Error();
          const bytes=atob(b64);
          if(bytes.slice(4,8)!=='ftyp'||bytes.length<128)throw Error();
          const a=new Uint8Array(bytes.length);
          for(let j=0;j<bytes.length;j++)a[j]=bytes.charCodeAt(j);
          return [label,gain,new Blob([a],{type:'audio/mp4'})]
        });
        edited=true;install(rows);switch482(true);
        try{
          await access('put');
          message482.textContent='十首已保存在本机 · 每轮随机播放';
        }catch{message482.textContent='本次可播放，浏览器无法保存，刷新后请重新导入。'}
      }catch{message482.textContent='无法读取，请选用完整的 .wtmusic 歌单。'}
      finally{choose.disabled=clear.disabled=false}
    }
    input.onchange=()=>{const file=input.files?.[0];input.value='';return load(file)};
    window.addEventListener('dragover',e=>{if(e.dataTransfer?.types.includes('Files'))e.preventDefault()});
    window.addEventListener('drop',e=>{
      const file=e.dataTransfer?.files?.[0];if(!file||!/[.]wtmusic$/i.test(file.name))return;
      e.preventDefault();unlock();document.querySelector('#soundSettings').hidden=false;
      document.querySelector('#soundButton').setAttribute('aria-expanded','true');load(file)
    })
  }
