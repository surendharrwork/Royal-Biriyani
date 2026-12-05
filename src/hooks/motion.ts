import { useEffect, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)

export function useMedia(query:string) {
  const [matches,setMatches]=useState(()=>matchMedia(query).matches)
  useEffect(()=>{
    const media=matchMedia(query)
    const update=()=>setMatches(media.matches)
    update()
    media.addEventListener('change',update)
    return ()=>media.removeEventListener('change',update)
  },[query])
  return matches
}

export function useVisible(node: React.RefObject<HTMLElement|null>) {
  const [visible,setVisible]=useState(true)
  useEffect(()=>{
    let intersecting=true
    const update=()=>setVisible(intersecting&&!document.hidden)
    const observer=new IntersectionObserver(([entry])=>{intersecting=entry.isIntersecting;update()})
    if(node.current) observer.observe(node.current)
    document.addEventListener('visibilitychange',update)
    return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',update)}
  },[node])
  return visible
}
