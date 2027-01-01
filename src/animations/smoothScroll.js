import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsapConfig'

export function initSmoothScroll() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const finePointer = window.matchMedia('(pointer: fine)').matches

  if (reducedMotion || !finePointer) {
    return { lenis: null, destroy: () => {} }
  }

  const lenis = new Lenis({
    autoRaf: false,
    smoothWheel: true,
    syncTouch: false,
    lerp: 0.1,
  })

  const updateScroll = () => ScrollTrigger.update()
  const raf = (time) => lenis.raf(time * 1000)

  lenis.on('scroll', updateScroll)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)

  return {
    lenis,
    destroy: () => {
      lenis.off('scroll', updateScroll)
      gsap.ticker.remove(raf)
      lenis.destroy()
      gsap.ticker.lagSmoothing(500, 33)
    },
  }
}
