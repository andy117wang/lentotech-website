(() => {
  if (window.__ltQuoteReady) return;
  window.__ltQuoteReady = true;
  if (/^\/(?:zh\/)?supplier-partners(?:\.html)?\/?$/.test(location.pathname||'')) return;
  const labels = {
    en: ['Add to inquiry','Selected','Review inquiry','Clear','Requested products','Prepare email','Select up to 10 products'],
    zh: ['加入询价','已选择','核对询价','清空','询价产品','准备邮件','最多选择 10 个产品'],
    ja: ['問い合わせに追加','選択済み','内容を確認','クリア','対象製品','メールを作成','最大10製品まで選択'],
    es: ['Añadir a consulta','Seleccionado','Revisar consulta','Borrar','Productos solicitados','Preparar correo','Máximo 10 productos'],
    pt: ['Adicionar à consulta','Selecionado','Rever consulta','Limpar','Produtos solicitados','Preparar e-mail','Até 10 produtos']
  };
  const words = () => labels[document.documentElement.lang.split('-')[0]] || labels.en;
  const storageKey = 'lentotech:inquiry-selection-v2';
  const readStore = () => {
    const map = new Map();
    try {
      const items = JSON.parse(sessionStorage.getItem(storageKey));
      if (Array.isArray(items)) for (const pair of items.slice(0,10)) {
        if (Array.isArray(pair) && typeof pair[0] === 'string' && /^(?:cas:[0-9-]+|[/](?:catalog-|product-|products[/]|material-|sourcing[/]))/.test(pair[0]) && typeof pair[1] === 'string' && pair[1].length <= 200) map.set(pair[0], pair[1]);
      }
    } catch {}
    return map;
  };
  const syncHeaderCount = (n, map) => {
    const zh = document.documentElement.lang.startsWith('zh');
    const base = zh ? '/zh/contact' : '/contact';
    let href = base;
    if (n > 0 && map?.size) {
      const p = new URLSearchParams();
      for (const v of map.values()) p.append('item', v);
      href = base + '?' + p;
    }
    const qLink = document.querySelector('.editorial-quote');
    if (qLink) { qLink.textContent = n > 0 ? (zh ? `询价 (${n})` : `Inquiry (${n})`) : (zh ? '提交询价' : 'Request quote'); qLink.setAttribute('href', href); }
    const mLink = document.querySelector('.mobile-inquiry-link');
    if (mLink) { mLink.textContent = n > 0 ? (zh ? `询价 (${n})` : `Inquiry (${n})`) : (zh ? '提交询价' : 'Request quote'); mLink.setAttribute('href', href); }
  };
  const grid = document.querySelector('.catalog-grid,[data-buyer-list]');
  const detailAdd = document.querySelector('[data-detail-add]');
  if (grid || detailAdd) {
    const chosen = new Map();
    function save() {
      try { sessionStorage.setItem(storageKey, JSON.stringify([...chosen.entries()].slice(0,10))); } catch {}
    }
    function restore() {
      chosen.clear();
      for (const [k,v] of readStore()) chosen.set(k,v);
      render();
    }
    const bar = document.createElement('div');
    bar.className = 'quote-bar';
    bar.innerHTML = '<span role="status"></span><button type="button"></button><a></a>';
    if (grid) grid.before(bar); else document.body.append(bar);
    const [status, clear, review] = bar.children;
    const entries = [];
    function render() {
      const [add, selected, next, reset, , , limit] = words();
      for (const {button, card, path} of entries) {
        const active = chosen.has(path);
        button.textContent = active ? '✓ ' + selected : '+ ' + add;
        button.setAttribute('aria-pressed', String(active));
        button.disabled = !active && chosen.size >= 10;
        card.classList.toggle('is-chosen', active);
      }
      if (detailAdd) {
        const key = detailAdd.dataset.addKey || '';
        const active = chosen.has(key);
        detailAdd.textContent = active ? '✓ ' + selected : '+ ' + add;
        detailAdd.setAttribute('aria-pressed', String(active));
        detailAdd.disabled = !active && chosen.size >= 10;
      }
      bar.hidden = !chosen.size;
      status.textContent = chosen.size === 10 ? limit : selected + ' · ' + chosen.size + ' / 10';
      clear.textContent = reset;
      const compact = typeof window.matchMedia === 'function' && window.matchMedia('(max-width:520px)').matches;
      review.textContent = (compact ? (document.documentElement.lang.startsWith('zh') ? '核对' : 'Review') : next) + ' →';
      review.setAttribute('aria-label', next);
      const params = new URLSearchParams();
      for (const value of chosen.values()) params.append('item', value);
      review.href = (document.documentElement.lang.startsWith('zh')?'/zh/contact?':'/contact?') + params;
      syncHeaderCount(chosen.size, chosen);
    }
    if (grid) for (const card of grid.querySelectorAll('.catalog-card,.featured-molecule')) {
      const name = card.querySelector('h2 a,h3 a')?.textContent.trim();
      const actions = card.querySelector('.card-actions,.molecule-bottom');
      if (!name || !actions || card.dataset.stage==='R&D') continue;
      const code = new URL(actions.querySelector('.inquire,.card-quote').href).searchParams.get('trade_code');
      const value = [name, card.querySelector('.cas,.cas-tag')?.textContent.trim(), code].filter(Boolean).join(' · ');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'quote-add';
      button.addEventListener('click', () => {
        if (chosen.has(path)) chosen.delete(path);
        else if (chosen.size < 10) chosen.set(path, value);
        save();
        render();
      });
      const u=new URL(card.querySelector('h2 a,h3 a').href),cas=card.querySelector('.cas,.cas-tag')?.textContent.match(/\d{2,7}-\d{2}-\d/)?.[0];const path=cas?'cas:'+cas:u.pathname+u.hash;
      entries.push({card, button, path, value});
      actions.append(button);
    }
    if (detailAdd) {
      detailAdd.addEventListener('click', () => {
        const key = detailAdd.dataset.addKey || '', value = detailAdd.dataset.addVal || '';
        if (!key || !value) return;
        if (chosen.has(key)) chosen.delete(key);
        else if (chosen.size < 10) chosen.set(key, value);
        save();
        render();
      });
    }
    clear.onclick = () => {
      chosen.clear();
      save();
      render();
      document.getElementById('product-search')?.focus();
    };
    document.addEventListener('lento:language', render);
    if (typeof window.matchMedia === 'function') window.matchMedia('(max-width:520px)').addEventListener?.('change', render);
    restore();
    window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
  } else {
    const st = readStore();
    syncHeaderCount(st.size, st);
  }

  const form = document.querySelector('#inquiry-form');
  if (!form) return;
  const cleanItem = item => String(item || '').replace(/[\r\n]/g, ' ').trim().slice(0, 200);
  const urlItems = new URLSearchParams(location.search).getAll('item').slice(0, 10).map(cleanItem).filter(Boolean);
  const storedMap = readStore();
  const direct = ['product','topic','source','intent'].some(key=>new URLSearchParams(location.search).has(key));
  const items = direct ? [] : urlItems.length ? urlItems : [...storedMap.values()].map(cleanItem).filter(Boolean).slice(0, 10);
  if (items.length) {
    const field = form.elements.requirement;
    const product=form.elements.product;
    let trackedProduct='';
    const selection=document.createElement('input');
    selection.type='hidden';selection.name='selectedProducts';form.append(selection);
    const marker=form.querySelector('label[for="requirement"] .req');
    function updateRequired(){
      field.required=!selection.value&&!product?.value.trim();
      if(marker)marker.hidden=!field.required;
    }
    product?.addEventListener('input',updateRequired);
    const list=document.createElement('div');list.className='selected-materials';
    const picked=[...new Set(items)];const prefix=words()[4]+'\n';let lastRemoved=null,undoTimer=null;
    const zh=document.documentElement.lang.startsWith('zh');
    const stripCode = v => v.replace(/\s*·\s*PRO-[a-f0-9]{12}$/i,'');
    function syncUrl(){
      const map = new Map();
      const saved = readStore();
      for (const v of picked) {
        const match = [...saved.entries()].find(([, val]) => cleanItem(val) === v);
        map.set(match ? match[0] : 'item:' + map.size, v);
      }
      try{const next=new URL(location.href);next.searchParams.delete('item');for(const v of picked)next.searchParams.append('item',v);history.replaceState(null,'',next);}catch{}
      syncHeaderCount(picked.length, map);
    }
    function present(){
      list.replaceChildren();
      const heading=document.createElement('strong');heading.textContent=words()[4]+(picked.length?' ('+picked.length+')':'');list.append(heading);
      for(const [i,v] of picked.entries()){
        const label=v.replace(/\s*·\s*PRO-[a-f0-9]{12}$/i,'');
        const b=document.createElement('button');b.type='button';b.textContent=label+' ×';
        b.setAttribute('aria-label',(zh?'移除 ':'Remove ')+label);
        b.onclick=()=>{
          const removed=picked.splice(i,1)[0];
          const saved=readStore();let savedEntry=null;
          for(const [k,val] of saved){if(val.replace(/[\r\n]/g,' ').trim().slice(0,200)===removed){savedEntry=[k,val];saved.delete(k);}}
          try{sessionStorage.setItem(storageKey,JSON.stringify([...saved.entries()]));}catch{}
          lastRemoved={item:removed,index:i,savedEntry};clearTimeout(undoTimer);
          undoTimer=setTimeout(()=>{lastRemoved=null;present()},6000);
          syncUrl();present();
        };
        list.append(b);
      }
      if(lastRemoved){
        const u=document.createElement('div');u.className='lt-undo';u.setAttribute('role','status');
        const msg=document.createElement('span');msg.textContent=(zh?'已移除：':'Removed: ')+lastRemoved.item.replace(/\s*·\s*PRO-[a-f0-9]{12}$/i,'');
        const ub=document.createElement('button');ub.type='button';ub.textContent=zh?'撤销':'Undo';
        ub.onclick=()=>{
          picked.splice(Math.min(lastRemoved.index,picked.length),0,lastRemoved.item);
          if(lastRemoved.savedEntry){const s=readStore();s.set(lastRemoved.savedEntry[0],lastRemoved.savedEntry[1]);try{sessionStorage.setItem(storageKey,JSON.stringify([...s.entries()].slice(0,10)));}catch{}}
          lastRemoved=null;clearTimeout(undoTimer);syncUrl();present();
        };
        u.append(msg,ub);list.append(u);
      }
      // Only manage what we filled. A buyer can enter a separate specification.
      if(product&&product.value===trackedProduct){
        trackedProduct=picked.length===1?stripCode(picked[0]).slice(0,180):'';
        product.value=trackedProduct;
        product.dispatchEvent(new Event('input',{bubbles:true}));
      }
      selection.value=picked.length>1?prefix+picked.join('\n'):'';
      list.hidden=!picked.length&&!lastRemoved;
      updateRequired();
    }
    form.prepend(list);present();form.addEventListener("reset",()=>{picked.length=0;lastRemoved=null;clearTimeout(undoTimer);queueMicrotask(()=>{trackedProduct="";syncUrl();present()})});
  }
  const docs = form.elements.documents;
  if (new URLSearchParams(location.search).get('intent') === 'documents') {
    const group = docs.closest('details');
    if (group) group.open = true;
    const qs=new URLSearchParams(location.search);
    const requested=(qs.get('docs')||(qs.get('intent')==='documents'?'COA':'')).split(',').map(s=>s.trim().toUpperCase());
    if(!docs.value)docs.value=['COA','GMP','DMF','CEP'].filter(key=>requested.includes(key)).join(', ');
    const field = form.elements.requirement;
    const docEn='Please confirm which quality and regulatory documents are available for this product.',docZh='请确认该产品可提供哪些质量和注册资料。';
    if (!field.value || field.value===docEn || field.value===docZh) {
      field.value = ((location.pathname||'').startsWith('/zh/') || document.documentElement.lang.startsWith('zh')) ? docZh : docEn;
      field.dispatchEvent(new Event('input', {bubbles:true}));
    }
  }
  if (items.length) form.addEventListener('reset', () => {
    try { sessionStorage.removeItem('lentotech:inquiry-paths'); sessionStorage.removeItem('lentotech:inquiry-selection-v2'); } catch {}
  });
  const options = document.createElement('div');
  options.className = 'quote-docs';
  docs.after(options);
  const values = () => docs.value.split(/[,;，；]/).map(s => s.trim()).filter(Boolean);
  function sync() {
    for (const button of options.children) {
      const active = values().some(v => v.toUpperCase() === button.value);
      button.setAttribute('aria-pressed', String(active));
      button.textContent = (active ? '✓ ' : '+ ') + button.value;
      button.disabled = !active && [...values(), button.value].join(', ').length > docs.maxLength;
    }
  }
  for (const value of ['COA', 'GMP', 'DMF', 'CEP']) {
    const button = document.createElement('button');
    button.type = 'button';
    button.value = value;
    button.onclick = () => {
      const current = values();
      const rest = current.filter(v => v.toUpperCase() !== value);
      docs.value = (rest.length === current.length ? [...current, value] : rest).join(', ');
      docs.dispatchEvent(new Event('input', {bubbles:true}));
    };
    options.append(button);
  }
  docs.addEventListener('input', sync);
  form.addEventListener('reset', () => queueMicrotask(sync));
  window.addEventListener('pageshow', sync);
  sync();
})();
