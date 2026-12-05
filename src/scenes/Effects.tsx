import { Canvas, useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import { useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'

export const finalFrame = { glow: 1, hen: 0, burst: 0, gather: 1, pot: 1, lid: 1, photo: 1, orbit: 0, flash: 0 }
export type Frame = typeof finalFrame
const copper = '#a75d32'

function Hen() {
  return <Float speed={1.8} rotationIntensity={0.19} floatIntensity={0.26}>
    <mesh scale={[1.05,.69,.5]}><icosahedronGeometry args={[1,2]}/><meshStandardMaterial color={copper} roughness={.38} metalness={.55}/></mesh>
    <mesh position={[.61,.62,0]} rotation={[0,0,-.38]} scale={[.34,.61,.32]}><icosahedronGeometry args={[1,2]}/><meshStandardMaterial color={copper} metalness={.55}/></mesh>
    <mesh position={[.78,1.02,0]} scale={[.32,.31,.29]}><icosahedronGeometry args={[1,2]}/><meshStandardMaterial color={copper}/></mesh>
    <mesh position={[1.09,.97,0]} rotation={[0,0,-Math.PI/2]}><coneGeometry args={[.13,.32,5]}/><meshStandardMaterial color="#ffae49"/></mesh>
    {[0,1,2].map(i=><mesh key={i} position={[.58+i*.14,1.27,0]} scale={[.09,.18-i*.025,.08]}><icosahedronGeometry args={[1,1]}/><meshStandardMaterial color="#972819"/></mesh>)}
    <mesh position={[.87,1.09,.247]}><sphereGeometry args={[.045,12,8]}/><meshStandardMaterial color="#17100b"/></mesh>
    {[0,1,2,3].map(i=><mesh key={i} position={[-.96-i*.04,.34+i*.08,-.22+i*.14]} rotation={[0,0,.65+i*.13]} scale={[.13,.78-i*.055,.125]}><icosahedronGeometry args={[1,1]}/><meshStandardMaterial color="#733c24" metalness={.55}/></mesh>)}
    {[-.32,.27].map(x=><mesh key={x} position={[x,-.77,.08]}><cylinderGeometry args={[.035,.027,.52,6]}/><meshStandardMaterial color="#c77b41"/></mesh>)}
  </Float>
}

function Handi({shot}:{shot:RefObject<Frame>}) {
  const body=useRef<THREE.Group>(null), lid=useRef<THREE.Group>(null)
  const profile=useMemo(()=>[[0,0],[.68,0],[.9,.12],[1.03,.37],[1.04,.58],[.98,.77],[.88,.9],[.94,.95],[.9,.99]].map(([x,y])=>new THREE.Vector2(x,y)),[])
  useFrame(()=>{
    const f=shot.current
    if(!body.current||!lid.current)return
    body.current.visible=f.pot>.005&&f.photo<.98
    body.current.scale.setScalar(Math.max(.01,f.pot)*(1-f.photo*.14))
    body.current.position.z=-f.photo*2
    lid.current.position.set(-f.lid*.36,.94+f.lid*.53,0)
    lid.current.rotation.z=f.lid*.39
  })
  return <group ref={body} position={[0,-.75,0]}>
    <mesh><latheGeometry args={[profile,64]}/><meshStandardMaterial color="#ad5429" metalness={.8} roughness={.34}/></mesh>
    <mesh position={[0,.89,0]} scale={[.86,.16,.86]}><sphereGeometry args={[1,36,12]}/><meshStandardMaterial color="#f4ae36" emissive="#763b0d" emissiveIntensity={.37} roughness={.74}/></mesh>
    <group ref={lid}>
      <mesh scale={[.98,.19,.98]}><sphereGeometry args={[1,48,16]}/><meshStandardMaterial color="#c47846" metalness={.75} roughness={.3}/></mesh>
      <mesh position={[0,.23,0]}><sphereGeometry args={[.12,16,12]}/><meshStandardMaterial color="#edaa55" metalness={.67}/></mesh>
    </group>
    <pointLight position={[0,1.2,.7]} color="#ffbd55" intensity={6}/>
  </group>
}

function Composition({ shot, compact, pointer, hero }: {shot: RefObject<Frame>, compact: boolean, pointer: RefObject<{x:number,y:number}>, hero:boolean}) {
  const hen = useRef<THREE.Group>(null)
  const particles = useRef<THREE.InstancedMesh>(null)
  const shock = useRef<THREE.Mesh>(null)
  const rig = useRef<THREE.Group>(null)
  const count = compact ? 180 : 520
  const data = useMemo(() => {
    let seed = 1337
    const rng = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296)
    return Array.from({length:count}, (_,i) => {
      const a=rng()*Math.PI*2, z=rng()*2-1, radius=Math.sqrt(1-z*z), tail=i%7===0, head=i%7===1
      return {a,z,radius, speed:2+rng()*4, drift:rng()*6, size:.023+rng()*.055,
        origin:new THREE.Vector3(Math.cos(a)*radius*(head?.30:tail?.33:1)+(head?.74:tail?-1:0), Math.sin(a)*radius*(head?.32:tail?.57:.68)+(head?.92:tail?.46:0), z*.5),
        color:['#f7e2a5','#d17e39','#aa421f','#637444','#e8b14c','#f7d297'][i%6]}
    })
  },[count])
  const dummy = useMemo(()=>new THREE.Object3D(),[])
  const color = useMemo(()=>new THREE.Color(),[])
  useFrame(({clock},delta)=>{
    const f=shot.current, time=clock.elapsedTime
    if (!rig.current || !hen.current || !particles.current || !shock.current) return
    const mix=1-Math.exp(-delta*4)
    rig.current.position.x=THREE.MathUtils.lerp(rig.current.position.x,(hero&&!compact?1.75:0)+pointer.current.x*.16+Math.sin(time*110)*f.flash*.12,mix)
    rig.current.position.y=pointer.current.y*.1
    hen.current.visible=f.hen>.004
    hen.current.scale.setScalar(Math.max(.001,f.hen))
    shock.current.visible=f.burst>.02&&f.gather<.52&&!hero
    shock.current.scale.setScalar(.3+f.burst*3)
    ;(shock.current.material as THREE.MeshBasicMaterial).opacity=Math.max(0,.72-f.burst*.54-f.gather)
    data.forEach((p,i)=>{
      const s=p.size
      if (hero || f.burst<.004 || f.gather>.98) {
        const fade=hero ? .55 : f.glow*.7
        dummy.position.set(Math.cos(p.a+time*.07)*p.speed*.63, ((p.drift+time*.22)%6)-3, p.z*3)
        dummy.scale.set(s*.29*fade,s*fade,s*.21*fade)
      } else {
        const wave=p.a+f.gather*(4+p.drift*.33)+f.orbit*.2, radius=p.speed*f.burst*(1-f.gather)
        const spread=Math.sin(f.burst*10+p.drift)*f.burst*.16*(1-f.gather)
        dummy.position.set(p.origin.x*(1-f.gather)+Math.cos(wave)*radius*p.radius, p.origin.y*(1-f.gather)+Math.sin(wave)*radius*p.radius+spread-f.gather*.22, p.origin.z+p.z*radius)
        dummy.scale.set(s*(i%6===1?1.8:.58),s*(i%6===1?1.65:2.85),s*.65)
      }
      dummy.rotation.set(p.a+time,p.drift+time*.7,p.z+time*.5)
      dummy.updateMatrix()
      particles.current!.setMatrixAt(i,dummy.matrix)
      if (!particles.current!.instanceColor || time<delta*3) particles.current!.setColorAt(i,color.set(p.color))
    })
    if (particles.current.instanceColor && time<delta*3) particles.current.instanceColor.needsUpdate=true
    particles.current.instanceMatrix.needsUpdate=true
  })
  return <group ref={rig}>
    <ambientLight intensity={.78}/><directionalLight position={[-3,4,3]} color="#ffd799" intensity={2.3}/>
    <pointLight position={[3,2,-3]} color="#fd7620" intensity={30}/>
    {!hero&&<><group ref={hen}><Hen/></group><Handi shot={shot}/></>}
    {hero&&<group ref={hen}/>}
    <instancedMesh ref={particles} args={[undefined,undefined,count]} frustumCulled={false}><icosahedronGeometry args={[1,0]}/><meshBasicMaterial toneMapped={false}/></instancedMesh>
    <mesh ref={shock}><torusGeometry args={[1,.013,6,64]}/><meshBasicMaterial color="#ffc579" transparent opacity={0} depthWrite={false}/></mesh>
  </group>
}

export default function Effects(props: Parameters<typeof Composition>[0] & {running:boolean}) {
  return <Canvas aria-hidden="true" dpr={[1,props.compact?1:1.55]} frameloop={props.running?'always':'never'} gl={{alpha:true, antialias:!props.compact, powerPreference:'low-power'}} camera={{position:[0,0,7.5],fov:47}}>
    <Composition {...props}/>
  </Canvas>
}
