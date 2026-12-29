/* Small enhancements, independent of the native inquiry gateway. */
(()=>{
  const search=document.querySelector('#catalog-query,#product-search');
  if(search&&!document.querySelector('#global-spotlight'))document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search.focus();search.select();search.scrollIntoView({block:'center',behavior:'instant'})}});
  if(search&&search.id==='product-search'){
    const list=document.createElement('datalist');list.id='precision-catalog-suggestions';search.setAttribute('list',list.id);search.after(list);
    let scope=[];try{scope=JSON.parse(document.querySelector('#scope-search-index')?.textContent||'[]')}catch{}
    const materials=[...document.querySelectorAll('.catalog-card')].map(card=>({name:card.querySelector('h2 a')?.textContent?.trim(),zh:card.querySelector('.material-inn')?.textContent?.trim()||'',cas:card.querySelector('.cas')?.textContent?.replace(/^CAS\s*/,'').trim(),formula:((card.dataset.search||'').match(/\b[a-z][a-z]?\d+(?:[a-z][a-z]?\d*){1,}\b/i)||[''])[0].toUpperCase()})).concat(scope);
    const norm=x=>String(x||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
    function suggestions(){const q=norm(search.value);list.replaceChildren();if(q.length<2)return;const seen=new Set();for(const item of materials){for(const value of [item.name,item.zh,item.cas,item.formula]){if(!value||seen.has(value)||!norm(value).includes(q))continue;seen.add(value);const o=document.createElement('option');o.value=value;o.label=value===item.name?(item.cas?'CAS '+item.cas:''):item.name||'';list.append(o);if(seen.size>=14)return;}}}
    search.addEventListener('input',suggestions);suggestions();
  }
  const form=document.querySelector('#inquiry-form');
  if(form&&form.querySelectorAll){
    const clear=el=>{if(el.getAttribute('aria-invalid')==='true'){el.removeAttribute('aria-invalid');const id=el.id+'-error';document.getElementById(id)?.remove();if(el.getAttribute('aria-describedby')===id)el.removeAttribute('aria-describedby')}};
    form.addEventListener('invalid',e=>{const el=e.target;if(!el.id)return;clear(el);el.setAttribute('aria-invalid','true');const msg=document.createElement('p');msg.id=el.id+'-error';msg.className='field-error';msg.textContent=el.validationMessage;el.setAttribute('aria-describedby',msg.id);(el.closest('label.consent')||el).after(msg)},true);
    form.addEventListener('input',e=>clear(e.target));
  }
})();
