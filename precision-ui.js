/* Small enhancements, independent of the native inquiry gateway. */
(()=>{
  const search=document.querySelector('#catalog-query,#product-search');
  if(search)document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search.focus();search.select();search.scrollIntoView({block:'center',behavior:'instant'})}});
  const form=document.querySelector('#inquiry-form');
  if(form&&form.querySelectorAll){
    const clear=el=>{if(el.getAttribute('aria-invalid')==='true'){el.removeAttribute('aria-invalid');const id=el.id+'-error';document.getElementById(id)?.remove();if(el.getAttribute('aria-describedby')===id)el.removeAttribute('aria-describedby')}};
    form.addEventListener('invalid',e=>{const el=e.target;if(!el.id)return;clear(el);el.setAttribute('aria-invalid','true');const msg=document.createElement('p');msg.id=el.id+'-error';msg.className='field-error';msg.textContent=el.validationMessage;el.setAttribute('aria-describedby',msg.id);(el.closest('label.consent')||el).after(msg)},true);
    form.addEventListener('input',e=>clear(e.target));
  }
})();
