import { Text3D, Center } from '@react-three/drei'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

export default function NewYearText({ sceneState, pointerPosition }) {
  const group = useRef()
  const scrollScale = useRef()
  const material = useRef()
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useFrame((state) => {
    if (!group.current) return
    const motion = sceneState.current
    const pointer = pointerPosition.current
    const responsiveScale = Math.min(1, Math.max(0.5, state.size.width / 650))
    const bob = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.55) * 0.055
    group.current.scale.setScalar(responsiveScale)
    if (scrollScale.current) scrollScale.current.scale.setScalar(motion.textScale)
    if (material.current) material.current.opacity = motion.textOpacity
    group.current.rotation.y = motion.textRotation + (reducedMotion ? 0 : pointer.x * 0.12)
    group.current.rotation.x = reducedMotion ? 0 : pointer.y * 0.035
    group.current.position.x = reducedMotion ? 0 : pointer.x * 0.05
    group.current.position.y = motion.textY + bob
  })

  return (
    <group ref={group} position={[0, 1.2, 0]}>
      <group ref={scrollScale}>
        <Center>
          <Text3D
            font="/fonts/helvetiker_bold.typeface.json"
            size={1.7}
            height={0.24}
            curveSegments={12}
            bevelEnabled
            bevelSize={0.025}
            bevelThickness={0.04}
            bevelSegments={3}
          >
            2027
            <meshStandardMaterial
              ref={material}
              color="#d4af37"
              metalness={1}
              roughness={0.16}
              emissive="#8a6500"
              emissiveIntensity={0.32}
              transparent
              opacity={0}
              depthWrite={false}
            />
          </Text3D>
        </Center>
      </group>
    </group>
  )
}
