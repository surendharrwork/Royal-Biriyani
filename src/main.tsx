import { createRoot } from 'react-dom/client'
import { useCallback, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { brand } from './config'
import DiningVignette from './components/DiningVignette'
import Hero from './scenes/Hero'
import Restaurant from './sections/Restaurant'
import { Cursor } from './components/motion'
import { useMedia } from './hooks/motion'
import './styles.css'
import './responsive.css'

document.title=brand.name+' — '+brand.subtitle
function App(){
  const [ready,setReady]=useState(false)
  const onReady=useCallback(()=>setReady(true),[])
  const reduced=useMedia('(prefers-reduced-motion: reduce)')
  const fine=useMedia('(pointer: fine) and (hover: hover)')
  return <MotionConfig reducedMotion="user"><main>
    {ready&&<a className="skip-link" href="#story">Skip to content</a>}
    <Hero ready={ready} onReady={onReady} reduced={reduced}/>
    <Restaurant reduced={reduced}/>
  </main>{ready&&<DiningVignette/>}{ready&&fine&&!reduced&&<Cursor/>}</MotionConfig>
}
createRoot(document.getElementById('root')!).render(<App/>)
