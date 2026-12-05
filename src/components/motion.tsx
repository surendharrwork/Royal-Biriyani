import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { useEffect } from 'react'
import type { ReactNode } from 'react'

export function RevealText({children,className=''}:{children:ReactNode,className?:string}) {
  const reduced=useReducedMotion()
  return <motion.div className={className} initial={reduced?false:{opacity:0,y:24}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.18}} transition={{duration:.7,ease:[.22,1,.36,1]}}>{children}</motion.div>
}
export function RevealImage({children}:{children:ReactNode}) {
  const reduced=useReducedMotion()
  return <motion.div className="image-mask" initial={reduced?false:{clipPath:'inset(8% 0 8% 0)',opacity:.2}} whileInView={{clipPath:'inset(0% 0 0% 0)',opacity:1}} viewport={{once:true,amount:.18}} transition={{duration:.85,ease:[.22,1,.36,1]}}>{children}</motion.div>
}
export function MagneticButton({href,children,className=''}:{href:string,children:ReactNode,className?:string}) {
  const x=useSpring(0,{stiffness:240,damping:21}),y=useSpring(0,{stiffness:240,damping:21})
  const reduced=useReducedMotion()
  return <motion.a href={href} className={className} style={{x,y}} onPointerMove={e=>{
    if(reduced||e.pointerType!=='mouse')return
    const box=e.currentTarget.getBoundingClientRect()
    x.set((e.clientX-box.left-box.width/2)*.18);y.set((e.clientY-box.top-box.height/2)*.22)
  }} onPointerLeave={()=>{x.set(0);y.set(0)}}>{children}</motion.a>
}
export function TiltCard({children}:{children:ReactNode}) {
  const x=useSpring(0),y=useSpring(0)
  const reduced=useReducedMotion()
  return <motion.article className="dish-card" style={{rotateX:x,rotateY:y,transformPerspective:900}} onPointerMove={e=>{
    if(reduced||e.pointerType!=='mouse')return
    const b=e.currentTarget.getBoundingClientRect()
    x.set((.5-(e.clientY-b.top)/b.height)*9);y.set(((e.clientX-b.left)/b.width-.5)*10)
  }} onPointerLeave={()=>{x.set(0);y.set(0)}}>{children}</motion.article>
}
export function ParallaxLayer({children}:{children:ReactNode}) {
  const reduced=useReducedMotion()
  const y=useSpring(0)
  return <motion.div className="parallax-layer" style={{y}} onPointerMove={e=>{if(!reduced&&e.pointerType==='mouse')y.set(((e.clientY-e.currentTarget.getBoundingClientRect().top)/e.currentTarget.clientHeight-.5)*12)}} onPointerLeave={()=>y.set(0)}>{children}</motion.div>
}
export function SteamEffect({className=''}:{className?:string}) {
  return <span aria-hidden="true" className={'steam '+className}><i/><i/><i/></span>
}
export function Cursor() {
  const x=useMotionValue(-100),y=useMotionValue(-100),rx=useSpring(x,{stiffness:340,damping:31}),ry=useSpring(y,{stiffness:340,damping:31})
  useEffect(()=>{
    const move=(e:PointerEvent)=>{
      if(e.pointerType!=='mouse')return
      x.set(e.clientX);y.set(e.clientY)
      document.documentElement.classList.toggle('cursor-large',e.target instanceof Element&&!!e.target.closest('a,button,input,select'))
    }
    const hide=()=>{x.set(-100);y.set(-100)}
    window.addEventListener('pointermove',move);document.addEventListener('pointerleave',hide)
    return ()=>{window.removeEventListener('pointermove',move);document.removeEventListener('pointerleave',hide)}
  },[x,y])
  return <div aria-hidden="true" className="cursor"><motion.span style={{x,y}}/><motion.i style={{x:rx,y:ry}}/></div>
}
