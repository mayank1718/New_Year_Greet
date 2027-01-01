import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function ParticleField({ sceneState, pointerPosition }) {
  const ref = useRef()
  const previousFormation = useRef(0)
  const pointerInfluence = useRef(0)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const lowPerformance = (navigator.hardwareConcurrency || 8) <= 4
    || (navigator.deviceMemory || 8) <= 4
  const count = window.matchMedia('(max-width: 700px)').matches
    ? 700
    : window.matchMedia('(max-width: 1100px)').matches
      ? 1200
      : 2200
  const formationData = useMemo(() => {
    const values = new Float32Array(count * 3)
    const target = new Float32Array(count * 3)
    const segments = []
    let seed = 123456
    const random = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }

    const lines = {
      top: [-0.28, 0.7, 0.28, 0.7],
      upperRight: [0.28, 0.7, 0.28, 0],
      lowerRight: [0.28, 0, 0.28, -0.7],
      bottom: [-0.28, -0.7, 0.28, -0.7],
      lowerLeft: [-0.28, -0.7, -0.28, 0],
      upperLeft: [-0.28, 0, -0.28, 0.7],
      middle: [-0.28, 0, 0.28, 0],
    }
    const digitLines = {
      0: ['top', 'upperRight', 'lowerRight', 'bottom', 'lowerLeft', 'upperLeft'],
      2: ['top', 'upperRight', 'middle', 'lowerLeft', 'bottom'],
      7: ['top', 'upperRight', 'lowerRight'],
    }

    ;['2', '0', '2', '7'].forEach((digit, digitIndex) => {
      const offsetX = -1.305 + digitIndex * 0.87
      digitLines[digit].forEach((name) => {
        const [startX, startY, endX, endY] = lines[name]
        segments.push([startX + offsetX, startY, endX + offsetX, endY])
      })
    })

    for (let i = 0; i < count; i++) {
      values[i * 3] = (random() - 0.5) * 26
      values[i * 3 + 1] = (random() - 0.5) * 16
      values[i * 3 + 2] = (random() - 0.5) * 18 - 2
      const [startX, startY, endX, endY] = segments[i % segments.length]
      const progress = random()
      target[i * 3] = startX + (endX - startX) * progress + (random() - 0.5) * 0.07
      target[i * 3 + 1] = startY + (endY - startY) * progress + (random() - 0.5) * 0.07
      target[i * 3 + 2] = -1.5 + (random() - 0.5) * 0.12
    }
    return { initial: values, target }
  }, [count])

  useFrame((state, delta) => {
    if (!ref.current) return
    const pointer = pointerPosition.current
    const motion = sceneState.current
    const flow = motion.particleFlow
    const spread = 1 + motion.particleSpread * 0.16
    if (!reducedMotion) {
      ref.current.rotation.y += delta * (0.018 + Math.sin(flow) * 0.008)
      ref.current.rotation.x = Math.sin(flow * 0.5) * 0.035
    }
    ref.current.scale.setScalar(spread)
    ref.current.material.opacity = motion.particleOpacity * 0.72
    if (!reducedMotion) {
      ref.current.position.x = THREE.MathUtils.lerp(
        ref.current.position.x,
        pointer.x * 0.32 + Math.sin(flow * 0.75) * 0.1,
        0.025,
      )
      ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, pointer.y * 0.2, 0.025)
    }
    const formation = sceneState.current.particleFormation
    const pointerTarget = !reducedMotion && !lowPerformance && pointer.active ? 1 : 0
    pointerInfluence.current = THREE.MathUtils.lerp(pointerInfluence.current, pointerTarget, 0.1)
    if (formation > 0.001 || previousFormation.current > 0.001 || pointerInfluence.current > 0.001) {
      const attribute = ref.current.geometry.attributes.position
      const positions = attribute.array
      const pointerX = pointer.x * 6.5
      const pointerY = pointer.y * 4.2
      for (let index = 0; index < formationData.initial.length; index += 3) {
        const baseX = THREE.MathUtils.lerp(
          formationData.initial[index],
          formationData.target[index],
          formation,
        )
        const baseY = THREE.MathUtils.lerp(
          formationData.initial[index + 1],
          formationData.target[index + 1],
          formation,
        )
        const baseZ = THREE.MathUtils.lerp(
          formationData.initial[index + 2],
          formationData.target[index + 2],
          formation,
        )
        const dx = pointerX - baseX
        const dy = pointerY - baseY
        const distance = Math.sqrt(dx * dx + dy * dy)
        const attraction = distance < 4.5
          ? (1 - distance / 4.5) * 0.12 * pointerInfluence.current
          : 0
        positions[index] = baseX + dx * attraction
        positions[index + 1] = baseY + dy * attraction
        positions[index + 2] = baseZ
      }
      attribute.needsUpdate = true
      previousFormation.current = formation
    }
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[formationData.initial, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#ffd700"
        size={0.018}
        sizeAttenuation
        transparent
        opacity={0.72}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
