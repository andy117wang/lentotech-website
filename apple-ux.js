/* LentoTech Apple-grade interactive UX layer: Hero molecular switcher, 1-click Copy CAS, catalog visual chips, Quick-View sheet, tactile reveal. Zero dependencies; strictly preserves all existing DOM contracts. */
(()=>{
  const zh=document.documentElement.lang.startsWith('zh');
  const t=(en,cn)=>zh?cn:en;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Subtle floating toast for tactile copy / action feedback */
  let toastEl=null,toastTimer=null;
  function showToast(msg){
    if(!toastEl){
      toastEl=document.createElement('div');
      toastEl.className='lt-toast';
      toastEl.setAttribute('role','status');
      toastEl.setAttribute('aria-live','polite');
      document.body.append(toastEl);
    }
    toastEl.textContent=msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>toastEl.classList.remove('is-visible'),1800);
  }

  async function copyText(val){
    try{
      if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(val);return true}
    }catch{}
    const ta=document.createElement('textarea');
    ta.value=val;ta.style.cssText='position:fixed;opacity:0;pointer-events:none';
    document.body.append(ta);ta.select();
    let ok=false;try{ok=document.execCommand('copy')}catch{}
    ta.remove();return ok;
  }

  /* 2. Interactive Hero Molecular Switcher (on / and /zh/) */
  const heroConsole=document.querySelector('[data-hero-console]');
  if(heroConsole){
    if(window.matchMedia('(max-width: 760px)').matches) heroConsole.open=false;
    const tabs=[...heroConsole.querySelectorAll('[data-hero-mol]')];
    const img=heroConsole.querySelector('[data-hc-img]');
    const title=heroConsole.querySelector('[data-hc-title]');
    const badge=heroConsole.querySelector('[data-hc-badge]');
    const casBtn=heroConsole.querySelector('[data-hc-cas]');
    const formula=heroConsole.querySelector('[data-hc-formula]');
    const mw=heroConsole.querySelector('[data-hc-mw]');
    const viewLink=heroConsole.querySelector('[data-hc-view]');
    const quoteLink=heroConsole.querySelector('[data-hc-quote]');
    const stage=heroConsole.querySelector('.hc-visual');
    const panel=heroConsole.querySelector('#hc-panel');
    const fallback=heroConsole.querySelector('[data-hc-fallback]');
    const cache=new Map();
    function loadStructure(src){
      if(!cache.has(src))cache.set(src,new Promise(resolve=>{
        const pre=new Image();pre.decoding='async';
        const timer=setTimeout(()=>resolve(false),8000);
        const finish=ok=>{clearTimeout(timer);resolve(ok)};
        pre.onload=()=>finish(true);pre.onerror=()=>finish(false);pre.src=src;
      }));
      return cache.get(src);
    }
    // Load ahead, but never let delayed images replace the active molecule.
    tabs.forEach(b=>{if(b.dataset.svg)loadStructure(b.dataset.svg)});
    let revision=0;
    function activate(btn){
      const current=++revision,d=btn.dataset;
      tabs.forEach(b=>{b.setAttribute('aria-selected',String(b===btn));b.tabIndex=b===btn?0:-1});
      if(panel)panel.setAttribute('aria-labelledby',btn.id);
      if(title)title.textContent=d.name||'';
      if(badge)badge.textContent=d.badge||'';
      if(casBtn){casBtn.dataset.copyVal=d.cas||'';casBtn.textContent='CAS '+(d.cas||'')}
      if(formula)formula.innerHTML=String(d.formula||'').replace(/(\d+)/g,'<sub>$1</sub>');
      if(mw)mw.textContent=(d.mw||'')+' g/mol';
      if(viewLink&&d.href)viewLink.href=d.href;
      if(quoteLink&&d.quote)quoteLink.href=d.quote;
      if(!img||!d.svg)return;
      img.hidden=true;img.alt=d.name||'';
      if(fallback){fallback.hidden=false;fallback.textContent=t('Loading structure…','正在加载结构图…')}
      if(stage)stage.setAttribute('aria-busy','true');
      loadStructure(d.svg).then(ok=>{
        if(current!==revision)return;
        if(stage)stage.removeAttribute('aria-busy');
        if(ok){img.src=d.svg;img.hidden=false;if(fallback)fallback.hidden=true}
        else if(fallback){fallback.textContent=t('Structure unavailable. Refer to the material profile.','结构图暂不可用，请查看物料档案。')}
      });
    }
    tabs.forEach((btn,i)=>{
      btn.addEventListener('click',()=>activate(btn));
      btn.addEventListener('keydown',e=>{
        let next;
        if(e.key==='ArrowRight'||e.key==='ArrowLeft')next=tabs[(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length];
        if(e.key==='Home')next=tabs[0];
        if(e.key==='End')next=tabs[tabs.length-1];
        if(next){e.preventDefault();next.focus();activate(next)}
      });
    });
    if(casBtn){
      casBtn.addEventListener('click',async()=>{
        const v=casBtn.dataset.copyVal||casBtn.textContent.replace(/^CAS\s+/i,'').trim();
        if(!v)return;
        if(await copyText(v)){
          casBtn.classList.add('is-copied');
          showToast(t('Copied CAS '+v,'已复制 CAS '+v));
          setTimeout(()=>casBtn.classList.remove('is-copied'),1400);
        }
      });
    }
  }

  /* 3. Global 1-Click Copy CAS, formula & molecular weight */
  const casRe=/\b(\d{2,7}-\d{2}-\d)\b/;
  function enhanceCopyCas(root=document){
    for(const el of root.querySelectorAll('.cas, .cas-tag, .product-cas, .spec-copyable')){
      if(el.dataset.copyReady)continue;
      const isSpec=el.classList.contains('spec-copyable');
      const m=isSpec?null:el.textContent.match(casRe);
      const val=isSpec?(el.dataset.copy||el.textContent).trim():m?.[1];
      if(!val)continue;
      el.dataset.copyReady='1';
      el.classList.add('cas-copyable');
      el.setAttribute('title',t('Click to copy '+val,'点击复制 '+val));
      el.setAttribute('role','button');
      el.setAttribute('tabindex','0');
      const runCopy=async(e)=>{
        e.preventDefault();e.stopPropagation();
        if(await copyText(val)){
          el.classList.add('is-copied');
          showToast(t('Copied '+val,'已复制 '+val));
          setTimeout(()=>el.classList.remove('is-copied'),1300);
        }
      };
      el.addEventListener('click',runCopy);
      el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')runCopy(e)});
    }
  }
  enhanceCopyCas();

  /* 4. /products Flagship Interactive Workspace Enhancements (strictly non-breaking) */
  const catalogMain=document.querySelector('.catalog-main');
  if(catalogMain){
    /* 4a. Visual Specialty Filter Chips synced bidirectionally with #core-vertical */
    const verticalSelect=document.querySelector('#core-vertical');
    const filterRow=catalogMain.querySelector('.editorial-filter-row')||catalogMain.querySelector('.catalog-controls');
    if(verticalSelect&&filterRow){
      const chipBar=document.createElement('div');
      chipBar.className='lt-specialty-chips';
      chipBar.setAttribute('role','group');
      chipBar.setAttribute('aria-label',t('Filter by specialty cluster','按专业领域筛选'));
      const opts=[...verticalSelect.options];
      const chipBtns=opts.map(opt=>{
        const b=document.createElement('button');
        b.type='button';
        b.className='lt-chip';
        b.dataset.val=opt.value;
        b.textContent=zh?({'':'全部专业领域','Research':'研发档案','Fermentation APIs':'发酵与半合成','Cephalosporins':'头孢类','Quinolones':'喹诺酮类','Inhalation APIs':'吸入相关','Key Intermediates':'重点中间体','Extended Catalog':'其他原料药'}[opt.value]||opt.textContent.trim()):opt.textContent.trim();
        b.setAttribute('aria-pressed',String(opt.value===verticalSelect.value));
        b.addEventListener('click',()=>{
          verticalSelect.value=opt.value;
          verticalSelect.dispatchEvent(new Event('change',{bubbles:true}));
          syncChips();
        });
        chipBar.append(b);
        return b;
      });
      const kindSelect=document.querySelector('#product-type');
      const syncChips=()=>{const kind=kindSelect?.value||'',cards=[...catalogMain.querySelectorAll('.catalog-card')];chipBtns.forEach(b=>{const key=b.dataset.val,active=key===verticalSelect.value;b.setAttribute('aria-pressed',String(active));b.disabled=Boolean(key&&!active&&kind&&!cards.some(c=>c.dataset.kind===kind&&c.dataset.vertical===key));});};
      kindSelect?.addEventListener('change',syncChips);
      verticalSelect.addEventListener('change',syncChips);
      document.addEventListener('catalog:filters',syncChips);
      filterRow.after(chipBar);
      const originalLabel=verticalSelect.closest('label');
      if(originalLabel)originalLabel.hidden=true;
      syncChips();
    }

    /* 4b. Search input 1-click Clear button (placed outside implicit label) */
    const searchInput=document.querySelector('#product-search');
    if(searchInput&&searchInput.parentElement){
      const wrap=document.createElement('span');
      wrap.className='lt-search-wrap';
      const parentLabel=searchInput.closest('label');
      if(parentLabel&&!parentLabel.htmlFor){
        parentLabel.htmlFor=searchInput.id;
        parentLabel.classList.add('lt-search-field-label');
        parentLabel.after(wrap);
      }else{
        searchInput.before(wrap);
      }
      wrap.append(searchInput);
      const clearBtn=document.createElement('button');
      clearBtn.type='button';
      clearBtn.className='lt-search-clear';
      clearBtn.setAttribute('aria-label',t('Clear search','清除搜索'));
      clearBtn.textContent='×';
      clearBtn.hidden=!searchInput.value;
      clearBtn.addEventListener('click',()=>{
        searchInput.value='';
        clearBtn.hidden=true;
        searchInput.dispatchEvent(new Event('input',{bubbles:true}));
        searchInput.focus();
      });
      searchInput.addEventListener('input',()=>{clearBtn.hidden=!searchInput.value});
      document.addEventListener('catalog:filters',()=>{clearBtn.hidden=!searchInput.value});
      wrap.append(clearBtn);
    }

    /* 4c. Instant Frosted-Glass Quick-View Modal for all 95 catalog cards */
    const qv=document.createElement('dialog');
    qv.className='lt-quickview';
    qv.setAttribute('aria-label',t('Material quick preview','物料快速预览'));
    qv.innerHTML=`<div class="qv-card">
      <div class="qv-head">
        <span class="qv-kind" data-qv-kind></span>
        <button type="button" class="qv-close" data-qv-close aria-label="${t('Close preview','关闭预览')}">×</button>
      </div>
      <div class="qv-body">
        <div class="qv-visual" data-qv-visual></div>
        <div class="qv-info">
          <h3 data-qv-name></h3>
          <p class="qv-inn" data-qv-inn hidden></p>
          <button type="button" class="qv-cas" data-qv-cas></button>
          <p class="qv-desc" data-qv-desc></p>
          <div class="qv-badges" data-qv-badges>
            <span>${t('CoA & MOA Coordination','原厂 CoA / MOA 协调')}</span>
            <span>${t('Post-NDA Site Verification','NDA 后实地 / 视频核验')}</span>
          </div>
          <div class="qv-actions">
            <a class="button" data-qv-quote href="/contact">${t('Request quote','索取报价')}</a>
            <button type="button" class="button secondary-profile" data-qv-add>${t('+ Add to inquiry','+ 加入询价')}</button>
          </div>
          <a class="quiet-link qv-full" data-qv-detail href="/products">${t('Open full technical dossier ›','查看完整技术档案 ›')}</a>
        </div>
      </div>
    </div>`;
    document.body.append(qv);
    let activeCard=null,lastTrigger=null;
    qv.addEventListener('close',()=>{lastTrigger?.focus?.();lastTrigger=null});
    const qvKind=qv.querySelector('[data-qv-kind]'),qvVisual=qv.querySelector('[data-qv-visual]'),qvName=qv.querySelector('[data-qv-name]'),qvInn=qv.querySelector('[data-qv-inn]'),qvCas=qv.querySelector('[data-qv-cas]'),qvDesc=qv.querySelector('[data-qv-desc]'),qvQuote=qv.querySelector('[data-qv-quote]'),qvAdd=qv.querySelector('[data-qv-add]'),qvDetail=qv.querySelector('[data-qv-detail]');

    const syncQvAdd=()=>{
      const realAdd=activeCard?.querySelector('.quote-add');
      if(!realAdd){qvAdd.hidden=true;return}
      qvAdd.hidden=false;
      const pressed=realAdd.getAttribute('aria-pressed')==='true';
      qvAdd.disabled=realAdd.disabled;
      qvAdd.setAttribute('aria-pressed',String(pressed));
      qvAdd.textContent=realAdd.textContent;
      qvAdd.classList.toggle('is-selected',pressed);
    };

    qvAdd.addEventListener('click',()=>{
      const realAdd=activeCard?.querySelector('.quote-add');
      if(realAdd&&!realAdd.disabled){realAdd.click();syncQvAdd()}
    });
    qvCas.addEventListener('click',async()=>{
      const v=qvCas.dataset.copyVal;
      if(v&&await copyText(v)){
        qvCas.classList.add('is-copied');
        showToast(t('Copied CAS '+v,'已复制 CAS '+v));
        setTimeout(()=>qvCas.classList.remove('is-copied'),1300);
      }
    });
    qv.querySelector('[data-qv-close]').addEventListener('click',()=>qv.close());
    qv.addEventListener('click',e=>{if(e.target===qv)qv.close()});

    function openQuickView(card,trigger){
      activeCard=card;lastTrigger=trigger||null;
      const titleLink=card.querySelector('.material-copy h2 a');
      const inn=card.querySelector('.material-inn');
      const kind=card.querySelector('.material-meta .kind');
      const casEl=card.querySelector('.material-meta .cas');
      const desc=[...card.querySelectorAll('.material-copy p')].find(p=>!p.classList.contains('material-inn'));
      const quote=card.querySelector('.card-actions .inquire');
      const struct=card.querySelector('.molecule-structure img');
      const ident=card.querySelector('.identity-visual');
      qvKind.textContent=kind?.textContent?.trim()||'';
      qvName.textContent=titleLink?.textContent?.trim()||'';
      if(inn&&inn.textContent.trim()){qvInn.textContent=inn.textContent.trim();qvInn.hidden=false}else{qvInn.hidden=true}
      const casMatch=(casEl?.textContent||'').match(casRe);
      if(casMatch){qvCas.hidden=false;qvCas.dataset.copyVal=casMatch[1];qvCas.textContent='CAS '+casMatch[1]}else{qvCas.hidden=true}
      qvDesc.textContent=desc?.textContent?.trim()||'';
      const qvBadges=qv.querySelector('[data-qv-badges]');
      if(qvBadges){const isP3=card.dataset.stage==='R&D',isInt=card.dataset.kind==='Intermediate';qvBadges.replaceChildren(...(isP3?[t('R&D / CDMO','研发与 CDMO'),t('Custom RSM & Intermediates','关键中间体/起始物料定制'),t('Verify Patent / Bolar Scope','须核实专利与研发合规边界')]:isInt?[t('Original Batch COA','原厂批次 COA'),t('Route & Impurity Spec','工艺路线与杂质核对'),t('NDA Site Visit Available','支持 NDA 后实地核验')]:[t('CoA & MOA Coordination','原厂 CoA / MOA 协调'),t('GMP / DMF / CEP by Project','GMP / DMF / CEP 按项目核验'),t('NDA Site Visit Available','支持 NDA 后实地核验')]).map(lbl=>{const sp=document.createElement('span');sp.textContent=lbl;return sp}));}
      qvQuote.textContent=quote?.textContent.trim()||t("Request quote","提交询价");qvQuote.href=quote?.getAttribute('href')||(zh?'/zh/contact':'/contact');
      qvDetail.href=titleLink?.getAttribute('href')||(zh?'/zh/products':'/products');
      qvVisual.replaceChildren();
      if(struct){
        const clone=document.createElement('img');
        clone.alt=struct.alt;
        clone.style.opacity='0';clone.style.transition='opacity .16s ease';
        clone.onload=()=>{clone.style.opacity='1'};clone.onerror=()=>{clone.style.opacity='1'};
        clone.src=struct.getAttribute('src');
        qvVisual.append(clone);
      }else if(ident){
        qvVisual.append(ident.cloneNode(true));
      }
      syncQvAdd();
      if(!qv.open)qv.showModal();
    }

    for(const card of catalogMain.querySelectorAll('.catalog-card')){
      const meta=card.querySelector('.material-meta');
      if(!meta||meta.querySelector('.qv-trigger'))continue;
      const btn=document.createElement('button');
      btn.type='button';
      btn.className='qv-trigger';
      btn.textContent=t('Quick view','预览');
      btn.setAttribute('aria-label',t('Quick preview ','快速预览 ')+(card.querySelector('h2 a')?.textContent||''));
      btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openQuickView(card,btn)});
      meta.append(btn);
    }

    /* 4d. Smooth Scroll-to-Top pill for 95-product catalog */
    const topBtn=document.createElement('button');
    topBtn.type='button';
    topBtn.className='lt-scroll-top';
    topBtn.setAttribute('aria-label',t('Back to top','返回顶部'));
    topBtn.textContent='↑';
    topBtn.hidden=true;
    topBtn.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduced?'auto':'smooth'}));
    document.body.append(topBtn);
    window.addEventListener('scroll',()=>{topBtn.hidden=window.scrollY<650},{passive:true});
  }

  /* 5. Subtle synchronized reveal (opacity-only, no vertical shift mismatch) */
  if(!reduced&&'IntersectionObserver' in window){
    const targets=[...document.querySelectorAll('.discipline, .sla-grid, .sp-sector-grid > a, .service-evidence-grid article, .scenario-grid article')];
    const io=new IntersectionObserver(entries=>{
      for(const en of entries){
        if(en.isIntersecting){en.target.classList.add('is-revealed');io.unobserve(en.target)}
      }
    },{threshold:0.06,rootMargin:'0px 0px -16px 0px'});
    for(const el of targets){
      const rect=el.getBoundingClientRect();
      if(rect.top>window.innerHeight*0.92){
        el.classList.add('lt-reveal');
        io.observe(el);
      }
    }
  }
})();
