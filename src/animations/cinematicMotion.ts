import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Reusable global GSAP + ScrollTrigger cinematic choreography system
 * for H1 VYRENTO. Synchronizes 3D perspective section transitions,
 * staggered character/heading reveals, blur-to-sharp paragraphs, gold
 * light sweeps, floating cards, horizontal portfolio parallax, and
 * scrubbed process timeline energy flow.
 */
export function initCinematicAnimations(
  root: HTMLElement,
  options?: { onActiveProcessStep?: (index: number) => void },
): () => void {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth < 768;

  if (prefersReduced) {
    root.querySelectorAll<HTMLElement>('.gold-sweep-text').forEach((el) => {
      el.classList.add('is-swept');
    });
    return () => {};
  }

  const ctx = gsap.context(() => {
    // 1. 3D Section Perspective Entrances & Depth Scrub
    const sections = gsap.utils.toArray<HTMLElement>('[data-cine-section]');
    sections.forEach((section) => {
      const inner = section.querySelector<HTMLElement>('[data-cine-stage]');
      if (!inner) return;

      gsap.fromTo(
        inner,
        {
          opacity: 0.25,
          y: isMobile ? 28 : 54,
          rotateX: isMobile ? 0 : 7,
          scale: 0.965,
          transformOrigin: '50% 0%',
        },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          scale: 1,
          ease: 'power3.out',
          duration: 1.0,
          scrollTrigger: {
            trigger: section,
            start: 'top 84%',
            end: 'top 38%',
            toggleActions: 'play none none none',
          },
        },
      );

      // Subtle camera-like depth lighting shift per section
      const glow = section.querySelector<HTMLElement>('[data-section-glow]');
      if (glow && !isMobile) {
        gsap.fromTo(
          glow,
          { opacity: 0.15, y: 60 },
          {
            opacity: 0.65,
            y: -60,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2,
            },
          },
        );
      }
    });

    // 2. Staggered 3D Letter Reveals + Gold Light Sweep Triggers
    const headings = gsap.utils.toArray<HTMLElement>('[data-cine-heading]');
    headings.forEach((heading) => {
      const chars = heading.querySelectorAll<HTMLElement>('.cine-char');
      if (chars.length > 0) {
        gsap.fromTo(
          chars,
          {
            opacity: 0,
            yPercent: 68,
            rotateX: isMobile ? 0 : -65,
            filter: isMobile ? 'none' : 'blur(6px)',
            transformOrigin: '50% 100%',
          },
          {
            opacity: 1,
            yPercent: 0,
            rotateX: 0,
            filter: 'blur(0px)',
            duration: 0.78,
            stagger: { each: 0.018, from: 'start' },
            ease: 'power3.out',
            scrollTrigger: {
              trigger: heading,
              start: 'top 86%',
              toggleActions: 'play none none none',
              onEnter: () => {
                heading.querySelectorAll('.gold-sweep-text').forEach((el) => {
                  el.classList.add('is-swept');
                });
                if (heading.classList.contains('gold-sweep-text')) {
                  heading.classList.add('is-swept');
                }
              },
            },
          },
        );
      } else {
        gsap.fromTo(
          heading,
          {
            opacity: 0,
            y: 30,
            rotateX: isMobile ? 0 : -12,
            filter: isMobile ? 'none' : 'blur(6px)',
          },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            filter: 'blur(0px)',
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: heading,
              start: 'top 86%',
              toggleActions: 'play none none none',
              onEnter: () => {
                heading.classList.add('is-swept');
              },
            },
          },
        );
      }
    });

    // 3. Paragraphs & Subtitles Blur-to-Sharp Depth Reveal
    const paragraphs = gsap.utils.toArray<HTMLElement>('[data-cine-copy]');
    paragraphs.forEach((p) => {
      gsap.fromTo(
        p,
        {
          opacity: 0,
          y: 22,
          filter: isMobile ? 'none' : 'blur(5px)',
        },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.75,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: p,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        },
      );
    });

    // 4. Staggered 3D Cards (Services, Pricing, Contact Panels)
    const cardGroups = gsap.utils.toArray<HTMLElement>('[data-cine-card-group]');
    cardGroups.forEach((group) => {
      const cards = group.querySelectorAll<HTMLElement>('[data-cine-card]');
      if (!cards.length) return;
      gsap.fromTo(
        cards,
        {
          opacity: 0,
          y: isMobile ? 28 : 48,
          rotateX: isMobile ? 0 : 12,
          rotateY: isMobile ? 0 : -4,
          scale: 0.94,
          transformOrigin: '50% 60%',
        },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          rotateY: 0,
          scale: 1,
          duration: 0.82,
          stagger: { each: 0.09, from: 'start' },
          ease: 'power3.out',
          scrollTrigger: {
            trigger: group,
            start: 'top 82%',
            toggleActions: 'play none none none',
          },
        },
      );
    });

    // 5. Portfolio Floating Horizontal Depth Parallax
    if (!isMobile) {
      const portfolioCards = gsap.utils.toArray<HTMLElement>('[data-portfolio-parallax]');
      portfolioCards.forEach((card, idx) => {
        const direction = idx % 2 === 0 ? -18 : 18;
        gsap.fromTo(
          card,
          { x: direction, y: 26 },
          {
            x: 0,
            y: -16,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.1,
            },
          },
        );
      });
    }

    // 6. Process Timeline Scrubbed Gold Energy Conduit & Active Step Sync
    const timeline = root.querySelector<HTMLElement>('[data-process-timeline]');
    const conduitFill = root.querySelector<HTMLElement>('[data-process-conduit-fill]');
    const stepItems = gsap.utils.toArray<HTMLElement>('[data-process-step]');

    if (timeline && conduitFill) {
      gsap.fromTo(
        conduitFill,
        { scaleY: 0, transformOrigin: '50% 0%' },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timeline,
            start: 'top 72%',
            end: 'bottom 60%',
            scrub: 0.65,
          },
        },
      );
    }

    stepItems.forEach((step, idx) => {
      gsap.fromTo(
        step,
        { opacity: 0, y: 36, rotateX: isMobile ? 0 : 10 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 0.72,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: step,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        },
      );

      ScrollTrigger.create({
        trigger: step,
        start: 'top 62%',
        end: 'bottom 42%',
        onEnter: () => options?.onActiveProcessStep?.(idx),
        onEnterBack: () => options?.onActiveProcessStep?.(idx),
      });
    });

    // 7. Scroll-linked horizontal subtle parallax strips
    gsap.utils.toArray<HTMLElement>('[data-parallax-y]').forEach((el) => {
      if (isMobile) return;
      const dist = Number(el.dataset.parallaxY || 30);
      gsap.fromTo(
        el,
        { y: dist },
        {
          y: -dist,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
    });
  }, root);

  return () => {
    ctx.revert();
  };
}
