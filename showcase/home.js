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
  const model = stage.querySelector('#stage-model');
  const title = stage.querySelector('#stage-title');
  const description = stage.querySelector('#stage-description');
  const detail = stage.querySelector('#stage-detail');
  const status = stage.querySelector('#stage-status');
  const figure = stage.querySelector('[data-stage-swipe]');
  const halo = stage.querySelector('.stage-halo');
  const glint = stage.querySelector('.stage-glint');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const desktopPointer = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const easing = 'cubic-bezier(.2,.78,.22,1)';
  let transitions = [];
  let selected = 0;
  let swipe;

  function clearTransitions() {
    transitions.forEach(animation => animation.cancel());
    transitions = [];
    photos.forEach(photo => photo.classList.remove('is-departing'));
  }

  function play(element, keyframes, duration, delay = 0) {
    const animation = element.animate(keyframes, { duration, delay, easing, fill: 'backwards' });
    transitions.push(animation);
    return animation;
  }

  function animateSwitch(incoming, outgoing, from, direction, drag) {
    const travel = Math.min(110, figure.clientWidth * .22) * direction;
    outgoing.classList.add('is-departing');
    play(outgoing, [
      from,
      { transform: `translate3d(${-travel}px, 18px, 0) rotate(${-direction * 7}deg) scale(.84)`, opacity: 0 },
    ], 430).onfinish = () => outgoing.classList.remove('is-departing');
    play(incoming, [
      { opacity: .14, transform: `translate3d(${travel - drag}px, 29px, 0) rotate(${direction * 8}deg) scale(.83)` },
      { opacity: 1, transform: `translate3d(${-direction * 4}px, -4px, 0) rotate(${-direction * .6}deg) scale(1.025)`, offset: .72 },
      { opacity: 1, transform: 'none' },
    ], 670);
    play(halo, [{ scale: .87, rotate: `${direction * 15}deg` }, { scale: 1, rotate: '0deg' }], 710);
    play(glint, [
      { opacity: 0, translate: `${direction * -26}% 0` },
      { opacity: .73, offset: .42 },
      { opacity: 0, translate: `${direction * 26}% 0` },
    ], 670, 30);
    [model, title, description].forEach((element, position) => {
      play(element, [
        { opacity: .54, transform: `translate3d(${direction * 19}px, 12px, 0)` },
        { opacity: 1, transform: 'none' },
      ], 520, position * 55);
    });
  }

  function selectProduct(index, direction = Math.sign(index - selected), drag = 0) {
    if (index === selected) return;
    const outgoing = photos[selected];
    const canAnimate = motion.matches && typeof outgoing.animate === 'function';
    const currentStyle = canAnimate ? getComputedStyle(outgoing) : null;
    const from = currentStyle && { opacity: currentStyle.opacity, transform: currentStyle.transform };
    clearTransitions();
    stage.classList.remove('is-opening');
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
    if (canAnimate) animateSwitch(photos[index], outgoing, from, direction, drag);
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
      selectProduct(next, direction);
      options[next].focus();
    });
  });

  function releaseDrag() {
    swipe = undefined;
    figure.classList.remove('is-dragging');
    figure.style.removeProperty('--stage-drag');
  }

  function releaseTilt() {
    figure.classList.remove('is-tracking');
    figure.style.removeProperty('--stage-tilt-x');
    figure.style.removeProperty('--stage-tilt-y');
  }

  figure.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    swipe = { id: event.pointerId, x: event.clientX, y: event.clientY, offset: 0 };
  });
  figure.addEventListener('pointermove', event => {
    if (!motion.matches) return;
    if (event.pointerId === swipe?.id) {
      const x = event.clientX - swipe.x;
      const y = event.clientY - swipe.y;
      if (Math.abs(x) <= Math.max(7, Math.abs(y))) return;
      swipe.offset = Math.max(-112, Math.min(112, x * .65));
      figure.classList.add('is-dragging');
      figure.style.setProperty('--stage-drag', `${swipe.offset}px`);
    } else if (event.pointerType === 'mouse' && desktopPointer.matches) {
      const { left, top, width, height } = figure.getBoundingClientRect();
      figure.classList.add('is-tracking');
      figure.style.setProperty('--stage-tilt-x', `${(0.5 - (event.clientY - top) / height) * 10}deg`);
      figure.style.setProperty('--stage-tilt-y', `${((event.clientX - left) / width - 0.5) * 14}deg`);
    }
  }, { passive: true });
  figure.addEventListener('pointerup', event => {
    if (event.pointerId !== swipe?.id) return;
    const x = event.clientX - swipe.x;
    const y = event.clientY - swipe.y;
    const drag = swipe.offset;
    releaseDrag();
    if (Math.abs(x) >= 55 && Math.abs(x) > Math.abs(y) * 1.2) {
      const direction = x < 0 ? 1 : -1;
      selectProduct(nextIndex(direction), direction, drag);
    }
  });
  figure.addEventListener('pointercancel', releaseDrag);
  figure.addEventListener('pointerleave', releaseTilt);
  stage.addEventListener('animationend', event => {
    if (event.animationName === 'stage-orbit') stage.classList.remove('is-opening');
  });
  motion.addEventListener('change', () => {
    if (motion.matches) return;
    stage.classList.remove('is-opening');
    clearTransitions();
    if (swipe) swipe.offset = 0;
    figure.classList.remove('is-dragging');
    figure.style.removeProperty('--stage-drag');
    releaseTilt();
  });
  if (!motion.matches) stage.classList.remove('is-opening');
})();
