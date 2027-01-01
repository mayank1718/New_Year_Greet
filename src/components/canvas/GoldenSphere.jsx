import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function GoldenSphere({ sceneState, pointerPosition }) {
  const ref = useRef()
  const orbitRef = useRef()
  const [hovered, setHovered] = useState(false)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useFrame((state, delta) => {
    if (!ref.current) return
    const motion = sceneState.current
    const pointer = pointerPosition.current
    ref.current.scale.setScalar(motion.sphereScale)
    ref.current.rotation.y = motion.sphereRotation + (reducedMotion ? 0 : state.clock.elapsedTime * 0.045)
    if (!reducedMotion) {
      ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, pointer.y * 0.12, 0.04)
      ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, pointer.x * 0.45, 0.025)
    }
    ref.current.position.y = -1.25 + motion.sphereLift
      + (reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.7) * 0.12)
    if (orbitRef.current) {
      orbitRef.current.scale.setScalar(motion.sphereScale)
      if (!reducedMotion) orbitRef.current.rotation.z += delta * 0.18
    }
  })

  const particles = useMemo(
    () => Array.from({ length: 42 }, (_, i) => {
      const angle = (i / 42) * Math.PI * 2
      const radius = 1.08 + (i % 4) * 0.06
      return [Math.cos(angle) * radius, Math.sin(angle) * radius, (i % 3 - 1) * 0.18]
    }),
    [],
  )

  return (
    <group>
      <mesh
        ref={ref}
        position={[0, -1.25, 0]}
        onPointerEnter={(event) => {
          event.stopPropagation()
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerLeave={() => {
          setHovered(false)
          document.body.style.cursor = ''
        }}
      >
        <sphereGeometry args={[0.82, 48, 48]} />
        <meshPhysicalMaterial
          color={hovered ? '#ffe56a' : '#d4af37'}
          metalness={0.72}
          roughness={0.16}
          transmission={0.12}
          transparent
          opacity={0.94}
          emissive="#9a7600"
          emissiveIntensity={hovered ? 0.52 : 0.22}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </mesh>
      <group ref={orbitRef} position={[0, -1.25, 0]}>
        {particles.map((position, i) => (
          <mesh key={i} position={position}>
            <sphereGeometry args={[i % 5 === 0 ? 0.018 : 0.012, 6, 6]} />
            <meshBasicMaterial color={i % 3 === 0 ? '#fff7c2' : '#ffd700'} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
