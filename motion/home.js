(() => {
  const animation = matchMedia('(prefers-reduced-motion: no-preference)');
  const hero = document.querySelector('.story-hero');
  const heroMessage = hero.querySelector('.story-hero-message');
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

  function animateContent(element) {
    if (!animation.matches) return;
    element.getAnimations().forEach(active => active.cancel());
    element.animate(
      [{ opacity: .28, translate: '0 10px' }, { opacity: 1, translate: '0 0' }],
      { duration: 510, easing: 'cubic-bezier(.22,.7,.18,1)' },
    );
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
      animateContent(heroMessage);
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
      animateContent(feature);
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

  let readingTimeline = false;
  let scrollFrame = 0;

  function updateTimeline() {
    scrollFrame = 0;
    const { top, height } = timeline.getBoundingClientRect();
    const viewport = window.innerHeight;
    const progress = (viewport * .9 - top) / (height + viewport * .25);
    timeline.style.setProperty('--story-progress', `${Math.max(0, Math.min(progress, 1)) * 100}%`);
  }

  function scheduleTimeline() {
    if (readingTimeline && animation.matches && !scrollFrame) scrollFrame = requestAnimationFrame(updateTimeline);
  }

  const observer = new IntersectionObserver(([entry]) => {
    readingTimeline = entry.isIntersecting;
    scheduleTimeline();
  });
  observer.observe(timeline);
  window.addEventListener('scroll', scheduleTimeline, { passive: true });
  window.addEventListener('resize', scheduleTimeline);
  animation.addEventListener('change', scheduleTimeline);
})();
