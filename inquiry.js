(()=>{
  const form=document.querySelector('#inquiry-form');if(!form)return;
  const params=new URLSearchParams(location.search),source=params.get('source')||'',fromWorkbench=source==='tech-transfer-workbench',supplierPage=/^\/(?:zh\/)?supplier-partners(?:\.html)?\/?$/.test(location.pathname||'');if(supplierPage){
    if(params.has('item')||params.get('role')==='buy'||params.has('topic'))params.delete('product');
    for(const key of ['item','trade_code','cas','intent','docs','topic','focus'])params.delete(key);
  }
  const cas=params.get('cas'),product=params.get('product')&&/^\d{2,7}-\d{2}-\d$/.test(cas||'')?params.get('product')+' · CAS '+cas:params.get('product'),topic=params.get('topic'),focus=(params.get('focus')||'').slice(0,100);const topics=['Chemical synthesis','Bioprocessing','Scale-up','Formulation','Company profile'];if(product||topics.includes(topic)){const requested=form.querySelector('[name=product]');if(requested&&product){requested.value=product.slice(0,180);requested.closest?.('details')?.setAttribute('open','')}const requirement=form.querySelector('[name=requirement]');if(requirement){if(!product)requirement.value='Topic: '+topic+(focus?' — '+focus:'')+'\n';else if(!requested)requirement.value='Product: '+product.slice(0,180)+'\n'}if(!product&&topic!=='Company profile'){const inquiryType=form.querySelector('[name=type]');if(inquiryType)inquiryType.value='CDMO project'}}
  if(!supplierPage&&['Supplier search','CDMO project','Facility visit / Video verification'].includes(topic)){const inquiryType=form.querySelector('[name=type]');if(inquiryType)inquiryType.value=topic}
  if(topic==='CDMO project'&&source==='phase3-pipeline'){
    const notes=form.querySelector('[name=requirement]');
    const rdZh='请评估研发项目可行性。目标市场、用途与项目阶段：',rdEn='Please assess R&D feasibility. Target market, intended use and project stage: ';
    if(notes&&(!notes.value||notes.value===rdEn||notes.value===rdZh))notes.value=((location.pathname||'').startsWith('/zh/')||document.documentElement?.lang?.startsWith('zh'))?rdZh:rdEn;
  }
  if(fromWorkbench&&!product&&!topic){const type=form.querySelector('[name=type]');if(type)type.value='CDMO project'}
  const specialtySources=['overview','cdmo','fermentation-apis','inhalation-apis','cephalosporin-apis','pharmaceutical-intermediates','cephalosporin-intermediates','quinolone-apis','priority-apis'].map(v=>'sourcing-'+v);
  const fromSpecialty=specialtySources.includes(source);
  if(fromSpecialty&&!supplierPage){const brief=form.querySelector('[name=product]');brief?.closest?.('details')?.setAttribute('open','')}
  if(supplierPage){
    const ref=params.get('ref'),field=form.querySelector('[name=reference]');
    if(ref&&/^LT-RFQ-[A-Z0-9-]{1,48}$/.test(ref)&&field)field.value=ref;
    const type=form.querySelector('[name=type]');if(type)type.value='Supplier offer';
  }else if(source==='procurement-demand'&&!topic){
    const type=form.querySelector('[name=type]');if(type)type.value='Product sourcing';
    const brief=form.querySelector('[name=product]');if(brief){brief.required=true;brief.closest?.('details')?.setAttribute('open','')}
  }
  const note=document.querySelector('#form-note'),button=form.querySelector('button[type=submit]');let requestId,sending=false,enabled=false,widget,fallback,checking=true;
  const tr=(key,fallback)=>typeof window.lentoTranslate==='function'?window.lentoTranslate(key,fallback):fallback;
  const say=text=>{if(note)note.textContent=text};
  const zh=typeof document.documentElement?.lang==='string'&&document.documentElement.lang.startsWith('zh');
  if(zh&&typeof form.querySelectorAll==='function'){
    for(const field of form.querySelectorAll('input,textarea,select')){
      const clear=()=>field.setCustomValidity?.('');
      field.addEventListener?.('input',clear);field.addEventListener?.('change',clear);
      field.addEventListener?.('invalid',()=>{const v=field.validity;if(!v)return;if(v.valueMissing)field.setCustomValidity(field.type==='checkbox'?'请勾选同意后再提交':'请填写此项');else if(v.typeMismatch&&field.type==='email')field.setCustomValidity('请输入有效的工作邮箱');else if(v.tooLong)field.setCustomValidity('内容超出字数上限，请适当精简')});
    }
  }
  const pending=document.getElementById?.('lt-intake-pending');
  const doneCheck=()=>{if(!checking)return;checking=false;if(pending)pending.hidden=true;button.disabled=false;button.removeAttribute?.('aria-busy')};
  if(pending)pending.hidden=false;
  const reqField=form.querySelector?.('[name=requirement]');
  let updateCounter=()=>{};
  if(reqField&&typeof reqField.after==='function'&&typeof document.createElement==='function'){
    const maxLen=Number(reqField.getAttribute?.('maxlength'))||3000;
    const warnAt=Math.round(maxLen*0.9);
    const counter=document.createElement('p');counter.className='char-count';counter.setAttribute?.('aria-live','polite');reqField.after(counter);
    updateCounter=()=>{const used=String(reqField.value||'').length;counter.textContent=used+' / '+maxLen+(maxLen>=3000?(zh?'（备注字数；含其他字段总上限 3000）':' (notes; 3,000 total incl. brief fields)'):'');counter.classList?.toggle('is-over',used>warnAt)};
    reqField.addEventListener?.('input',updateCounter);reqField.addEventListener?.('change',updateCounter);window.addEventListener?.('pageshow',updateCounter);form.addEventListener?.('reset',()=>queueMicrotask?.(updateCounter));updateCounter();queueMicrotask?.(updateCounter);
  }
  const readiness=fetch('/api/feedback?config=1',{cache:'no-store',...(typeof AbortSignal!=='undefined'&&AbortSignal.timeout?{signal:AbortSignal.timeout(8000)}:{})}).then(r=>r.ok?r.json():null).then(config=>{
    if(!config?.available||!config.siteKey){doneCheck();return;}
    const box=document.createElement('div');box.id='turnstile-widget';form.insertBefore(box,button);
    const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.defer=true;
    script.onload=()=>{if(!checking)return;try{widget=window.turnstile.render(box,{sitekey:config.siteKey,theme:'light',size:'flexible',language:zh?'zh-cn':'en'});enabled=true;doneCheck();const update=()=>{const span=button.querySelector?.('span');if(span)span.textContent=tr('sendInquiry','Send inquiry');say(tr('sendNote','Your message will be sent privately to the LentoTech team.'))};update();document.addEventListener?.('lento:language',update)}catch{doneCheck()}};
    script.onerror=doneCheck;document.head.append(script);
  }).catch(doneCheck);
  if(typeof setTimeout==="function")setTimeout(doneCheck,8000);
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(sending)return;if(!form.reportValidity())return;if(checking&&!enabled)await readiness;if(checking&&!enabled){say(tr('verifyInquiry','Secure connection is being prepared. Please try again in a few seconds.'));return;}if(sending)return;const data=new FormData(form);
    const name=String(data.get('name')||'').trim(),email=String(data.get('email')||'').trim(),type=String(data.get('type')||''),stage=String(data.get('stage')||'').trim(),market=String(data.get('market')||'').trim(),requirements=String(data.get('requirement')||'').trim();const reference=supplierPage?'Inquiry source: LentoTech procurement — Supplier offer':fromWorkbench?'Inquiry source: Technology Transfer Workbench':source==='procurement-demand'?'Inquiry source: Fermentation sourcing requirements — Buyer requirement':source==='phase3-pipeline'?'Inquiry source: R&D / CDMO':fromSpecialty?'Inquiry source: '+source:source==='cas-lookup'?'Inquiry source: CAS catalog lookup':source==='api-second-source'?'Inquiry source: China API Second-Source Assessment':/^news-[a-z0-9-]{1,100}$/.test(source)?'Article reference: '+source:'';const tradeCode=params.get('trade_code')||'';const selectedProduct=data.get('product');const originalProduct=product?.slice(0,180).trim();const retainsOriginal=selectedProduct==null||!originalProduct||String(selectedProduct).trim()===originalProduct;const productReference=/^PRO-[a-f0-9]{12}$/.test(tradeCode)&&retainsOriginal?'Product code: '+tradeCode:'';const brief=[['Company','company'],['Product','product'],['Quantity / unit','quantity'],['Specification','specification'],['Requested documents','documents']].map(([label,key])=>{const v=String(data.get(key)||'').trim();return v&&!(key==='product'&&requirements.split('\n')[0]==='Product: '+v)?label+': '+v:''});const supplierFields=supplierPage?[['LentoTech RFQ reference','reference'],['Manufacturing site','site'],['Indicative quote','price'],['MOQ and lead time','lead']].map(([label,key])=>{const v=String(data.get(key)||'').trim();return v?label+': '+v:''}):[];const selection=supplierPage?'':String(data.get('selectedProducts')||'').trim();const message=[reference,productReference,selection,...brief,...supplierFields,stage?'Project stage: '+stage:'',market?'Target markets: '+market:'',requirements].filter(Boolean).join('\n');if(message.length>3000){say(tr('limitInquiry','Please shorten the request to 3,000 characters including optional fields.'));note?.scrollIntoView?.({block:'center',behavior:'smooth'});return}
    if(!enabled || event.submitter?.id === 'email-instead'){say(tr('mailFallbackNote','Online sending is unavailable. Review and send the prepared email; this is not yet an online submission.'));const body=['Name: '+name,'Work email: '+email,'Inquiry type: '+type,'','Requirement:',message].join('\n');location.href='mailto:info@lentotech.com?subject='+encodeURIComponent((supplierPage?'LentoTech supplier offer':type+' inquiry')+' — '+name)+'&body='+encodeURIComponent(body);return}
    const challenge=window.turnstile.getResponse(widget);if(!challenge){say(tr('verifyInquiry','Please complete the verification before sending.'));return}
    sending=true;requestId??=globalThis.crypto?.randomUUID?.();button.disabled=true;button.setAttribute?.('aria-busy','true');try{const res=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,email,type,message,challenge,requestId,consent:data.get('consent')}),...(typeof AbortSignal!=='undefined'&&AbortSignal.timeout?{signal:AbortSignal.timeout(15000)}:{})});if(!res.ok)throw Error();const out=await res.json();if(out?.ok!==true||!/^LT-[A-F0-9]{8}$/.test(out.ref||''))throw Error('Missing receipt');const ref=out.ref;requestId=undefined;form.reset();fallback?.remove();fallback=null;window.turnstile.reset(widget);updateCounter();if(note?.classList)note.classList.add('is-success');say(zh?('已收到您的询单'+(ref?'（编号 '+ref+'）':'')+'，上海团队目标在 24 个工作小时内回复至 '+email+'。'):('Thank you. Your inquiry has been received'+(ref?' (Ref: '+ref+')':'')+'. Our Shanghai team aims to reply to '+email+' within 24 business hours.'));}catch{
      if (!fallback) {
        fallback = document.createElement('button');
        fallback.id = 'email-instead';
        fallback.type = 'submit';
        fallback.className = 'button secondary-profile';
        fallback.textContent = tr('prepareEmail', 'Email info@lentotech.com');
        button.after(fallback);
      }
      if(note?.classList)note.classList.remove('is-success');window.turnstile.reset(widget);say(zh?'尚未确认收件，请保留表单并通过 info@lentotech.com 核对，避免重复提交。':'Receipt unconfirmed. Keep your details and check with info@lentotech.com before resubmitting.')}finally{sending=false;button.disabled=false;button.removeAttribute?.('aria-busy')}
  });
})();
