'use strict';
// Usage: node browser48.cjs path/to/v48 [artifact-directory]
// Works with stock Node 22+ and Google Chrome. Only a temporary profile and
// a local pipe are used. No debugging endpoint, browser login or public server.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const {spawn, spawnSync} = require('node:child_process');
const {once} = require('node:events');
const assert = require('node:assert/strict');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const inActions = process.env.GITHUB_ACTIONS === 'true';
const binaries = ['/usr/bin/google-chrome', '/opt/google/chrome/google-chrome',
  '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
const chromeEnv = {PATH:'/usr/local/bin:/usr/bin:/bin', LANG:'C.UTF-8', LC_ALL:'C.UTF-8'};
const types = {
  html:'text/html; charset=utf-8', css:'text/css; charset=utf-8', js:'text/javascript; charset=utf-8',
  webp:'image/webp', png:'image/png', jpg:'image/jpeg', mp3:'audio/mpeg', wav:'audio/wav',
  webmanifest:'application/manifest+json', json:'application/json', woff2:'font/woff2', ico:'image/x-icon'
};

function serve(folder) {
  return http.createServer((req,res) => {
    const fail = code => { res.writeHead(code); res.end(); };
    if (!['GET','HEAD'].includes(req.method)) return fail(405);
    let name = req.url.split('?')[0];
    if (name === '/v48/') name += 'index.html';
    if (name === '/favicon.ico') return fail(204);
    if (!/^\/v48\/[A-Za-z0-9._-]+$/.test(name)) return fail(404);
    const file = name.slice(5);
    const mime = types[path.extname(file).slice(1).toLowerCase()];
    if (!mime) return fail(404);
    const target = path.join(folder,file);
    const stat = fs.lstatSync(target,{throwIfNoEntry:false});
    if (!stat?.isFile()) return fail(404);
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    const start = range ? +range[1] : 0;
    const end = range && range[2] ? Math.min(+range[2],stat.size-1) : stat.size-1;
    if (range && (start>end || start>=stat.size)) return fail(416);
    res.writeHead(range ? 206 : 200, {'Content-Type':mime, 'Content-Length':end-start+1,
      'Accept-Ranges':'bytes', ...(range?{'Content-Range':'bytes '+start+'-'+end+'/'+stat.size}:{})});
    if (req.method === 'HEAD'||stat.size===0) return res.end();
    const stream=fs.createReadStream(target,{start,end});
    stream.on('error',()=>res.destroy());
    res.on('close',()=>stream.destroy());
    stream.pipe(res);
  });
}

function connect(child,errors) {
  let seq = 0, buf = '', closed = false;
  const pending = new Map();
  function disconnect(){
    closed = true;
    for (const p of pending.values()) {clearTimeout(p.timer); p.reject(Error('Chrome exited early'))}
    pending.clear();
  }
  child.once('exit',disconnect);
  child.on('error',disconnect);
  child.stdio[3].on('error',disconnect);
  child.stdio[4].setEncoding('utf8').on('data',chunk=>{
    buf += chunk;
    let pos;
    while((pos=buf.indexOf('\0'))>=0){
      const msg = JSON.parse(buf.slice(0,pos));
      buf = buf.slice(pos+1);
      if(msg.method === 'Runtime.exceptionThrown'){
        const ex=msg.params.exceptionDetails;
        errors.push(String(ex.exception?.description || ex.text).slice(0,600));
      }
      if(msg.method === 'Runtime.consoleAPICalled' && msg.params.type==='error'){
        errors.push(msg.params.args.map(a=>a.description||a.value||a.type).join(' ').slice(0,600));
      }
      const p=pending.get(msg.id);
      if(!p)continue;
      clearTimeout(p.timer);pending.delete(msg.id);
      msg.error ? p.reject(Error(p.method+': '+msg.error.message)) : p.resolve(msg.result);
    }
  });
  return (method,params={},sessionId)=>new Promise((resolve,reject)=>{
    if(closed)return reject(Error('Chrome pipe closed'));
    const id=++seq;
    const timer=setTimeout(()=>{pending.delete(id);reject(Error('Chrome timeout: '+method))},10000);
    pending.set(id,{method,resolve,reject,timer});
    child.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0');
  });
}

async function verify(root,output,executable){
  const server=serve(root);
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'wutong-browser48-'));
  let child, page, send, stderr='';
  const errors=[];
  const deadline=setTimeout(()=>{
    console.error('Chrome QA timed out');
    child?.kill('SIGKILL');server.closeAllConnections();server.close();process.exitCode=1;
  },150000);
  const save=(name,data)=>fs.writeFileSync(path.join(output,name),data);
  const screenshot=async name=>{
    const image=await page('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    const png=Buffer.from(image.data,'base64');
    assert(png.length>4000,'Blank screenshot '+name);
    save(name,png);
  };
  try{
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    const url='http://127.0.0.1:'+server.address().port+'/v48/';
    child=spawn(executable,['--headless=new','--remote-debugging-pipe','--user-data-dir='+profile,
      '--no-first-run','--no-default-browser-check','--disable-background-networking',
      '--disable-component-update','--disable-extensions','--disable-sync','--disable-dev-shm-usage',
      '--mute-audio','--lang=zh-CN','--window-size=852,393','about:blank'],
      {stdio:['ignore','ignore','pipe','pipe','pipe'],env:{...chromeEnv,HOME:profile}});
    child.stderr.on('data',data=>{stderr=(stderr+String(data)).slice(-1300)});
    send=connect(child,errors);
    const browser=(await send('Browser.getVersion')).product;
    const {targetId}=await send('Target.createTarget',{url:'about:blank'});
    const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
    page=(method,params)=>send(method,params,sessionId);
    await page('Page.enable');await page('Runtime.enable');await page('Page.bringToFront');
    await page('Emulation.setDeviceMetricsOverride',{width:852,height:393,deviceScaleFactor:2,mobile:true});
    await page('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
    const nav=await page('Page.navigate',{url});
    assert(!nav.errorText,nav.errorText);
    const evaluate=async expression=>{
      const response=await page('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
      if(response.exceptionDetails)throw Error(response.exceptionDetails.exception?.description||response.exceptionDetails.text);
      return response.result.value;
    };
    async function until(label,expr){
      const limit=Date.now()+20000;
      do{
        if(errors.length)throw Error(errors.join('\n'));
        try{
          const value=await evaluate(expr);
          if(value)return value;
        }catch(e){if(!/context.*destroyed|find context/i.test(e.message))throw e}
        await sleep(80);
      }while(Date.now()<limit);
      throw Error('Missing '+label+'; visible page: '+await evaluate("document.body.innerText.slice(0,300)"));
    }
    // Hit test and send physical input via Chrome to catch cropped/covered mobile controls.
    async function tap(selector,text=''){
      const point=await until(selector+' '+text,`(()=>{
        const el=Array.from(document.querySelectorAll(${JSON.stringify(selector)})).find(
          n=>!n.disabled&&n.getClientRects().length&&n.textContent.includes(${JSON.stringify(text)}));
        if(!el)return null;
        el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
        const r=el.getBoundingClientRect();
        for(const [fx,fy] of [[.5,.5],[.3,.45],[.7,.45],[.5,.72]]){
          const x=r.x+r.width*fx,y=r.y+r.height*fy;
          if(el.contains(document.elementFromPoint(x,y)))return {x,y};
        }
        return null;
      })()`);
      await page('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...point,id:1}]});
      await sleep(45);
      await page('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await sleep(100);
    }
    const action=k=>tap('[data-act="'+k+'"]');
    await until('title',"document.querySelector('.titleCard .choices button')!==null && !document.getElementById('boot')");
    await tap('.titleCard .choices button','开始旅程');
    await until('creation',"!!document.querySelector('.create45 .points46') && state===null");
    await action('age/10');await action('even');await action('book');
    await tap('.codex30 input[type=search]');
    await page('Input.insertText',{text:'蓝电霸王龙'});
    await tap('.codex30 [data-act^="soul/"]','蓝电霸王龙');
    await action('confirm');
    await until('selected spirit',"document.querySelector('.create45 .spirit45')?.innerText.includes('蓝电霸王龙')");
    await action('tab/1');await action('gift/9');await action('tab/2');
    await until('complete selection',"document.querySelector('.create45 [data-act=start]')?.innerText.includes('确认开始')");
    const preview=await evaluate("Array.from(document.querySelectorAll('.create45 .preview47 b'),v=>v.textContent)");
    assert.equal(preview.length,6,'Missing live attributes');
    await screenshot('creator.png');
    await action('start');
    await until('village',"!!document.querySelector('.world32 canvas.field32') && mode==='water32'");
    const rendered=await until('painted village canvas',`(()=>{
      const cv=document.querySelector('.world32 canvas.field32');
      if(!cv||cv.width<500||cv.height<200)return false;
      const reduced=document.createElement('canvas');reduced.width=56;reduced.height=30;
      const ctx=reduced.getContext('2d');ctx.drawImage(cv,0,0,56,30);
      const n=new Set(new Uint32Array(ctx.getImageData(0,0,56,30).data.buffer)).size;
      return n>300&&[cv.width,cv.height,n];
    })()`);
    await sleep(600);
    const actual=await evaluate(`({map:state.water32.map,room:state.water32.mem.room34||0,
      age:years.age(),spirit:myths.current().name,knack:state.birth.knack,
      stats:Array.from(state.birth.stats),valid:!!validSave(state,'same')})`);
    assert.deepEqual(actual,{map:0,room:0,age:10,spirit:'蓝电霸王龙',knack:9,stats:[6,6,6,6,6],valid:true});
    await screenshot('village.png');
    const hud=await evaluate(`Array.from(document.querySelectorAll('.right48 .item48,.bottom48 button,.left48 button'), e=>{
      const r=e.getBoundingClientRect();return [e.textContent.slice(0,6),
         r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))]})`);
    console.log('HUD',JSON.stringify(hud));
    assert.equal(hud.length,13);assert(hud.every(x=>x[1]),'inaccessible HUD');
    await tap('.fold48');
    await until('fold',"!document.querySelector('.quest48').getClientRects().length");
    await tap('.fold48');
    await tap('button.locator35');await tap('button','猎户家');
    await sleep(400);
    await until('direction only',"document.querySelector('.guide471')?.textContent.includes('猎户家')&&state.water32.x===1964");
    const key=async(code,down)=>page('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',key:code.toLowerCase(),code:'Key'+code,windowsVirtualKeyCode:code.charCodeAt(0)});
    const walk=async(code,condition)=>{
      await key(code,true);
      try{await until('walk '+code,condition)}finally{await key(code,false)}
      await sleep(350)
    };
    const enterRoom=async(code,room)=>{
      await walk(code,"document.querySelector('.world32')?.classList.contains('passing36')||(state.water32.mem.room34||0)==="+room);
      await until('door '+room,'(state.water32.mem.room34||0)==='+room+'&&!document.querySelector(".world32").classList.contains("passing36")');
      await sleep(400);
      console.log('PASS reached room',room,await evaluate('[state.water32.x,state.water32.y]'))
    };
    const walkUpTo=async(code,prop,goal)=>{
      for(let i=0;i<44;i++){
        const dist=await evaluate('state.water32.'+prop)-goal;
        if(dist<=18){assert(dist>-30,'overshot '+goal);return}
        await key(code,true);
        await sleep(Math.min(800,Math.max(46,(dist-10)*2.6)));
        await key(code,false);await sleep(192);
      }
      throw Error('Could not reach '+goal);
    };
    await walkUpTo('W','y',485);await walkUpTo('A','x',1111);await enterRoom('W',7);
    await screenshot('inn.png');await enterRoom('S',0);
    await walkUpTo('A','x',905);await enterRoom('W',1);
    await screenshot('mountain.png');await enterRoom('S',0);
    await walk('D','!!document.querySelector(".atlas46 .pin46")');
    await tap('button.pin46','乌桐渡');await until('ferry','state.water32.map===3');
    console.log('PASS east gate, route, ferry');
    await screenshot('ferry.png');
    const audio=fs.readdirSync(root).filter(s=>s.endsWith('.mp3')).sort();
    const images=['farm35.webp','village35.webp','homes35.webp','rooms35.webp','places36.webp','hero32-0.webp','ink-0.webp'];
    for(const name of images)assert(await evaluate(`(async()=>{const i=new Image();i.src=${JSON.stringify(name)};await i.decode();return i.naturalWidth>0})()`),name);
    for(const name of audio)assert(await evaluate(`(async()=>{const c=new OfflineAudioContext(1,1,22050);const a=await c.decodeAudioData(await (await fetch(${JSON.stringify(name)})).arrayBuffer());return a.duration>0})()`),name);
    console.log('PASS Chrome image and audio decode',images.length,audio.length);
    assert.deepEqual(errors,[],'Game errors detected: '+errors.join('\n'));
    const result={browser,viewport:[852,393],deviceScaleFactor:2,preview,actual,rendered,errors};
    save('result.json',JSON.stringify(result,null,2)+'\n');
    console.log('PASS browser48',JSON.stringify(result));
  }catch(e){
    if(page)await screenshot('failed.png').catch(()=>{});
    if(stderr)console.error(stderr);
    throw e;
  }finally{
    clearTimeout(deadline);
    if(child && child.exitCode===null && child.signalCode===null){
      const exited=once(child,'exit').catch(()=>{});
      if(send)send('Browser.close').catch(()=>{});
      await Promise.race([exited,sleep(1600)]);
      if(child.exitCode===null&&child.signalCode===null)child.kill('SIGKILL');
    }
    server.closeAllConnections();server.close();
    fs.rmSync(profile,{recursive:true,force:true,maxRetries:3,retryDelay:100});
  }
}
async function main(){
  if(!process.argv[2])throw Error('Expected staged v48 root as argument 2');
  const root=fs.realpathSync(process.argv[2]);
  for(const file of ['index.html','play27.js','blood28.js','ring29.js','weather45.js','village35.webp']){
    assert(fs.lstatSync(path.join(root,file)).isFile(),'Missing '+file);
  }
  const chrome=binaries.find(file=>fs.existsSync(file)&&
    spawnSync(file,['--version'],{timeout:3000,env:chromeEnv,stdio:'ignore'}).status===0);
  if(!chrome){
    if(inActions)throw Error('Chrome missing on Ubuntu runner');
    console.warn('SKIP browser48: usable local Chrome not found. No browser checks ran.');
    return;
  }
  const where=path.resolve(process.argv[3]||'browser48-artifacts');
  fs.mkdirSync(where,{recursive:true});
  const output=fs.realpathSync(where);
  assert(output!==root&&!output.startsWith(root+path.sep),'Keep test images outside the staged web root');
  await verify(root,output,chrome);
}
main().catch(e=>{console.error(e.stack||e);process.exitCode=1});
