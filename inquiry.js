(()=>{
  const form=document.querySelector('#inquiry-form');if(!form)return;
  const params=new URLSearchParams(location.search),source=params.get('source')||'',fromWorkbench=source==='tech-transfer-workbench',supplierPage=/^\/(?:zh\/)?supplier-partners(?:\.html)?\/?$/.test(location.pathname||'');const cas=params.get('cas'),product=params.get('product')&&/^\d{2,7}-\d{2}-\d$/.test(cas||'')?params.get('product')+' · CAS '+cas:params.get('product'),topic=params.get('topic'),focus=(params.get('focus')||'').slice(0,100);const topics=['Chemical synthesis','Bioprocessing','Scale-up','Formulation','Company profile'];if(product||topics.includes(topic)){const requested=form.querySelector('[name=product]');if(requested&&product){requested.value=product.slice(0,180);requested.closest?.('details')?.setAttribute('open','')}const requirement=form.querySelector('[name=requirement]');if(requirement){if(!product)requirement.value='Topic: '+topic+(focus?' — '+focus:'')+'\n';else if(!requested)requirement.value='Product: '+product.slice(0,180)+'\n'}if(!product&&topic!=='Company profile'){const inquiryType=form.querySelector('[name=type]');if(inquiryType)inquiryType.value='CDMO project'}}
  if(topic==='Supplier search'||(topic==='CDMO project'&&(!product||source==='sourcing-cdmo'))){const inquiryType=form.querySelector('[name=type]');if(inquiryType)inquiryType.value=topic}
  if(fromWorkbench&&!product&&!topic){const type=form.querySelector('[name=type]');if(type)type.value='CDMO project'}
  const specialtySources=['overview','cdmo','fermentation-apis','inhalation-apis','cephalosporin-apis','pharmaceutical-intermediates','cephalosporin-intermediates','quinolone-apis','priority-apis'].map(v=>'sourcing-'+v);
  const fromSpecialty=specialtySources.includes(source);
  if(fromSpecialty&&!supplierPage){const brief=form.querySelector('[name=product]');brief?.closest?.('details')?.setAttribute('open','')}
  if(supplierPage){
    const ref=params.get('ref'),field=form.querySelector('[name=reference]');
    if(ref&&/^LT-RFQ-[A-Z0-9-]{1,48}$/.test(ref)&&field)field.value=ref;
    const type=form.querySelector('[name=type]');if(type)type.value='Supplier offer';
  }else if(source==='procurement-demand'){
    const type=form.querySelector('[name=type]');if(type)type.value='Product sourcing';
    const brief=form.querySelector('[name=product]');if(brief){brief.required=true;brief.closest?.('details')?.setAttribute('open','')}
  }
  const note=document.querySelector('#form-note'),button=form.querySelector('button[type=submit]');let enabled=false,widget,fallback,checking=true;
  const tr=(key,fallback)=>typeof window.lentoTranslate==='function'?window.lentoTranslate(key,fallback):fallback;
  const say=text=>{if(note)note.textContent=text};
  const zh=typeof document.documentElement?.lang==='string'&&document.documentElement.lang.startsWith('zh');
  const pending=document.getElementById?.('lt-intake-pending');
  const doneCheck=()=>{checking=false;if(pending)pending.hidden=true;button.disabled=false;button.removeAttribute?.('aria-busy')};
  if(pending)pending.hidden=false;
  const reqField=form.querySelector?.('[name=requirement]');
  let updateCounter=()=>{};
  if(reqField&&typeof reqField.after==='function'&&typeof document.createElement==='function'){
    const maxLen=Number(reqField.getAttribute?.('maxlength'))||3000;
    const warnAt=Math.round(maxLen*0.9);
    const counter=document.createElement('p');counter.className='char-count';counter.setAttribute?.('aria-live','polite');reqField.after(counter);
    updateCounter=()=>{const used=String(reqField.value||'').length;counter.textContent=used+' / '+maxLen;counter.classList?.toggle('is-over',used>warnAt)};
    reqField.addEventListener?.('input',updateCounter);form.addEventListener?.('reset',()=>queueMicrotask?.(updateCounter));updateCounter();
  }
  const readiness=fetch('/api/feedback?config=1',{cache:'no-store',...(typeof AbortSignal!=='undefined'&&AbortSignal.timeout?{signal:AbortSignal.timeout(8000)}:{})}).then(r=>r.ok?r.json():null).then(config=>{
    if(!config?.available||!config.siteKey){doneCheck();return;}
    const box=document.createElement('div');box.id='turnstile-widget';form.insertBefore(box,button);
    const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.defer=true;
    script.onload=()=>{widget=window.turnstile.render(box,{sitekey:config.siteKey,theme:'light',size:'flexible',language:zh?'zh-cn':'en'});enabled=true;doneCheck();const update=()=>{const span=button.querySelector?.('span');if(span)span.textContent=tr('sendInquiry','Send inquiry');say(tr('sendNote','Your message will be sent privately to the LentoTech team.'))};update();document.addEventListener?.('lento:language',update)};
    script.onerror=doneCheck;document.head.append(script);
  }).catch(doneCheck);
  if(typeof setTimeout==="function")setTimeout(doneCheck,8000);
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(!form.reportValidity())return;if(checking&&!enabled)await readiness;if(checking&&!enabled){say(tr('verifyInquiry','Secure connection is being prepared. Please try again in a few seconds.'));return;}const data=new FormData(form);
    const name=String(data.get('name')||'').trim(),email=String(data.get('email')||'').trim(),type=String(data.get('type')||''),stage=String(data.get('stage')||'').trim(),market=String(data.get('market')||'').trim(),requirements=String(data.get('requirement')||'').trim();const reference=supplierPage?'Inquiry source: LentoTech procurement — Supplier offer':fromWorkbench?'Inquiry source: Technology Transfer Workbench':source==='procurement-demand'?'Inquiry source: Fermentation sourcing requirements — Buyer requirement':fromSpecialty?'Inquiry source: '+source:source==='cas-lookup'?'Inquiry source: CAS catalog lookup':source==='api-second-source'?'Inquiry source: China API Second-Source Assessment':/^news-[a-z0-9-]{1,100}$/.test(source)?'Article reference: '+source:'';const tradeCode=params.get('trade_code')||'';const selectedProduct=data.get('product');const originalProduct=product?.slice(0,180).trim();const retainsOriginal=selectedProduct==null||!originalProduct||String(selectedProduct).trim()===originalProduct;const productReference=/^PRO-[a-f0-9]{12}$/.test(tradeCode)&&retainsOriginal?'Product code: '+tradeCode:'';const brief=[['Company','company'],['Product','product'],['Quantity / unit','quantity'],['Specification','specification'],['Requested documents','documents']].map(([label,key])=>{const v=String(data.get(key)||'').trim();return v&&!(key==='product'&&requirements.split('\n')[0]==='Product: '+v)?label+': '+v:''});const supplierFields=supplierPage?[['LentoTech RFQ reference','reference'],['Manufacturing site','site'],['Indicative quote','price'],['MOQ and lead time','lead']].map(([label,key])=>{const v=String(data.get(key)||'').trim();return v?label+': '+v:''}):[];const message=[reference,productReference,...brief,...supplierFields,stage?'Project stage: '+stage:'',market?'Target markets: '+market:'',requirements].filter(Boolean).join('\n');if(message.length>3000){say(tr('limitInquiry','Please shorten the request to 3,000 characters including optional fields.'));note?.scrollIntoView?.({block:'center',behavior:'smooth'});return}
    if(!enabled || event.submitter?.id === 'email-instead'){say(tr('mailFallbackNote','Online sending is unavailable. Review and send the prepared email; this is not yet an online submission.'));const body=['Name: '+name,'Work email: '+email,'Inquiry type: '+type,'','Requirement:',message].join('\n');location.href='mailto:info@lentotech.com?subject='+encodeURIComponent((supplierPage?'LentoTech supplier offer':type+' inquiry')+' — '+name)+'&body='+encodeURIComponent(body);return}
    const challenge=window.turnstile.getResponse(widget);if(!challenge){say(tr('verifyInquiry','Please complete the verification before sending.'));return}
    button.disabled=true;button.setAttribute?.('aria-busy','true');try{const res=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,email,type,message,challenge}),...(typeof AbortSignal!=='undefined'&&AbortSignal.timeout?{signal:AbortSignal.timeout(15000)}:{})});if(!res.ok)throw Error();let ref='';try{const out=await res.json?.();if(out?.ref&&/^LT-[A-F0-9]{8}$/.test(out.ref))ref=out.ref}catch{}form.reset();fallback?.remove();fallback=null;window.turnstile.reset(widget);updateCounter();if(note?.classList)note.classList.add('is-success');say(zh?('已收到您的询单'+(ref?'（编号 '+ref+'）':'')+'，上海团队目标在 24 个工作小时内回复至 '+email+'。'):('Thank you. Your inquiry has been received'+(ref?' (Ref: '+ref+')':'')+'. Our Shanghai team aims to reply to '+email+' within 24 business hours.'));}catch{
      if (!fallback) {
        fallback = document.createElement('button');
        fallback.id = 'email-instead';
        fallback.type = 'submit';
        fallback.className = 'button secondary-profile';
        fallback.textContent = tr('prepareEmail', 'Email info@lentotech.com');
        button.after(fallback);
      }
      if(note?.classList)note.classList.remove('is-success');window.turnstile.reset(widget);say(tr('inquiryFailed','We could not send your message. Please try again or email info@lentotech.com.'))}finally{button.disabled=false;button.removeAttribute?.('aria-busy')}
  });
})();
