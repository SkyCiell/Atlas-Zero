import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from './useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

/**
 * Integrates Lenis smooth scrolling with GSAP ScrollTrigger using tuned editorial physics.
 * Automatically disabled on full-viewport canvas routes and under reduced motion.
 */
export function useLenis(enabled: boolean, onProgress?: (progress: number) => void) {
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!enabled || reduced) {
      onProgress?.(0)
      return
    }

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      anchors: true,
      touchMultiplier: 1.3,
    })

    const handleScroll = (instance: { progress: number }) => {
      ScrollTrigger.update()
      onProgress?.(instance.progress)
    }

    const handleLoad = () => {
      ScrollTrigger.refresh()
    }

    lenis.on('scroll', handleScroll)
    window.addEventListener('load', handleLoad)

    const update = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 120)

    return () => {
      window.clearTimeout(refreshTimer)
      window.removeEventListener('load', handleLoad)
      gsap.ticker.remove(update)
      lenis.off('scroll', handleScroll)
      lenis.destroy()
    }
  }, [enabled, reduced, onProgress])
}
