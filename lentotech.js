(() => {
  const header=document.querySelector('body > header:has(#primary-links)');
  if (header) {
    const compact=()=>header.classList.toggle('is-scrolled',scrollY>24);
    compact();
    addEventListener('scroll',compact,{passive:true});
  }
  const paths=document.querySelector('.buyer-first-paths');
  if (!paths) return;
  const field=document.querySelector('#catalog-query');
  const mobile=matchMedia('(max-width:560px)');
  const placeholders={en:'Product, CAS or formula',zh:'产品名、CAS 号或分子式',ja:'製品名・CAS・分子式',es:'Producto, CAS o fórmula',pt:'Produto, CAS ou fórmula'};
  const hint=()=>{
    const lang=document.documentElement.lang.split('-')[0];
    const full=messages[lang]?.matcherPlaceholder||field.labels[0]?.textContent;
    field.placeholder=mobile.matches ? placeholders[lang]||placeholders.en : full||field.placeholder;
  };
  hint();
  document.addEventListener('lento:language',hint);
  mobile.addEventListener('change',hint);
  const tabs=[...paths.querySelectorAll('a')];
  const panels=[...document.querySelectorAll('.role-console .role-panel')];
  if (!tabs.length || tabs.length!==panels.length) return;
  paths.setAttribute('role','tablist');
  function select(index,focus=false){
    tabs.forEach((tab,i)=>{
      tab.tabIndex=i===index?0:-1;
      tab.setAttribute('aria-selected',String(i===index));
      panels[i].hidden=i!==index;
    });
    if(focus) tabs[index].focus();
  }
  tabs.forEach((tab,i)=>{
    tab.id=panels[i].id+'-tab';
    tab.setAttribute('role','tab');
    tab.setAttribute('aria-controls',panels[i].id);
    panels[i].setAttribute('role','tabpanel');
    panels[i].setAttribute('aria-labelledby',tab.id);
    tab.addEventListener('click',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
      e.preventDefault();
      select(i);
    });
    tab.addEventListener('keydown',e=>{
      const next=({ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1,' ':i})[e.key];
      if(typeof next==='number'){e.preventDefault();select(next,true)}
    });
  });
  select(0);
  document.querySelector('[data-language-focus]')?.addEventListener('click',()=>{
    const picker=document.querySelector('#language');
    picker?.focus();
    try {picker?.showPicker?.()} catch { /* Native select remains keyboard accessible. */ }
  });
})();
