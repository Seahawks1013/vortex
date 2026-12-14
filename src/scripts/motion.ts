// Parallax + smooth scroll, adapted from the Osmo parallax component
// (GSAP ScrollTrigger timeline over [data-parallax-layer] + Lenis) for plain Astro.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

export function initMotion(): Lenis | null {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;

  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add('motion-ok');

  // Smooth scrolling, driven by the GSAP ticker so ScrollTrigger stays in sync.
  const lenis = new Lenis({ anchors: { offset: -100 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Hero: layers drift at different speeds as the hero scrolls away.
  const hero = document.querySelector<HTMLElement>('[data-parallax-layers]');
  if (hero) {
    const tl = gsap.timeline({
      scrollTrigger: { trigger: hero, start: '0% 0%', end: '100% 0%', scrub: 0 },
    });
    const layers = [
      { layer: '1', yPercent: 18 }, // photo: slowest
      { layer: '2', yPercent: 45, opacity: 0.15 }, // headline: drifts and fades
    ];
    layers.forEach(({ layer, ...to }, i) => {
      tl.to(hero.querySelectorAll(`[data-parallax-layer="${layer}"]`), { ...to, ease: 'none' }, i === 0 ? 0 : '<');
    });
  }

  // Images that slide inside a clipped frame.
  gsap.utils.toArray<HTMLElement>('[data-parallax-img]').forEach((img) => {
    gsap.fromTo(
      img,
      { yPercent: -10 },
      {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });

  // Elements that move slightly against the scroll.
  gsap.utils.toArray<HTMLElement>('[data-parallax-speed]').forEach((el) => {
    const speed = Number(el.dataset.parallaxSpeed) || 0;
    gsap.fromTo(
      el,
      { yPercent: -speed },
      {
        yPercent: speed,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });

  // Gentle reveal on enter.
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%',
    once: true,
    onEnter: (els) =>
      gsap.to(els, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.06, overwrite: true }),
  });

  return lenis;
}
