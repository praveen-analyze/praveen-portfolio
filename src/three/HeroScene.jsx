import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { projects } from '../data/projects'
import pprsHome from '../assets/projects/pprs-home-desktop.webp'

/**
 * Signature 3D element: a procedural LAPTOP. The lid opens on load, the screen cycles through
 * real project screenshots (PPRS home first), the laptop follows the pointer slightly and turns
 * as the hero scrolls away. Procedural geometry + small WebP textures, no models or HDRI.
 * frameloop="demand": frames render only while something changes, never off-screen.
 *
 * Props: progress = { current: 0..1 } (hero → about scroll), visible = { current: bool }
 */
const SW = 3.2 // screen width (16:10)
const SH = 2.0
const BEZEL = 0.09
const LID_W = SW + BEZEL * 2
const LID_H = SH + BEZEL * 2.6
const BASE_D = 2.25
const BASE_T = 0.1
const OPEN = -0.28 // lid angle when open (leaning back a little)
const CLOSED = Math.PI / 2 // lid flat on the base

const screens = [pprsHome, ...projects.filter((p) => p.image && p.id !== 'pprs').map((p) => p.image.desktop.src)]

function Laptop({ progress, visible }) {
  const root = useRef()
  const lid = useRef()
  const screenMat = useRef()
  const { invalidate, size, gl } = useThree()
  const pointer = useRef({ x: 0, y: 0 })
  const cur = useRef({ p: 0, x: 0, y: 0, lid: CLOSED, opened: false })
  const textures = useRef([])

  const geo = useMemo(
    () => ({
      base: new THREE.BoxGeometry(LID_W + 0.1, BASE_T, BASE_D),
      deck: new THREE.PlaneGeometry(LID_W - 0.2, BASE_D - 0.9),
      pad: new THREE.PlaneGeometry(1.1, 0.62),
      lip: new THREE.BoxGeometry(0.7, 0.02, 0.06),
      lidBack: new THREE.BoxGeometry(LID_W, LID_H, 0.06),
      screen: new THREE.PlaneGeometry(SW, SH),
      cam: new THREE.CircleGeometry(0.025, 16),
    }),
    [],
  )

  // textures: load all screenshots, show the first, cycle every few seconds while visible
  useEffect(() => {
    const loader = new THREE.TextureLoader()
    textures.current = screens.map((src, i) =>
      loader.load(src, (t) => {
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
        if (i === 0 && screenMat.current) {
          screenMat.current.map = t
          screenMat.current.color.set('#ffffff')
          screenMat.current.needsUpdate = true
        }
        invalidate()
      }),
    )
    let idx = 0
    const timer = setInterval(() => {
      if (!visible.current || !screenMat.current) return
      idx = (idx + 1) % textures.current.length
      const t = textures.current[idx]
      if (!t.image) return
      screenMat.current.map = t
      screenMat.current.needsUpdate = true
      invalidate()
    }, 3200)
    return () => {
      clearInterval(timer)
      textures.current.forEach((t) => t.dispose())
      Object.values(geo).forEach((g) => g.dispose())
    }
  }, [gl, invalidate, geo, visible])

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
    // open the lid shortly after mount
    const t = setTimeout(() => {
      cur.current.opened = true
      invalidate()
    }, 250)
    return () => {
      clearTimeout(t)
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
    const lidTarget = c.opened ? OPEN + c.p * 0.5 : CLOSED
    c.lid += (lidTarget - c.lid) * 0.06
    const p = c.p
    const r = root.current
    r.rotation.y = -0.42 + p * 0.9 + c.x * 0.14
    r.rotation.x = 0.2 - p * 0.08 + c.y * 0.05
    r.position.x = (size.width < 1280 ? 1.55 : 1.85) - p * 2.0
    r.position.y = -0.55 + p * 0.3
    r.scale.setScalar(0.7 + p * 0.1)
    lid.current.rotation.x = c.lid
    const settled =
      Math.abs(progress.current - c.p) < 0.0005 &&
      Math.abs(pointer.current.x - c.x) < 0.001 &&
      Math.abs(pointer.current.y - c.y) < 0.001 &&
      Math.abs(lidTarget - c.lid) < 0.001
    if (!settled) invalidate()
  })

  return (
    <group ref={root}>
      {/* base */}
      <mesh geometry={geo.base} position={[0, BASE_T / 2, 0]}>
        <meshStandardMaterial color="#cfccc4" roughness={0.45} metalness={0.35} />
      </mesh>
      {/* keyboard deck + trackpad */}
      <mesh geometry={geo.deck} rotation-x={-Math.PI / 2} position={[0, BASE_T + 0.001, -0.25]}>
        <meshStandardMaterial color="#2a2c31" roughness={0.8} />
      </mesh>
      <mesh geometry={geo.pad} rotation-x={-Math.PI / 2} position={[0, BASE_T + 0.001, 0.72]}>
        <meshStandardMaterial color="#bdb9b0" roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh geometry={geo.lip} position={[0, BASE_T, BASE_D / 2]}>
        <meshStandardMaterial color="#a9a59c" />
      </mesh>

      {/* lid, hinged at the back edge of the base */}
      <group ref={lid} position={[0, BASE_T, -BASE_D / 2 + 0.03]} rotation-x={CLOSED}>
        <mesh geometry={geo.lidBack} position={[0, LID_H / 2, -0.03]}>
          <meshStandardMaterial color="#16181d" roughness={0.6} metalness={0.2} />
        </mesh>
        <mesh geometry={geo.screen} position={[0, LID_H / 2 - BEZEL * 0.3, 0.002]}>
          <meshBasicMaterial ref={screenMat} color="#e6e2d9" toneMapped={false} />
        </mesh>
        <mesh geometry={geo.cam} position={[0, LID_H - BEZEL * 0.75, 0.003]}>
          <meshBasicMaterial color="#3a3d44" />
        </mesh>
      </group>
    </group>
  )
}

export default function HeroScene({ progress, visible }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop="demand"
      camera={{ position: [0, 0.6, 7.4], fov: 36 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      aria-hidden
    >
      <ambientLight intensity={1.4} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} />
      <directionalLight position={[-4, 2, -3]} intensity={0.6} color="#d9ccff" />
      <Laptop progress={progress} visible={visible} />
    </Canvas>
  )
}
