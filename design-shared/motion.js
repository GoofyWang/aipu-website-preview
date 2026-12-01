(() => {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const desktop = matchMedia('(min-width: 801px) and (pointer: fine)');
  const parallaxImages = [...document.querySelectorAll('[data-parallax-image]')];
  const activeFrames = new Set();
  let scrollFrame = 0;

  const revealGroups = '.article-grid, .collection-grid, .collection-categories, .company-links, .story-company-links, .news-briefs, .news-feature-stack';
  const reveals = new IntersectionObserver(entries => {
    const stagger = new Map();
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      reveals.unobserve(target);
      if (!motion.matches) continue;
      if (target.hasAttribute('data-reveal-item')) {
        const group = target.parentElement;
        const order = stagger.get(group) || 0;
        target.style.setProperty('--reveal-delay', `${Math.min(order, 4) * 75}ms`);
        stagger.set(group, order + 1);
      }
      target.classList.add('is-revealed');
    }
  }, { rootMargin: '0px 0px -38px' });
  document.querySelectorAll('[data-reveal]').forEach(target => {
    if (target.matches(revealGroups) && target.children.length) {
      for (const item of target.children) {
        item.setAttribute('data-reveal-item', '');
        reveals.observe(item);
      }
    } else {
      reveals.observe(target);
    }
  });

  function positionImages() {
    scrollFrame = 0;
    if (!motion.matches) return;
    const viewport = window.innerHeight;
    for (const image of activeFrames) {
      const frame = image.closest('[data-parallax]');
      const { top, height } = frame.getBoundingClientRect();
      const position = (viewport - 2 * top - height) / (viewport + height);
      const range = Math.min(desktop.matches ? 40 : 16, image.offsetHeight * .047);
      const offset = Math.max(-1, Math.min(position, 1)) * range;
      image.style.setProperty('--parallax-offset', `${offset}px`);
    }
  }

  function schedulePosition() {
    if (activeFrames.size && !scrollFrame && motion.matches) {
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
        if (isIntersecting && motion.matches) target.classList.add('is-media-revealed');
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
    motion.addEventListener('change', () => {
      if (motion.matches) schedulePosition();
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
