import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { projects } from '../data/projects'

/**
 * Signature 3D element: a fanned stack of BROWSER WINDOWS, each showing a real project
 * screenshot under a drawn browser toolbar (traffic lights + the site's address), with a
 * soft shadow, so each reads as a website rather than a bare screen. Procedural geometry,
 * small WebP textures, no models or HDRI. frameloop="demand": frames render only while
 * scroll progress or the pointer changes, never off-screen.
 *
 * Props: progress = { current: 0..1 } (hero → about scroll), visible = { current: bool }
 */
const W = 3.2
const H = 2.0
const BAR = 0.2
// back to front: the light PPRS screenshot ends up in front of the stack
const wins = projects
  .filter((p) => p.image)
  .map((p) => ({ src: p.image.desktop.src, host: p.live ? p.live.replace(/^https?:\/\//, '').replace(/\/$/, '') : '' }))
  .reverse()
const COUNT = wins.length

/** Browser toolbar drawn on a canvas: light bar, three dots, address pill with the host name. */
function toolbarTexture(host) {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 64
  const g = c.getContext('2d')
  g.fillStyle = '#e9e6df'
  g.fillRect(0, 0, c.width, c.height)
  g.fillStyle = 'rgba(22,24,29,0.12)'
  g.fillRect(0, c.height - 2, c.width, 2)
  ;['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => {
    g.fillStyle = col
    g.beginPath()
    g.arc(28 + i * 26, 32, 8, 0, Math.PI * 2)
    g.fill()
  })
  const x = 130
  const w = 520
  g.fillStyle = '#ffffff'
  g.beginPath()
  g.roundRect(x, 15, w, 34, 17)
  g.fill()
  g.fillStyle = '#5c5a55'
  g.font = '500 20px ui-monospace, Consolas, monospace'
  g.textBaseline = 'middle'
  g.fillText(host, x + 20, 33, w - 40)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function Stack({ progress, visible }) {
  const group = useRef()
  const items = useRef([])
  const mats = useRef([])
  const { invalidate, size, gl } = useThree()
  const planeGeo = useMemo(() => new THREE.PlaneGeometry(W, H), [])
  const barGeo = useMemo(() => new THREE.PlaneGeometry(W, BAR), [])
  const shadowGeo = useMemo(() => new THREE.PlaneGeometry(W * 1.03, H + BAR + 0.08), [])
  const bars = useMemo(() => wins.map((w) => toolbarTexture(w.host)), [])
  const pointer = useRef({ x: 0, y: 0 })
  const cur = useRef({ p: 0, x: 0, y: 0 })

  // load the real screenshots as textures; dispose everything on unmount
  useEffect(() => {
    const loader = new THREE.TextureLoader()
    const textures = wins.map((w, i) =>
      loader.load(w.src, (t) => {
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
        const m = mats.current[i]
        if (m) {
          m.map = t
          m.color.set('#ffffff')
          m.needsUpdate = true
        }
        invalidate()
      }),
    )
    return () => {
      textures.forEach((t) => t.dispose())
      bars.forEach((t) => t.dispose())
      planeGeo.dispose()
      barGeo.dispose()
      shadowGeo.dispose()
    }
  }, [gl, invalidate, planeGeo, barGeo, shadowGeo, bars])

  useEffect(() => {
    const onMove = (e) => {
      if (!visible.current) return
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
      invalidate()
    }
    const onScroll = () => visible.current && invalidate()
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
    }
  }, [invalidate, visible])

  useFrame(() => {
    if (!visible.current) return
    const c = cur.current
    const k = 0.085
    c.p += (progress.current - c.p) * k
    c.x += (pointer.current.x - c.x) * k
    c.y += (pointer.current.y - c.y) * k
    const p = c.p
    const g = group.current
    // gentle angle so the front window reads as a website, not a tilted screen
    g.rotation.y = -0.3 + p * 0.8 + c.x * 0.12
    g.rotation.x = 0.06 - p * 0.15 + c.y * 0.06
    g.position.x = (size.width < 1280 ? 1.75 : 2.2) - p * 2.2
    g.position.y = -0.25 + p * 0.5
    g.scale.setScalar(0.95 + p * 0.2)
    items.current.forEach((m, i) => {
      if (!m) return
      const d = i - (COUNT - 1) // 0 for the front window, negative behind
      m.position.z = d * (0.5 + p * 1.0)
      m.position.y = d * -(0.18 + p * 0.16)
      m.position.x = d * (0.38 + p * 0.25)
    })
    const settled =
      Math.abs(progress.current - c.p) < 0.0005 && Math.abs(pointer.current.x - c.x) < 0.001 && Math.abs(pointer.current.y - c.y) < 0.001
    if (!settled) invalidate()
  })

  return (
    <group ref={group}>
      {wins.map((w, i) => (
        <group key={w.src} ref={(el) => (items.current[i] = el)}>
          {/* soft drop shadow behind each window */}
          <mesh geometry={shadowGeo} position={[0.07, -0.09, -0.02]}>
            <meshBasicMaterial color="#16181d" transparent opacity={0.1} depthWrite={false} />
          </mesh>
          {/* screenshot */}
          <mesh geometry={planeGeo}>
            <meshBasicMaterial ref={(el) => (mats.current[i] = el)} color="#e6e2d9" toneMapped={false} />
          </mesh>
          {/* browser toolbar with traffic lights and the real address */}
          <mesh geometry={barGeo} position={[0, H / 2 + BAR / 2, 0]}>
            <meshBasicMaterial map={bars[i]} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export default function HeroScene({ progress, visible }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop="demand"
      camera={{ position: [0, 0, 7.2], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      aria-hidden
    >
      <Stack progress={progress} visible={visible} />
    </Canvas>
  )
}
