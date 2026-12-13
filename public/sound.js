'use strict';

const gameSound=(()=>{
  const files={explore:'wander.mp3',battle:'duel.mp3'};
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
  const preferences={enabled:true,music:.72,effects:.72};
  const audioKey='wutong-sound-v1';
  const clamp=v=>Math.min(1,Math.max(0,v));
  try{
    const old=JSON.parse(localStorage.getItem(audioKey)||'null');
    if(typeof old?.enabled==='boolean')preferences.enabled=old.enabled;
    for(const bus of ['music','effects'])if(Number.isFinite(old?.[bus]))preferences[bus]=clamp(old[bus]);
  }catch{}
  const buffers=new Map();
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
    const active=preferences.enabled&&!document.hidden;
    musicGain.gain.setTargetAtTime(active?preferences.music*(document.body?.dataset?.mode==='dialog'?.29:.55):0,context.currentTime,.09);
    effectsGain.gain.setTargetAtTime(active?preferences.effects*.32:0,context.currentTime,.045);
  }
  function save(){
    try{localStorage.setItem(audioKey,JSON.stringify(preferences))}catch{}
    updateGains();showButton();
  }
  function stop(current){
    if(!current||!context)return;
    const time=context.currentTime;
    current.gain.gain.cancelScheduledValues(time);
    current.gain.gain.setTargetAtTime(0,time,.12);
    current.source.onended=null;
    try{current.source.stop(time+.45)}catch{}
  }
  function buffer(key){
    if(!buffers.has(key)){
      buffers.set(key,fetch('./'+files[key]).then(r=>{
        if(!r.ok)throw Error('Audio unavailable');
        return r.arrayBuffer();
      }).then(data=>context.decodeAudioData(data)).catch(error=>{
        buffers.delete(key);throw error;
      }));
    }
    return buffers.get(key);
  }
  async function sync(){
    if(!context||context.state!=='running'||document.hidden||!preferences.enabled)return;
    if(nowPlaying?.key===wanted)return;
    const id=++request,key=wanted;
    const songs=lists[key];
    let data,local=false;
    try{
      for(let i=0;i<songs.length&&!data;i++){
        const at=(indexes[key]+i)%songs.length;
        try{
          data=await context.decodeAudioData(await songs[at].arrayBuffer());
          if(id!==request)return;
          indexes[key]=at;local=true;
        }catch{}
        if(id!==request)return;
      }
      let licensed=null;
      if(!data){
        for(let i=0;i<publicMusic[key].length&&!data;i++){
          const at=(publicIndex[key]+i)%publicMusic[key].length;
          const track=publicMusic[key][at];
          try{
            const response=await fetch('./'+track[1]);
            if(!response.ok)throw Error('Track unavailable');
            data=await context.decodeAudioData(await response.arrayBuffer());
            if(id!==request)return;
            licensed=track;publicIndex[key]=at;
          }catch{}
          if(id!==request)return;
        }
      }
      if(!data)data=await buffer(key);
      if(id!==request||wanted!==key||document.hidden||!preferences.enabled)return;
      const source=context.createBufferSource(),gain=context.createGain();
      source.buffer=data;source.loop=!local&&!licensed;source.connect(gain).connect(musicGain);
      if(local||licensed)source.onended=()=>{
        if(nowPlaying?.source!==source)return;
        nowPlaying=null;
        if(local)indexes[key]=(indexes[key]+1)%songs.length;
        else publicIndex[key]=(publicIndex[key]+1)%publicMusic[key].length;
        sync();
      };
      gain.gain.setValueAtTime(0,context.currentTime);
      gain.gain.setTargetAtTime(1,context.currentTime,.11);
      source.start();
      const sourceType=local?'local':licensed?'licensed':'game';
      stop(nowPlaying);nowPlaying={key,source,gain,sourceType};
      document.body.dataset.score=key;
      document.body.dataset.playlist=sourceType;
      if(songLabel)songLabel.textContent=(key==='battle'?'战斗':'走图')+' · '+(local?songs[indexes[key]].name:licensed?.[0]||'游戏原配乐');
      document.body.dataset.trackPosition=local?String(indexes[key]+1):'';
      if(songs.length&&!local&&localStatus)localStatus.textContent='当前歌单无法解码，已播放游戏原配乐。';
      buffer(key==='battle'?'explore':'battle').catch(()=>{});
    }catch{
      if(id===request)document.body.dataset.score='unavailable';
    }
  }
  function unlock(){
    if(!preferences.enabled||!available||document.hidden)return;
    if(!context){
      const AudioClass=window.AudioContext||window.webkitAudioContext;
      if(!AudioClass){available=false;showButton();return}
      try{
        context=new AudioClass();
        musicGain=context.createGain();musicGain.gain.value=0;musicGain.connect(context.destination);
        effectsGain=context.createGain();effectsGain.gain.value=0;effectsGain.connect(context.destination);
        context.addEventListener('statechange',()=>{if(context.state==='running')sync()});
        updateGains();
      }catch{available=false;showButton();return}
    }
    if(context.state==='running'){if(!nowPlaying)sync();return}
    context.resume().then(sync).catch(()=>{});
  }
  function scene(key,preferred){
    updateGains();
    const pick=Number.isInteger(preferred)&&!lists[key].length&&preferred!==publicIndex[key];
    if(wanted===key&&!pick)return;
    if(pick){publicIndex[key]=preferred;if(nowPlaying?.key===key){stop(nowPlaying);nowPlaying=null}}
    wanted=key;request++;
    sync();
  }
  function tone(start,low,high,length,type,amplitude){
    const t=context.currentTime+start;
    const node=context.createOscillator(),gain=context.createGain();
    node.type=type;node.frequency.setValueAtTime(low,t);node.frequency.exponentialRampToValueAtTime(high,t+length);
    gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(amplitude,t+.013);
    gain.gain.exponentialRampToValueAtTime(.001,t+length);
    node.connect(gain).connect(effectsGain);node.start(t);node.stop(t+length+.01);
  }
  function effect(key){
    if(!context||context.state!=='running'||document.hidden||!preferences.enabled||!preferences.effects)return;
    if(key.startsWith('resonate')){
      const root=[98,147,82,196,131][Number(key.slice(-1))]||110;
      tone(0,root*2,root,.26,'triangle',.34);tone(.055,root*3,root*6,.26,'sine',.17);tone(.14,root*4,root*4,.41,'triangle',.14);return
    }
    if(key==='bird'||key==='stream'){
      const n=key==='bird'?1350:780;
      tone(0,n,n*1.55,.12,'sine',.058);tone(.19,n*1.3,n,.14,'sine',.042);return
    }
    if(key==='wind')return tone(0,188,121,1.7,'sine',.05);
    if(key.startsWith('strike')){
      const n=[179,292,113,435,342][+key.at(-1)]||135;
      tone(0,128,39,.21,'triangle',.62);tone(.018,n*4,n,.135,'triangle',.31);tone(.08,n*2,n*.9,.32,'sine',.14);return
    }
    if(key==='step')return tone(0,state?.zone==='forest'?79:132,41,.073,'triangle',.15);
    if(key==='find'){tone(0,641,641,.2,'sine',.19);tone(.07,962,962,.36,'sine',.13);return}
    if(key.startsWith('awaken')){
      const root=[108,62,81,155,123][Number(key.slice(-1))]||110;
      tone(0,root*1.5,root*3,.22,'triangle',.4);tone(.13,root*2,root/2,.58,'triangle',.68);tone(.19,root*6,root*4,.65,'sine',.21);
    }else if(key==='guard'){
      tone(0,970,717,.19,'triangle',.53);tone(.014,1520,1020,.14,'sine',.24);
    }else if(key==='skill'){
      tone(0,220,690,.23,'triangle',.36);tone(.085,510,320,.22,'sine',.33);
    }else if(key==='hurt'){
      tone(0,142,61,.15,'triangle',.63);
    }else if(key==='win'){
      for(const [offset,note] of [[0,440],[.12,523.25],[.24,659.25],[.38,880]])tone(offset,note,note*.998,.45,'triangle',.27);
    }else{
      tone(0,245,84,.11,'triangle',.7);
    }
  }
  function bindPublicMusic(){
    const credits=document.querySelector('#musicCreditList'),open=document.querySelector('#musicCredits');
    songLabel=document.querySelector('#nowPlayingLabel');
    const license=document.createElement('a');
    license.href='https://creativecommons.org/licenses/by/4.0/';
    license.target='_blank';license.rel='noopener';license.textContent='CC BY 4.0';
    const text=document.createElement('p');
    text.append('曲目作曲与录音：Kevin MacLeod（Incompetech）。本游戏调整了响度并重新编码。',license);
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
    open.onclick=()=>{credits.hidden=!credits.hidden;open.setAttribute('aria-expanded',String(!credits.hidden))};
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
    toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden))};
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
    const mute=document.querySelector('#soundMute'),dismiss=document.querySelector('#soundClose');
    if(!toggle||!panel)return;
    showButton();
    bindPublicMusic();
    bindLocalLibrary();
    toggle.onclick=()=>{
      panel.hidden=!panel.hidden;
      toggle.setAttribute('aria-expanded',String(!panel.hidden));
      if(!panel.hidden){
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
      else request++;
    };
    dismiss.onclick=()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.focus()};
    document.addEventListener('click',unlock,true);
    window.addEventListener('keydown',unlock);
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden)request++;
      updateGains();if(!document.hidden&&context){unlock();sync()}
    });
  }

  return {bind,scene,effect};
})();
