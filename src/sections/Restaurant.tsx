import Menu from './RotatingTable'
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { gsap } from 'gsap'
import { asset, brand, dishes, media } from '../config'
import { useMedia } from '../hooks/motion'
import { MagneticButton, ParallaxLayer, RevealImage, RevealText, SteamEffect } from '../components/motion'

const spices=[['Saffron','✧'],['Cardamom','❧'],['Clove','✦'],['Cinnamon','≋'],['Bay leaf','◈'],['Star anise','✷'],['Mint','✿'],['Fried onions','⌁']]
const steps=[
  ['Marinate','Yogurt, whole spices and fresh herbs season the meat slowly.','✦'],
  ['Par-boil the rice','Long-grain basmati is cooked just until the center has a little bite.','≈'],
  ['Build the layers','Rice, masala, mint, saffron and fried onions go in by hand.','≡'],
  ['Seal the handi','A ring of dough holds the steam and its fragrance in the pot.','◉'],
  ['Slow cook on dum','Gentle heat brings the layers together before the lid is lifted.','♨'],
]
const quotes=[
  {line:'The aroma when the handi opened took me straight back to Sunday lunch in Hyderabad.',name:'Ananya R.',initials:'AR'},
  {line:'Every grain had its own fragrance. The mutton was tender and the spice lingered just right.',name:'Farhan M.',initials:'FM'},
  {line:'We passed the handi around until there was nothing left. Order the raita on the side.',name:'Meera S.',initials:'MS'},
]

function Heading({label,children}:{label:string,children:React.ReactNode}){
  return <RevealText><p className="eyebrow"><span/>{label}</p><h2>{children}</h2></RevealText>
}

function Story({reduced}:{reduced:boolean}){
  const root=useRef<HTMLElement>(null), lid=useRef<HTMLVideoElement>(null)
  const desktop=useMedia('(min-width: 851px)')
  const [videoFailed,setVideoFailed]=useState(false)
  useLayoutEffect(()=>{
    if(reduced||!desktop)return
    const context=gsap.context(()=>{
      const cook={progress:0}
      gsap.timeline({scrollTrigger:{trigger:root.current,start:'top 80%',end:'bottom 45%',scrub:.18}})
        .to(cook,{progress:1,duration:1,ease:'none',onUpdate:()=>{
          const video=lid.current
          if(!video||video.seeking||!Number.isFinite(video.duration))return
          const target=Math.round(cook.progress*(video.duration-.055)*20)/20
          if(Math.abs(video.currentTime-target)>.035)video.currentTime=target
        }},0)
        .fromTo('.story-steam',{opacity:.1,y:28},{opacity:1,y:-35,duration:1},0)
        .from('.story-copy p:not(.eyebrow)',{opacity:.35,y:14,stagger:.12},.14)
    },root)
    return ()=>context.revert()
  },[reduced,desktop])
  return <section id="story" ref={root} className="story section">
    <div className="wrap split">
      <div className="story-copy">
        <Heading label="Our story">Time is the <em>secret ingredient.</em></Heading>
        <p>Dum is the art of cooking in a sealed handi over gentle heat. Steam has nowhere to go, so the scent of saffron, mint and whole spices settles into every grain.</p>
        <p>We lift the lid at the table. That first breath is part of the meal.</p>
        <a className="text-link" href="#signature">Discover the craft <span aria-hidden="true">↗</span></a>
      </div>
      <div className="story-visual"><img src={media.hero} loading="lazy" alt="An open copper handi filled with saffron biryani"/>{!reduced&&desktop&&!videoFailed&&<video className="story-closed" ref={lid} poster={media.sealed} src={media.story} preload="metadata" playsInline muted aria-hidden="true" onError={()=>setVideoFailed(true)}/>}<SteamEffect className="story-steam"/></div>
    </div>
  </section>
}

function Craft({reduced}:{reduced:boolean}){
  const root=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    if(reduced)return
    const context=gsap.context(()=>{
      gsap.from('.spice',{x:i=>i%2===0?-55:55,y:i=>i<4?-32:32,opacity:.35,stagger:.1,scrollTrigger:{trigger:'.spice-board',start:'top 90%',end:'center 50%',scrub:1}})
      gsap.from('.ingredient-tier',{y:i=>[-65,-21,23,65][i],scaleX:i=>1+i*.035,scrollTrigger:{trigger:'.spice-board',start:'top 88%',end:'bottom 71%',scrub:1}})
      gsap.fromTo('.timeline-ink',{strokeDashoffset:100},{strokeDashoffset:0,scrollTrigger:{trigger:'.process-grid',start:'top 80%',end:'bottom 75%',scrub:true}})
      gsap.fromTo('.kitchen-photo',{yPercent:-7},{yPercent:8,scrollTrigger:{trigger:'.kitchen',scrub:true}})
    },root)
    return ()=>context.revert()
  },[reduced])
  return <div ref={root}>
    <section id="signature" className="section ingredient-section"><div className="wrap">
      <Heading label="The ingredients">What goes <em>into the handi.</em></Heading>
      <div className="spice-board">
        <div className="spice-column">{spices.slice(0,4).map(([name,icon])=><div className="spice" key={name}><span>{name}</span><i>{icon}</i></div>)}</div>
        <ParallaxLayer><div className="ingredient-stack" role="img" aria-label="Four layers of biryani, from saffron and herbs to basmati and spiced chicken">
          {['topping','saffron','basmati','masala'].map(tier=><div key={tier} className={'ingredient-tier '+tier}><img loading="lazy" src={asset('chicken-dum.webp')} alt=""/></div>)}
        </div></ParallaxLayer>
        <div className="spice-column">{spices.slice(4).map(([name,icon])=><div className="spice" key={name}><i>{icon}</i><span>{name}</span></div>)}</div>
      </div>
    </div></section>
    <section className="section process"><div className="wrap process-grid">
      <Heading label="The layering process">Built <em>by hand.</em></Heading>
      <ol className="timeline"><svg aria-hidden="true" viewBox="0 0 2 100" preserveAspectRatio="none"><path className="timeline-ink" d="M1 0V100" pathLength="100"/></svg>{steps.map(([step,desc,icon])=><li key={step}><RevealText><i aria-hidden="true">{icon}</i><h3>{step}</h3><p>{desc}</p></RevealText></li>)}</ol>
    </div></section>
    <section className="kitchen section" aria-label="Chef’s table"><img className="kitchen-photo" src={media.kitchen} alt="" loading="lazy"/><div aria-hidden="true" className="kitchen-glow"/><div className="wrap"><Heading label="The chef’s table">Slow fire.<br/><em>Patient hands.</em></Heading></div></section>
  </div>
}

function Gallery(){
  const items=[
    {src:media.kitchen,alt:'A copper handi over a wood fire'},
    {src:asset('mutton-dum.webp'),alt:'Mutton biryani with fried onions'},
    {src:asset('royal-combo.webp'),alt:'Biryani with raita and chutneys'},
    {src:asset('paneer-dum.webp'),alt:'Saffron rice and charred paneer'},
  ]
  const [index,setIndex]=useState(0)
  const dialog=useRef<HTMLDialogElement>(null)
  const trigger=useRef<HTMLButtonElement>(null)
  return <section id="gallery" className="section"><div className="wrap"><Heading label="Gallery">A seat <em>at our table.</em></Heading>
    <div className="gallery-grid">{items.map((item,i)=><RevealImage key={item.src}><button type="button" onClick={e=>{trigger.current=e.currentTarget;setIndex(i);dialog.current?.showModal()}} aria-label={'Enlarge image: '+item.alt}><img loading="lazy" src={item.src} alt={item.alt}/><span aria-hidden="true">↗</span></button></RevealImage>)}</div>
    <dialog ref={dialog} className="lightbox" aria-label="Gallery lightbox" onClose={()=>trigger.current?.focus()} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}} onKeyDown={e=>{
      if(e.key==='ArrowRight')setIndex(i=>(i+1)%items.length)
      if(e.key==='ArrowLeft')setIndex(i=>(i+items.length-1)%items.length)
    }}><div><img src={items[index].src} alt={items[index].alt}/><div className="lightbox-actions"><button type="button" onClick={()=>setIndex(i=>(i+items.length-1)%items.length)}>Previous</button><button type="button" onClick={()=>setIndex(i=>(i+1)%items.length)}>Next</button><button type="button" onClick={()=>dialog.current?.close()}>Close</button></div></div></dialog>
  </div></section>
}

function Reviews({reduced}:{reduced:boolean}){
  const [index,setIndex]=useState(0),[hover,setHover]=useState(false),[paused,setPaused]=useState(reduced)
  useEffect(()=>{
    if(reduced||paused||hover)return
    const interval=window.setInterval(()=>{if(!document.hidden)setIndex(i=>(i+1)%quotes.length)},6500)
    return ()=>clearInterval(interval)
  },[reduced,hover,paused])
  const q=quotes[index]
  return <section id="reviews" className="section reviews" onPointerEnter={()=>setHover(true)} onPointerLeave={()=>setHover(false)}><div className="wrap">
    <Heading label="Sample guest reviews">From <em>the table.</em></Heading>
    <div className="quote" key={q.name} aria-live={paused||reduced?'polite':'off'}><div className="stars" aria-label="5 out of 5 stars">★★★★★</div><blockquote>“{q.line}”</blockquote><div className="review-author"><span aria-hidden="true">{q.initials}</span>{q.name}</div></div>
    <div className="review-controls">{quotes.map((quote,i)=><button type="button" key={quote.name} aria-pressed={i===index} aria-label={'Show review '+(i+1)} onClick={()=>{setIndex(i);setPaused(true)}}/>)}{!reduced&&<button className="pause-reviews" type="button" onClick={()=>setPaused(v=>!v)}>{paused?'Play':'Pause'}</button>}</div>
  </div></section>
}

function localDate(){
  const date=new Date()
  return new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
function Reservation(){
  const [status,setStatus]=useState<'idle'|'sending'|'demo'|'success'|'error'>('idle')
  async function reserve(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    const form=event.currentTarget
    if(!form.reportValidity()||status==='sending')return
    if(!brand.reservationUrl){setStatus('demo');return}
    setStatus('sending')
    try{
      const response=await fetch(brand.reservationUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))})
      if(!response.ok)throw new Error('Reservation request failed')
      form.reset()
      setStatus('success')
    }catch{setStatus('error')}
  }
  return <section id="reservations" className="section reservations"><div className="wrap split">
    <div><Heading label="Reservations">There’s room <em>at the table.</em></Heading><p>Bring your people. We’ll bring the handi.</p><MagneticButton href={brand.orderUrl||'#menu'} className="button outline">Explore the Menu <span aria-hidden="true">↗</span></MagneticButton></div>
    <form onSubmit={reserve} onInput={()=>{if(status!=='sending')setStatus('idle')}} className="booking">
      <label><input name="name" type="text" placeholder=" " autoComplete="name" required maxLength={100}/><span>Your name</span></label>
      <label><input name="phone" type="tel" placeholder=" " autoComplete="tel" required pattern="[+0-9][0-9 +\-]{6,19}" title="Enter 7 to 20 digits, spaces, or hyphens"/><span>Phone</span></label>
      <label><input name="date" type="date" min={localDate()} required/><span>Date</span></label>
      <label><input name="time" type="time" min="12:00" max="22:30" required/><span>Time</span></label>
      <label><select name="guests" defaultValue="2" required>{Array.from({length:10},(_,i)=><option key={i} value={i+1}>{i+1} {i===0?'guest':'guests'}</option>)}</select><span>Guests</span></label>
      <button className="button primary" disabled={status==='sending'} type="submit">{status==='sending'?'Sending…':brand.reservationUrl?'Request a Table':'Preview Reservation'} <span aria-hidden="true">↗</span></button>
      <div className="form-message" role="status">{(status==='demo'||status==='success')&&<><span className="success-check" aria-hidden="true"><SteamEffect/>✓</span>{status==='demo'?'Form validated. This demo does not send bookings.':'Your reservation request was sent.'}</>}{status==='error'&&'We couldn’t send your request. Please try again.'}</div>
    </form>
  </div></section>
}

function Footer(){
  return <footer className="footer"><div className="wrap footer-grid"><div><a className="brand" href="#top"><span className="brand-icon" aria-hidden="true">♨</span><span>{brand.name}<small>{brand.subtitle}</small></span></a></div><div><h3>Visit</h3><address>{brand.address}</address><p>{brand.hours}</p>{Object.entries(brand.socials).filter(([,url])=>url).map(([name,url])=><MagneticButton key={name} href={url} className="text-link">{name}</MagneticButton>)}</div><div className="map">{brand.mapUrl?<iframe title="Restaurant location" src={brand.mapUrl} loading="lazy"/>:<span>⌖ {brand.city}</span>}</div><a href="#top" className="to-top"><SteamEffect/>↑<span>Back to top</span></a></div></footer>
}

export default function Restaurant({reduced}:{reduced:boolean}){
  return <><Story reduced={reduced}/><Menu/><Craft reduced={reduced}/><Gallery/><Reviews reduced={reduced}/><Reservation/><Footer/></>
}
