/* Guided contact assistant: no external AI or paid service. */
(()=>{
 const chinese={open:'在线咨询',title:'在线咨询',intro:'您好！请选择需求并留下联系方式，我们会由人工跟进。',hintProduct:'请提供产品名称或 CAS 编号，我们会协助确认规格和供应。',hintCDMO:'请说明项目阶段、目标市场和工艺需求，我们会协助对接。',hintOther:'请简要说明您的需求，我们会安排人员跟进。',catalog:'查看产品目录',guide:'查看 CDMO 指南',type:'咨询类型',product:'产品采购',cdmo:'CDMO 项目',other:'其他咨询',name:'姓名',email:'邮箱',phone:'电话 / WhatsApp',detail:'产品名称、CAS 或项目需求',verificationHelp:'安全验证：如出现确认框，请勾选后提交。',consentTitle:'请勾选同意联系',consent:'我同意 LentoTech 使用以上信息联系我。请勿填写保密或医疗信息。',send:'提交咨询',emailFallback:'通过邮件发送',close:'关闭',loading:'正在加载验证…',ready:'请完成验证后提交。',sending:'正在提交…',success:'已收到，我们会尽快联系您。',error:'提交失败，请稍后重试，或发送邮件至 info@lentotech.com。',unavailable:'在线提交暂不可用，请发送邮件至 info@lentotech.com。'};
 const english={open:'Contact us',title:'How can we help?',intro:'Choose a topic and leave your details. Our team will follow up.',hintProduct:'Share a product name or CAS number; we can discuss specifications and supply.',hintCDMO:'Share your stage, target markets and process requirements for partner matching.',hintOther:'Briefly describe your request and our team will follow up.',catalog:'Browse products',guide:'Read the CDMO guide',type:'Inquiry type',product:'Product sourcing',cdmo:'CDMO project',other:'Other inquiry',name:'Name',email:'Email',phone:'Phone / WhatsApp',detail:'Product, CAS number or project requirement',verificationHelp:'Security check: if a box appears below, select it before submitting.',consentTitle:'Please confirm your consent',consent:'I agree that LentoTech may contact me about this request. Please do not include confidential or medical information.',send:'Send inquiry',emailFallback:'Send by email',close:'Close',loading:'Loading verification…',ready:'Complete verification and send your inquiry.',sending:'Sending…',success:'Thank you. Your inquiry has been received.',error:'We could not send your inquiry. Please try again or email info@lentotech.com.',unavailable:'Online submission is unavailable. Please email info@lentotech.com.'};
 const copy = () => document.documentElement.lang.startsWith('zh') ? chinese : english;
 let t = copy();
 const root=document.createElement('div');root.className='contact-assistant';root.innerHTML=`<button class="contact-assistant-open" type="button" aria-expanded="false" aria-controls="contact-assistant-panel">${t.open}</button><section id="contact-assistant-panel" class="contact-assistant-panel" aria-label="${t.title}" hidden><header><strong>${t.title}</strong><button type="button" class="contact-assistant-close" aria-label="${t.close}">×</button></header><div class="contact-assistant-content"><p>${t.intro}</p><p class="contact-assistant-hint">${t.hintProduct}</p><p class="contact-assistant-links"><a href="/products">${t.catalog}</a> · <a href="/cdmo-guide">${t.guide}</a></p><form><label>${t.type}<select name="type"><option value="Product sourcing">${t.product}</option><option value="CDMO project">${t.cdmo}</option><option value="Other">${t.other}</option></select></label><label>${t.name}<input name="name" maxlength="120" autocomplete="name" required></label><label>${t.email}<input name="email" type="email" maxlength="254" autocomplete="email" required></label><label>${t.phone}<input name="phone" type="tel" maxlength="40" autocomplete="tel" required></label><label>${t.detail}<textarea name="detail" maxlength="900" rows="3" required></textarea></label><label class="contact-assistant-consent"><input type="checkbox" name="consent" value="accepted-v2026-12-29" required><span class="contact-assistant-consent-copy"><strong>${t.consentTitle}</strong><span>${t.consent}</span></span></label><p class="contact-assistant-verify-help" hidden><span aria-hidden="true">✓</span> ${t.verificationHelp}</p><div class="contact-assistant-challenge"></div><p class="contact-assistant-status" role="status">${t.loading}</p><button type="submit" disabled>${t.send}</button> <button type="button" class="contact-assistant-email">${t.emailFallback}</button></form><a href="mailto:info@lentotech.com">info@lentotech.com</a></div></section>`;
 document.body.append(root);const open=root.querySelector('.contact-assistant-open'),panel=root.querySelector('section'),close=root.querySelector('.contact-assistant-close'),form=root.querySelector('form'),status=root.querySelector('.contact-assistant-status'),submit=form.querySelector('[type=submit]');let widget,initialized=false;
 // In compact layouts keep the contact control in the header, clear of the catalog actions.
 const nav = document.querySelector('body > header #primary-links');
 if (nav && window.matchMedia) {
   const compact = window.matchMedia('(max-width: 880px)');
   const place = () => {
     if (compact.matches) nav.before(root);
     else document.body.append(root);
   };
   place();
   compact.addEventListener('change', place);
 }
 function translateWidget() {
   const next = copy();
   if (next !== t) {
     const replacements = new Map(Object.keys(t).map(key => [t[key], next[key]]));
     const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
     while (walker.nextNode()) {
       const node = walker.currentNode;
       const translated = replacements.get(node.data.trim());
       if (translated) node.data = translated;
     }
     t = next;
     panel.setAttribute('aria-label', t.title);
     close.setAttribute('aria-label', t.close);
   }
   open.textContent = window.lentoTranslate?.('navContact', t.open) || t.open;
   open.title = open.textContent;
 }
 translateWidget();
 document.addEventListener('lento:language', translateWidget);
 async function init(){if(initialized)return;initialized=true;try{const r=await fetch('/api/feedback?config=1',{cache:'no-store'}),config=await r.json();if(!r.ok||!config.available||!config.siteKey)throw Error();if(!window.turnstile)await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.onload=resolve;s.onerror=reject;document.head.append(s)});root.querySelector('.contact-assistant-verify-help').hidden=false;widget=window.turnstile.render(root.querySelector('.contact-assistant-challenge'),{sitekey:config.siteKey,callback:()=>{submit.disabled=false;status.textContent=t.ready},'expired-callback':()=>{submit.disabled=true;status.textContent=t.loading},'error-callback':()=>{submit.disabled=true;status.textContent=t.unavailable}})}catch{root.querySelector('.contact-assistant-verify-help').hidden=true;status.textContent=t.unavailable}}
 form.querySelector('[name=type]').addEventListener('change',e=>{root.querySelector('.contact-assistant-hint').textContent=e.target.value==='CDMO project'?t.hintCDMO:e.target.value==='Other'?t.hintOther:t.hintProduct});
 open.addEventListener('click',()=>{panel.hidden=!panel.hidden;open.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden){init();close.focus()}});close.addEventListener('click',()=>{panel.hidden=true;open.setAttribute('aria-expanded','false');open.focus()});root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){panel.hidden=true;open.setAttribute('aria-expanded','false');open.focus()}});
 form.querySelector('.contact-assistant-email').addEventListener('click',()=>{if(!form.reportValidity())return;const v=new FormData(form),body=['Name: '+v.get('name'),'Email: '+v.get('email'),'Phone / WhatsApp: '+v.get('phone'),'Inquiry type: '+v.get('type'),'','Requirement: '+v.get('detail')].join('\n');location.href='mailto:info@lentotech.com?subject='+encodeURIComponent('Website inquiry')+'&body='+encodeURIComponent(body)});
 form.addEventListener('submit',async e=>{e.preventDefault();if(!form.reportValidity()||widget===undefined)return;const v=new FormData(form),challenge=window.turnstile.getResponse(widget);if(!challenge){status.textContent=t.loading;return}const phone=String(v.get('phone')).trim(),message=`Phone / WhatsApp: ${phone}\nSource: guided website assistant\nRequirement: ${String(v.get('detail')).trim()}`;submit.disabled=true;status.textContent=t.sending;try{const r=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:v.get('name'),email:v.get('email'),type:v.get('type'),message,challenge,consent:v.get('consent')})});const out=await r.json();if(!r.ok||out?.ok!==true||!/^LT-[A-F0-9]{8}$/.test(out.ref))throw Error();form.reset();status.textContent=t.success+' '+out.ref;window.turnstile.reset(widget)}catch{status.textContent=t.error;window.turnstile.reset(widget)} });
})();
