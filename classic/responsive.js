(() => {
  const narrow = window.matchMedia('(max-width: 1199px)');
  const nav = document.querySelector('.top .nav');
  const navList = nav?.querySelector('ul');
  const categories = [...document.querySelectorAll('.index_chose > ul > li')];
  const pausedSwipers = new WeakSet();
  const sliderGroups = [];

  if (navList) {
    const toggle = document.createElement('button');
    const icon = document.createElement('span');
    const label = document.createTextNode('菜单');
    toggle.className = 'classic-menu-toggle';
    toggle.type = 'button';
    icon.className = 'classic-menu-icon';
    icon.setAttribute('aria-hidden', 'true');
    toggle.append(icon, label);
    navList.id ||= 'classic-menu-links';
    toggle.setAttribute('aria-controls', navList.id);
    nav.setAttribute('role', 'navigation');
    nav.setAttribute('aria-label', '网站导航');
    nav.dataset.classicMenu = '';
    nav.prepend(toggle);

    function setMenu(open) {
      nav.toggleAttribute('data-menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '关闭网站导航' : '打开网站导航');
      label.data = open ? '关闭' : '菜单';
    }

    setMenu(false);
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !nav.hasAttribute('data-menu-open')) return;
      setMenu(false);
      toggle.focus();
    });
    narrow.addEventListener('change', () => setMenu(false));
  }

  const banner = document.querySelector('.index_bg');
  if (banner) {
    const copy = document.createElement('div');
    const title = document.createElement('h1');
    const line = document.createElement('p');
    copy.className = 'classic-banner-copy';
    title.textContent = '致力成为中国领先的';
    line.textContent = '专业生产医疗器械的国家高新技术企业';
    copy.append(title, line);
    banner.append(copy);
    banner.classList.add('classic-banner-has-copy');
  }

  function createSlider(anchor, elements, label) {
    if (!anchor || !elements.length) return;
    const controls = document.createElement('div');
    controls.className = 'classic-slider-controls';
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', label);
    const previous = document.createElement('button');
    const next = document.createElement('button');
    previous.type = next.type = 'button';
    previous.textContent = '上一项';
    next.textContent = '下一项';
    controls.append(previous, next);
    anchor.after(controls);

    function currentSlider() {
      return elements.find(element => element.getClientRects().length > 0);
    }

    function updateControls() {
      const element = currentSlider();
      const max = element ? element.scrollWidth - element.clientWidth : 0;
      controls.hidden = !narrow.matches || max <= 1;
      previous.disabled = !element || element.scrollLeft <= 1;
      next.disabled = !element || element.scrollLeft >= max - 1;
      elements.forEach(slider => {
        if (narrow.matches && slider === element && max > 1) slider.tabIndex = 0;
        else slider.removeAttribute('tabindex');
      });
    }

    function move(direction) {
      const element = currentSlider();
      const slides = element?.querySelectorAll('.swiper-wrapper > .swiper-slide');
      if (!slides || slides.length < 2) return;
      const step = slides[1].offsetLeft - slides[0].offsetLeft;
      if (step > 0) {
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        element.scrollBy({ left: direction * step, behavior: still ? 'instant' : 'smooth' });
      }
    }

    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    elements.forEach(element => {
      element.setAttribute('role', 'region');
      element.setAttribute('aria-label', label);
      element.addEventListener('scroll', updateControls, { passive: true });
    });
    sliderGroups.push({ elements, updateControls });
  }

  const productStrips = document.querySelector('.index_lunbo');
  if (productStrips) {
    createSlider(productStrips, [...productStrips.querySelectorAll('.swiper-container')], '浏览产品');
  }

  const cases = document.querySelector('.idnex_kehu > .swiper-container');
  if (cases) createSlider(cases, [cases], '浏览客户案例');

  function syncCategories() {
    categories.forEach(category => {
      if (narrow.matches) {
        category.setAttribute('role', 'button');
        category.tabIndex = 0;
        category.setAttribute('aria-pressed', String(category.classList.contains('active')));
      } else {
        category.removeAttribute('role');
        category.removeAttribute('tabindex');
        category.removeAttribute('aria-pressed');
      }
    });
    sliderGroups.forEach(group => group.updateControls());
  }

  categories.forEach(category => {
    category.addEventListener('click', () => requestAnimationFrame(syncCategories));
    category.addEventListener('keydown', event => {
      if (!narrow.matches || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      category.click();
    });
  });

  const tables = [...document.querySelectorAll('.product_detailsl table, .details_main table')];
  const tableWrappers = tables
    .filter(table => !table.parentElement.closest('table'))
    .map(table => {
      const wrapper = document.createElement('div');
      wrapper.className = 'classic-table-scroll';
      table.before(wrapper);
      wrapper.append(table);
      return wrapper;
    });

  function syncTable(wrapper) {
    if (narrow.matches && wrapper.scrollWidth > wrapper.clientWidth + 1) {
      wrapper.tabIndex = 0;
      wrapper.setAttribute('role', 'region');
      wrapper.setAttribute('aria-label', '规格表，可横向滚动');
    } else {
      wrapper.removeAttribute('tabindex');
      wrapper.removeAttribute('role');
      wrapper.removeAttribute('aria-label');
    }
  }

  const contactLabels = {
    realname: '姓名',
    tel: '电话',
    email: '邮箱',
    content: '留言信息',
    ycode: '验证码',
  };
  Object.entries(contactLabels).forEach(([id, label]) => {
    const field = document.querySelector(`#rental_liu #${id}`);
    if (field && !field.labels?.length && !field.hasAttribute('aria-label')) {
      field.setAttribute('aria-label', label);
    }
  });

  function applyLayout() {
    sliderGroups.forEach(({ elements }) => {
      elements.forEach(element => {
        const swiper = element.swiper;
        element.classList.toggle('swiper-no-swiping', narrow.matches);
        if (narrow.matches && swiper?.autoplaying) {
          swiper.stopAutoplay();
          pausedSwipers.add(swiper);
        } else if (!narrow.matches && swiper && pausedSwipers.has(swiper)) {
          swiper.startAutoplay();
          pausedSwipers.delete(swiper);
        }
      });
    });
    syncCategories();
    tableWrappers.forEach(syncTable);
  }

  window.addEventListener('load', applyLayout, { once: true });
  const rootResize = new ResizeObserver(() => {
    sliderGroups.forEach(group => group.updateControls());
    tableWrappers.forEach(syncTable);
  });
  rootResize.observe(document.documentElement);
  narrow.addEventListener('change', applyLayout);
  applyLayout();
})();
