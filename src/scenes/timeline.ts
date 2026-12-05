import { gsap } from 'gsap'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import type { Frame } from './Effects'
gsap.registerPlugin(MotionPathPlugin)

export function createIntro(frame:Frame, root:HTMLElement, finish:()=>void) {
  const tl=gsap.timeline({onComplete:finish})
  tl.addLabel('ember',0).to(frame,{glow:1,duration:1},'ember')
  // Hen enters through the masked behind-subject title.
  tl.addLabel('hen',1).to(frame,{hen:1,duration:1.05,ease:'expo.out'},'hen')
    .from(root.querySelectorAll('.intro-letter'),{yPercent:110,opacity:0,stagger:.027,duration:.68,ease:'power3.out'},'hen+=.28')
    .to('.intro-line',{opacity:0,duration:.3},3.25)
  // A held burst followed by acceleration and a short impact flash.
  tl.addLabel('blast',3.5).to(frame,{hen:0,flash:1,duration:.12},'blast')
    .to(frame,{flash:0,duration:.48},'blast+=.12').to(frame,{burst:.33,duration:1.15,ease:'power2.out'},'blast')
    .to(frame,{burst:1,duration:1.35,ease:'power3.inOut'},'blast+=1.15')
  const vortex={x:0,y:0}
  // Pull the fragments into the sealed vessel, then raise the lid.
  tl.addLabel('reassemble',6).to(frame,{gather:1,duration:1.55,ease:'power2.inOut'},'reassemble')
    .to(vortex,{motionPath:{path:[{x:0,y:0},{x:1,y:.7},{x:1.85,y:-.5},{x:3,y:0}]},duration:1.55,onUpdate:()=>{frame.orbit=vortex.x+vortex.y}},'reassemble')
    .to(frame,{pot:1,duration:.8,ease:'power3.out'},'reassemble+=.58')
    .to(frame,{lid:1,duration:.9,ease:'power3.out'},'reassemble+=1.1')
  // Hold the same composition as the navigation and restaurant copy enter.
  tl.addLabel('heroLock',8).to(frame,{photo:1,duration:1,ease:'power2.inOut'},'heroLock')
  return tl
}
