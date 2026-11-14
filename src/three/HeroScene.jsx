import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Night Studio signature: a faceted, slightly distorted icosahedron lit by an
 * orange rim light. As the hero scrolls away it dissolves into a point field.
 * Procedural only (no models, no HDRI). frameloop="demand": frames render only
 * while scroll progress or the pointer is changing, and never while off-screen.
 *
 * Props: progress = { current: 0..1 }, visible = { current: bool }
 */
const BONE = '#ede8df'
const ORANGE = '#ff5a1f'

// deterministic pseudo-random so the shape is identical on every load
const rand = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

function useShapes() {
  return useMemo(() => {
    // distorted faceted body
    const body = new THREE.IcosahedronGeometry(1.55, 1)
    const pos = body.attributes.position
    const v = new THREE.Vector3()
    const seen = new Map()
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i)
      const key = `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`
      if (!seen.has(key)) seen.set(key, 1 + (rand(seen.size) - 0.5) * 0.28) // shared vertices move together
      v.multiplyScalar(seen.get(key))
      pos.setXYZ(i, v.x, v.y, v.z)
    }
    body.computeVertexNormals()
    const edges = new THREE.EdgesGeometry(body, 1)

    // point field sampled from a denser sphere
    const dense = new THREE.IcosahedronGeometry(1.55, 9)
    const dp = dense.attributes.position
    const count = dp.count
    const base = new Float32Array(count * 3)
    const dir = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      base[i * 3] = dp.getX(i)
      base[i * 3 + 1] = dp.getY(i)
      base[i * 3 + 2] = dp.getZ(i)
      dir[i * 3] = rand(i * 3) - 0.5
      dir[i * 3 + 1] = rand(i * 3 + 1) - 0.5
      dir[i * 3 + 2] = rand(i * 3 + 2) - 0.5
    }
    dense.dispose()
    const points = new THREE.BufferGeometry()
    points.setAttribute('position', new THREE.BufferAttribute(base.slice(), 3))
    return { body, edges, points, base, dir, count }
  }, [])
}

function Ico({ progress, visible }) {
  const group = useRef()
  const meshMat = useRef()
  const edgeMat = useRef()
  const pointMat = useRef()
  const { invalidate, size } = useThree()
  const { body, edges, points, base, dir, count } = useShapes()
  const pointer = useRef({ x: 0, y: 0 })
  const cur = useRef({ p: -1, x: 0, y: 0 })

  useEffect(() => () => [body, edges, points].forEach((g) => g.dispose()), [body, edges, points])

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
    const target = progress.current
    const first = c.p < 0
    c.p = first ? target : c.p + (target - c.p) * k
    c.x += (pointer.current.x - c.x) * k
    c.y += (pointer.current.y - c.y) * k
    const p = c.p

    const g = group.current
    g.rotation.y = 0.6 + p * 2.2 + c.x * 0.35
    g.rotation.x = 0.25 + p * 0.8 + c.y * 0.2
    g.position.x = (size.width < 1280 ? 0.4 : 0.9) - p * 1.1
    g.scale.setScalar(1 + p * 0.35)

    // solid fades out as the cloud disperses
    const solid = THREE.MathUtils.clamp(1 - p * 1.6, 0, 1)
    meshMat.current.opacity = solid
    meshMat.current.visible = solid > 0.01
    edgeMat.current.opacity = 0.22 + (1 - solid) * 0.1
    pointMat.current.opacity = THREE.MathUtils.clamp(p * 2.2, 0, 0.9)

    const attr = points.attributes.position
    const arr = attr.array
    const spread = p * 2.6
    for (let i = 0; i < count; i++) {
      const j = i * 3
      arr[j] = base[j] * (1 + p * 0.6) + dir[j] * spread
      arr[j + 1] = base[j + 1] * (1 + p * 0.6) + dir[j + 1] * spread
      arr[j + 2] = base[j + 2] * (1 + p * 0.6) + dir[j + 2] * spread
    }
    attr.needsUpdate = true

    const settled = Math.abs(target - c.p) < 0.0005 && Math.abs(pointer.current.x - c.x) < 0.001 && Math.abs(pointer.current.y - c.y) < 0.001
    if (!settled) invalidate()
  })

  return (
    <group ref={group}>
      <mesh geometry={body}>
        <meshStandardMaterial ref={meshMat} color="#24211d" roughness={0.38} metalness={0.15} flatShading transparent />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial ref={edgeMat} color={BONE} transparent opacity={0.22} />
      </lineSegments>
      <points geometry={points}>
        <pointsMaterial ref={pointMat} color={BONE} size={0.022} sizeAttenuation transparent opacity={0} depthWrite={false} />
      </points>
    </group>
  )
}

export default function HeroScene({ progress, visible }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop="demand"
      camera={{ position: [0, 0, 6.2], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      aria-hidden
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 4, 5]} intensity={1.1} color="#fff3e6" />
      <directionalLight position={[-4, -1, -3]} intensity={3.2} color={ORANGE} />
      <pointLight position={[-2.5, 2, 1.5]} intensity={6} distance={8} color={ORANGE} />
      <Ico progress={progress} visible={visible} />
    </Canvas>
  )
}
