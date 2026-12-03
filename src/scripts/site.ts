/**
 * Runs on every page (loaded by layouts/BaseLayout.astro).
 * The layout marks long article pages with data-article: they keep native scrolling and the
 * light motion only (Lenis + heavy motion was janky there on the React site too).
 */
import { initPageMotion } from './page-motion'
import { initSmoothScroll } from './smooth-scroll'

const site = document.querySelector<HTMLElement>('.site')
if (site) {
  const isArticle = site.hasAttribute('data-article')
  if (!isArticle) initSmoothScroll()
  initPageMotion(site, { lite: isArticle })
}

// Floating "back to top" button
const topBtn = document.querySelector<HTMLButtonElement>('.fab__btn--top')
if (topBtn) {
  const onScroll = () => {
    const on = window.scrollY > 420
    topBtn.classList.toggle('is-on', on)
    topBtn.tabIndex = on ? 0 : -1
  }
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }))
}
