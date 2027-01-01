import { useEffect, useRef, useState } from 'react'
import { Howl } from 'howler'

export function useAudio() {
  const [enabled, setEnabled] = useState(false)
  const [available, setAvailable] = useState(false)
  const musicRef = useRef(null)

  useEffect(() => {
    return () => musicRef.current?.unload()
  }, [])

  const toggle = () => {
    if (!enabled) {
      if (!musicRef.current) {
        try {
          musicRef.current = new Howl({
            src: ['/audio/cinematic-celebration.mp3'],
            loop: true,
            volume: 0.22,
            onload: () => setAvailable(true),
            onloaderror: () => setAvailable(false),
          })
        } catch {
          setAvailable(false)
        }
      }
      musicRef.current?.play()
      setEnabled(true)
    } else {
      musicRef.current?.pause()
      setEnabled(false)
    }
  }

  const playFirework = () => {
    if (!enabled) return
    const burst = new Howl({
      src: ['/audio/firework.mp3'],
      volume: 0.12,
      onend: () => burst.unload(),
      onloaderror: () => undefined,
    })
    burst.play()
  }

  return { enabled, available, toggle, playFirework }
}
