/* ==========================================================================
   ESTATEHUB — MOTION CHOREOGRAPHY (GSAP + SCROLLTRIGGER + REDUCED MOTION)
   ========================================================================== */

function splitWordsAccessible(el) {
  if (!el || el.dataset.splitDone === 'true') return [];
  const text = el.textContent.trim();
  if (!text) return [];

  el.setAttribute('aria-label', text);
  const words = text.split(/\s+/);
  el.textContent = '';

  const inners = [];
  words.forEach((word, index) => {
    const mask = document.createElement('span');
    mask.className = 'split-word-mask';
    mask.setAttribute('aria-hidden', 'true');

    const inner = document.createElement('span');
    inner.className = 'split-word-inner';
    inner.textContent = word;

    mask.appendChild(inner);
    el.appendChild(mask);
    inners.push(inner);

    if (index < words.length - 1) {
      el.appendChild(document.createTextNode(' '));
    }
  });

  el.dataset.splitDone = 'true';
  return inners;
}

export function initPreloader() {
  const preloader = document.getElementById('eh-preloader');
  if (!preloader) return Promise.resolve();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const alreadySeen = sessionStorage.getItem('eh_preloader_seen') === 'true';

  if (reduceMotion || alreadySeen) {
    preloader.classList.add('is-done');
    return Promise.resolve();
  }

  sessionStorage.setItem('eh_preloader_seen', 'true');

  return new Promise((resolve) => {
    const bar = preloader.querySelector('.eh-preloader__progress');
    if (window.gsap && bar) {
      const tl = window.gsap.timeline({
        onComplete: () => {
          preloader.classList.add('is-done');
          resolve();
        },
      });
      tl.to(bar, { scaleX: 1, duration: 0.65, ease: 'power3.inOut' })
        .to(preloader, { opacity: 0, duration: 0.4, ease: 'power2.out' }, '+=0.05');
    } else {
      setTimeout(() => {
        preloader.classList.add('is-done');
        resolve();
      }, 420);
    }
  });
}

export function initPageMotion() {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap) return;

  if (ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // 1. Hero Entrance Choreography
    const heroTitle = document.querySelector('[data-hero-title]');
    const heroSub = document.querySelector('[data-hero-sub]');
    const heroActions = document.querySelector('[data-hero-actions]');
    const heroSearch = document.querySelector('[data-hero-search]');
    const heroImg = document.querySelector('[data-hero-img]');

    if (heroTitle) {
      const words = splitWordsAccessible(heroTitle);
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      if (heroImg) {
        tl.fromTo(
          heroImg,
          { scale: 1.07 },
          { scale: 1, duration: 1.5, ease: 'power2.out', clearProps: 'transform' },
          0
        );
      }

      if (words.length) {
        tl.from(words, { yPercent: 110, duration: 0.8, stagger: 0.05 }, 0.08);
      }

      if (heroSub) {
        tl.from(heroSub, { y: 18, opacity: 0, duration: 0.65 }, '-=0.45');
      }

      if (heroActions) {
        tl.from(heroActions, { y: 16, opacity: 0, duration: 0.6 }, '-=0.45');
      }

      if (heroSearch) {
        tl.from(heroSearch, { y: 22, opacity: 0, duration: 0.7 }, '-=0.4');
      }
    }

    if (!ScrollTrigger) return undefined;

    // 2. Editorial Section Headings & Blocks
    gsap.utils.toArray('[data-reveal]').forEach((el) => {
      gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
        },
      });
    });

    // 3. Architectural Image Clip Reveals
    gsap.utils.toArray('[data-media-reveal]').forEach((box) => {
      const img = box.querySelector('img');
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: box,
          start: 'top 84%',
          once: true,
        },
      });

      tl.fromTo(
        box,
        { clipPath: 'inset(10% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.85, ease: 'power3.out', clearProps: 'clipPath' }
      );

      if (img) {
        tl.from(
          img,
          { scale: 1.09, duration: 1.1, ease: 'power3.out', clearProps: 'transform' },
          0
        );
      }
    });

    // 4. Batched Property / Pillar / Category Card Staggers
    const batchTargets = document.querySelectorAll('[data-batch-item]');
    if (batchTargets.length) {
      ScrollTrigger.batch(batchTargets, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) => {
          gsap.from(batch, {
            y: 28,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          });
        },
      });
    }

    // 5. Subtle Parallax on Full-Width Experience Banner
    const parallaxImg = document.querySelector('[data-parallax-img]');
    if (parallaxImg) {
      gsap.to(parallaxImg, {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: {
          trigger: parallaxImg.closest('section') || parallaxImg,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    }

    return () => {
      ScrollTrigger.getAll().forEach((st) => st.kill());
    };
  });
}

export function refreshScrollTriggers() {
  if (window.ScrollTrigger) {
    window.ScrollTrigger.refresh();
  }
}
