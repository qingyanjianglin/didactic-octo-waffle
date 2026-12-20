'use strict';

const gameSound=(()=>{

  const publicMusic={
    explore:[
      ['Eastern Thought','score-eastern-thought.mp3','USUAN1100682'],
      ['Eastminster','score-eastminster.mp3','USUAN1100719'],
      ['Temple of the Manes','score-temple-of-the-manes.mp3','USUAN1100053']
    ],
    battle:[
      ['The Descent','score-the-descent.mp3','USUAN1200094'],
      ['Five Armies','score-five-armies.mp3','USUAN1100875'],
      ['Clash Defiant','score-clash-defiant.mp3','USUAN1600003']
    ]
  };
  const publicIndex={explore:0,battle:0};
  let songLabel=null;
  const preferences={enabled:true,music:.72,effects:.72,ambient:.42};
  const audioKey='wutong-sound-v1';
  const clamp=v=>Math.min(1,Math.max(0,v));
  try{
    const old=JSON.parse(localStorage.getItem(audioKey)||'null');
    if(typeof old?.enabled==='boolean')preferences.enabled=old.enabled;
    for(const bus of ['music','effects','ambient'])if(Number.isFinite(old?.[bus]))preferences[bus]=clamp(old[bus]);
  }catch{}
  let ambientBus,noiseData;
  const lists={explore:[],battle:[]},indexes={explore:0,battle:0};
  let disk=null,localStatus=null,memoryOnly=false,libraryChanged=false;
  let context=null,musicGain=null,effectsGain=null;
  let request=0,wanted='explore',nowPlaying=null,available=true;

  function showButton(){
    const button=document.querySelector('#soundButton');
    if(!button)return;
    button.setAttribute('aria-label','声音设置');
    button.dataset.sound=available?(preferences.enabled?'on':'off'):'unavailable';
    button.textContent=preferences.enabled?'声音':'静音';
  }
  function updateGains(){
    if(!context)return;
    if(nowPlaying&&!nowPlaying.link)nowPlaying.source.volume=preferences.music*.5;
    const active=preferences.enabled&&!document.hidden;
    musicGain.gain.setTargetAtTime(active?preferences.music*(document.body?.dataset?.mode==='dialog'?.29:.55):0,context.currentTime,.09);
    ambientBus.gain.setTargetAtTime(active?preferences.ambient*.23:0,context.currentTime,.18);
    effectsGain.gain.setTargetAtTime(active?preferences.effects*.32:0,context.currentTime,.045);
  }
  function save(){
    try{localStorage.setItem(audioKey,JSON.stringify(preferences))}catch{}
    updateGains();showButton();
  }
  // Stream the credited local recordings without holding entire decoded scores in memory.
  function stop(track){
    if(!track||track.disposed)return;
    track.disposed=true;
    const t=context.currentTime;
    track.source.onended=track.source.onerror=null;
    track.gain.gain.setTargetAtTime(0,t,.12);
    setTimeout(()=>{
      track.source.pause();track.source.removeAttribute('src');track.source.load();
      track.link?.disconnect();track.gain.disconnect();
      if(track.object)URL.revokeObjectURL(track.object);
    },460)
  }
  function sync(){
    if(!context||context.state!=='running'||document.hidden||!preferences.enabled)return;
    if(nowPlaying?.key===wanted){
      if(nowPlaying.source.paused){
        const next=nowPlaying;
        next.source.play().then(()=>{
          if(next!==nowPlaying||next.disposed)return;
          if(document.hidden||!preferences.enabled){next.source.pause();return}
          next.gain.gain.setTargetAtTime(1,context.currentTime,.11)
        }).catch(()=>{})
      }
      return
    }
    const id=++request,key=wanted;
    const songs=lists[key];
    const n=songs.length+publicMusic[key].length;
    function start(i){
      if(request!==id||document.hidden||!preferences.enabled)return;
      if(i>=n){document.body.dataset.score='unavailable';if(songLabel)songLabel.textContent='当前设备无法播放音轨，音效仍可用。';return}
      const local=i<songs.length;
      const pos=local?(indexes[key]+i)%songs.length:(publicIndex[key]+i-songs.length)%publicMusic[key].length;
      const track=local?songs[pos]:publicMusic[key][pos];
      const object=local?URL.createObjectURL(track):null;
      const source=new Audio(),gain=context.createGain();
      source.preload='auto';source.playsInline=true;
      source.src=object||track[1];
      let link;
      if(location.protocol!=='file:'||object){
        try{link=context.createMediaElementSource(source);link.connect(gain);gain.connect(musicGain)}catch{}
      }
      if(!link)source.volume=preferences.music*.5;
      const next={source,key,link,gain,object,sourceType:local?'local':'licensed'};
      gain.gain.value=0;
      const fail=e=>{
        if(next.disposed)return;
        stop(next);if(nowPlaying===next)nowPlaying=null;
        if(e?.name==='NotAllowedError'){if(songLabel)songLabel.textContent='点按画面后播放';return}
        start(i+1)
      };
      source.onerror=fail;
      source.onended=()=>{
        if(nowPlaying!==next)return;
        stop(next);nowPlaying=null;
        if(local)indexes[key]=(pos+1)%songs.length;
        else publicIndex[key]=(pos+1)%publicMusic[key].length;
        sync();
      };
      stop(nowPlaying);nowPlaying=next;
      source.play().then(()=>{
        if(next.disposed||nowPlaying!==next)return;
        if(!preferences.enabled||document.hidden){source.pause();return}
        gain.gain.setTargetAtTime(1,context.currentTime,.11);
        if(local)indexes[key]=pos;else publicIndex[key]=pos;
        document.body.dataset.score=key;document.body.dataset.playlist=next.sourceType;
        if(songLabel)songLabel.textContent=(key==='battle'?'战斗':'行旅')+' · '+(local?track.name:track[0]);
      }).catch(fail)
    }
    start(0);
  }
  function unlock(){
    if(!preferences.enabled||!available||document.hidden)return;
    if(!context){
      const AudioClass=window.AudioContext||window.webkitAudioContext;
      if(!AudioClass){available=false;showButton();return}
      try{
        context=new AudioClass();
        musicGain=context.createGain();musicGain.gain.value=0;musicGain.connect(context.destination);
        ambientBus=context.createGain();ambientBus.connect(context.destination);
        effectsGain=context.createGain();effectsGain.gain.value=0;effectsGain.connect(context.destination);
        context.addEventListener('statechange',()=>{if(context.state==='running')sync()});
        updateGains();
      }catch{available=false;showButton();return}
    }
    if(context.state==='running'){if(!nowPlaying||nowPlaying.source.paused)sync();return}
    context.resume().then(sync).catch(()=>{});
  }
  function scene(key,preferred){
    updateGains();
    const pick=Number.isInteger(preferred)&&!lists[key].length&&preferred!==publicIndex[key];
    if(wanted===key&&!pick)return;
    if(pick){publicIndex[key]=preferred%publicMusic[key].length;if(nowPlaying?.key===key){stop(nowPlaying);nowPlaying=null}}
    wanted=key;request++;
    sync();
  }
  // Non-tonal effects. One mono noise table, small filtered envelopes reused across scenes.
  function transient(seconds,startHz,endHz,vol,ambient=false,offset=0){
    if(!noiseData){
      noiseData=context.createBuffer(1,Math.ceil(context.sampleRate*2.5),context.sampleRate);
      const data=noiseData.getChannelData(0);
      for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1;
    }
    const t=context.currentTime+offset,source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
    source.buffer=noiseData;filter.type='lowpass';filter.Q.value=.75;
    filter.frequency.setValueAtTime(startHz,t);filter.frequency.exponentialRampToValueAtTime(endHz,t+seconds);
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+Math.min(.13,seconds*.12));
    gain.gain.exponentialRampToValueAtTime(.0001,t+seconds);
    source.connect(filter).connect(gain).connect(ambient?ambientBus:effectsGain);
    source.start(t,Math.random()*.28,seconds);
  }
  const samples={guard:[.21,5300,600,.9],step:[.11,940,85,.45],hurt:[.26,840,90,1.7],skill:[.47,2300,90,1.1],hit:[.16,2950,215,1],find:[.22,5300,1800,.46],win:[.95,2200,810,.79]};
  function effect(key){
    if(!context||context.state!=='running'||document.hidden||!preferences.enabled||typeof key!=='string')return;
    if(['bird','wind','stream'].includes(key)){
      if(!preferences.ambient)return;
      const n={bird:2800,wind:490,stream:1750}[key];transient(key==='bird'?.3:1.95,n*.64,n, .38,true);return
    }
    if(!preferences.effects)return;
    if(key.startsWith('resonate')||key.startsWith('strike')||key.startsWith('awaken')){
      const hz=[5000,2300,650,4500,3000][Number(key.at(-1))]||1800;
      transient(.18,hz,870,.9);transient(.38,670,63,2.4,false,.016);return
    }
    if(key==='step'&&typeof state!=='undefined'&&state){
      const hz={forest:1700,village:810,notting:1300,crossing:2600,gorge:1950,cupCity:640}[state.zone]||920;
      transient(.1,hz,140,.45);return
    }
    transient(...(samples[key]||samples.hit));
    if(['hit','hurt','skill'].includes(key))transient(.21,420,62,2.1,false,.018);
    if(key==='win')transient(1.4,360,2100,.48,false,.12);
  }
  function bindPublicMusic(){
    const credits=document.querySelector('#musicCreditList'),open=document.querySelector('#musicCredits');
    songLabel=document.querySelector('#nowPlayingLabel');
    const license=document.createElement('a');
    license.href='https://creativecommons.org/licenses/by/4.0/';
    license.target='_blank';license.rel='noopener';license.textContent='CC BY 4.0';
    const text=document.createElement('p');
    text.append('六首音乐均由 Kevin MacLeod（incompetech.com）创作并录制。本版沿用调节过响度并重新编码的文件，遵循 ',license);
    credits.append(text);
    for(const key of ['explore','battle']){
      const row=document.createElement('p');row.textContent=key==='explore'?'走图':'战斗';credits.append(row);
      for(const [title,,isrc] of publicMusic[key]){
        const link=document.createElement('a');
        link.href='https://incompetech.com/music/royalty-free/index.html?isrc='+isrc;
        link.target='_blank';link.rel='noopener';link.textContent=title;
        credits.append(link);
      }
    }
    open.onclick=()=>{credits.hidden=!credits.hidden;open.setAttribute('aria-expanded',String(!credits.hidden));if(!credits.hidden)credits.scrollIntoView({block:'start'});else document.querySelector('#soundSettings').scrollTop=0};
    document.querySelector('#nextMusic').onclick=()=>{
      if(nowPlaying?.sourceType==='local'&&lists[wanted].length){
        indexes[wanted]=(indexes[wanted]+1)%lists[wanted].length;
      }else publicIndex[wanted]=(publicIndex[wanted]+1)%publicMusic[wanted].length;
      request++;stop(nowPlaying);nowPlaying=null;unlock();sync();
    };
  }
  function bindLocalLibrary(){
    const panel=document.querySelector('#localMusicPanel'),toggle=document.querySelector('#localMusic');
    const clear=document.querySelector('#clearLocalTracks');
    localStatus=document.querySelector('#localTrackStatus');
    function status(){
      localStatus.textContent='走图 '+lists.explore.length+' 首，战斗 '+lists.battle.length+' 首。'+(memoryOnly?' 当前浏览器没能保存歌单，刷新后需重选。':'');
    }
    function restart(){
      request++;stop(nowPlaying);nowPlaying=null;sync();
    }
    function openDB(){
      if(disk)return disk;
      disk=new Promise((resolve,reject)=>{
        if(!window.indexedDB){reject(Error('Local music storage unavailable'));return}
        const req=window.indexedDB.open('wutong-local-music',1);
        req.onupgradeneeded=()=>req.result.createObjectStore('lists');
        req.onsuccess=()=>resolve(req.result);
        req.onerror=()=>reject(req.error);
      });
      return disk;
    }
    async function storeLists(){
      const db=await openDB();
      await new Promise((resolve,reject)=>{
        const tx=db.transaction('lists','readwrite');
        tx.objectStore('lists').put({...lists},'current');
        tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error);
      });
    }
    async function readLists(){
      try{
        const db=await openDB();
        const saved=await new Promise((resolve,reject)=>{
          const read=db.transaction('lists').objectStore('lists').get('current');
          read.onsuccess=()=>resolve(read.result);read.onerror=()=>reject(read.error);
        });
        if(saved&&!libraryChanged){
          for(const key of Object.keys(lists))if(Array.isArray(saved[key]))lists[key]=saved[key];
          if(lists[wanted].length)restart();
        }
      }catch{memoryOnly=true}
      status();
    }
    function changed(){
      libraryChanged=true;restart();status();
      storeLists().then(()=>{memoryOnly=false;status()},()=>{memoryOnly=true;status()});
    }
    toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)panel.scrollIntoView({block:'end'});else document.querySelector('#soundSettings').scrollTop=0};
    for(const [key,id] of Object.entries({explore:'exploreTracks',battle:'battleTracks'})){
      const input=document.querySelector('#'+id);
      input.onchange=()=>{
        if(!input.files.length)return;
        lists[key]=Array.from(input.files);indexes[key]=0;input.value='';
        changed();
      };
    }
    clear.onclick=()=>{
      for(const key of Object.keys(lists)){lists[key]=[];indexes[key]=0}
      changed();
    };
    status();readLists();
  }
  function bind(){
    const toggle=document.querySelector('#soundButton'),panel=document.querySelector('#soundSettings');
    const music=document.querySelector('#musicLevel'),effects=document.querySelector('#effectLevel');
    const ambient=document.querySelector('#ambientLevel');
    ambient.value=String(preferences.ambient*100);
    ambient.oninput=()=>{preferences.ambient=clamp(Number(ambient.value)/100);save();effect('stream')};
    const mute=document.querySelector('#soundMute'),dismiss=document.querySelector('#soundClose');
    if(!toggle||!panel)return;
    showButton();
    bindPublicMusic();
    bindLocalLibrary();
    toggle.onclick=()=>{
      panel.hidden=!panel.hidden;
      toggle.setAttribute('aria-expanded',String(!panel.hidden));
      if(!panel.hidden){
        panel.scrollTop=0;
        music.value=String(preferences.music*100);effects.value=String(preferences.effects*100);
        mute.textContent=preferences.enabled?'关闭声音':'打开声音';
      }
      unlock();
    };
    music.oninput=()=>{preferences.music=clamp(Number(music.value)/100);save()};
    effects.oninput=()=>{preferences.effects=clamp(Number(effects.value)/100);save();effect('guard')};
    mute.onclick=()=>{
      preferences.enabled=!preferences.enabled;save();
      mute.textContent=preferences.enabled?'关闭声音':'打开声音';
      if(preferences.enabled){unlock();sync()}
      else {request++;nowPlaying?.source.pause()}
    };
    dismiss.onclick=()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.focus()};
    document.addEventListener('click',unlock,true);
    document.addEventListener('pointerup',unlock,true);
    window.addEventListener('pagehide',()=>nowPlaying?.source.pause());
    setInterval(()=>{
      if(document.hidden||document.body.classList.contains('eco22'))return;
      if(['roam','explore'].includes(document.body.dataset.mode)&&wanted==='explore'){
        effect(['crossing','gorge'].includes(state.zone)?'stream':'wind')
      }
    },3450);
    window.addEventListener('keydown',unlock);
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){request++;nowPlaying?.source.pause()}
      updateGains();if(!document.hidden&&context){unlock();sync()}
    });
  }

  return {bind,scene,effect};
})();
