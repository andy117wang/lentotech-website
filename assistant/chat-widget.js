/* LentoTech visitor service assistant. Uses only public website knowledge.
   No application-level chat history or model API calls. */
(()=>{
 const mount=document.getElementById('chat-widget');if(!mount||mount.dataset.chatEnabled!=='true')return;
 const zh=document.documentElement.lang.startsWith('zh');
 const w=zh?{ask:'产品技术查询',title:'物料与技术寻源导航',intro:'你好！可以输入原料药名称、CAS 号或 CDMO 需求，我会查找公开资料并提供对应的技术询单入口。',privacy:'仅用于公开产品查询。请勿输入个人信息、客户资料或保密工艺；需要报价请提交技术询单。',placeholder:'例如 两性霉素B / 1397-89-3',send:'查询',close:'关闭',human:'技术询单',unavailable:'暂无法查询。请通过技术询单或官方邮箱联系团队。',waiting:'查询中…'}:{ask:'Technical product search',title:'Quick Sourcing Navigator',intro:'Search by API name, CAS number or CDMO requirement. I can help find public technical information and the appropriate inquiry route.',privacy:'Public product information only. Do not enter personal, customer or confidential process data. Use the technical inquiry form for quotations.',placeholder:'Product, CAS or CDMO',send:'Search',close:'Close',human:'Technical inquiry',unavailable:'The service is temporarily unavailable. Please use the technical inquiry form or contact our team by email.',waiting:'Searching…'};
 const node=(tag,text,cls)=>{const x=document.createElement(tag);if(text)x.textContent=text;if(cls)x.className=cls;return x};
 const trigger=node('button',null,'lt-chat-trigger');trigger.id='lt-chat-btn';trigger.type='button';trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls','lt-chat-panel');trigger.setAttribute('aria-label',w.ask);trigger.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>'+(zh?'产品快查':'Product finder')+'</span>';
 const panel=node('dialog',null,'lt-chat-panel');panel.id='lt-chat-panel';panel.setAttribute('aria-labelledby','lt-chat-title');
 const top=node('div',null,'lt-chat-header'),title=node('h2',w.title);title.id='lt-chat-title';const close=node('button','×','lt-chat-close');close.type='button';close.setAttribute('aria-label',w.close);top.append(title,close);
 const privacy=node('p',w.privacy,'lt-chat-privacy');
 const log=node('div',null,'lt-chat-log');log.id='lt-chat-log';log.setAttribute('role','log');log.setAttribute('aria-live','polite');log.setAttribute('aria-relevant','additions text');log.append(node('p',w.intro,'lt-chat-answer'));
 const form=node('form',null,'lt-chat-form');form.id='lt-chat-form';
 const input=node('input');input.id='lt-chat-input';input.type='search';input.required=true;input.maxLength=800;input.placeholder=w.placeholder;input.autocomplete='off';input.setAttribute('aria-label',w.placeholder);
 const submit=node('button',w.send);submit.type='submit';form.append(input,submit);
 const handoff=node('a',w.human,'lt-chat-handoff');handoff.href=zh?'/zh/contact':'/contact';
 panel.append(top,privacy,log,form,handoff);mount.append(panel);const foot=mount.querySelector('[data-service-assistant]');if(foot){foot.id='lt-chat-btn';foot.setAttribute('aria-haspopup','dialog');foot.setAttribute('aria-controls','lt-chat-panel');}else{document.body.append(trigger);const footLink=node('button',w.ask,'lt-chat-footer-btn');footLink.type='button';footLink.addEventListener('click',()=>open(footLink));mount.append(footLink)}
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
