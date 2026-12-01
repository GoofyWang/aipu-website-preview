const catalog = window.AIPU_CATALOG;
const content = window.AIPU_CONTENT;
const categories = {
  all: '全部产品',
  knotless: 'PDO 免打结线',
  absorbable: '可吸收缝线',
  cardiovascular: '心外系列',
  needles: '医用缝合针',
  needled: '带线缝合针',
  'non-absorbable': '非吸收缝线',
  specialty: '特殊缝线',
  aesthetics: '其他系列',
};
const pageNames = {
  home: '首页',
  products: '产品中心',
  about: '关于爱普',
  news: '新闻动态',
  cases: '客户案例',
  contact: '联系我们',
};
const referenceRoot = 'http://www.hzapu.com/';
const home = document.querySelector('#home-view');
const routeView = document.querySelector('#route-view');
const main = document.querySelector('#main');
const nav = document.querySelector('#main-nav');
const menu = document.querySelector('.menu-toggle');
const headerSearch = document.querySelector('.header-search');
const assetDirectory = document.body.dataset.assets || './assets/';
const designName = document.body.dataset.designName;

function escapeHtml(value = '') {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, character => entities[character]);
}

function categoryLabel(key) {
  return Object.hasOwn(categories, key) ? categories[key] : categories.all;
}

function productImage(product) {
  if (product.image) {
    const image = product.image.replace(/^\.\/assets\//, assetDirectory);
    return `<div class="product-image"><img src="${escapeHtml(image)}" alt="${escapeHtml(product.alt)}" loading="lazy" decoding="async" width="586" height="438"></div>`;
  }
  return `<div class="product-image is-placeholder" aria-hidden="true"><span>${categoryLabel(product.category)}</span></div>`;
}

function productCard(product) {
  return `<a class="product-card" href="#product/${escapeHtml(product.id)}">
    ${productImage(product)}
    <div class="product-card-copy">
      <span class="chip">${categoryLabel(product.category)}</span>
      <h3>${escapeHtml(product.name)}</h3>
      <p>${escapeHtml(product.summary)}</p>
      <span class="text-link" aria-hidden="true">查看详情</span>
    </div>
  </a>`;
}

function mountExplorer(target, initial = {}, preview = false) {
  const state = {
    category: Object.hasOwn(categories, initial.category) ? initial.category : 'all',
    query: (initial.query || '').slice(0, 100),
  };
  const key = preview ? 'home' : 'catalog';
  target.innerHTML = `<div class="explorer-controls">
    <div class="filter-bar desktop-filter" role="group" aria-label="产品分类">
      ${Object.entries(categories).map(([category, label]) =>
        `<button type="button" class="filter-pill" data-category="${category}" aria-pressed="false">${label}</button>`
      ).join('')}
    </div>
    <div class="mobile-filter"><label>产品分类
      <span class="select-wrap"><select>
        ${Object.entries(categories).map(([category, label]) => `<option value="${category}">${label}</option>`).join('')}
      </select></span>
    </label></div>
    <div class="explorer-primary">
      <p class="result-count" role="status"></p>
      <div class="catalog-search" role="search" aria-label="产品搜索">
        <span class="search-icon" aria-hidden="true"></span>
        <label class="visually-hidden" for="${key}-search">搜索产品名称、材质或关键词</label>
        <input type="search" id="${key}-search" maxlength="100" placeholder="搜索产品或材质，如 PGA" autocomplete="off">
      </div>
    </div>
  </div>
  <div class="product-grid"></div>`;

  const filters = [...target.querySelectorAll('[data-category]')];
  const select = target.querySelector('select');
  const search = target.querySelector('input');
  const count = target.querySelector('.result-count');
  const grid = target.querySelector('.product-grid');
  search.value = state.query;

  function updateResults() {
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === state.category)));
    select.value = state.category;
    const query = state.query.normalize('NFKC').trim().toLowerCase();
    const terms = query.split(/\s+/).filter(Boolean);
    const matching = catalog.filter(product => {
      const text = [
        product.name, product.english, product.material, product.summary, product.description, categoryLabel(product.category),
      ].join(' ').normalize('NFKC').toLowerCase();
      return (state.category === 'all' || product.category === state.category)
        && terms.every(term => text.includes(term));
    });
    const shown = preview ? matching.slice(0, 3) : matching;
    const searchParams = new URLSearchParams();
    if (state.category !== 'all') searchParams.set('category', state.category);
    if (state.query.trim()) searchParams.set('q', state.query.trim());
    const queryString = searchParams.toString();
    const resultsUrl = `#products${queryString ? `?${queryString}` : ''}`;

    count.textContent = preview && shown.length < matching.length
      ? `展示 ${shown.length} 款 · 共 ${matching.length} 款`
      : `共 ${matching.length} 款产品`;
    grid.innerHTML = shown.length ? shown.map(productCard).join('') : `<div class="empty-state">
      <strong>未找到匹配产品</strong><p>可更换关键词，或查看其他产品分类。</p>
      <button type="button" class="button button-light" data-clear>清空筛选</button>
    </div>`;

    if (preview) {
      document.querySelector('.products-home .section-heading .text-link').setAttribute('href', resultsUrl);
    } else {
      history.replaceState(null, '', resultsUrl);
    }
  }

  filters.forEach(button => button.addEventListener('click', () => {
    state.category = button.dataset.category;
    updateResults();
  }));
  select.addEventListener('change', () => {
    state.category = select.value;
    updateResults();
  });
  search.addEventListener('input', () => {
    state.query = search.value;
    updateResults();
  });
  grid.addEventListener('click', event => {
    if (!event.target.closest('[data-clear]')) return;
    search.value = '';
    state.query = '';
    state.category = 'all';
    updateResults();
    search.focus();
  });
  updateResults();
  return search;
}

function sourceLink(url, label = '查看原文存档') {
  return `<a class="text-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
}

function pageHead(section, title, description = '') {
  const crumbs = [`<li><a href="#home">首页</a></li>`];
  if (title !== pageNames[section] && pageNames[section]) {
    crumbs.push(`<li><a href="#${section}">${pageNames[section]}</a></li>`);
  }
  crumbs.push(`<li aria-current="page">${escapeHtml(title)}</li>`);
  return `<header class="page-head"><div class="shell">
    <nav aria-label="当前位置"><ol class="breadcrumbs">${crumbs.join('')}</ol></nav>
    <h1>${escapeHtml(title)}</h1>
    ${description ? `<p>${escapeHtml(description)}</p>` : ''}
  </div></header>`;
}

function articleCard(item, section) {
  return `<a class="article-card" href="#${section}/${escapeHtml(item.id)}">
    <div class="article-meta">${item.category ? `<span class="chip">${escapeHtml(item.category)}</span>` : ''}
      ${item.date ? `<time datetime="${escapeHtml(item.date)}">${escapeHtml(item.date.replaceAll('-', '.'))}</time>` : ''}
    </div>
    <h3>${escapeHtml(item.title)}</h3>
    <p>${escapeHtml(item.summary)}</p>
    <span class="text-link" aria-hidden="true">阅读详情</span>
  </a>`;
}

function showProduct(id) {
  const item = catalog.find(product => product.id === id);
  if (!item) return showMissing();
  const related = catalog.filter(product => product.category === item.category && product.id !== id).slice(0, 3);
  const specRows = [
    ['产品分类', categoryLabel(item.category)],
    ['主要材料', item.material],
    ['英文名称', item.english],
  ].filter(([, value]) => value);
  routeView.innerHTML = `${pageHead('products', item.name, item.summary)}
    <section class="page-body"><div class="shell">
      <div class="product-detail">
        <figure>${productImage(item)}${item.image ? '<figcaption>产品示意图</figcaption>' : ''}</figure>
        <div class="detail-copy">
          <span class="chip">${categoryLabel(item.category)}</span>
          <h2>产品资料</h2>
          <p>${escapeHtml(item.description)}</p>
          <dl class="specs">${specRows.map(([key, value]) => `<div><dt>${key}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl>
          <div class="actions">
            <a class="button button-dark" href="#contact?product=${encodeURIComponent(item.id)}">咨询产品规格</a>
            ${sourceLink(`${referenceRoot}product_details/id-${item.archiveId}.html`, '查阅原站产品资料')}
          </div>
        </div>
      </div>
      ${related.length ? `<div class="section-heading"><h2>同系列产品</h2><a class="text-link" href="#products?category=${item.category}">查看分类</a></div>
        <div class="product-grid">${related.map(productCard).join('')}</div>` : ''}
    </div></section>`;
  return item.name;
}

function showArticle(section, id) {
  const item = content[section].find(entry => entry.id === id);
  if (!item) return showMissing();
  routeView.innerHTML = `${pageHead(section, item.title, item.summary)}
    <section class="page-body"><div class="shell"><article class="story">
      ${item.date || section === 'cases' ? `<div class="article-meta">
        <span class="chip">${escapeHtml(item.category)}</span>
        ${item.date ? `<time datetime="${escapeHtml(item.date)}">${escapeHtml(item.date.replaceAll('-', '.'))}</time>` : ''}
      </div>` : ''}
      ${item.paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('')}
      ${sourceLink(item.source, section === 'about' ? '查阅来源资料' : '查看原文存档')}
    </article></div></section>`;
  return item.title;
}

function showAbout() {
  routeView.innerHTML = `${pageHead('about', pageNames.about, '了解杭州爱普医疗器械股份有限公司。')}
    <section class="page-body"><div class="shell">
      <div class="about-layout">
        <figure class="facility-figure">
          <img src="${escapeHtml(assetDirectory)}facility.webp" alt="医疗器械生产洁净车间的示意场景" width="1120" height="840">
          <figcaption>医疗器械制造 · 场景示意</figcaption>
        </figure>
        <div class="about-copy"><h2>专注医用缝合材料</h2>
          <p class="section-intro">杭州爱普医疗器械股份有限公司位于浙江杭州富阳，主要从事医用缝合针、带线缝合针及相关外科缝线的研发、生产和销售。</p>
          <p>浏览企业简介、企业文化和公开资料，了解公司的产品方向与企业沿革。</p>
          <a class="button button-dark" href="#products">浏览产品系列</a>
        </div>
      </div>
      <div class="section-heading"><h2>企业资料</h2></div>
      <div class="article-grid">${content.about.map(item => articleCard(item, 'about')).join('')}</div>
    </div></section>`;
  return pageNames.about;
}

function showNews(params) {
  const options = ['全部新闻', '公司新闻', '展会信息', '员工天地'];
  const selected = options.includes(params.get('category')) ? params.get('category') : options[0];
  const posts = content.news.filter(item => selected === options[0] || item.category === selected);
  routeView.innerHTML = `${pageHead('news', pageNames.news, '浏览爱普医疗的企业动态、展会信息和技术专题。')}
    <section class="page-body is-tinted"><div class="shell">
      <nav class="filter-bar" aria-label="新闻分类">
        ${options.map(label => `<a class="filter-pill" href="#news${label === options[0] ? '' : `?category=${encodeURIComponent(label)}`}" ${label === selected ? 'aria-current="true"' : ''}>${label}</a>`).join('')}
      </nav>
      <div class="article-grid news-grid">${posts.length ? posts.map(item => articleCard(item, 'news')).join('') : '<p class="empty-state">该栏目暂无存档文章。</p>'}</div>
    </div></section>`;
  return pageNames.news;
}

function showCases() {
  routeView.innerHTML = `${pageHead('cases', pageNames.cases, '爱普原站记录的医院资料与历史展示。')}
    <section class="page-body is-tinted"><div class="shell">
      <p class="notice">以下条目来自原站历史存档，保留当时发布的名称。</p>
      <div class="article-grid">${content.cases.map(item => articleCard(item, 'cases')).join('')}</div>
    </div></section>`;
  return pageNames.cases;
}

function showContact(params) {
  const phones = [
    ['业务一部 · 汪经理', '13858153422'],
    ['业务二部 · 何经理', '15158100874'],
    ['免打结缝线 · 廖经理', '13708008183'],
    ['心胸外科缝线 · 张经理', '13567144162'],
  ];
  const relatedProduct = catalog.find(item => item.id === params.get('product'));
  routeView.innerHTML = `${pageHead('contact', pageNames.contact, '联系对应业务团队，咨询产品资料或合作事宜。')}
    <section class="page-body"><div class="shell contact-layout">
      <div>
        <h2>杭州爱普医疗器械股份有限公司</h2>
        <address class="contact-address">浙江省杭州市富阳区春江街道山建路188号</address>
        ${sourceLink('https://uri.amap.com/search?keyword=%E6%9D%AD%E5%B7%9E%E5%AF%8C%E9%98%B3%E5%B1%B1%E5%BB%BA%E8%B7%AF188%E5%8F%B7&city=%E6%9D%AD%E5%B7%9E&src=aipu-site&coordinate=gaode&callnative=0', '查看地图')}
        <div class="contact-lines">${phones.map(([label, number]) =>
          `<a class="contact-line" href="tel:+86${number}"><span>${label}</span><span>${number}</span></a>`).join('')}</div>
        <p class="support-text">联系方式依据爱普原站公开联系页。</p>
      </div>
      <form class="inquiry-form">
        <h2>整理咨询内容</h2>
        <p>填写后可复制或下载，便于联系业务团队。内容仅在当前页面处理。</p>
        ${relatedProduct ? `<p class="notice">咨询产品 · ${escapeHtml(relatedProduct.name)}</p>` : ''}
        <label class="field">姓名<input name="name" autocomplete="name" maxlength="60" required></label>
        <div class="field-row">
          <label class="field">电话（选填）<input name="phone" type="tel" autocomplete="tel" maxlength="32"></label>
          <label class="field">邮箱（选填）<input name="email" type="email" autocomplete="email" maxlength="150"></label>
        </div>
        <label class="field">咨询内容<textarea name="message" maxlength="2000" required></textarea></label>
        <div class="actions">
          <button class="button button-dark" type="submit" value="copy">复制咨询内容</button>
          <button class="button button-light" type="submit" value="download">下载咨询单</button>
        </div>
        <p class="form-status" role="status"></p>
        <textarea class="copy-fallback" aria-label="可手动复制的咨询内容" rows="6" readonly hidden></textarea>
      </form>
    </div></section>`;

  const form = routeView.querySelector('form');
  if (relatedProduct) form.elements.message.value = `想了解${relatedProduct.name}的产品规格与资料。`;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const values = new FormData(form);
    const name = values.get('name').trim();
    const message = values.get('message').trim();
    const status = form.querySelector('.form-status');
    const fallback = form.querySelector('.copy-fallback');
    fallback.hidden = true;
    if (!name || !message) {
      status.textContent = '请填写姓名和咨询内容。';
      form.elements[name ? 'message' : 'name'].focus();
      return;
    }
    const lines = [['姓名', name], ['电话', values.get('phone').trim()], ['邮箱', values.get('email').trim()],
      ['产品', relatedProduct?.name], ['咨询内容', message]];
    const text = ['爱普医疗产品咨询', ...lines.filter(([, value]) => value).map(([label, value]) => `${label}：${value}`)].join('\n');
    if (event.submitter?.value === 'download') {
      const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = '爱普医疗-咨询单.txt';
      form.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      status.textContent = '已生成咨询单，请查看浏览器下载列表。';
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = '咨询内容已复制。';
    } catch {
      fallback.hidden = false;
      fallback.value = text;
      fallback.focus();
      fallback.select();
      status.textContent = '请复制下方已选中的内容。';
    }
  });
  return pageNames.contact;
}

function showMissing() {
  routeView.innerHTML = `${pageHead('', '页面未找到')}
    <section class="page-body"><div class="shell"><a class="button button-dark" href="#home">返回首页</a></div></section>`;
  return '页面未找到';
}

function setMenu(open) {
  nav.classList.toggle('is-open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
}

function renderRoute(initial = false) {
  const [path, query = ''] = window.location.hash.slice(1).split('?', 2);
  const [section = 'home', id, ...extra] = (path || 'home').split('/');
  const params = new URLSearchParams(query);
  const view = section === 'product' ? 'products' : section;
  const isHome = view === 'home' && !id;
  let title = pageNames.home;
  let searchInput;
  home.hidden = !isHome;
  routeView.hidden = isHome;
  if (isHome) {
    routeView.replaceChildren();
  } else if (extra.length || (id && !['product', 'about', 'news', 'cases'].includes(section))) {
    title = showMissing();
  } else {
    switch (section) {
      case 'products':
        title = pageNames.products;
        routeView.innerHTML = `${pageHead('products', title, '按系列、产品名称或材料查阅医用缝合针线。')}
          <section class="page-body is-tinted"><div class="shell" id="catalog"></div></section>`;
        searchInput = mountExplorer(routeView.querySelector('#catalog'), { category: params.get('category'), query: params.get('q') });
        break;
      case 'product':
        title = showProduct(id);
        break;
      case 'about':
        title = id ? showArticle(section, id) : showAbout();
        break;
      case 'news':
        title = id ? showArticle(section, id) : showNews(params);
        break;
      case 'cases':
        title = id ? showArticle(section, id) : showCases();
        break;
      case 'contact':
        title = showContact(params);
        break;
      default:
        title = showMissing();
    }
  }
  document.title = isHome ? `爱普医疗 · ${designName || '医用缝合材料'}` : `${title} · 爱普医疗`;
  nav.querySelectorAll('[data-nav]').forEach(link => {
    if (link.dataset.nav === view) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  setMenu(false);
  if (searchInput && params.has('search')) searchInput.focus({ preventScroll: true });
  else if (!initial) main.focus({ preventScroll: true });
  if (!initial) window.scrollTo(0, 0);
}

const slides = [
  {
    label: '杭州爱普医疗器械股份有限公司',
    title: ['专注医用', '缝合材料'],
    description: '从外科缝线到医用缝合针，专注医用缝合材料的研发、生产与销售。',
    action: '浏览产品',
    target: '#products',
    caption: '医用缝合材料 · 示意图',
  },
  {
    label: '关于爱普',
    title: ['扎根富阳', '专注医疗制造'],
    description: '了解杭州爱普的企业沿革、产品方向和制造资料。',
    action: '了解企业',
    target: '#about',
    caption: '医疗器械制造 · 场景示意',
  },
];
const slideButtons = [...document.querySelectorAll('[data-slide]')];
slideButtons.forEach((button, index) => button.addEventListener('click', () => {
  const slide = slides[index];
  const title = document.querySelector('#hero-title');
  const action = document.querySelector('#hero-action');
  document.querySelector('.hero').dataset.active = String(index);
  document.querySelector('#hero-label').textContent = slide.label;
  title.replaceChildren(slide.title[0], document.createElement('br'), slide.title[1]);
  document.querySelector('#hero-description').textContent = slide.description;
  document.querySelector('#hero-caption').textContent = slide.caption;
  action.textContent = slide.action;
  action.href = slide.target;
  slideButtons.forEach((item, slideIndex) => item.setAttribute('aria-pressed', String(slideIndex === index)));
}));

menu.addEventListener('click', () => {
  const opening = menu.getAttribute('aria-expanded') !== 'true';
  setMenu(opening);
  if (opening) nav.querySelector('a').focus();
});
nav.addEventListener('click', event => {
  if (!event.target.closest('a')) return;
  const wasOpen = menu.getAttribute('aria-expanded') === 'true';
  setMenu(false);
  if (wasOpen) menu.focus({ preventScroll: true });
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true') return;
  setMenu(false);
  menu.focus();
});
document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});
headerSearch.addEventListener('click', event => {
  if (!location.hash.startsWith('#products')) return;
  const input = routeView.querySelector('#catalog-search');
  if (!input) return;
  event.preventDefault();
  input.focus();
});
window.addEventListener('hashchange', () => renderRoute());

const homeExplorer = document.querySelector('#home-explorer');
if (homeExplorer) mountExplorer(homeExplorer, {}, true);
for (const section of ['news', 'cases']) {
  const target = document.getElementById(`home-${section}`);
  if (target) target.innerHTML = content[section].slice(0, 3).map(item => articleCard(item, section)).join('');
}
renderRoute(true);
