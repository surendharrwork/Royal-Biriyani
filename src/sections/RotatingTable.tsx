import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { asset, brand, dishes } from '../config'
import { useMedia } from '../hooks/motion'
import './rotating-table.css'

const last = dishes.length - 1
const spacing = 360 / dishes.length

export default function RotatingTable() {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const platter = useRef<HTMLDivElement>(null)
  const [selected, setSelected] = useState(0)
  const [nearest, setNearest] = useState(0)
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const dish = dishes[selected]

  function geometry() {
    const root = section.current!
    const frame = stage.current!
    const inset = parseFloat(getComputedStyle(frame).top) || 0
    return {
      start: window.scrollY + root.getBoundingClientRect().top - inset,
      travel: Math.max(1, root.offsetHeight - frame.offsetHeight),
    }
  }

  useEffect(() => {
    if (reduced) return
    let paint = 0
    let settle = 0
    let nearby = false
    let bounds = geometry()
    function rotate() {
      paint = 0
      const position = Math.max(0, Math.min(last, (window.scrollY - bounds.start) / bounds.travel * last))
      platter.current?.style.setProperty('--turn', -position * spacing + 'deg')
      setNearest(Math.round(position))
      window.clearTimeout(settle)
      // Only commit the photograph when scrolling pauses. Never move the page to snap a plate.
      settle = window.setTimeout(() => {
        const plate = Math.round(position)
        platter.current?.style.setProperty('--turn', -plate * spacing + 'deg')
        setSelected(plate)
      }, 105)
    }
    function schedule() {
      if (nearby && !paint) paint = requestAnimationFrame(rotate)
    }
    function refresh() {
      bounds = geometry()
      schedule()
    }
    const visibility = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting
      if (nearby) refresh()
    }, { rootMargin: '100px' })
    visibility.observe(section.current!)
    const resize = new ResizeObserver(refresh)
    resize.observe(document.body)
    resize.observe(stage.current!)
    window.addEventListener('scroll', schedule, { passive: true })
    return () => {
      visibility.disconnect()
      resize.disconnect()
      cancelAnimationFrame(paint)
      window.clearTimeout(settle)
      window.removeEventListener('scroll', schedule)
    }
  }, [reduced])

  function select(index: number) {
    const next = Math.max(0, Math.min(last, index))
    if (reduced) {
      setNearest(next)
      setSelected(next)
      platter.current?.style.setProperty('--turn', -next * spacing + 'deg')
      return
    }
    const bounds = geometry()
    // The platter animates its own rotation. Reposition within the sticky section
    // immediately so a viewport resize cannot interrupt a second scroll animation.
    window.scrollTo({ top: bounds.start + next / last * bounds.travel, behavior: 'instant' })
  }

  return <section id="menu" className="wheel-section" ref={section} aria-labelledby="signature-heading">
    <div className="wheel-stage" ref={stage}><div className="wrap">
      <div className="wheel-heading"><div><p className="eyebrow"><span/>From the kitchen</p>
        <h2 id="signature-heading">Signature <em>biryanis.</em></h2></div>
        <div className="rail-controls"><button aria-label="Previous dish" disabled={!selected} onClick={()=>select(selected-1)}>←</button>
        <button aria-label="Next dish" disabled={selected===last} onClick={()=>select(selected+1)}>→</button></div>
      </div>
      <div className="wheel-layout">
        <div className="table-setting">
          <div className="table-plane"><div className="round-table" ref={platter} aria-label="Biryani tasting table">
            {dishes.map((item,i)=>{
              const angle = i * spacing * Math.PI / 180
              const style = {left:(50+34*Math.cos(angle))+'%', top:(50+34*Math.sin(angle))+'%'} as CSSProperties
              return <button key={item.name} type="button" className="tasting-plate" data-nearest={nearest===i} style={style}
                aria-label={'Feature '+item.name} aria-pressed={selected===i} onClick={()=>select(i)}>
                <img src={asset(item.image)} alt="" decoding="async"/>
              </button>
            })}
          </div></div><span className="table-pointer" aria-hidden="true"/>
        </div>
        <article className="featured-plate">
          <label className="dish-picker"><span>Choose a dish</span><select aria-label="Choose a dish" value={selected} onChange={event=>select(Number(event.target.value))}>
            {dishes.map((item,i)=><option key={item.name} value={i}>{item.name}</option>)}
          </select></label>
          <div key={dish.name} className="plate-portrait"><img src={asset(dish.image)} alt={dish.name}/>
          <div className="plate-caption" aria-live="polite" aria-atomic="true"><span>{dish.veg?'Vegetarian':'Non-vegetarian'} · {['','Mild','Medium spice','Hot'][dish.heat]}</span>
          <h3>{dish.name}</h3><p>{dish.detail}</p><strong>₹{dish.price}</strong></div></div>
        </article>
      </div>
      <div className="table-foot"><span>{reduced?'Select a plate':'Scroll to turn the table'}</span>{!brand.orderUrl&&<span>Sample menu and prices</span>}</div>
    </div></div>
  </section>
}
