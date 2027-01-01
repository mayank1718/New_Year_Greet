import { useCallback, useEffect, useRef, useState } from 'react'
import { Maximize2, Minimize2, Mouse, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import Experience from './components/canvas/Experience'
import { gsap, ScrollTrigger } from './animations/gsapConfig'
import { initSmoothScroll } from './animations/smoothScroll'
import useMousePosition from './hooks/useMousePosition'
import useScrollAnimations from './hooks/useScrollAnimations'
import { useAudio } from './hooks/useAudio'
import './App.css'

const initialSceneState = {
  cameraX: 0,
  cameraY: 0,
  cameraZ: 22,
  cameraRotation: 0,
  textScale: 0,
  textOpacity: 0,
  textY: 1.2,
  textRotation: 0,
  particleSpread: 0,
  particleFormation: 0,
  particleFlow: 0,
  particleOpacity: 0,
  sphereRotation: 0,
  sphereLift: 0,
  sphereScale: 0,
  ringRotation: 0,
  ringScale: 0,
  lightWarmth: 0,
  backgroundWarmth: 0,
}

const wishes = [
  {
    number: '03 / NEW YEAR WISHES • 01',
    text: 'May your dreams become reality.',
    className: 'wish-dreams-panel',
    motion: 'depth',
    reveal: 'word',
  },
  {
    number: '03 / NEW YEAR WISHES • 02',
    text: 'May happiness find you everywhere.',
    className: 'wish-happiness-panel',
    motion: 'mask',
    reveal: 'character',
  },
  {
    number: '03 / NEW YEAR WISHES • 03',
    text: 'May success follow every step you take.',
    className: 'wish-success-panel',
    motion: 'drift',
    reveal: 'word',
  },
  {
    number: '03 / NEW YEAR WISHES • 04',
    text: 'May 2027 become your most unforgettable year.',
    className: 'wish-year-panel',
    motion: 'scale',
    reveal: 'character',
  },
]

function ScrollCue({ cueRef }) {
  return (
    <div className="scroll-cue" ref={cueRef} aria-hidden="true">
      <Mouse className="scroll-cue-mouse" size={18} strokeWidth={1.4} />
      <span className="scroll-cue-line" />
      <span className="scroll-cue-label">SCROLL TO EXPLORE</span>
    </div>
  )
}

function RevealText({ text, mode = 'word', className = '', as = 'h2' }) {
  const Heading = as

  if (mode === 'character') {
    return (
      <Heading className={className} aria-label={text}>
        {text.split(' ').map((word, wordIndex) => (
          <span className="reveal-character-word" aria-hidden="true" key={`${word}-${wordIndex}`}>
            {Array.from(word, (character, index) => (
              <span className="reveal-character" aria-hidden="true" key={`${character}-${index}`}>
                {character}
              </span>
            ))}
          </span>
        ))}
      </Heading>
    )
  }

  return (
    <Heading className={className} aria-label={text}>
      {text.split(' ').map((word, index) => (
        <span className="reveal-word" aria-hidden="true" key={`${word}-${index}`}>{word}</span>
      ))}
    </Heading>
  )
}

function App() {
  const [trigger, setTrigger] = useState(null)
  const [fullscreen, setFullscreen] = useState(false)
  const appRef = useRef(null)
  const trackRef = useRef(null)
  const stageRef = useRef(null)
  const progressRef = useRef(null)
  const cueRef = useRef(null)
  const controlsRef = useRef(null)
  const sceneState = useRef({ ...initialSceneState })
  const smoothScrollRef = useRef(null)
  const fireworkTimers = useRef([])
  const pointerPosition = useMousePosition(stageRef)
  const { enabled, toggle, playFirework } = useAudio()

  const onFireworkSequence = useCallback(() => {
    setTrigger({ x: -4, y: 2.3, z: 0.2, id: Date.now() })
    fireworkTimers.current.forEach((timer) => window.clearTimeout(timer))
    fireworkTimers.current = [
      window.setTimeout(() => setTrigger({ x: 4, y: 2.7, z: 0.2, id: Date.now() }), 260),
      window.setTimeout(() => setTrigger({ x: 0, y: 3.4, z: 0.5, id: Date.now() }), 560),
    ]
  }, [])

  useScrollAnimations({
    trackRef,
    sceneState,
    progressRef,
    cueRef,
    controlsRef,
    onFirework: onFireworkSequence,
  })

  useEffect(() => {
    const smoothScroll = initSmoothScroll()
    smoothScrollRef.current = smoothScroll
    return () => {
      smoothScroll.destroy()
      smoothScrollRef.current = null
    }
  }, [])

  useEffect(() => {
    const onFullscreen = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFullscreen)
    return () => document.removeEventListener('fullscreenchange', onFullscreen)
  }, [])

  useEffect(() => () => {
    fireworkTimers.current.forEach((timer) => window.clearTimeout(timer))
  }, [])

  const replay = () => {
    fireworkTimers.current.forEach((timer) => window.clearTimeout(timer))
    fireworkTimers.current = []
    setTrigger(null)
    const completeReplay = () => ScrollTrigger.refresh()
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (smoothScrollRef.current?.lenis) {
      smoothScrollRef.current.lenis.scrollTo(0, {
        duration: reducedMotion ? 0 : 1.25,
        easing: (progress) => 1 - (1 - progress) ** 2,
        onComplete: completeReplay,
      })
    } else {
      gsap.to(window, {
        scrollTo: { y: 0, autoKill: true },
        duration: reducedMotion ? 0 : 1.25,
        ease: 'power2.inOut',
        onComplete: completeReplay,
      })
    }
  }

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await appRef.current?.requestFullscreen()
    } catch {
      // Fullscreen can be unavailable in embedded or restricted browsers.
    }
  }

  const sceneClick = useCallback((position) => {
    if (!position || sceneState.current.textOpacity < 0.1) return
    setTrigger({ x: position.x, y: position.y, z: position.z, id: Date.now() + Math.random() })
  }, [])

  const handleStageClick = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width
    const y = (event.clientY - bounds.top) / bounds.height
    sceneClick({ x: (x - 0.5) * 8, y: (0.5 - y) * 6, z: -0.5 })
  }

  return (
    <main className="app" ref={appRef}>
      <div className="journey-track" ref={trackRef}>
        <div className="cinematic-stage" onClick={handleStageClick} ref={stageRef}>
          <Experience
            sceneState={sceneState}
            pointerPosition={pointerPosition}
            trigger={trigger}
            onFirework={playFirework}
          />
          <div className="vignette" />
          <div className="pointer-spotlight" aria-hidden="true" />
        </div>

        <div className="journey-content">
          <section className="story-panel beginning-panel">
            <div className="story-copy beginning-copy" data-motion="depth">
              <RevealText text="A NEW BEGINNING" mode="character" className="beginning-heading" as="h1" />
            </div>
            <ScrollCue cueRef={cueRef} />
          </section>

          <section className="story-panel new-year-panel" data-motion="mask" data-fireworks="true">
            <div className="story-copy new-year-copy">
              <span className="chapter-kicker">02 / A MOMENT TO REMEMBER</span>
              <RevealText text="HAPPY NEW YEAR 2027" mode="character" className="new-year-heading" />
              <p>A new light. A thousand new possibilities.</p>
            </div>
          </section>

          {wishes.map((wish) => (
            <section
              className={`story-panel wish-panel ${wish.className}`}
              data-motion={wish.motion}
              key={wish.number}
            >
              <div className="story-copy wish-copy">
                <span className="chapter-kicker">{wish.number}</span>
                <RevealText text={wish.text} mode={wish.reveal} />
              </div>
              <div className="wish-particles" aria-hidden="true">
                {Array.from({ length: 8 }, (_, index) => (
                  <span
                    key={index}
                    style={{
                      '--particle-x': `${8 + index * 12}%`,
                      '--particle-y': `${18 + (index % 4) * 17}%`,
                      '--particle-duration': `${3.2 + index * 0.18}s`,
                    }}
                  />
                ))}
              </div>
            </section>
          ))}

          <section className="story-panel celebration-panel" data-motion="scale" data-fireworks="true">
            <div className="story-copy celebration-copy">
              <span className="chapter-kicker">04 / GRAND CELEBRATION</span>
              <RevealText text="THE YEAR IS YOURS" mode="word" />
              <p>Let every spark remind you how far you can go.</p>
            </div>
          </section>

          <section className="story-panel final-panel" data-motion="rise" data-fireworks="true">
            <div className="story-copy final-copy">
              <span className="chapter-kicker">05 / WITH EVERY GOOD WISH</span>
              <RevealText text="CHEERS TO NEW BEGINNINGS" mode="character" />
              <p>Make every moment count. Welcome 2027.</p>
            </div>
          </section>
        </div>
      </div>

      <div className="scroll-progress" aria-hidden="true">
        <div className="scroll-progress-fill" ref={progressRef} />
      </div>

      <div className="controls" ref={controlsRef} aria-label="Experience controls">
        <button
          className={`icon-button ${enabled ? 'active' : ''}`}
          type="button"
          aria-label={enabled ? 'Mute sound' : 'Enable sound'}
          title={enabled ? 'Mute sound' : 'Enable sound'}
          onClick={toggle}
        >
          {enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
        <button className="icon-button" type="button" aria-label="Replay experience" title="Replay experience" onClick={replay}>
          <RotateCcw size={18} />
        </button>
        <button
          className="icon-button"
          type="button"
          aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          title={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          onClick={toggleFullscreen}
        >
          {fullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </button>
      </div>
    </main>
  )
}

export default App
