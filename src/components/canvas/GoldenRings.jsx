import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function GoldenRings({ sceneState, pointerPosition }) {
  const group = useRef()

  useFrame((state) => {
    if (!group.current) return
    const motion = sceneState.current
    const pointer = pointerPosition.current
    const responsiveScale = THREE.MathUtils.clamp(state.size.width / 650, 0.48, 1)
    group.current.scale.setScalar(motion.ringScale * responsiveScale)
    group.current.rotation.y = motion.ringRotation + pointer.x * 0.1
    group.current.rotation.x = 0.22 + pointer.y * 0.08
    group.current.position.y = motion.textY
    group.current.position.z = -0.75 + Math.sin(state.clock.elapsedTime * 0.4) * 0.08
  })

  return (
    <group ref={group} position={[0, 1.2, -0.75]}>
      <mesh>
        <torusGeometry args={[2.75, 0.018, 8, 128]} />
        <meshStandardMaterial color="#f0cf66" metalness={1} roughness={0.2} emissive="#8a6500" emissiveIntensity={0.3} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.25, 0.012, 8, 112]} />
        <meshStandardMaterial color="#fff1ae" metalness={1} roughness={0.24} emissive="#c3961c" emissiveIntensity={0.22} />
      </mesh>
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[2.45, 0.01, 8, 112]} />
        <meshStandardMaterial color="#d4af37" metalness={1} roughness={0.26} emissive="#785700" emissiveIntensity={0.25} />
      </mesh>
    </group>
  )
}
