(() => {
  const labels = {
    en: ['Add to inquiry','Selected','Review inquiry','Clear','Requested products','Prepare email','Select up to 10 products'],
    zh: ['加入询价','已选择','核对询价','清空','询价产品','准备邮件','最多选择 10 个产品'],
    ja: ['問い合わせに追加','選択済み','内容を確認','クリア','対象製品','メールを作成','最大10製品まで選択'],
    es: ['Añadir a consulta','Seleccionado','Revisar consulta','Borrar','Productos solicitados','Preparar correo','Máximo 10 productos'],
    pt: ['Adicionar à consulta','Selecionado','Rever consulta','Limpar','Produtos solicitados','Preparar e-mail','Até 10 produtos']
  };
  const words = () => labels[document.documentElement.lang.split('-')[0]] || labels.en;
  const grid = document.querySelector('.catalog-grid,[data-buyer-list]');
  if (grid) {
    const chosen = new Map();
    const storageKey = 'lentotech:inquiry-selection-v2';
    function save() {
      try { sessionStorage.setItem(storageKey, JSON.stringify([...chosen.entries()].slice(0,10))); } catch {}
    }
    function restore() {
      try {
        const items=JSON.parse(sessionStorage.getItem(storageKey));
        if(Array.isArray(items))for(const pair of items.slice(0,10)){if(Array.isArray(pair)&&typeof pair[0]==='string'&&/^(?:cas:[0-9-]+|[/](?:catalog-|product-|products[/]|material-|sourcing[/]))/.test(pair[0])&&typeof pair[1]==='string'&&pair[1].length<=200)chosen.set(pair[0],pair[1]);}
      }catch{}
      render();
    }
    const bar = document.createElement('div');
    bar.className = 'quote-bar';
    bar.innerHTML = '<span role="status"></span><button type="button"></button><a></a>';
    grid.before(bar);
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
      bar.hidden = !chosen.size;
      status.textContent = chosen.size === 10 ? limit : selected + ' · ' + chosen.size + ' / 10';
      clear.textContent = reset;
      const compact = typeof window.matchMedia === 'function' && window.matchMedia('(max-width:520px)').matches;
      review.textContent = (compact ? (document.documentElement.lang.startsWith('zh') ? '核对' : 'Review') : next) + ' →';
      review.setAttribute('aria-label', next);
      const params = new URLSearchParams();
      for (const value of chosen.values()) params.append('item', value);
      review.href = (document.documentElement.lang.startsWith('zh')?'/zh/contact?':'/contact?') + params;
    }
    for (const card of grid.querySelectorAll('.catalog-card,.featured-molecule')) {
      const name = card.querySelector('h2 a,h3 a')?.textContent.trim();
      const actions = card.querySelector('.card-actions,.molecule-bottom');
      if (!name || !actions) continue;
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
    clear.onclick = () => {
      chosen.clear();
      save();
      render();
      document.getElementById('product-search')?.focus();
    };
    document.addEventListener('lento:language', render);
    if (typeof window.matchMedia === 'function') window.matchMedia('(max-width:520px)').addEventListener?.('change', render);
    restore();
    window.addEventListener('pageshow', event => {
      if (event.persisted) {
        chosen.clear();
        restore();
      }
    });
  }

  const form = document.querySelector('#inquiry-form');
  if (!form) return;
  const items = new URLSearchParams(location.search).getAll('item').slice(0, 10)
    .map(item => item.replace(/[\r\n]/g, ' ').trim().slice(0, 200)).filter(Boolean);
  if (items.length) {
    const field = form.elements.requirement;
    const list=document.createElement('div');list.className='selected-materials';
    const picked=[...items];const prefix=words()[4]+'\n';let old='';
    function present(){list.replaceChildren();const heading=document.createElement('strong');heading.textContent=words()[4];list.append(heading);for(const [i,v] of picked.entries()){const label=v.replace(/\s*·\s*PRO-[a-f0-9]{12}$/i,'');const b=document.createElement('button');b.type='button';b.textContent=label+' ×';b.setAttribute('aria-label',(document.documentElement.lang.startsWith('zh')?'移除 ':'Remove ')+label);b.onclick=()=>{const removed=picked.splice(i,1)[0];try{const key='lentotech:inquiry-selection-v2';const saved=JSON.parse(sessionStorage.getItem(key)||'[]');if(Array.isArray(saved))sessionStorage.setItem(key,JSON.stringify(saved.filter(pair=>!Array.isArray(pair)||String(pair[1]||'').replace(/[\r\n]/g,' ').trim().slice(0,200)!==removed)));const next=new URL(location.href);next.searchParams.delete('item');for(const v of picked)next.searchParams.append('item',v);history.replaceState(null,'',next);}catch{}present();};list.append(b);}const rest=old&&field.value.startsWith(old)?field.value.slice(old.length):field.value;old=picked.length?prefix+picked.join('\n')+'\n\n':'';field.value=old+rest;list.hidden=!picked.length;}
    form.prepend(list);present();form.addEventListener("reset",()=>{picked.length=0;queueMicrotask(()=>{old="";present()})});
  }
  const docs = form.elements.documents;
  if (new URLSearchParams(location.search).get('intent') === 'documents') {
    docs.closest('details').open = true;
    const qs=new URLSearchParams(location.search);
    const requested=(qs.get('docs')||(qs.get('intent')==='documents'?'COA':'')).split(',').map(s=>s.trim().toUpperCase());
    if(!docs.value)docs.value=['COA','GMP','DMF','CEP'].filter(key=>requested.includes(key)).join(', ');
    const field = form.elements.requirement;
    if (!field.value) field.value = document.documentElement.lang.startsWith('zh') ? '请确认该产品可提供哪些质量和注册资料。' : 'Please confirm which quality and regulatory documents are available for this product.';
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
