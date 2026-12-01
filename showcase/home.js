(() => {
  const stage = document.querySelector('.showcase-stage');
  const productIds = {
    knotless: { id: 'pdo-knotless', model: 'PDO', name: '免打结线' },
    absorbable: { id: 'pga', model: 'PGA', name: '可吸收缝线' },
    cardiovascular: { id: 'cardiovascular', model: 'PP', name: '心外科缝线' },
    needled: { id: 'polypropylene', model: 'PP', name: '带线缝合针' },
  };
  const options = [...stage.querySelectorAll('[data-product-option]')];
  const photos = [...stage.querySelectorAll('[data-product-photo]')];
  const copy = stage.querySelector('.stage-copy');
  const model = stage.querySelector('#stage-model');
  const title = stage.querySelector('#stage-title');
  const description = stage.querySelector('#stage-description');
  const detail = stage.querySelector('#stage-detail');
  const status = stage.querySelector('#stage-status');
  const figure = stage.querySelector('[data-stage-swipe]');
  let selected = 0;
  let swipeStart;

  function selectProduct(index) {
    if (index === selected) return;
    const key = options[index].dataset.productOption;
    const feature = productIds[key];
    const product = window.AIPU_CATALOG.find(item => item.id === feature.id);
    selected = index;
    stage.dataset.theme = key;
    model.textContent = feature.model;
    title.textContent = feature.name;
    description.textContent = product.summary;
    detail.href = `#product/${product.id}`;
    status.textContent = product.name;
    options.forEach((option, optionIndex) => {
      option.setAttribute('aria-pressed', String(optionIndex === index));
    });
    photos.forEach(photo => {
      const isCurrent = photo.dataset.productPhoto === key;
      photo.classList.toggle('is-current', isCurrent);
      photo.setAttribute('aria-hidden', String(!isCurrent));
    });
    copy.classList.remove('stage-copy-change');
    void copy.offsetWidth;
    copy.classList.add('stage-copy-change');
  }

  function nextIndex(direction) {
    return (selected + direction + options.length) % options.length;
  }

  options.forEach((option, index) => {
    option.addEventListener('click', () => selectProduct(index));
    option.addEventListener('keydown', event => {
      const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!direction) return;
      event.preventDefault();
      const next = (index + direction + options.length) % options.length;
      selectProduct(next);
      options[next].focus();
    });
  });

  figure.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  figure.addEventListener('pointerup', event => {
    if (event.pointerId !== swipeStart?.id) return;
    const x = event.clientX - swipeStart.x;
    const y = event.clientY - swipeStart.y;
    swipeStart = undefined;
    if (Math.abs(x) >= 55 && Math.abs(x) > Math.abs(y) * 1.2) {
      selectProduct(nextIndex(x < 0 ? 1 : -1));
    }
  });
  figure.addEventListener('pointercancel', () => { swipeStart = undefined; });
})();
