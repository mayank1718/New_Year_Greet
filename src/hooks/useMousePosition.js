import { useEffect, useRef } from 'react'

export default function useMousePosition(stageRef) {
  const position = useRef({ x: 0, y: 0, screenX: 0, screenY: 0, active: false })

  useEffect(() => {
    const target = { x: 0, y: 0, screenX: 0, screenY: 0, active: false, opacity: 0 }
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches
    let frame = 0
    let touchTimer = 0

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(animate)
    }

    const animate = () => {
      frame = 0
      const current = position.current
      const easing = reducedMotion ? 1 : 0.14
      current.x += (target.x - current.x) * easing
      current.y += (target.y - current.y) * easing
      current.screenX += (target.screenX - current.screenX) * easing
      current.screenY += (target.screenY - current.screenY) * easing
      current.active = target.active

      const stage = stageRef.current
      if (stage) {
        const bounds = stage.getBoundingClientRect()
        stage.style.setProperty('--spot-x', `${current.screenX - bounds.left}px`)
        stage.style.setProperty('--spot-y', `${current.screenY - bounds.top}px`)
        stage.style.setProperty('--spot-opacity', String(target.opacity))
      }

      if (
        Math.abs(target.x - current.x) > 0.002
        || Math.abs(target.y - current.y) > 0.002
        || Math.abs(target.screenX - current.screenX) > 0.5
        || Math.abs(target.screenY - current.screenY) > 0.5
      ) {
        schedule()
      }
    }

    const update = (event) => {
      window.clearTimeout(touchTimer)
      target.x = (event.clientX / window.innerWidth - 0.5) * 2
      target.y = (event.clientY / window.innerHeight - 0.5) * -2
      target.screenX = event.clientX
      target.screenY = event.clientY
      target.active = true
      target.opacity = event.pointerType === 'touch' || coarsePointer ? 0.72 : 1
      if (!position.current.active) {
        position.current.x = target.x
        position.current.y = target.y
        position.current.screenX = target.screenX
        position.current.screenY = target.screenY
      }
      position.current.active = true
      schedule()
    }

    const deactivate = () => {
      target.active = false
      target.opacity = 0
      target.x = 0
      target.y = 0
      schedule()
    }

    const onPointerUp = (event) => {
      if (event.pointerType === 'touch') {
        touchTimer = window.setTimeout(deactivate, 1100)
      }
    }

    const onPointerOut = (event) => {
      if (!event.relatedTarget && event.pointerType !== 'touch') deactivate()
    }

    window.addEventListener('pointermove', update, { passive: true })
    window.addEventListener('pointerdown', update, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    window.addEventListener('pointercancel', deactivate, { passive: true })
    window.addEventListener('blur', deactivate)
    document.addEventListener('pointerout', onPointerOut)
    return () => {
      window.clearTimeout(touchTimer)
      window.cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', update)
      window.removeEventListener('pointerdown', update)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', deactivate)
      window.removeEventListener('blur', deactivate)
      document.removeEventListener('pointerout', onPointerOut)
    }
  }, [stageRef])

  return position
}
