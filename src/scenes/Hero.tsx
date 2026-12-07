import { createPortal } from 'react-dom'
import SteamFlow from './SteamFlow'
import { Component, lazy, Suspense, useEffect, useLayoutEffect, useReducer, useRef, useState, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { brand, INTRO_MODE, media } from '../config'
import { useMedia, useVisible } from '../hooks/motion'
import { MagneticButton, SteamEffect } from '../components/motion'
import { createIntro } from './timeline'
import type { Frame } from './Effects'
const loadEffects=()=>import('./Effects')
const Effects=lazy(loadEffects)
const sessionKey='dum-and-ember-intro'
const title='Every legend begins with a story.'
const links=[['Menu','menu'],['Our Story','story'],['Signature Dum','signature'],['Gallery','gallery'],['Reviews','reviews'],['Reservations','reservations']]

class CanvasBoundary extends Component<{children:ReactNode},{failed:boolean}> {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?null:this.props.children}
}
function seen(){try{return sessionStorage.getItem(sessionKey)==='1'}catch{return false}}
function saveSeen(){try{sessionStorage.setItem(sessionKey,'1')}catch{/* storage may be disabled */}}

export default function Hero({ready,onReady,reduced}:{ready:boolean,onReady:()=>void,reduced:boolean}) {
  const scene=useRef<HTMLElement>(null), intro=useRef<HTMLVideoElement>(null)
  const frame=useRef<Frame>({glow:0,hen:0,burst:0,gather:0,pot:0,lid:0,photo:0,orbit:0,flash:0})
  const pointer=useRef({x:0,y:0})
  const compact=useMedia('(max-width: 760px), (pointer: coarse)') || ((navigator.hardwareConcurrency || 8)<=4)
  const active=useVisible(scene)
  const [returning]=useState(seen)
  // Keep the same cut and playback position if the phone rotates during the intro.
  const [portraitIntro]=useState(()=>matchMedia(
    '(max-width: 767px), (max-width: 1024px) and (orientation: portrait), (max-width: 1024px) and (max-height: 540px)'
  ).matches)
  const introPoster=portraitIntro?media.posterMobile:media.poster
  const menuButton=useRef<HTMLButtonElement>(null)
  const [menu,setMenu]=useState(false),[scrolled,setScrolled]=useState(false)
  const [ambientPaused,setAmbientPaused]=useState(false)
  const [mode,setMode]=useState<'webgl'|'video'>(INTRO_MODE),[progress,setProgress]=useState(0)
  const [playing,setPlaying]=useState(false),[still,setStill]=useState(false)
  const [,draw]=useReducer((i:number)=>i+1,0)
  const done=()=>{saveSeen();onReady()}
  useEffect(()=>{
    if(reduced||seen()){onReady();return}
    const jobs=[media.hero, ...(INTRO_MODE==='video'?[introPoster]:[])]
    let live=true,loaded=0
    const tick=()=>{loaded++;if(live)setProgress(Math.round(loaded/(jobs.length+(INTRO_MODE==='video'?1:0))*100))}
    const preloads=jobs.map(src=>new Promise<boolean>(resolve=>{const img=new Image();img.onload=()=>{tick();resolve(true)};img.onerror=()=>{tick();resolve(false)};img.src=src}))
    const videoReady=INTRO_MODE==='video'?new Promise<boolean>(resolve=>{
      const video=intro.current
      if(!video){resolve(false);return}
      if(video.readyState>=2){tick();resolve(true);return}
      const settle=(ok:boolean)=>{clearTimeout(timeout);video.removeEventListener('loadeddata',loadedVideo);video.removeEventListener('error',errorVideo);tick();resolve(ok)}
      const loadedVideo=()=>settle(true),errorVideo=()=>settle(false)
      const timeout=window.setTimeout(errorVideo,5000)
      video.addEventListener('loadeddata',loadedVideo,{once:true});video.addEventListener('error',errorVideo,{once:true})
    }):Promise.resolve(true)
    Promise.race([Promise.all([...preloads,videoReady]),new Promise<boolean[]>(resolve=>window.setTimeout(()=>resolve([false]),5500))]).then(async results=>{
      if(!live)return
      const needsCanvas=INTRO_MODE==='webgl'||!results[1]||!results[2]
      if(needsCanvas){
        setMode('webgl')
        await loadEffects().catch(()=>{})
      }
      if(live){setProgress(100);setPlaying(true)}
    })
    return ()=>{live=false}
  },[onReady,reduced,introPoster])
  useEffect(()=>{
    const read=()=>{
      setScrolled(window.scrollY>35)
      if(!ready&&window.scrollY>48){saveSeen();onReady()}
    }
    read();window.addEventListener('scroll',read,{passive:true})
    return ()=>window.removeEventListener('scroll',read)
  },[ready,onReady])
  useLayoutEffect(()=>{
    if(!playing||ready||!scene.current||mode!=='webgl')return
    const context=gsap.context(()=>{
      const timeline=createIntro(frame.current,scene.current!,()=>{saveSeen();onReady()})
      timeline.eventCallback('onUpdate',draw)
    },scene)
    return ()=>context.revert()
  },[playing,ready,mode,onReady])
  useEffect(()=>{
    const video=intro.current
    if(mode!=='video'||!video)return
    if(!playing||ready||!active){video.pause();return}
    let current=true
    async function autoplay(){
      try { await video!.play() }
      catch(error){
        if(!current||!(error instanceof DOMException)||error.name==='AbortError')return
        if(error.name!=='NotAllowedError'){setMode('webgl');return}
        // Browsers can require the first playback to be silent.
        video!.muted=true
        try { await video!.play() }
        catch { if(current)setMode('webgl') }
      }
    }
    const restoreSound=(event:Event)=>{
      if(event.target instanceof Element&&event.target.closest('button,a,input,select'))return
      if(video.muted&&!video.paused)video.muted=false
    }
    void autoplay()
    window.addEventListener('pointerdown',restoreSound)
    window.addEventListener('keydown',restoreSound)
    return ()=>{
      current=false
      window.removeEventListener('pointerdown',restoreSound)
      window.removeEventListener('keydown',restoreSound)
    }
  },[playing,ready,mode,active])
  useEffect(()=>{
    if(!menu)return
    const closeOutside=(event:PointerEvent)=>{
      if(event.target instanceof Element&&!event.target.closest('.nav'))setMenu(false)
    }
    const escape=(event:KeyboardEvent)=>{
      if(event.key==='Escape'){
        setMenu(false)
        menuButton.current?.focus()
      }
    }
    const desktop=matchMedia('(min-width: 1025px)')
    const closeOnDesktop=()=>{if(desktop.matches)setMenu(false)}
    document.addEventListener('pointerdown',closeOutside)
    document.addEventListener('keydown',escape)
    desktop.addEventListener('change',closeOnDesktop)
    return ()=>{
      document.removeEventListener('pointerdown',closeOutside)
      document.removeEventListener('keydown',escape)
      desktop.removeEventListener('change',closeOnDesktop)
    }
  },[menu])
  const webgl=mode==='webgl'
  const isCinematic=!ready&&!reduced
  return <section className={'hero '+(ready?'hero-live':'')} id="top" ref={scene} onPointerMove={e=>{
    if(!ready||compact||reduced||ambientPaused)return
    const rect=e.currentTarget.getBoundingClientRect()
    pointer.current={x:(e.clientX/rect.width-.5)*2,y:-((e.clientY-rect.top)/rect.height-.5)*2}
    e.currentTarget.style.setProperty('--hero-x',pointer.current.x*8+'px')
    e.currentTarget.style.setProperty('--hero-y',-pointer.current.y*6+'px')
  }} onPointerLeave={e=>{pointer.current={x:0,y:0};e.currentTarget.style.setProperty('--hero-x','0px');e.currentTarget.style.setProperty('--hero-y','0px')}}>
    <div className="hero-art" aria-hidden="true">
      <img className="hero-still" src={media.hero} alt="" style={{opacity:ready?1:webgl?frame.current.photo:0}} fetchPriority="high"/>
      {!reduced&&ready&&<SteamFlow running={active&&!ambientPaused}/>}
      {!webgl&&!reduced&&!returning&&(!ready||playing)&&<video
        className={'intro-video'+(portraitIntro?' portrait-intro':'')+(playing&&!still&&!ready?' shown':'')}
        ref={intro} src={portraitIntro?media.introMobile:media.intro} poster={introPoster}
        preload="auto" playsInline onEnded={()=>{setStill(true);done()}}
      />}
    </div>
    {webgl&&playing&&!ready&&<div className="intro-line" aria-label={title}><span aria-hidden="true">{title.split('').map((c,i)=><span className="letter-mask" key={i}><i className="intro-letter">{c===' '?'\u00a0':c}</i></span>)}</span></div>}
    {!reduced&&webgl&&playing&&!ready&&<div className="effects"><CanvasBoundary><Suspense><Effects shot={frame} pointer={pointer} compact={compact} hero={ready} running={active&&(!ready||!ambientPaused)}/></Suspense></CanvasBoundary></div>}
    {isCinematic&&webgl&&<div className="impact" style={{opacity:frame.current.flash*.64}}/>}
    {isCinematic&&<div className="intro-ui"><span className="intro-wordmark">{brand.name}</span>{!playing&&<div className="preload" role="status"><span>Preparing the opening scene</span><strong>{progress}%</strong><progress max={100} value={progress}/></div>}<div className="intro-actions"><button type="button" onClick={()=>{setStill(true);done()}}>Skip intro <span aria-hidden="true">↗</span></button></div></div>}
    {ready&&<>
      <div className="hero-shade" aria-hidden="true"/>
      {createPortal(<header onClick={event=>{
        if(menu&&event.target instanceof Element&&event.target.closest('a'))setMenu(false)
      }} className={'nav '+(scrolled?'scrolled':'')}><a className="brand" href="#top" aria-label={brand.name}><span className="brand-icon" aria-hidden="true">♨</span><span>{brand.name}<small>{brand.subtitle}</small></span></a>
        <button className="nav-toggle" ref={menuButton} type="button" aria-expanded={menu} aria-controls="site-links" onClick={()=>setMenu(v=>!v)}>{menu?'Close':'Menu'}</button>
        <nav onBlur={event=>{
          if(event.relatedTarget instanceof HTMLElement&&!event.currentTarget.parentElement?.contains(event.relatedTarget))setMenu(false)
        }} id="site-links" aria-label="Main navigation" className={menu?'mobile-open':''}>{links.map(([label,id])=><a key={id} href={'#'+id}>{label}</a>)}</nav>
        <MagneticButton href={brand.orderUrl||'#menu'} className="button nav-cta">Order Now <span aria-hidden="true">↗</span></MagneticButton>
      </header>,document.body)}
      <div className="hero-content wrap">
        <div className="eyebrow"><span/> Hyderabadi dum biryani</div>
        <h1 aria-label="The Art of Dum. The Soul of Biryani."><span><b>The Art of Dum.</b></span><span><em>The Soul of Biryani.</em></span></h1>
        <p>Saffron-scented basmati, slow fire, and generations of patience. Gather around a handi of Hyderabadi biryani.</p>
        <div className="hero-actions"><MagneticButton className="button primary" href={brand.orderUrl||'#menu'}>Order Online <span aria-hidden="true">↗</span></MagneticButton><MagneticButton className="button outline" href="#reservations">Book a Table</MagneticButton></div>
      </div>
      {!reduced&&<button type="button" className="ambient-control" onClick={()=>setAmbientPaused(v=>!v)} aria-label={ambientPaused?'Play ambient motion':'Pause ambient motion'}>{ambientPaused?'Play motion':'Pause motion'}</button>}
      <a className="scroll-cue" href="#story"><SteamEffect/><span className="scroll-label"><span>Scroll to </span>explore</span> <span aria-hidden="true">↓</span></a>
    </>}
  </section>
}
