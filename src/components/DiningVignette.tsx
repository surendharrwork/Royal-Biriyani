import { useState } from 'react'
import { asset } from '../config'
import { useMedia } from '../hooks/motion'

export default function DiningVignette(){
  const [visible,setVisible]=useState(true)
  const reduced=useMedia('(prefers-reduced-motion: reduce)')
  if(!visible)return null
  return <aside className="diner-vignette" aria-label="Dining vignette">
    <img alt="A diner in an ivory panche and gold-bordered kanduva enjoying a chicken leg at a low wooden table."
      src={asset(reduced?'telugu-diner.webp':'telugu-diner-motion.webp')} decoding="async"/>
    <button type="button" onClick={()=>setVisible(false)} aria-label="Hide dining vignette">×</button>
  </aside>
}
