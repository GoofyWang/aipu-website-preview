(() => {
  const siteContent = window.AIPU_CONTENT;
  const products = window.AIPU_CATALOG;
  const motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const panorama = document.querySelector('[data-pano]');
  const sceneButtons = [...panorama.querySelectorAll('[data-pano-choice]')];
  const sceneImages = [...panorama.querySelectorAll('[data-pano-image]')];
  const copy = panorama.querySelector('.pano-copy');
  const title = copy.querySelector('[data-pano-title]');
  const titleLines = [...title.children];
  const kicker = copy.querySelector('[data-pano-label]');
  const summary = copy.querySelector('[data-pano-summary]');
  const action = copy.querySelector('[data-pano-link]');
  const caption = panorama.querySelector('[data-pano-caption]');
  const beam = panorama.querySelector('.pano-beam');
  const play = panorama.querySelector('[data-pano-play]');
  const project = siteContent.news.find(article => article.id === 'suture-production-project-groundbreaking');
  const scenes = {
    company: {
      label: '杭州爱普医疗器械股份有限公司',
      title: ['扎根富阳', '专注医疗制造'],
      summary: '了解杭州爱普的企业沿革、产品方向和制造资料。',
      link: '#about',
      action: '了解企业',
      caption: '医疗器械制造 · 场景示意',
    },
    product: {
      label: '杭州爱普医疗器械股份有限公司',
      title: ['专注医用', '缝合材料'],
      summary: '从外科缝线到医用缝合针，专注医用缝合材料的研发、生产与销售。',
      link: '#products',
      action: '浏览产品',
      caption: '医用缝合材料 · 示意图',
    },
    project: {
      label: '公司新闻 · 2026.09.11',
      title: ['医用缝合线', '建设项目开工'],
      summary: project.summary,
      link: `#news/${project.id}`,
      action: '阅读新闻',
      caption: '爱普医疗缝合线建设项目 · 开工仪式现场',
    },
  };
  const sceneDuration = 6500;
  const sceneEasing = 'cubic-bezier(.19,.76,.25,1)';
  let timer;
  let progress;
  let playing = false;
  let previewSteps = 0;
  let canStartPreview = !motionReduced.matches;
  let sceneIndex = 0;
  let sceneAnimation = [];
  let stageAnimation = [];
  let touchStart;

  function clearSceneAnimation() {
    sceneAnimation.forEach(animation => animation.cancel());
    sceneImages.forEach(image => image.classList.remove('was-current'));
    sceneAnimation = [];
  }

  function showScene(index) {
    if (index === sceneIndex) return;
    const lastIndex = sceneIndex;
    const before = sceneImages[lastIndex];
    const incoming = sceneImages[index];
    const movingForward = index > lastIndex;
    panorama.removeAttribute('data-intro');
    clearSceneAnimation();
    sceneIndex = index;
    const name = sceneButtons[index].dataset.panoChoice;
    const scene = scenes[name];
    panorama.dataset.scene = name;
    kicker.textContent = scene.label;
    titleLines.forEach((line, position) => { line.textContent = scene.title[position]; });
    summary.textContent = scene.summary;
    action.href = scene.link;
    action.textContent = scene.action;
    caption.textContent = scene.caption;
    sceneButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.panoChoice === name)));
    before.classList.remove('is-current');
    incoming.classList.add('is-current');
    if (motionReduced.matches || typeof copy.animate !== 'function') return;

    before.classList.add('was-current');
    const leadingEdge = movingForward ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
    const reveal = incoming.animate([
      { clipPath: leadingEdge },
      { clipPath: 'inset(0 0 0 0)' },
    ], { duration: 850, easing: sceneEasing });
    reveal.onfinish = () => before.classList.remove('was-current');
    const camera = incoming.animate([
      { transform: 'scale(1.11)' },
      { transform: 'scale(1)' },
    ], { duration: 2200, easing: sceneEasing });
    const [start, middle, end] = movingForward ? [750, 500, -30] : [-30, 218, 750];
    const sweep = beam.animate([
      { transform: `translateX(${start}%) skewX(-16deg)`, opacity: 0 },
      { transform: `translateX(${middle}%) skewX(-16deg)`, opacity: .72, offset: .34 },
      { transform: `translateX(${end}%) skewX(-16deg)`, opacity: 0 },
    ], { duration: 870, easing: sceneEasing });
    sceneAnimation = [
      reveal, camera, sweep,
      ...[kicker, ...titleLines, summary, action].map((child, position) => child.animate([
        { opacity: .62, transform: 'translateY(24px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 690, delay: position * 45, fill: 'backwards', easing: sceneEasing })),
    ];
  }

  function queueAdvance() {
    if (!motionReduced.matches && typeof play.animate === 'function') {
      progress = sceneButtons[sceneIndex].querySelector('.pano-meter').animate([
        { transform: 'scaleX(0)' },
        { transform: 'scaleX(1)' },
      ], { duration: sceneDuration, fill: 'forwards' });
    }
    timer = window.setTimeout(() => {
      progress?.cancel();
      showScene(adjacentScene(sceneIndex, 1));
      if (previewSteps > 0 && --previewSteps === 0) setAutoplay(false);
      else queueAdvance();
    }, sceneDuration);
  }

  function setAutoplay(enabled, initialPreview = false) {
    window.clearTimeout(timer);
    progress?.cancel();
    playing = enabled;
    previewSteps = initialPreview ? sceneButtons.length - 1 : 0;
    const label = playing ? '暂停自动轮播' : '开始自动轮播';
    panorama.toggleAttribute('data-playing', playing);
    play.setAttribute('aria-pressed', String(playing));
    play.setAttribute('aria-label', label);
    play.title = label;
    copy.setAttribute('aria-live', playing ? 'off' : 'polite');
    if (playing) queueAdvance();
  }

  function selectScene(index) {
    canStartPreview = false;
    setAutoplay(false);
    showScene(index);
  }

  function adjacentScene(index, offset) {
    return (index + offset + sceneButtons.length) % sceneButtons.length;
  }

  sceneButtons.forEach((button, index) => button.addEventListener('click', () => {
    selectScene(index);
  }));
  play.addEventListener('click', () => {
    canStartPreview = false;
    setAutoplay(!playing);
  });
  panorama.addEventListener('focusin', event => {
    if (event.target === play) return;
    canStartPreview = false;
    if (playing) setAutoplay(false);
  });
  panorama.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse' || !previewSteps) return;
    window.clearTimeout(timer);
    progress?.pause();
  });
  panorama.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse' || !previewSteps) return;
    progress?.cancel();
    queueAdvance();
  });
  const viewport = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      if (playing) setAutoplay(false);
      return;
    }
    if (entry.intersectionRatio < .4 || !canStartPreview || document.hidden) return;
    canStartPreview = false;
    setAutoplay(true, true);
  }, { threshold: [0, .4] });
  viewport.observe(panorama);
  panorama.querySelector('.pano-choices').addEventListener('keydown', event => {
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!direction || !sceneButtons.includes(event.target)) return;
    event.preventDefault();
    const index = adjacentScene(sceneButtons.indexOf(event.target), direction);
    sceneButtons[index].focus();
    selectScene(index);
  });
  panorama.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || !event.isPrimary || event.target.closest('a, button')) return;
    touchStart = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
  });
  panorama.addEventListener('pointerup', event => {
    if (event.pointerId !== touchStart?.pointer) return;
    const horizontal = event.clientX - touchStart.x;
    const vertical = event.clientY - touchStart.y;
    touchStart = undefined;
    if (Math.abs(horizontal) < 60 || Math.abs(horizontal) < Math.abs(vertical) * 1.25) return;
    selectScene(adjacentScene(sceneIndex, horizontal < 0 ? 1 : -1));
  });
  panorama.addEventListener('pointercancel', () => { touchStart = undefined; });
  window.addEventListener('hashchange', () => {
    if (document.querySelector('#home-view').hidden) setAutoplay(false);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) setAutoplay(false);
  });
  motionReduced.addEventListener('change', () => {
    if (!motionReduced.matches) return;
    canStartPreview = false;
    setAutoplay(false);
    clearSceneAnimation();
    stageAnimation.forEach(animation => animation.cancel());
  });

  const menuItems = [...document.querySelectorAll('[data-stage-product]')];
  const stage = document.querySelector('#stage-feature');
  const media = stage.querySelector('img');
  const productTitle = stage.querySelector('h3');
  const productEnglish = stage.querySelector('.stage-english');
  const productSummary = stage.querySelector('[data-stage-summary]');
  const productLink = stage.querySelector('a');
  const assets = document.body.dataset.assets;
  menuItems.forEach(button => button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    const product = products.find(item => item.id === button.dataset.stageProduct);
    menuItems.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    media.src = assets + product.image.split('/').pop();
    media.alt = product.alt;
    productEnglish.textContent = product.english;
    productTitle.textContent = product.name;
    productSummary.textContent = product.summary;
    productLink.href = `#product/${product.id}`;
    stageAnimation.forEach(animation => animation.cancel());
    if (!motionReduced.matches && typeof stage.animate === 'function') {
      stageAnimation = [
        media.animate([
          { clipPath: 'inset(0 22% 0 0)', transform: 'scale(1.065)', opacity: .6 },
          { clipPath: 'inset(0 0 0 0)', transform: 'scale(1)', opacity: 1 },
        ], { duration: 740, easing: sceneEasing }),
        ...[...stage.querySelector('.stage-description').children].map((child, index) => child.animate([
          { opacity: .62, transform: 'translateX(15px)' },
          { opacity: 1, transform: 'translateX(0)' },
        ], { duration: 590, delay: index * 55, fill: 'backwards', easing: sceneEasing })),
      ];
    }
  }));

  const recentNews = document.querySelector('[data-news-briefs]');
  recentNews.replaceChildren(...siteContent.news.filter(article => article.id !== project.id).slice(0, 3).map(article => {
    const link = document.createElement('a');
    const metadata = document.createElement('p');
    const date = document.createElement('time');
    const category = document.createElement('span');
    const title = document.createElement('h3');
    link.href = `#news/${article.id}`;
    metadata.className = 'news-meta';
    date.dateTime = article.date;
    date.textContent = article.date.replaceAll('-', '.');
    category.textContent = article.category;
    title.textContent = article.title;
    metadata.append(category, date);
    link.append(metadata, title);
    return link;
  }));
})();
