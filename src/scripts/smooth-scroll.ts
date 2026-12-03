/** Lenis smooth scrolling (same settings as the React site's useSmoothScroll). */
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function initSmoothScroll() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const lenis = new Lenis({
    duration: 0.95,
    smoothWheel: true,
    touchMultiplier: 1.2,
    wheelMultiplier: 0.95,
    allowNestedScroll: true,
    prevent: (node) =>
      Boolean(
        node.closest(
          '[data-lenis-prevent], .nav__fly, .nav__fly-cats, .nav__fly-stage, .nav__fly-detail, .nav__drawer, #mobile-nav, .migrated-side__nav',
        ),
      ),
  })

  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
}
