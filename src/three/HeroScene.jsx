import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { projects } from '../data/projects'

/**
 * Signature 3D element: a stack of browser-window planes, each showing a REAL
 * project screenshot (the same verified captures used in Projects). Procedural
 * geometry, small WebP textures, no models or HDRI. frameloop="demand": frames
 * render only while scroll progress or the pointer changes, never off-screen.
 *
 * Props: progress = { current: 0..1 } (hero → about scroll), visible = { current: bool }
 */
const W = 3.2
const H = 2.0
// back to front: the light PPRS screenshot ends up in front of the stack
const shots = projects.filter((p) => p.image).map((p) => p.image.desktop.src).reverse()
const COUNT = shots.length

function chrome() {
  const hw = W / 2
  const top = H / 2 + 0.16
  const b = -H / 2
  const p = [-hw, b, 0, hw, b, 0, hw, b, 0, hw, top, 0, hw, top, 0, -hw, top, 0, -hw, top, 0, -hw, b, 0, -hw, H / 2, 0, hw, H / 2, 0]
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
  return g
}

function Stack({ progress, visible }) {
  const group = useRef()
  const items = useRef([])
  const mats = useRef([])
  const { invalidate, size, gl } = useThree()
  const planeGeo = useMemo(() => new THREE.PlaneGeometry(W, H), [])
  const barGeo = useMemo(() => new THREE.PlaneGeometry(W, 0.16), [])
  const lineGeo = useMemo(chrome, [])
  const pointer = useRef({ x: 0, y: 0 })
  const cur = useRef({ p: 0, x: 0, y: 0 })

  // load the real screenshots as textures; dispose everything on unmount
  useEffect(() => {
    const loader = new THREE.TextureLoader()
    const textures = shots.map((src, i) =>
      loader.load(src, (t) => {
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy())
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
      planeGeo.dispose()
      barGeo.dispose()
      lineGeo.dispose()
    }
  }, [gl, invalidate, planeGeo, barGeo, lineGeo])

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
    g.rotation.y = -0.62 + p * 1.0 + c.x * 0.16
    g.rotation.x = 0.18 - p * 0.2 + c.y * 0.08
    g.position.x = (size.width < 1280 ? 1.7 : 2.25) - p * 2.2
    g.position.y = -0.2 + p * 0.5
    g.scale.setScalar(0.92 + p * 0.2)
    items.current.forEach((m, i) => {
      if (!m) return
      const spread = 0.55 + p * 1.1
      m.position.z = (i - (COUNT - 1)) * spread
      m.position.y = (i - (COUNT - 1)) * (0.2 + p * 0.18)
      m.position.x = (i - (COUNT - 1)) * (0.42 + p * 0.25)
    })
    const settled =
      Math.abs(progress.current - c.p) < 0.0005 && Math.abs(pointer.current.x - c.x) < 0.001 && Math.abs(pointer.current.y - c.y) < 0.001
    if (!settled) invalidate()
  })

  return (
    <group ref={group}>
      {shots.map((_, i) => {
        const front = i === COUNT - 1
        return (
          <group key={i} ref={(el) => (items.current[i] = el)}>
            <mesh geometry={planeGeo}>
              <meshBasicMaterial ref={(el) => (mats.current[i] = el)} color="#e6e2d9" transparent opacity={front ? 1 : 0.92} side={THREE.DoubleSide} toneMapped={false} />
            </mesh>
            <mesh geometry={barGeo} position={[0, H / 2 + 0.08, 0.001]}>
              <meshBasicMaterial color={i === COUNT - 3 ? '#2b2bff' : '#111111'} side={THREE.DoubleSide} />
            </mesh>
            <lineSegments geometry={lineGeo} position-z={0.002}>
              <lineBasicMaterial color="#111111" transparent opacity={0.5} />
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
      camera={{ position: [0, 0, 7.2], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      aria-hidden
    >
      <Stack progress={progress} visible={visible} />
    </Canvas>
  )
}
