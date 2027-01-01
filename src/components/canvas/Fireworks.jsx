import { useCallback, useEffect, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function Burst({ position, seed }) {
  const ref = useRef()
  const flashRef = useRef()
  const geometryRef = useRef()
  const life = useRef(0)
  const positionsRef = useRef(null)
  const velocitiesRef = useRef(null)

  useEffect(() => {
    const count = window.innerWidth < 700 ? 160 : 240
    const positions = new Float32Array(count * 3)
    const velocities = []
    let randomSeed = (seed * 9301 + 49297) % 233280
    for (let i = 0; i < count; i++) {
      randomSeed = (randomSeed * 9301 + 49297) % 233280
      const theta = randomSeed / 233280 * Math.PI * 2
      randomSeed = (randomSeed * 9301 + 49297) % 233280
      const phi = Math.acos(2 * (randomSeed / 233280) - 1)
      const speed = 1.25 + (i % 7) * 0.11
      velocities.push(new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.cos(phi) * speed,
        Math.sin(phi) * Math.sin(theta) * speed,
      ))
    }
    positionsRef.current = positions
    velocitiesRef.current = velocities
    if (geometryRef.current) {
      geometryRef.current.setAttribute(
        'position',
        new THREE.BufferAttribute(positions, 3),
      )
    }
  }, [seed])

  useFrame((_, delta) => {
    life.current += delta
    if (!ref.current || !positionsRef.current || !velocitiesRef.current) return
    const age = life.current
    if (flashRef.current) {
      const progress = Math.min(1, age / 0.65)
      flashRef.current.scale.setScalar(0.65 + progress * 1.8)
      flashRef.current.material.opacity = 1 - progress
    }
    for (let i = 0; i < velocitiesRef.current.length; i++) {
      const velocity = velocitiesRef.current[i]
      const offset = i * 3
      positionsRef.current[offset] = position[0] + velocity.x * age
      positionsRef.current[offset + 1] = position[1] + velocity.y * age - 0.85 * age * age
      positionsRef.current[offset + 2] = position[2] + velocity.z * age
    }
    ref.current.geometry.attributes.position.needsUpdate = true
    ref.current.material.opacity = Math.max(0, 1 - age / 2.2)
  })

  return (
    <>
      <points ref={ref} frustumCulled={false}>
        <bufferGeometry ref={geometryRef} />
        <pointsMaterial
          color={seed % 3 === 0 ? '#fff7c2' : seed % 3 === 1 ? '#ffd700' : '#f7e7ce'}
          size={0.09}
          transparent
          opacity={1}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
          fog={false}
        />
      </points>
      <mesh ref={flashRef} position={position}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshBasicMaterial color="#fff4b0" transparent opacity={1} toneMapped={false} />
      </mesh>
    </>
  )
}

export default function Fireworks({ trigger, onFirework }) {
  const [bursts, setBursts] = useState([])

  const addBurst = useCallback((position) => {
    const id = `${Date.now()}-${Math.random()}`
    setBursts((current) => [
      ...current.slice(-5),
      { id, position, seed: Math.floor(Math.random() * 1000), createdAt: Date.now() },
    ])
    onFirework?.()
  }, [onFirework])

  useEffect(() => {
    if (!trigger) return
    const timer = window.setTimeout(() => {
      addBurst([trigger.x, trigger.y, trigger.z])
    }, 0)
    return () => window.clearTimeout(timer)
  }, [trigger, addBurst])

  useEffect(() => {
    if (!bursts.length) return undefined
    const cleanup = window.setTimeout(() => {
      const cutoff = Date.now() - 2200
      setBursts((current) => current.filter((burst) => burst.createdAt > cutoff))
    }, 2200)
    return () => window.clearTimeout(cleanup)
  }, [bursts])

  return bursts.map((burst) => (
    <Burst key={burst.id} position={burst.position} seed={burst.seed} />
  ))
}
