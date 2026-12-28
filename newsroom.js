(() => {
  // Source-hosted images may expire or disallow embeds. Collapse the panel, never substitute.
  for(const img of document.querySelectorAll('.source-cover img')){
    const remove=()=>img.closest('.source-cover')?.remove();
    img.addEventListener('error',remove,{once:true});
    if(img.complete&&!img.naturalWidth)remove();
  }
  const box = document.querySelector('.press-search');
  if (box) {
    const input = box.querySelector('input');
    const results = document.querySelector('.press-results');
    const feed = document.querySelector('.press-feed');
    const list = results.querySelector('div');
    const index = JSON.parse(document.getElementById('press-index').textContent);
    const normalize = s => s.normalize('NFKC').toLowerCase().trim();
    const records = index.map(row => ({row, text:normalize([row[0], row[1], row[2], row[4]].join(' '))}));
    const node = (tag, text, cls) => {
      const el = document.createElement(tag);
      if (text) el.textContent = text;
      if (cls) el.className = cls;
      return el;
    };
    function search() {
      const query = normalize(input.value);
      results.hidden = !query;
      feed.hidden = Boolean(query);
      list.replaceChildren();
      if (!query) return;
      const terms = query.split(/\s+/);
      const matches = records.filter(record => terms.every(t=>record.text.includes(t)));
      results.querySelector('p').textContent = matches.length ?
        matches.length + (matches.length === 1 ? ' result' : ' results') :
        'No matches. Try a different keyword, source or date.';
      for (const {row:[title,source,date,slug]} of matches) {
        const link = node('a', '', 'press-row');
        link.href = '/' + slug;
        const info = node('span');
        info.append(node('span',[source,date].filter(Boolean).join(' · '),'press-meta'),node('strong',title));
        link.append(info);
        list.append(link);
      }
    }
    function clear(){input.value = '';search()}
    input.addEventListener('input', search);
    input.addEventListener('keydown', e => { if (e.key === 'Escape') clear() });
    results.querySelector('button').addEventListener('click', () => {clear(); input.focus()});
    document.querySelector('.press-links').addEventListener('click', clear);
    window.addEventListener('pageshow', search);
    box.hidden = false;
    search();
  }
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
      setTimeout(() => {share.textContent = 'Copy link'; feedback.textContent = ''}, 3000);
    });
  }
})();
