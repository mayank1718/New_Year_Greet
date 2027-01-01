import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Suspense } from 'react'
import * as THREE from 'three'
import ParticleField from './ParticleField'
import NewYearText from './NewYearText'
import GoldenSphere from './GoldenSphere'
import GoldenRings from './GoldenRings'
import Fireworks from './Fireworks'

function CameraRig({ sceneState, pointerPosition }) {
  const target = useRef(new THREE.Vector3())
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useFrame((state) => {
    const motion = sceneState.current
    const pointer = pointerPosition.current
    const x = motion.cameraX + (reducedMotion ? 0 : pointer.x * 0.18)
    const y = motion.cameraY + (reducedMotion ? 0 : pointer.y * 0.12)
    target.current.set(x, y, motion.cameraZ)
    if (reducedMotion) state.camera.position.copy(target.current)
    else state.camera.position.lerp(target.current, 0.035)
    state.camera.rotation.y = THREE.MathUtils.lerp(
      state.camera.rotation.y,
      motion.cameraRotation - (reducedMotion ? 0 : pointer.x * 0.025),
      0.035,
    )
    state.camera.rotation.x = THREE.MathUtils.lerp(
      state.camera.rotation.x,
      reducedMotion ? 0 : pointer.y * 0.018,
      0.035,
    )
  })

  return null
}

function DistantParticle() {
  return (
    <mesh position={[0, 0, 5]}>
      <sphereGeometry args={[0.035, 8, 8]} />
      <meshBasicMaterial color="#a47b1a" toneMapped={false} />
    </mesh>
  )
}

function Scene({ sceneState, pointerPosition, trigger, onFirework }) {
  const ambientRef = useRef()
  const keyLightRef = useRef()
  const goldLightRef = useRef()
  const fillLightRef = useRef()
  const backgroundRef = useRef()
  const fogRef = useRef()
  const black = useMemo(() => new THREE.Color('#000000'), [])
  const goldBlack = useMemo(() => new THREE.Color('#0b0802'), [])

  useFrame(() => {
    const motion = sceneState.current
    const warmth = motion.lightWarmth
    const backgroundMix = THREE.MathUtils.clamp(motion.backgroundWarmth, 0, 1)
    backgroundRef.current?.copy(black).lerp(goldBlack, backgroundMix)
    fogRef.current?.color.copy(black).lerp(goldBlack, backgroundMix)
    if (ambientRef.current) ambientRef.current.intensity = warmth * 0.2
    if (keyLightRef.current) keyLightRef.current.intensity = warmth * 1.35
    if (goldLightRef.current) goldLightRef.current.intensity = warmth * 10
    if (fillLightRef.current) fillLightRef.current.intensity = warmth * 4
  })

  return (
    <>
      <color ref={backgroundRef} attach="background" args={['#000000']} />
      <fog ref={fogRef} attach="fog" args={['#000000', 9, 24]} />
      <ambientLight ref={ambientRef} intensity={0} />
      <directionalLight ref={keyLightRef} position={[4, 6, 5]} intensity={0} color="#fff4c2" />
      <pointLight ref={goldLightRef} position={[-4, 2, 3]} intensity={0} distance={12} color="#d4af37" />
      <pointLight ref={fillLightRef} position={[4, -2, 2]} intensity={0} distance={8} color="#ffd700" />
      <CameraRig sceneState={sceneState} pointerPosition={pointerPosition} />
      <DistantParticle />
      <ParticleField sceneState={sceneState} pointerPosition={pointerPosition} />
      <NewYearText sceneState={sceneState} pointerPosition={pointerPosition} />
      <GoldenRings sceneState={sceneState} pointerPosition={pointerPosition} />
      <GoldenSphere sceneState={sceneState} pointerPosition={pointerPosition} />
      <Fireworks trigger={trigger} onFirework={onFirework} />
    </>
  )
}

export default function Experience(props) {
  return (
    <Canvas
      className="experience-canvas"
      dpr={[1, 1.5]}
      gl={{ antialias: window.innerWidth > 700, alpha: false, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 22], fov: 48, near: 0.1, far: 50 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.15
      }}
    >
      <Suspense fallback={null}>
        <Scene {...props} />
      </Suspense>
    </Canvas>
  )
}
