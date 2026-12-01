(() => {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const parallax = matchMedia('(min-width: 801px) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const parallaxImages = [...document.querySelectorAll('[data-parallax-image]')];
  const activeFrames = new Set();
  let scrollFrame = 0;

  const reveals = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      reveals.unobserve(target);
      if (!motion.matches) continue;
      target.classList.add('is-revealed');
    }
  }, { rootMargin: '0px 0px -24px' });
  document.querySelectorAll('[data-reveal]').forEach(target => reveals.observe(target));

  function positionImages() {
    scrollFrame = 0;
    if (!parallax.matches) return;
    const viewport = window.innerHeight;
    for (const image of activeFrames) {
      const frame = image.closest('[data-parallax]');
      const { top, height } = frame.getBoundingClientRect();
      const position = (top + height / 2 - viewport / 2) / (viewport + height);
      const offset = Math.min(26, Math.max(-26, position * -55));
      image.style.setProperty('--parallax-offset', `${offset}px`);
    }
  }

  function schedulePosition() {
    if (activeFrames.size && !scrollFrame && parallax.matches) {
      scrollFrame = requestAnimationFrame(positionImages);
    }
  }

  if (parallaxImages.length) {
    const frames = new Map();
    for (const image of parallaxImages) {
      const frame = image.closest('[data-parallax]');
      if (!frame || frame === image) continue;
      if (!frames.has(frame)) frames.set(frame, []);
      frames.get(frame).push(image);
    }
    const visible = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        for (const image of frames.get(target)) {
          if (isIntersecting) activeFrames.add(image);
          else activeFrames.delete(image);
        }
      }
      schedulePosition();
    });
    frames.forEach((_, frame) => visible.observe(frame));
    window.addEventListener('scroll', schedulePosition, { passive: true });
    window.addEventListener('resize', schedulePosition);
    parallax.addEventListener('change', () => {
      if (parallax.matches) schedulePosition();
      else parallaxImages.forEach(image => image.style.removeProperty('--parallax-offset'));
    });
  }

  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;
  const counts = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      counts.unobserve(target);
      const value = Number(target.dataset.count);
      if (!motion.matches || !Number.isFinite(value)) continue;
      const original = target.textContent;
      const start = performance.now();
      function update(now) {
        const time = Math.min(1, (now - start) / 630);
        if (!motion.matches || time === 1) {
          target.textContent = original;
          return;
        }
        const count = Math.round(value * (1 - (1 - time) ** 3));
        target.textContent = String(count);
        requestAnimationFrame(update);
      }
      requestAnimationFrame(update);
    }
  });
  counters.forEach(counter => counts.observe(counter));
})();
