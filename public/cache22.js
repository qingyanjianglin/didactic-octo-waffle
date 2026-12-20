'use strict';
let cacheMessage=location.protocol==='file:'?'本地版 · 游戏内容已内置。':'首次打开需要网络。';
const cache22=(()=>{
 const available='serviceWorker' in navigator && (location.protocol==='https:'||['localhost','127.0.0.1'].includes(location.hostname));
 let status='',registration=null,busy=false,failed=false,fresh=false,output=null,button=null;
 function show(t){
  status=t;
  if(output?.isConnected)output.textContent=t;
  if(button?.isConnected)button.disabled=busy||!registration||fresh;
 }
 function announce(t){cacheMessage=t;show(t)}
 function ask(cmd){
  if(!registration?.active||busy||fresh)return;
  busy=true;
  show(cmd==='all'?'开始下载，请保持页面打开。':'核对离线资源…');
  const link=new MessageChannel();
  let timer;
  function finish(text){clearTimeout(timer);busy=false;link.port1.close();announce(text)}
  function wait(){clearTimeout(timer);timer=setTimeout(()=>finish('连接超时。已下载的内容会保留，可重试。'),45000)}
  link.port1.onmessage=e=>{
   const d=e.data;
   if(d.version!==23)return finish('旧版正在切换，请稍后重开。');
   if(d.error)return finish('部分资源未能下载，请检查网络和可用空间后重试。');
   if(d.done)return finish(d.have===d.total?'离线内容已备齐，含配乐。':'基础资源已就绪，未下载的场景和音乐需要联网。');
   show('下载中　'+d.have+' / '+d.total);wait();
  };
  wait();
  try{registration.active.postMessage({cmd},[link.port2])}catch{finish('连接未就绪，请重试。')}
 }
 if(available){
  const sw=navigator.serviceWorker,prior=!!sw.controller;
  sw.addEventListener('controllerchange',()=>{
   if(!prior||!sw.controller||fresh)return;
   fresh=true;
   if(mode==='title'&&document.querySelector('.titleCard'))location.reload();
   else announce('有新版本，保存后重新打开可更新。');
  });
  sw.register('./sw.js',{updateViaCache:'none'}).then(r=>{
   const changed=()=>{if(r.installing)r.installing.addEventListener('statechange',function(){
    if(this.state==='redundant'&&!registration){failed=true;announce('当前网络未能缓存，请联网游玩。')}
   })};
   changed();r.addEventListener('updatefound',changed);
   return sw.ready
  }).then(r=>{registration=r;ask('status')}).catch(()=>{failed=true;announce('当前环境无法缓存，请联网游玩。')});
 }else if(location.protocol!=='file:')cacheMessage='当前环境需联网游玩。';
 function panel(back){
  mode=state?'dialog':'front';
  prompt('离线资源','',[[failed?'重新连接':'下载完整资源',()=>failed?location.reload():ask('all')],['返回',back]],'<small>全量约 40 MB，已保存的内容会跳过。浏览器清理数据可能移除资源与进度，记得另存备份。</small>','cachePanel22');
  output=document.querySelector('.cachePanel22 .copy p');button=document.querySelector('.cachePanel22 .primary');
  show(status||'正在准备离线功能…');if(failed)button.disabled=false;
  if(!busy)ask('status')
 }
 return {available,panel}
})();
