(() => {
  'use strict';

  // 本地直接双击打开 index.html（file://）无法 fetch JSON 时的兜底数据
  const FALLBACK_DATA = {
    updatedAt: '2026-12-27 00:30',
    announcements: [
      {
        id: 'notice-20261227-01',
        title: '关于 2027 年元旦假期服务安排的通知',
        category: '重要通知',
        date: '2026-12-27',
        pinned: true,
        author: '运营团队',
        summary: '元旦放假期间（1 月 1 日至 1 月 3 日）线上服务正常运行，人工客服响应时间略有调整。',
        content: [
          '各位用户您好：',
          '根据国家法定节假日安排，2027 年元旦放假时间为 2027 年 1 月 1 日（周五）至 1 月 3 日（周日），共 3 天。',
          '假期期间，网站及核心线上业务均保持 7×24 小时正常运行。'
        ]
      }
    ]
  };

  const state = {
    announcements: [],
    category: 'all',
    query: '',
    activeNoticeId: null,
    isComposing: false
  };

  const els = {
    lastUpdated: document.getElementById('last-updated'),
    categoryTabs: document.getElementById('category-tabs'),
    searchForm: document.getElementById('search-form'),
    searchInput: document.getElementById('search-input'),
    noticeBanner: document.getElementById('notice-banner'),
    listSummary: document.getElementById('list-summary'),
    list: document.getElementById('announcement-list'),
    emptyState: document.getElementById('empty-state'),
    resetFilterBtn: document.getElementById('reset-filter-btn'),
    currentYear: document.getElementById('current-year'),
    dialog: document.getElementById('detail-dialog'),
    dialogCategory: document.getElementById('dialog-category'),
    dialogPinned: document.getElementById('dialog-pinned'),
    dialogDate: document.getElementById('dialog-date'),
    dialogTitle: document.getElementById('dialog-title'),
    dialogAuthor: document.getElementById('dialog-author'),
    dialogBody: document.getElementById('dialog-body'),
    dialogCloseBtn: document.getElementById('dialog-close-btn'),
    copyLinkBtn: document.getElementById('copy-link-btn')
  };

  if (els.currentYear) {
    els.currentYear.textContent = String(new Date().getFullYear());
  }

  function sortAnnouncements(items) {
    return [...items].sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) {
        return a.pinned ? -1 : 1;
      }
      return String(b.date || '').localeCompare(String(a.date || ''));
    });
  }

  function getFilteredAnnouncements() {
    const keyword = state.query.trim().toLowerCase();
    return state.announcements.filter((item) => {
      const matchCategory = state.category === 'all' || item.category === state.category;
      if (!matchCategory) return false;
      if (!keyword) return true;
      const haystack = [
        item.title,
        item.summary,
        item.category,
        item.author,
        ...(Array.isArray(item.content) ? item.content : [])
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(keyword);
    });
  }

  function createTag(text, extraClass) {
    const span = document.createElement('span');
    span.className = extraClass ? `tag ${extraClass}` : 'tag';
    span.textContent = text;
    return span;
  }

  function renderList() {
    const items = getFilteredAnnouncements();
    els.list.replaceChildren();

    const filterLabel = state.category === 'all' ? '全部公告' : state.category;
    const querySuffix = state.query.trim() ? `（关键词：“${state.query.trim()}”）` : '';
    els.listSummary.textContent = `当前显示 ${items.length} 条 · ${filterLabel}${querySuffix}`;

    if (items.length === 0) {
      els.emptyState.hidden = false;
      return;
    }

    els.emptyState.hidden = true;
    const fragment = document.createDocumentFragment();

    for (const item of items) {
      const card = document.createElement('article');
      card.className = item.pinned ? 'announcement-card is-pinned' : 'announcement-card';

      const meta = document.createElement('div');
      meta.className = 'card-meta';
      if (item.pinned) {
        meta.appendChild(createTag('置顶', 'tag-pinned'));
      }
      meta.appendChild(createTag(item.category || '公告', `tag-${item.category || 'default'}`));

      const dateEl = document.createElement('time');
      dateEl.className = 'meta-date';
      dateEl.dateTime = item.date || '';
      dateEl.textContent = item.date || '';
      meta.appendChild(dateEl);

      const titleHeading = document.createElement('h2');
      titleHeading.className = 'card-title';
      const titleBtn = document.createElement('button');
      titleBtn.type = 'button';
      titleBtn.className = 'card-title-btn';
      titleBtn.textContent = item.title;
      titleBtn.addEventListener('click', () => openDetail(item));
      titleHeading.appendChild(titleBtn);

      const summary = document.createElement('p');
      summary.className = 'card-summary';
      summary.textContent = item.summary || '';

      const footer = document.createElement('div');
      footer.className = 'card-footer';

      const author = document.createElement('span');
      author.textContent = `发布方：${item.author || '官方团队'}`;

      const readMoreBtn = document.createElement('button');
      readMoreBtn.type = 'button';
      readMoreBtn.className = 'read-more-btn';
      readMoreBtn.textContent = '查看详情 →';
      readMoreBtn.addEventListener('click', () => openDetail(item));

      footer.append(author, readMoreBtn);
      card.append(meta, titleHeading, summary, footer);
      fragment.appendChild(card);
    }

    els.list.appendChild(fragment);
  }

  function openDetail(item) {
    state.activeNoticeId = item.id;

    els.dialogCategory.className = `tag tag-${item.category || 'default'}`;
    els.dialogCategory.textContent = item.category || '公告';
    els.dialogPinned.hidden = !item.pinned;
    els.dialogDate.dateTime = item.date || '';
    els.dialogDate.textContent = item.date || '';
    els.dialogTitle.textContent = item.title;
    els.dialogAuthor.textContent = `发布方：${item.author || '官方团队'}`;

    els.dialogBody.replaceChildren();
    const paragraphs = Array.isArray(item.content) && item.content.length > 0
      ? item.content
      : [item.summary || '暂无详细内容。'];

    for (const text of paragraphs) {
      const p = document.createElement('p');
      p.textContent = text;
      els.dialogBody.appendChild(p);
    }

    els.copyLinkBtn.textContent = '复制公告链接';
    if (window.location.hash !== `#${item.id}`) {
      history.replaceState(null, '', `#${item.id}`);
    }

    if (!els.dialog.open) {
      els.dialog.showModal();
    }
  }

  function clearHash() {
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    state.activeNoticeId = null;
  }

  function openFromHash() {
    const id = decodeURIComponent(window.location.hash.replace(/^#/, ''));
    if (!id) return;
    const found = state.announcements.find((item) => item.id === id);
    if (found) {
      openDetail(found);
    }
  }

  // 分类切换
  els.categoryTabs.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-category]');
    if (!btn) return;
    state.category = btn.dataset.category;

    for (const tab of els.categoryTabs.querySelectorAll('button[data-category]')) {
      const isSelected = tab === btn;
      tab.classList.toggle('is-active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
    }
    renderList();
  });

  // 搜索：兼容中文输入法（IME）选词过程，避免输入拼音时频繁抖动
  els.searchInput.addEventListener('compositionstart', () => {
    state.isComposing = true;
  });

  els.searchInput.addEventListener('compositionend', () => {
    state.isComposing = false;
    state.query = els.searchInput.value;
    renderList();
  });

  els.searchInput.addEventListener('input', () => {
    if (state.isComposing) return;
    state.query = els.searchInput.value;
    renderList();
  });

  els.searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    state.query = els.searchInput.value;
    renderList();
  });

  els.resetFilterBtn.addEventListener('click', () => {
    state.category = 'all';
    state.query = '';
    els.searchInput.value = '';
    for (const tab of els.categoryTabs.querySelectorAll('button[data-category]')) {
      const isAll = tab.dataset.category === 'all';
      tab.classList.toggle('is-active', isAll);
      tab.setAttribute('aria-selected', String(isAll));
    }
    renderList();
  });

  // 弹窗关闭与复制链接
  els.dialogCloseBtn.addEventListener('click', () => {
    els.dialog.close();
  });

  els.dialog.addEventListener('close', () => {
    clearHash();
  });

  // Fallback for browsers without <dialog closedby="any"> support (e.g. Safari)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    els.dialog.addEventListener('click', (event) => {
      if (event.target !== els.dialog) return;
      const rect = els.dialog.getBoundingClientRect();
      const isDialogContent = (
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width
      );
      if (isDialogContent) return;
      els.dialog.close();
    });
  }

  els.copyLinkBtn.addEventListener('click', async () => {
    if (!state.activeNoticeId) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}#${encodeURIComponent(state.activeNoticeId)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      els.copyLinkBtn.textContent = '已复制链接 ✓';
    } catch {
      els.copyLinkBtn.textContent = '请手动复制地址栏链接';
    }
  });

  window.addEventListener('hashchange', openFromHash);

  async function init() {
    try {
      const response = await fetch('./announcements.json', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      state.announcements = sortAnnouncements(Array.isArray(data.announcements) ? data.announcements : []);
      els.lastUpdated.textContent = data.updatedAt ? `最近更新：${data.updatedAt}` : '公告已同步';
    } catch {
      state.announcements = sortAnnouncements(FALLBACK_DATA.announcements);
      els.lastUpdated.textContent = '本地预览模式';
      els.noticeBanner.textContent = '提示：当前通过本地文件直接打开，已加载示例数据。部署到服务器或使用本地 HTTP 服务打开即可实时读取 announcements.json。';
      els.noticeBanner.hidden = false;
    }

    renderList();
    openFromHash();
  }

  init();
})();
