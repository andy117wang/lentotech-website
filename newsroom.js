(() => {
  // 1. Existing source-cover fallback on digest article pages.
  for (const img of document.querySelectorAll('.source-cover img')) {
    const remove = () => img.closest('.source-cover')?.remove();
    img.addEventListener('error', remove, { once: true });
    if (img.complete && !img.naturalWidth) remove();
  }

  // Open linked resource panels on direct visits and repeated clicks.
  const openPanel = hash => {
    const panel = document.getElementById(hash.slice(1));
    if (panel?.matches('.nr-resources > details')) panel.open = true;
  };
  for (const link of document.querySelectorAll('.nr-mast a')) {
    link.addEventListener('click', () => openPanel(link.hash));
  }
  window.addEventListener('hashchange', () => openPanel(location.hash));
  openPanel(location.hash);

  const feed = document.getElementById('lt-nr-feed');
  if (feed) {
    const cards = [...feed.querySelectorAll('.lt-nr-card')];
    const lead = document.querySelector('.nr-lead');
    const leadCard = feed.querySelector('[data-lead]');
    const notes = leadCard?.querySelector('.nr-analysis');
    const more = document.getElementById('nr-more');
    const tools = document.querySelector('.nr-tools');
    const batch = 6;
    let limit = batch;
    if (tools) tools.hidden = false;
    const empty = document.getElementById('lt-nr-empty');
    const count = document.getElementById('lt-nr-count');
    const reset = document.getElementById('lt-nr-reset');
    const searchInput = document.getElementById('lt-nr-search');
    const bodyBtns = [...document.querySelectorAll('[data-filter-body]')];
    const catBtns = [...document.querySelectorAll('[data-filter-cat]')];
    const zh = document.documentElement.lang.startsWith('zh');
    const params = new URLSearchParams(location.search);
    const state = {
      body: params.get('body') || 'all',
      cat: params.get('cat') || 'all',
      q: params.get('q') || ''
    };
    if (tools && (state.cat !== 'all' || state.body !== 'all')) tools.querySelector('details').open = true;
    if (searchInput) searchInput.value = state.q;
    const syncUrl = () => {
      const next = new URLSearchParams();
      if (state.body !== 'all') next.set('body', state.body);
      if (state.cat !== 'all') next.set('cat', state.cat);
      if (state.q.trim()) next.set('q', state.q.trim());
      const qs = next.toString();
      history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
    };
    const apply = (pushUrl = true) => {
      const q = state.q.normalize('NFKC').toLowerCase().trim();
      const terms = q ? q.split(/\s+/) : [];
      if (pushUrl) limit = batch;
      const filtered = state.body !== 'all' || state.cat !== 'all' || Boolean(q);
      if (lead) {
        lead.hidden = filtered;
        const target = filtered ? leadCard?.querySelector('h3')?.parentElement : lead.querySelector('.press-copy');
        if (notes && target && notes.parentElement !== target) {
          notes.open = false;
          target.append(notes);
        }
      }
      let shown = 0;
      for (const card of cards) {
        const okBody = state.body === 'all' || card.dataset.body === state.body;
        const okCat = state.cat === 'all' || card.dataset.cat === state.cat;
        const hay = card.dataset.search || '';
        const okQ = !terms.length || terms.every(t => hay.includes(t));
        const vis = okBody && okCat && okQ;
        card.hidden = !vis || (!filtered && (card.hasAttribute('data-lead') || shown >= limit));
        if (vis) shown++;
      }
      if (more) more.hidden = filtered || shown <= limit;
      if (empty) empty.hidden = shown > 0;
      if (count) count.textContent = filtered ? (zh ? shown+' 条结果' : shown+' results') : '';
      if (reset) reset.hidden = !filtered;
      for (const btn of bodyBtns) btn.setAttribute('aria-pressed', String(btn.dataset.filterBody === state.body));
      for (const btn of catBtns) btn.setAttribute('aria-pressed', String(btn.dataset.filterCat === state.cat));
      if (pushUrl) syncUrl();
    };
    for (const btn of bodyBtns) btn.addEventListener('click', () => { state.body = btn.dataset.filterBody; apply(); });
    for (const btn of catBtns) btn.addEventListener('click', () => { state.cat = btn.dataset.filterCat; apply(); });
    if (searchInput) {
      searchInput.addEventListener('input', () => { state.q = searchInput.value; apply(); });
      searchInput.addEventListener('keydown', e => { if (e.key === 'Escape') { state.q = searchInput.value = ''; apply(); } });
    }
    if (reset) reset.addEventListener('click', () => {
      state.body = 'all'; state.cat = 'all'; state.q = '';
      if (searchInput) searchInput.value = '';
      apply();
    });
    more?.addEventListener('click', () => {
      const next = cards[limit];
      limit += batch;
      apply(false);
      next?.querySelector('h3 a')?.focus();
    });
    apply(false);
  }

  // 4. Featured guide PDF Checklist modal dialog.
  const dlg = document.getElementById('lt-checklist-dialog');
  const openBtn = document.querySelector('[data-open-checklist]');
  if (dlg && openBtn) {
    const closeBtn = dlg.querySelector('[data-close-checklist]');
    const close = () => { if (dlg.open) dlg.close(); openBtn.focus(); };
    openBtn.addEventListener('click', () => dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''));
    if (closeBtn) closeBtn.addEventListener('click', close);
    dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
    dlg.addEventListener('cancel', () => setTimeout(() => openBtn.focus(), 0));
  }

  // 5. Legacy digest/archive search fallback (kept for older templates).
  const box = document.querySelector('.press-search');
  if (box && document.getElementById('press-index')) {
    const input = box.querySelector('input');
    const results = document.querySelector('.press-results');
    const oldFeed = document.querySelector('.press-feed');
    const list = results.querySelector('div');
    const index = JSON.parse(document.getElementById('press-index').textContent);
    const normalize = s => s.normalize('NFKC').toLowerCase().trim();
    const records = index.map(row => ({ row, text: normalize([row[0], row[1], row[2], row[4]].join(' ')) }));
    const node = (tag, text, cls) => { const el = document.createElement(tag); if (text) el.textContent = text; if (cls) el.className = cls; return el; };
    function search() {
      const query = normalize(input.value);
      results.hidden = !query;
      oldFeed.hidden = Boolean(query);
      list.replaceChildren();
      if (!query) return;
      const terms = query.split(/\s+/);
      const matches = records.filter(record => terms.every(t => record.text.includes(t)));
      results.querySelector('p').textContent = matches.length ? matches.length + (matches.length === 1 ? ' result' : ' results') : 'No matches. Try a different keyword, source or date.';
      for (const { row: [title, source, date, slug] } of matches) {
        const link = node('a', '', 'press-row'); link.href = '/' + slug;
        const info = node('span');
        info.append(node('span', [source, date].filter(Boolean).join(' · '), 'press-meta'), node('strong', title));
        link.append(info); list.append(link);
      }
    }
    const clear = () => { input.value = ''; search(); };
    input.addEventListener('input', search);
    input.addEventListener('keydown', e => { if (e.key === 'Escape') clear(); });
    results.querySelector('button').addEventListener('click', () => { clear(); input.focus(); });
    document.querySelector('.press-links')?.addEventListener('click', clear);
    window.addEventListener('pageshow', search);
    box.hidden = false;
    search();
  }

  // 6. Article copy-link control.
  const share = document.querySelector('.press-share');
  if (share && navigator.clipboard?.writeText) {
    share.hidden = false;
    share.addEventListener('click', async () => {
      const feedback = share.nextElementSibling;
      try {
        await navigator.clipboard.writeText(document.querySelector('link[rel=canonical]').href);
        share.textContent = feedback.textContent = 'Link copied';
      } catch {
        share.textContent = feedback.textContent = 'Copy from address bar';
      }
      setTimeout(() => { share.textContent = 'Copy link'; feedback.textContent = ''; }, 3000);
    });
  }
})();
