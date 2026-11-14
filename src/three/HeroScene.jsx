import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Signature 3D element: a stack of wireframe "browser window" planes.
 * Procedural geometry only (no models, no HDRI). frameloop="demand": a frame is
 * rendered only when scroll progress or the pointer changes, and lerping
 * continues just until it settles. Nothing renders while the hero is off-screen.
 *
 * Props: progress = { current: 0..1 } (hero → about scroll), visible = { current: bool }
 */
const INK = new THREE.Color('#111111')
const ACCENT = new THREE.Color('#2b2bff')
const W = 3.2
const H = 2.1
const COUNT = 6

function makeWindowGeometry() {
  // outline + title bar + content blocks, all as line segments
  const pts = []
  const rect = (x0, y0, x1, y1) => {
    pts.push(x0, y0, 0, x1, y0, 0, x1, y0, 0, x1, y1, 0, x1, y1, 0, x0, y1, 0, x0, y1, 0, x0, y0, 0)
  }
  const line = (x0, y0, x1, y1) => pts.push(x0, y0, 0, x1, y1, 0)
  const hw = W / 2
  const hh = H / 2
  rect(-hw, -hh, hw, hh)
  line(-hw, hh - 0.22, hw, hh - 0.22) // title bar
  for (let i = 0; i < 3; i++) rect(-hw + 0.12 + i * 0.14, hh - 0.15, -hw + 0.2 + i * 0.14, hh - 0.07) // dots
  rect(-hw + 0.9, hh - 0.16, hw - 0.9, hh - 0.06) // address bar
  rect(-hw + 0.22, hh - 0.95, hw * 0.2, hh - 0.4) // hero block
  rect(hw * 0.32, hh - 0.95, hw - 0.22, hh - 0.4) // image block
  for (let i = 0; i < 3; i++) line(-hw + 0.22, -0.2 - i * 0.2, hw * (0.6 - i * 0.25), -0.2 - i * 0.2) // text lines
  rect(-hw + 0.22, -hh + 0.2, -hw + 0.9, -hh + 0.42) // button
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  return g
}

function Stack({ progress, visible }) {
  const group = useRef()
  const items = useRef([])
  const { invalidate, size } = useThree()
  const lineGeo = useMemo(makeWindowGeometry, [])
  const planeGeo = useMemo(() => new THREE.PlaneGeometry(W, H), [])
  const pointer = useRef({ x: 0, y: 0 })
  const cur = useRef({ p: 0, x: 0, y: 0 })

  useEffect(() => () => { lineGeo.dispose(); planeGeo.dispose() }, [lineGeo, planeGeo])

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
    const k = 0.09
    c.p += (progress.current - c.p) * k
    c.x += (pointer.current.x - c.x) * k
    c.y += (pointer.current.y - c.y) * k
    const p = c.p
    const g = group.current
    // fan out in depth and turn as the hero scrolls away
    g.rotation.y = -0.55 + p * 1.1 + c.x * 0.18
    g.rotation.x = 0.32 - p * 0.25 + c.y * 0.1
    g.position.x = (size.width < 1280 ? 0.6 : 1.1) - p * 1.4
    g.scale.setScalar(1 + p * 0.25)
    items.current.forEach((m, i) => {
      if (!m) return
      const spread = 0.28 + p * 0.95
      m.position.z = (i - COUNT / 2) * spread
      m.position.y = (i - COUNT / 2) * (0.08 + p * 0.12)
      m.position.x = (i - COUNT / 2) * p * 0.18
    })
    const settled =
      Math.abs(progress.current - c.p) < 0.0005 &&
      Math.abs(pointer.current.x - c.x) < 0.001 &&
      Math.abs(pointer.current.y - c.y) < 0.001
    if (!settled) invalidate()
  })

  return (
    <group ref={group}>
      {Array.from({ length: COUNT }, (_, i) => {
        const front = i === COUNT - 1
        return (
          <group key={i} ref={(el) => (items.current[i] = el)}>
            <mesh geometry={planeGeo}>
              <meshBasicMaterial color={front ? '#ffffff' : '#f6f4ef'} transparent opacity={front ? 0.92 : 0.55} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <lineSegments geometry={lineGeo} position-z={0.001}>
              <lineBasicMaterial color={i === 2 ? ACCENT : INK} transparent opacity={front || i === 2 ? 1 : 0.45} />
            </lineSegments>
          </group>
        )
      })}
    </group>
  )
}

export default function HeroScene({ progress, visible }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop="demand"
      camera={{ position: [0, 0, 7.5], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      aria-hidden
    >
      <Stack progress={progress} visible={visible} />
    </Canvas>
  )
}
