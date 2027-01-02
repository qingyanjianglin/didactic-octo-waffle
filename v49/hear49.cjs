// Playwright only. Observe existing Web Audio nodes; no graph, game, input or request changes.
function hear49(){
  const labels=new WeakMap(), targets=new WeakMap()
  function watch(proto,method,seen){
    const actual=proto[method]
    proto[method]=function(...args){
      const result=Reflect.apply(actual,this,args)
      try{seen(this,args,result)}catch{}
      return result
    }
  }
  watch(Response.prototype,'arrayBuffer',(response,_,result)=>{
    const file=new URL(response.url).pathname.split('/').pop()
    if(/^(?:fauna49-[a-z0-9-]+|env45-hen[01])\.mp3$/.test(file))result.then(data=>labels.set(data,file),()=>{})
  })
  watch(BaseAudioContext.prototype,'decodeAudioData',(_,[data],result)=>{
    const key=labels.get(data)
    if(key)result.then(buffer=>labels.set(buffer,key),()=>{})
  })
  watch(AudioNode.prototype,'connect',(node,[out])=>targets.set(node,out))
  watch(AudioNode.prototype,'disconnect',node=>targets.delete(node))
  watch(AudioBufferSourceNode.prototype,'start',(src,[when=0,offset=0])=>{
    const buf=src.buffer,file=labels.get(buf)
    if(!file)return
    const ctx=src.context,start=Math.max(ctx.currentTime,when), block=new Float32Array(2048)
    let attempts=0
    // Sample only copies of the animal clip, using its current playhead. Require
    // an actual path to destination and a non-muted effective gain on that path.
    function inspect(){
      const t=ctx.currentTime-start
      if(++attempts>80||t>=buf.duration)return
      let node=src,level=1
      for(let i=0;node&&node!==ctx.destination&&i<12;i++){
        if(node instanceof GainNode)level*=node.gain.value
        node=targets.get(node)
      }
      if(t>0&&ctx.state==='running'&&node===ctx.destination&&level>0){
        const ix=Math.floor((offset+t)*buf.sampleRate)
        if(ix>=buf.length)return
        buf.copyFromChannel(block,0,Math.max(0,ix-block.length))
        let peak=0
        for(const v of block)peak=Math.max(peak,Math.abs(v))
        if(peak*level>.0003){
          console.debug('ANIMAL PLAY '+file+' t='+t.toFixed(3)+' gain='+level.toFixed(4)+' sourcePeak='+peak.toFixed(4))
          return
        }
      }
      setTimeout(inspect,45)
    }
    setTimeout(inspect,50)
  })
}
module.exports=hear49
