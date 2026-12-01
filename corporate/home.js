(() => {
  const siteContent = window.AIPU_CONTENT;
  const products = window.AIPU_CATALOG;
  const motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const panorama = document.querySelector('[data-pano]');
  const sceneButtons = [...panorama.querySelectorAll('[data-pano-choice]')];
  const sceneImages = [...panorama.querySelectorAll('[data-pano-image]')];
  const copy = panorama.querySelector('.pano-copy');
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
  let autoplay;
  let sceneIndex = 0;
  let sceneAnimation = [];

  function showScene(index) {
    if (index === sceneIndex) return;
    sceneIndex = index;
    const name = sceneButtons[index].dataset.panoChoice;
    const scene = scenes[name];
    panorama.dataset.scene = name;
    copy.querySelector('[data-pano-label]').textContent = scene.label;
    copy.querySelector('[data-pano-title]').replaceChildren(scene.title[0], document.createElement('br'), scene.title[1]);
    copy.querySelector('[data-pano-summary]').textContent = scene.summary;
    const link = copy.querySelector('[data-pano-link]');
    link.href = scene.link;
    link.textContent = scene.action;
    panorama.querySelector('[data-pano-caption]').textContent = scene.caption;
    sceneButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.panoChoice === name)));
    sceneImages.forEach(image => image.classList.toggle('is-current', image.dataset.panoImage === name));
    sceneAnimation.forEach(animation => animation.cancel());
    if (!motionReduced.matches && typeof copy.animate === 'function') {
      sceneAnimation = [...copy.children].map((child, position) => child.animate(
        [{ opacity: 0, transform: 'translateY(15px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 430, delay: position * 51, fill: 'backwards', easing: 'cubic-bezier(.22,.7,.3,1)' },
      ));
    }
  }

  function setAutoplay(playing) {
    window.clearInterval(autoplay);
    autoplay = playing ? window.setInterval(() => showScene((sceneIndex + 1) % sceneButtons.length), 7000) : undefined;
    const label = playing ? '暂停自动轮播' : '开始自动轮播';
    play.setAttribute('aria-pressed', String(playing));
    play.setAttribute('aria-label', label);
    play.title = label;
    copy.setAttribute('aria-live', playing ? 'off' : 'polite');
  }

  sceneButtons.forEach((button, index) => button.addEventListener('click', () => {
    setAutoplay(false);
    showScene(index);
  }));
  play.addEventListener('click', () => setAutoplay(autoplay === undefined));
  panorama.addEventListener('focusin', event => {
    if (event.target !== play && autoplay !== undefined) setAutoplay(false);
  });
  window.addEventListener('hashchange', () => {
    if (document.querySelector('#home-view').hidden) setAutoplay(false);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) setAutoplay(false);
  });
  motionReduced.addEventListener('change', () => {
    if (!motionReduced.matches) return;
    setAutoplay(false);
    sceneAnimation.forEach(animation => animation.cancel());
  });

  const menuItems = [...document.querySelectorAll('[data-stage-product]')];
  const stage = document.querySelector('#stage-feature');
  const media = stage.querySelector('img');
  const productTitle = stage.querySelector('h3');
  const productEnglish = stage.querySelector('.stage-english');
  const productSummary = stage.querySelector('[data-stage-summary]');
  const productLink = stage.querySelector('a');
  const assets = document.body.dataset.assets;
  let stageAnimation;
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
    stageAnimation?.cancel();
    if (!motionReduced.matches && typeof stage.animate === 'function') {
      stageAnimation = stage.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 360, easing: 'ease-out' });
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
