(() => {
  const animation = matchMedia('(prefers-reduced-motion: no-preference)');
  const hero = document.querySelector('.story-hero');
  const heroImage = hero.querySelector('.story-hero-images');
  const heroLight = hero.querySelector('.story-hero-light');
  const heroText = [...hero.querySelectorAll('.story-overline, h1 > span, .story-hero-description, .story-hero-message .actions')];
  const heroButtons = [...hero.querySelectorAll('[data-story-slide]')];
  const heroLabel = hero.querySelector('#story-hero-label');
  const heroFirst = hero.querySelector('#story-hero-first');
  const heroSecond = hero.querySelector('#story-hero-second');
  const heroDescription = hero.querySelector('#story-hero-description');
  const heroLink = hero.querySelector('#story-hero-link');
  const heroCaption = hero.querySelector('#story-hero-caption');
  const focusStories = [
    {
      label: '杭州爱普医疗器械股份有限公司',
      first: '专注医用',
      second: '缝合材料',
      description: '从外科缝线到医用缝合针，专注医用缝合材料的研发、生产与销售。',
      link: '浏览产品',
      route: '#products',
      caption: '医用缝合材料 · 示意图',
    },
    {
      label: '关于爱普',
      first: '扎根富阳',
      second: '专注医疗制造',
      description: '了解杭州爱普的企业沿革、产品方向和制造资料。',
      link: '了解企业',
      route: '#about',
      caption: '医疗器械制造 · 场景示意',
    },
  ];

  const runningAnimations = new Map();

  function animate(element, frames, options) {
    if (!animation.matches || typeof element.animate !== 'function') return;
    runningAnimations.get(element)?.cancel();
    const effect = element.animate(frames, { easing: 'cubic-bezier(.22,.7,.18,1)', ...options });
    runningAnimations.set(element, effect);
    effect.addEventListener('finish', () => {
      if (runningAnimations.get(element) === effect) runningAnimations.delete(element);
    }, { once: true });
  }

  function animateText(element, index) {
    animate(element, [
      { opacity: .65, transform: 'translateY(23px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 620, delay: index * 42, fill: 'backwards' });
  }

  function passLight(element, duration) {
    animate(element, [
      { opacity: 0, transform: 'translateX(-43%)', offset: 0 },
      { opacity: .84, offset: .42 },
      { opacity: 0, transform: 'translateX(49%)', offset: 1 },
    ], { duration });
  }

  heroButtons.forEach((button, index) => {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      const story = focusStories[index];
      hero.dataset.focus = String(index);
      heroLabel.textContent = story.label;
      heroFirst.textContent = story.first;
      heroSecond.textContent = story.second;
      heroDescription.textContent = story.description;
      heroLink.textContent = story.link;
      heroLink.href = story.route;
      heroCaption.textContent = story.caption;
      heroButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      heroText.forEach(animateText);
      passLight(heroLight, 1180);
    });
  });

  const assets = document.body.dataset.assets;
  const seriesButtons = [...document.querySelectorAll('[data-story-product]')];
  const feature = document.querySelector('#story-product-feature');
  const image = feature.querySelector('#story-product-image');
  const name = feature.querySelector('#story-product-name');
  const summary = feature.querySelector('#story-product-summary');
  const productLink = feature.querySelector('#story-product-link');
  const seriesLink = feature.querySelector('#story-series-link');
  const productLight = feature.querySelector('.story-product-light');
  const featureText = [...feature.querySelectorAll('.story-product-copy > *')];
  let selection = 0;

  seriesButtons.forEach(button => {
    const product = window.AIPU_CATALOG.find(entry => entry.id === button.dataset.storyProduct);
    button.addEventListener('click', () => {
      if (!product || button.getAttribute('aria-pressed') === 'true') return;
      seriesButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      image.src = product.image.replace(/^\.\/assets\//, assets);
      image.alt = product.alt;
      name.textContent = product.name;
      summary.textContent = product.summary;
      productLink.href = '#product/' + product.id;
      seriesLink.href = '#products?category=' + product.category;
      featureText.forEach(animateText);
      const currentSelection = ++selection;
      image.decode().then(() => {
        if (currentSelection !== selection || feature.closest('[hidden]')) return;
        animate(image, [
          { opacity: .42, transform: 'translateX(5%) scale(1.14)', clipPath: 'inset(0 8% 0 0)' },
          { opacity: 1, transform: 'translateX(0) scale(1)', clipPath: 'inset(0)' },
        ], { duration: 740 });
        passLight(productLight, 830);
      }).catch(() => {});
    });
  });

  const timeline = document.querySelector('#story-timeline');
  const [featured, ...news] = window.AIPU_CONTENT.news;
  document.querySelector('#story-featured-headline').textContent = featured.title;
  news.slice(0, 3).forEach(entry => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    const meta = document.createElement('span');
    const time = document.createElement('time');
    const title = document.createElement('h3');
    const abstract = document.createElement('p');
    link.href = '#news/' + entry.id;
    time.dateTime = entry.date;
    time.textContent = entry.date.replaceAll('-', '.');
    meta.append(time, ' · ', entry.category);
    title.textContent = entry.title;
    abstract.textContent = entry.summary;
    link.append(meta, title, abstract);
    item.append(link);
    timeline.append(item);
  });

  const milestones = [...timeline.children];
  const scrollSections = new Set();
  let scrollFrame = 0;

  function updateScroll() {
    scrollFrame = 0;
    if (!animation.matches) return;
    if (scrollSections.has(hero)) {
      const progress = Math.min(1, Math.max(0, scrollY / hero.offsetHeight));
      heroImage.style.setProperty('--hero-drift', `${progress * 96}px`);
      heroImage.style.setProperty('--hero-depth', 1 + progress * .10);
    }
    if (scrollSections.has(timeline)) {
      const { top, height } = timeline.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (window.innerHeight * .65 - top) / height));
      milestones.forEach(item => item.classList.toggle('is-passed', item.offsetTop + 15 <= progress * height));
      timeline.style.setProperty('--story-progress', progress);
    }
  }

  function scheduleScroll() {
    if (scrollSections.size && animation.matches && !scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) scrollSections.add(target);
      else scrollSections.delete(target);
    }
    scheduleScroll();
  });
  observer.observe(hero);
  observer.observe(timeline);
  window.addEventListener('scroll', scheduleScroll, { passive: true });
  window.addEventListener('resize', scheduleScroll);
  animation.addEventListener('change', () => {
    if (animation.matches) {
      scheduleScroll();
      return;
    }
    for (const effect of runningAnimations.values()) effect.cancel();
    runningAnimations.clear();
    heroImage.style.removeProperty('--hero-drift');
    heroImage.style.removeProperty('--hero-depth');
    milestones.forEach(item => item.classList.remove('is-passed'));
    timeline.style.removeProperty('--story-progress');
  });
})();
