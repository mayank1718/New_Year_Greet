import { gsap, ScrollTrigger, useGSAP } from '../animations/gsapConfig'

const reducedScene = {
  cameraZ: 8.2,
  cameraX: 0,
  cameraY: 0,
  cameraRotation: 0,
  textScale: 0.72,
  textOpacity: 0.26,
  textY: 2.2,
  textRotation: 0,
  particleSpread: 0.4,
  particleFormation: 0,
  particleFlow: 0,
  particleOpacity: 0.55,
  sphereRotation: 0,
  sphereLift: 0,
  sphereScale: 0.18,
  ringRotation: 0,
  ringScale: 0,
  lightWarmth: 1,
  backgroundWarmth: 0.4,
}

export default function useScrollAnimations({
  trackRef,
  sceneState,
  progressRef,
  cueRef,
  controlsRef,
  onFirework,
}) {
  useGSAP(
    () => {
      if (!trackRef.current) return undefined

      const media = gsap.matchMedia()
      media.add(
        {
          desktop: '(min-width: 900px)',
          mobile: '(max-width: 899px)',
          reducedMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { desktop, reducedMotion } = context.conditions
          const track = trackRef.current
          const state = sceneState.current
          const segment = 7 / 8
          const lateral = desktop ? 0.55 : 0.2
          let master

          ScrollTrigger.create({
            trigger: track,
            start: 'top top',
            end: 'bottom bottom',
            onUpdate: (self) => {
              const moved = self.progress > 0.001
              if (progressRef.current) {
                gsap.set(progressRef.current, { scaleX: self.progress })
                gsap.set(progressRef.current.parentElement, { autoAlpha: moved ? 1 : 0 })
              }
              if (cueRef.current) {
                gsap.set(cueRef.current, {
                  autoAlpha: moved ? 0 : 1,
                  y: moved ? 10 : 0,
                })
              }
              if (controlsRef.current) {
                gsap.set(controlsRef.current, {
                  autoAlpha: moved ? 1 : 0,
                  y: moved ? 0 : -8,
                  pointerEvents: moved ? 'auto' : 'none',
                })
              }

              if (reducedMotion) {
                Object.assign(state, moved ? reducedScene : {
                  cameraZ: 22,
                  cameraX: 0,
                  cameraY: 0,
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
                })
              }
            },
          })

          if (!reducedMotion) {
            const states = [
              {
                cameraZ: 8.5,
                cameraX: 0,
                cameraY: 0.05,
                cameraRotation: 0.015,
                textScale: 1.05,
                textOpacity: 0.72,
                textY: 3.5,
                textRotation: -0.02,
                particleSpread: 0.35,
                particleOpacity: 0.68,
                particleFlow: 0.3,
                sphereScale: 0.2,
                lightWarmth: 1.45,
                backgroundWarmth: 0.15,
              },
              {
                cameraZ: 7.7,
                cameraX: -lateral * 0.25,
                cameraY: 0.12,
                cameraRotation: -0.035,
                textScale: 0.82,
                textOpacity: 0.34,
                textY: 2.5,
                textRotation: 0.035,
                particleSpread: 0.9,
                particleOpacity: 0.86,
                particleFlow: 0.8,
                sphereScale: 0.72,
                ringScale: 0.5,
                ringRotation: Math.PI * 0.75,
                sphereRotation: Math.PI * 0.6,
                lightWarmth: 1.35,
                backgroundWarmth: 0.75,
              },
              {
                cameraZ: 6.8,
                cameraX: -lateral,
                cameraY: 0.2,
                cameraRotation: -0.08,
                textScale: 0.76,
                textOpacity: 0.22,
                textY: 2.1,
                textRotation: 0.06,
                particleSpread: 1.05,
                particleOpacity: 0.8,
                particleFlow: 1.4,
                sphereScale: 0.12,
                ringScale: 0.2,
                ringRotation: Math.PI * 1.3,
                sphereRotation: Math.PI * 1.1,
                lightWarmth: 1.2,
                backgroundWarmth: 0.55,
              },
              {
                cameraZ: 7.4,
                cameraX: lateral * 0.6,
                cameraY: -0.08,
                cameraRotation: 0.075,
                textScale: 0.76,
                textOpacity: 0.22,
                textY: 2.1,
                textRotation: -0.045,
                particleSpread: 1.25,
                particleOpacity: 0.9,
                particleFlow: 2.2,
                sphereScale: 0.62,
                ringScale: 0.35,
                ringRotation: Math.PI * 2.2,
                sphereRotation: Math.PI * 1.8,
                lightWarmth: 1.55,
                backgroundWarmth: 0.62,
              },
              {
                cameraZ: 6.3,
                cameraX: -lateral * 0.4,
                cameraY: 0.16,
                cameraRotation: -0.05,
                textScale: 0.76,
                textOpacity: 0.24,
                textY: 2.1,
                textRotation: 0.03,
                particleSpread: 1.55,
                particleOpacity: 0.95,
                particleFlow: 3.1,
                sphereScale: 0.72,
                ringScale: 0.22,
                ringRotation: Math.PI * 3.1,
                sphereRotation: Math.PI * 2.5,
                lightWarmth: 1.7,
                backgroundWarmth: 0.78,
              },
              {
                cameraZ: 7.25,
                cameraX: lateral * 0.45,
                cameraY: -0.12,
                cameraRotation: 0.055,
                textScale: 0.74,
                textOpacity: 0.22,
                textY: 2.1,
                textRotation: -0.025,
                particleSpread: 1.1,
                particleOpacity: 0.85,
                particleFlow: 3.8,
                sphereScale: 0.5,
                ringScale: 0.14,
                ringRotation: Math.PI * 4,
                sphereRotation: Math.PI * 3.3,
                lightWarmth: 1.4,
                backgroundWarmth: 0.58,
              },
              {
                cameraZ: 6.3,
                cameraX: -lateral * 0.15,
                cameraY: 0.12,
                cameraRotation: -0.015,
                textScale: 0.92,
                textOpacity: 0.32,
                textY: 2,
                textRotation: 0,
                particleSpread: 2,
                particleOpacity: 1,
                particleFlow: 4.7,
                particleFormation: 1,
                sphereScale: 0.92,
                ringScale: 1.05,
                ringRotation: Math.PI * 5.2,
                sphereRotation: Math.PI * 4.2,
                sphereLift: 0.18,
                lightWarmth: 2,
                backgroundWarmth: 1,
              },
              {
                cameraZ: 8.2,
                cameraX: 0,
                cameraY: 0,
                cameraRotation: 0,
                textScale: 0.72,
                textOpacity: 0.24,
                textY: 2,
                textRotation: 0,
                particleSpread: 0.82,
                particleOpacity: 0.85,
                particleFlow: 5.4,
                particleFormation: 1,
                sphereScale: 0.58,
                ringScale: 0.32,
                ringRotation: Math.PI * 6,
                sphereRotation: Math.PI * 5,
                sphereLift: 0,
                lightWarmth: 1.8,
                backgroundWarmth: 0.82,
              },
            ]

            master = gsap.timeline({
              defaults: { ease: 'none' },
              scrollTrigger: {
                trigger: track,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 1,
                invalidateOnRefresh: true,
              },
            })

            states.forEach((frame, index) => {
              master.to(state, { ...frame, duration: segment }, index * segment)
            })

            master.fromTo(
              '.beginning-copy',
              {
                autoAlpha: 0,
                y: 35,
                scale: 0.8,
              },
              {
                autoAlpha: 1,
                y: 0,
                scale: 1,
                duration: 0.38,
              },
              0.06,
            )
            master.fromTo(
              '.beginning-copy .reveal-character',
              { autoAlpha: 0, yPercent: 70, z: -130, rotateX: -28 },
              {
                autoAlpha: 1,
                yPercent: 0,
                z: 0,
                rotateX: 0,
                duration: 0.34,
                stagger: 0.018,
                ease: 'none',
              },
              0.12,
            )
          }

          if (reducedMotion) {
            const beginningCopy = track.querySelector('.beginning-copy')
            ScrollTrigger.create({
              trigger: track.querySelector('.beginning-panel'),
              start: 'top top+=1',
              end: 'bottom 20%',
              onToggle: (self) => gsap.set(beginningCopy, { autoAlpha: self.isActive ? 1 : 0 }),
            })
          }

          gsap.utils.toArray('.story-copy:not(.beginning-copy)', track).forEach((element) => {
            const panel = element.closest('.story-panel')
            const parts = element.querySelectorAll('.reveal-word, .reveal-character')
            const characterReveal = element.querySelector('.reveal-character')
            const particles = panel.querySelector('.wish-particles')
            const motion = panel.dataset.motion || element.dataset.motion || 'rise'
            const entrances = {
              depth: { autoAlpha: 0, y: desktop ? 30 : 18, z: desktop ? -80 : -35, rotateX: desktop ? -12 : -7, scale: 0.9 },
              mask: { autoAlpha: 0, x: desktop ? -36 : -14, clipPath: 'inset(0 100% 0 0)' },
              drift: { autoAlpha: 0, x: desktop ? 48 : 18, y: desktop ? 16 : 10, rotateY: desktop ? -18 : -8 },
              scale: { autoAlpha: 0, y: desktop ? 24 : 14, scale: desktop ? 1.08 : 1.04, filter: desktop ? 'blur(3px)' : 'blur(1px)' },
              rise: { autoAlpha: 0, y: desktop ? 38 : 22, rotateX: desktop ? -12 : -7 },
            }
            const from = entrances[motion] || entrances.rise
            const triggerStart = panel.classList.contains('beginning-panel') ? 'top top+=1' : 'top 80%'

            if (reducedMotion) {
              ScrollTrigger.create({
                trigger: panel,
                start: triggerStart,
                end: 'bottom 20%',
                onToggle: (self) => gsap.set(element, { autoAlpha: self.isActive ? 1 : 0 }),
              })
              return
            }

            const reveal = gsap.timeline({
              scrollTrigger: {
                trigger: panel,
                start: triggerStart,
                end: panel.classList.contains('wish-dreams-panel') ? 'top 52%' : 'top 24%',
                scrub: 1,
                invalidateOnRefresh: true,
              },
            })

            reveal
              .fromTo(
                element,
                from,
                {
                  autoAlpha: 1,
                  x: 0,
                  y: 0,
                  z: 0,
                  scale: 1,
                  rotateX: 0,
                  rotateY: 0,
                  clipPath: 'inset(0 0 0 0)',
                  filter: 'blur(0px)',
                  duration: 1,
                },
              )
              .fromTo(
                parts,
                { autoAlpha: 0, yPercent: 70, rotateX: -30 },
                {
                  autoAlpha: 1,
                  yPercent: 0,
                  rotateX: 0,
                  duration: 0.68,
                  stagger: characterReveal ? 0.018 : 0.1,
                  ease: 'power3.out',
                },
                0.1,
              )

            if (particles) reveal.fromTo(particles, { autoAlpha: 0 }, { autoAlpha: 0.72, duration: 0.6 }, 0.2)
          })

          if (!reducedMotion) {
            track.querySelectorAll('.story-panel[data-fireworks]').forEach((section) => {
              ScrollTrigger.create({
                trigger: section,
                start: 'top top',
                once: true,
                onEnter: onFirework,
              })
            })
          }

          ScrollTrigger.refresh()
          return () => master?.kill()
        },
      )

      return () => media.revert()
    },
    { scope: trackRef, dependencies: [onFirework] },
  )
}
