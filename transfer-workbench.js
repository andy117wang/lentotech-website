(() => {
  'use strict';
  const root = document.querySelector('.lt-console'), view = document.getElementById('lt-view'), status = document.getElementById('lt-status');
  if (!root || !view || !status) return;
  const roles = ['Supplier','Receiving engineer','QA'];
  const scenarios = {
    transfer: ['API manufacturing handoff','Assess transferring the final processing step of Sample API A. Keep the approved baseline unchanged.', ['Handoff specification','Equipment capability','Quality evidence']],
    method: ['Analytical method transfer','Assess whether the receiving lab can verify the method for Sample API A without changing the approved baseline.', ['Method package','Receiving lab capability','Verification evidence']]
  };
  const escape = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const btn = (id,label,opt='') => `<button type="button" data-action="${id}" ${opt}>${label}</button>`;
  const fresh = () => ({stage:0, scenario:'transfer', brief:'', lead:'Transfer lead', criterion:'', role:0, device:false, internal:false, tasks:[]});
  let s=fresh();
  const ready = () => s.tasks.length===3 && s.tasks.every(t => t.rev==='03'&&t.approved);
  function show(message='',focus=false){
    document.querySelectorAll('#lt-steps li').forEach((e,i)=>{if(i===s.stage)e.setAttribute('aria-current','step');else e.removeAttribute('aria-current');});
    let h='';
    if(s.stage===0)h=`<h2 id="lt-stage" tabindex="-1">Start with a brief</h2><label for="lt-scenario">Workflow template</label><select id="lt-scenario"><option value="transfer">API manufacturing handoff</option><option value="method" ${s.scenario==='method'?'selected':''}>Analytical method transfer</option></select><label for="lt-brief">What would you like to assess?</label><textarea id="lt-brief" maxlength="400" placeholder="Use a sample or enter a non-confidential objective.">${escape(s.brief)}</textarea><div class="lt-actions">${btn('sample','Load example')}${btn('plan','Build a plan','class="lt-primary"')}</div>`;
    if(s.stage===1)h=`<h2 id="lt-stage" tabindex="-1">Confirm the workflow</h2><p>${escape(s.brief)}</p><div class="lt-grid"><article class="lt-card"><h3>Approved baseline · read only</h3><p>Sample API A · BASE-03</p></article><article class="lt-card lt-proposal"><h3>Proposed change · separate</h3><p>${scenarios[s.scenario][0]}. Pilot rules R1. Evidence revision 03.</p></article></div><div class="lt-grid"><label>Workflow owner<input id="lt-lead" maxlength="80" value="${escape(s.lead)}"></label><label>Acceptance criteria<input id="lt-criterion" maxlength="180" value="${escape(s.criterion)}"></label></div><div class="lt-grid">${s.tasks.map((t,i)=>`<article class="lt-card"><h3>${t.title}</h3><p>Required evidence · REV-03</p><label>Assign role<select data-owner="${i}">${roles.map((r,j)=>`<option value="${j}" ${j===t.owner?'selected':''}>${r}</option>`).join('')}</select></label></article>`).join('')}</div><div class="lt-actions">${btn('back','Edit brief')}${btn('launch','Simulate task assignment','class="lt-primary"')}</div>`;
    if(s.stage===2)h=`<h2 id="lt-stage" tabindex="-1">Collect and verify evidence</h2><p>${s.tasks.filter(t=>t.approved).length} of 3 verified · ${ready()?'Ready for human review':'Review blocked until all three documents are verified'}</p><div class="lt-actions" aria-label="Demo role">${roles.map((r,i)=>btn('role-'+i,r,`aria-pressed="${s.role===i}" ${s.role===i?'class="lt-primary"':''}`)).join('')}</div>${s.tasks.every(t=>!t.rev)?'<section class="lt-empty" aria-labelledby="lt-empty-title"><h3 id="lt-empty-title">No evidence submitted yet</h3><p>Choose a task owner above and submit REV-03 on an evidence card. Then switch to QA to verify it.</p></section>':''}<div class="lt-grid">${s.tasks.map((t,i)=> (s.role!==2&&t.owner!==s.role)?'':`<article class="lt-card"><h3>${t.title}</h3><p>${roles[t.owner]} · ${t.approved?'Verified':t.rev==='02'?'<strong class="lt-fail">Returned: wrong revision</strong>':t.rev==='03'?'Pending QA check':'Awaiting evidence'}</p><div class="lt-actions">${t.owner===s.role&&!t.approved?btn('old-'+i,'Submit old revision')+btn('new-'+i,'Submit REV-03'):''}${s.role===2?btn('check-'+i,'Verify evidence',t.rev!=='03'||t.approved?'disabled':''):''}</div></article>`).join('')}</div><div class="lt-card"><h3>Device receipt simulation</h3><p>${s.device?'1 event accepted. Retries are not counted.':'No events received. Device events do not replace required evidence.'}</p>${btn('device',s.device?'Retry the same device event':'Simulate a device event')}</div><div class="lt-actions">${btn('review','Submit for human review',ready()&&s.role===2?'class="lt-primary"':'disabled')}${btn('reset','Restart demo')}</div>`;
    if(s.stage===3)h=`<h2 id="lt-stage" tabindex="-1">Submitted for human review</h2><p>No production or quality approval has been granted.</p><div class="lt-actions">${btn('customer','Customer preview',s.internal?'':'class="lt-primary"')}${btn('internal','Internal QA preview',s.internal?'class="lt-primary"':'')}</div><article class="lt-card"><h3>${s.internal?'Internal evidence register':'Customer summary'}</h3>${s.internal?`<p>Approved baseline BASE-03 · Rules R1 · Owner ${escape(s.lead)}</p><ul>${s.tasks.map(t=>`<li>${t.title} · REV-03 · Verified by simulated QA</li>`).join('')}</ul>`:'<p>The proposed technology transfer is ready for human review. The existing approved baseline remains unchanged. Nothing has been sent.</p>'}</article><div class="lt-actions"><a href="contact.html?source=tech-transfer-workbench">Discuss your own project</a>${btn('reset','Restart demo')}</div>`;
    const previous=view.contains(document.activeElement)?document.activeElement.dataset.action:null;
    view.innerHTML=h; status.textContent=message;
    const target=typeof focus==='string'?view.querySelector(focus):focus?view.querySelector('#lt-stage'):null;
    if(target){target.focus();return}
    if(previous){
      const same=[...view.querySelectorAll('button[data-action]:enabled')].find(button=>button.dataset.action===previous);
      const next=previous.startsWith('check-')?(view.querySelector('button[data-action^="check-"]:enabled')||view.querySelector('button[data-action="review"]:enabled')):null;
      (same||next||view.querySelector('#lt-stage'))?.focus();
    }
  }
  root.addEventListener('input',e=>{if(e.target.id==='lt-brief')s.brief=e.target.value;if(e.target.id==='lt-lead')s.lead=e.target.value;if(e.target.id==='lt-criterion')s.criterion=e.target.value;});
  root.addEventListener('change',e=>{if(s.stage===0&&Object.hasOwn(scenarios,e.target.value)&&e.target.id==='lt-scenario')s.scenario=e.target.value;if(s.stage===1&&e.target.dataset.owner!==undefined)s.tasks[Number(e.target.dataset.owner)].owner=Number(e.target.value);});
  root.addEventListener('click',e=>{
    const b=e.target.closest('button[data-action]');if(!b||b.disabled)return;
    const a=b.dataset.action, [op,idx]=a.split('-'), n=Number(idx);
    if(a==='reset'){s=fresh();return show('Demo reset.',true);}
    if(s.stage===0&&a==='sample'){s.brief=scenarios[s.scenario][1];show('Example loaded.');return view.querySelector('[data-action="plan"]').focus();}
    if(s.stage===0&&a==='plan'){if(!s.brief.trim())return show('Enter a non-confidential objective or load an example.','#lt-brief');s.tasks=scenarios[s.scenario][2].map((title,owner)=>({title,owner,rev:'',approved:false}));s.criterion='All three evidence items match the current revision and pass QA checks.';s.stage=1;return show('Plan prepared from the selected template.',true);}
    if(s.stage===1&&a==='back'){s.stage=0;return show('',true);}
    if(s.stage===1&&a==='launch'){if(!s.lead.trim()||!s.criterion.trim())return show('Add a workflow owner and acceptance criteria before assigning tasks.',!s.lead.trim()?'#lt-lead':'#lt-criterion');s.stage=2;return show('Plan locked. No real messages were sent.',true);}
    if(s.stage===2&&op==='role'&&roles[n])return (s.role=n,show('Showing '+roles[n]+' tasks.'));
    if(s.stage===2&&a==='device'){const retry=s.device;s.device=true;return show(retry?'Duplicate ignored. Still one event.':'One sample event recorded.');}
    if(s.stage===2&&a==='review'&&s.role===2&&ready()){s.stage=3;return show('Submitted in simulation only.',true);}
    if(s.stage===2&&s.tasks[n]){const t=s.tasks[n];if((op==='old'||op==='new')&&t.owner===s.role&&!t.approved){t.rev=op==='old'?'02':'03';return show(op==='old'?'Returned: revision 02 does not match required revision 03.':'Current revision submitted for QA.');}if(op==='check'&&s.role===2&&t.rev==='03'){t.approved=true;return show('Evidence verified.');}}
    if(s.stage===3&&(a==='customer'||a==='internal'))return (s.internal=a==='internal',show('Preview changed.'));
  });
  show();
})();
