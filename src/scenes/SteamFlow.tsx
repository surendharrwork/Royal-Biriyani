import {useEffect,useRef} from 'react'

// Each wisp travels upward and dissipates before its successor is emitted.
export default function SteamFlow({running}:{running:boolean}){
  const canvas=useRef<HTMLCanvasElement>(null)
  const elapsed=useRef(0)
  useEffect(()=>{
    const el=canvas.current
    const ctx=el?.getContext('2d')
    if(!el||!ctx||!running)return
    const sprite=document.createElement('canvas')
    sprite.width=sprite.height=64
    const brush=sprite.getContext('2d')!
    const mist=brush.createRadialGradient(32,32,0,32,32,32)
    mist.addColorStop(0,'rgba(255,235,207,.13)')
    mist.addColorStop(1,'rgba(255,235,207,0)')
    brush.fillStyle=mist
    brush.fillRect(0,0,64,64)
    const resize=new ResizeObserver(()=>{
      el.width=Math.max(1,Math.round(el.clientWidth/2))
      el.height=Math.max(1,Math.round(el.clientHeight/2))
    })
    resize.observe(el)
    let request=0,previous=performance.now()
    function draw(now:number){
      if(!el||!ctx)return
      elapsed.current+=Math.min(.08,(now-previous)/1000);previous=now
      const w=el.width,h=el.height
      ctx.clearRect(0,0,w,h)
      for(let i=0;i<26;i++){
        const age=(elapsed.current+i*.31)%7.8, t=age/7.8
        const x=w*(.5+.045*Math.sin(i*13)+t*.07*Math.sin(elapsed.current*.47+i*.6))
        const y=h*(.50-t*.44), radius=w*(.009+.038*t)
        ctx.globalAlpha=Math.sin(Math.PI*t)
        ctx.drawImage(sprite,x-radius,y-radius,radius*2,radius*2)
      }
      request=requestAnimationFrame(draw)
    }
    request=requestAnimationFrame(draw)
    return ()=>{cancelAnimationFrame(request);resize.disconnect()}
  },[running])
  return <canvas ref={canvas} aria-hidden="true" className="steam-flow"/>
}
