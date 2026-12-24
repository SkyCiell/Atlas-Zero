import { useLayoutEffect } from 'react'
import type { RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Cinematic editorial GSAP motion system:
 * - No bounce/elastic eases; strictly power3.out, power4.out, and expo.out.
 * - Supports hero stagger, masked line reveals, hairline draws, scroll rises, and subtle scrubbed parallax.
 * - Honors prefers-reduced-motion via gsap.matchMedia().
 */
export function useGsapReveal(containerRef: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useLayoutEffect(() => {
    const scope = containerRef.current
    if (!scope) return

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const maskedEls = scope.querySelectorAll('[data-anim="mask"]')
        if (maskedEls.length > 0) {
          gsap.fromTo(
            maskedEls,
            { yPercent: 108, opacity: 0.9 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.96,
              stagger: 0.1,
              ease: 'power4.out',
              clearProps: 'transform,opacity',
            },
          )
        }

        const heroEls = scope.querySelectorAll('[data-anim="hero"]')
        if (heroEls.length > 0) {
          gsap.fromTo(
            heroEls,
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              stagger: 0.08,
              delay: 0.12,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
          )
        }

        const ruleEls = scope.querySelectorAll('[data-anim="rule"]')
        ruleEls.forEach((el) => {
          gsap.fromTo(
            el,
            { scaleX: 0, transformOrigin: 'left center' },
            {
              scaleX: 1,
              duration: 0.95,
              ease: 'expo.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: el,
                start: 'top 86%',
                once: true,
              },
            },
          )
        })

        const scrollEls = scope.querySelectorAll('[data-anim="rise"]')
        scrollEls.forEach((el) => {
          gsap.fromTo(
            el,
            { y: 26, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: el,
                start: 'top 82%',
                once: true,
              },
            },
          )
        })

        const parallaxEls = scope.querySelectorAll('[data-anim="scrub-parallax"]')
        parallaxEls.forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: -3.5 },
            {
              yPercent: 3.5,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.0,
              },
            },
          )
        })
      }, scope)

      return () => ctx.revert()
    })

    return () => mm.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
