/* LentoTech visitor service assistant. Uses only public website knowledge.
   No application-level chat history or model API calls. */
(()=>{
 const mount=document.getElementById('chat-widget');if(!mount||mount.dataset.chatEnabled!=='true')return;
 const zh=document.documentElement.lang.startsWith('zh');
 const w=zh?{ask:'联系我们与产品快查',btn:'联系与询价',btnShort:'联系',title:'联系兰途科技 · 寻源支持',intro:'可直接通过下方邮箱、电话联系上海团队，或输入原料药名称、CAS 号、CDMO 需求快速检索公开资料。',privacy:'公开查询请勿输入个人信息或保密工艺；报价与保密需求请通过邮件或技术询单联系。',placeholder:'例如 两性霉素B / 1397-89-3',send:'查询',close:'关闭',human:'提交技术询价 →',hours:'上海 · 周一至周五 09:00–18:00 (GMT+8) · 目标 24 个工作小时内回复',searchLabel:'快速检索公开产品与 CAS',unavailable:'暂无法查询。请直接发邮件至 info@lentotech.com 或提交询价。',waiting:'查询中…'}:{ask:'Contact LentoTech & product search',btn:'Contact & Inquiry',btnShort:'Contact',title:'Contact LentoTech · Sourcing Desk',intro:'Reach our Shanghai team directly below, or search by API name, CAS number or CDMO need for public technical info.',privacy:'Public search only. Do not enter personal or confidential process data. Use email or the inquiry form for quotes.',placeholder:'Product, CAS or CDMO',send:'Search',close:'Close',human:'Request a quote →',hours:'Shanghai · Mon–Fri 09:00–18:00 (GMT+8) · Target response: within 24 business hours',searchLabel:'Quick public product & CAS lookup',unavailable:'Temporarily unavailable. Please email info@lentotech.com or submit an inquiry.',waiting:'Searching…'};
 const node=(tag,text,cls)=>{const x=document.createElement(tag);if(text)x.textContent=text;if(cls)x.className=cls;return x};
 if(!document.getElementById('lt-contact-hub-css')){const st=document.createElement('style');st.id='lt-contact-hub-css';st.textContent='.lt-chat-panel{color:#0f172a!important;background:#fff!important}.lt-chat-panel h2{color:#0f172a!important;font-weight:650}.lt-chat-panel .lt-chat-close{color:#0f172a!important;background:#f1f5f9!important;cursor:pointer;font-size:20px;line-height:1}.lt-chat-panel .lt-chat-close:hover{background:#e2e8f0!important}.lt-chat-panel p,.lt-chat-panel .lt-chat-answer,.lt-chat-panel .lt-chat-privacy{color:#334155!important}.lt-contact-card{display:grid;gap:8px;background:#f0f9fa;border:1px solid #b8e3e6;border-left:3px solid #008a96;border-radius:6px;padding:12px 14px;margin:12px 0 6px}.lt-contact-links{display:flex;flex-wrap:wrap;gap:8px 20px;font-size:14.5px;font-weight:650}.lt-contact-links a{color:#002e6c!important;text-decoration:none;display:inline-flex;align-items:center;gap:6px}.lt-contact-links a:hover{color:#007e8c!important;text-decoration:underline}.lt-contact-hours{font-size:12.5px;color:#334155!important;margin:0;line-height:1.45}.lt-contact-card .lt-chat-handoff{margin:4px 0 0!important;justify-content:center;background:#002e6c;color:#fff!important;border-radius:4px;min-height:42px;padding:0 16px;font-size:13.5px;font-weight:600;text-decoration:none!important}.lt-contact-card .lt-chat-handoff:hover{background:#007e8c}.lt-search-lbl{font-size:12px;font-weight:650;color:#475569!important;margin:12px 0 4px;letter-spacing:.02em}';document.head.append(st)}
 const trigger=node('button',null,'lt-chat-trigger');trigger.id='lt-chat-btn';trigger.type='button';trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls','lt-chat-panel');trigger.setAttribute('aria-label',w.ask);trigger.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span class="lt-btn-full">'+w.btn+'</span><span class="lt-btn-short">'+w.btnShort+'</span>';
 const panel=node('dialog',null,'lt-chat-panel');panel.id='lt-chat-panel';panel.setAttribute('aria-labelledby','lt-chat-title');
 const top=node('div',null,'lt-chat-header'),title=node('h2',w.title);title.id='lt-chat-title';const close=node('button','×','lt-chat-close');close.type='button';close.setAttribute('aria-label',w.close);top.append(title,close);
 const contactCard=node('div',null,'lt-contact-card');
 const linksRow=node('div',null,'lt-contact-links');
 const mail=node('a','info@lentotech.com');mail.href='mailto:info@lentotech.com';
 const tel=node('a','+1 (213) 290-5118');tel.href='tel:+12132905118';
 linksRow.append(mail,tel);
 const hours=node('p',w.hours,'lt-contact-hours');
 const handoff=node('a',w.human,'lt-chat-handoff');handoff.href=zh?'/zh/contact':'/contact';
 contactCard.append(linksRow,hours,handoff);
 const searchLbl=node('p',w.searchLabel,'lt-search-lbl');
 const privacy=node('p',w.privacy,'lt-chat-privacy');
 const log=node('div',null,'lt-chat-log');log.id='lt-chat-log';log.setAttribute('role','log');log.setAttribute('aria-live','polite');log.setAttribute('aria-relevant','additions text');log.append(node('p',w.intro,'lt-chat-answer'));
 const form=node('form',null,'lt-chat-form');form.id='lt-chat-form';
 const input=node('input');input.id='lt-chat-input';input.type='search';input.required=true;input.maxLength=800;input.placeholder=w.placeholder;input.autocomplete='off';input.setAttribute('aria-label',w.placeholder);
 const submit=node('button',w.send);submit.type='submit';form.append(input,submit);
 panel.append(top,contactCard,searchLbl,log,form,privacy);document.body.append(panel);const foot=mount.querySelector('[data-service-assistant]');if(foot){foot.id='lt-chat-btn';foot.setAttribute('aria-haspopup','dialog');foot.setAttribute('aria-controls','lt-chat-panel');}else{const actions=document.querySelector('.editorial-actions');
 const dock=window.matchMedia?.('(max-width: 1024px)');
 function position(){
   if(actions&&dock?.matches){
     trigger.className='editorial-search-trigger chat-docked';
     actions.prepend(trigger);
   }else{
     trigger.className='lt-chat-trigger';
     document.body.append(trigger);
   }
 }
 position();dock?.addEventListener?.('change',position);
 const footLink=node('button',w.ask,'lt-chat-footer-btn');footLink.type='button';footLink.addEventListener('click',()=>open(footLink));mount.append(footLink)}
 panel.addEventListener('click',e=>{if(e.target===panel)shut()});
 let opener=trigger;
 function open(o){opener=o||trigger;if(!panel.open)panel.showModal();input.focus()}
 function shut(){if(panel.open)panel.close()}
 trigger.addEventListener('click',()=>open(trigger));
 foot?.addEventListener('click',e=>{e.preventDefault();open(foot)});
 close.addEventListener('click',shut);panel.addEventListener('close',()=>opener.focus());
 const safePath=x=>typeof x==='string'&&/^\/(?:products(?:\/|$)|zh\/products(?:\/|$)|sourcing\/|zh\/sourcing\/|contact(?:\?|$)|zh\/contact(?:\?|$)|services(?:$|\?)|zh\/services(?:$|\?)|procurement-demand(?:$|\?))/.test(x)&&!x.startsWith('//')&&!/[\u0000-\u001f\\]/.test(x);
 function reply(text,citations=[]){const box=node('div',null,'lt-chat-answer');box.append(node('p',text));if(citations.length){const links=node('ul');for(const link of citations.slice(0,4)){if(!safePath(link.path))continue;const li=node('li'),a=node('a',String(link.title||'Technical information').slice(0,120));a.href=link.path;li.append(a);links.append(li)}box.append(links)}log.append(box);while(log.children.length>20)log.firstElementChild.remove();log.scrollTop=log.scrollHeight}
 let busy=false;
 form.addEventListener('submit',async e=>{e.preventDefault();if(busy)return;const message=input.value.trim();if(!message)return;busy=true;submit.disabled=true;input.disabled=true;log.append(node('p',message,'lt-chat-user'));input.value='';const wait=node('p',w.waiting,'lt-chat-wait');log.append(wait);try{const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'user',content:message}],locale:zh?'zh':'en'}),cache:'no-store',signal:AbortSignal.timeout(6000)});const data=await response.json();if((!response.ok&&response.status!==429)||typeof data.reply!=='string')throw Error('service response');reply(data.reply,Array.isArray(data.citations)?data.citations:[])}catch{reply(w.unavailable,[{title:w.human,path:handoff.getAttribute('href')}])}finally{wait.remove();busy=false;submit.disabled=false;input.disabled=false;input.focus()}});
})();
