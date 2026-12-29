import {createHash} from 'node:crypto';
/* Dedicated /news & /zh/news editorial, conversion and structured-data renderer.
   Keeps global stylesheet budget intact (scoped <style>, single <link rel="stylesheet">). */
const O='https://lentotech.com';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T=(zh,en,cn)=>zh?cn:en;
const L=(zh,p)=>zh?(p==='/'?'/zh/':'/zh'+p):p;
const storyId=s=>'story-'+createHash('sha256').update(s.url||s.title).digest('hex').slice(0,12);
const enDateFmt=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const monthFmtEn=new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric',timeZone:'UTC'});
const fmtDate=(d,zh)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return '';const [y,m,day]=d.split('-');return zh?`${y}年${+m}月${+day}日`:enDateFmt.format(new Date(d));};
const fmtMonth=(ym,zh)=>{if(!/^\d{4}-\d{2}$/.test(ym||''))return ym;const [y,m]=ym.split('-');return zh?`${y}年${+m}月`:monthFmtEn.format(new Date(ym+'-01'));};
const unsafeRetail=/dose4cure|vietnamus\.store|communitymedstore|usapainreliefstore|online pharmacy|illegal online|unapproved online|\bwww\.[^ ]+|\.store\b/i;
const relevantRx=/\b(?:api|apis|cdmo|cmo|gmp|cgmp|dmf|cep|cmc|manufactur\w*|ferment\w*|purification|supply chain|supply-chain|quality control|quality assurance|site inspection|drug shortages?|drug substance|drug product|active pharmaceutical|regulatory guidance|framework|process validation|process development|containment|technology transfer|user fee amendments|formulation|molecular glue partnership|drug application|PDUFA|GDUFA|CHMP|CDER|pharmaceutical legislation|rare disease drug|antimicrobial|biopharma|biotechs|Phase 3|ADC trials|investment trends|rebounding markets)\b|原料药|制剂|发酵|生产|供应链|质量|药品监管/i;
const cleanTitle=t=>String(t||'').replace(/\s+-\s+\d{5,8}\s+-\s+\d{1,2}\/\d{1,2}\/\d{4}\s*$/,'').replace(/https?:\/\/[^\s]+/g,'').replace(/\s{2,}/g,' ').trim();
const coverHosts={'FDA':['www.fda.gov'],'EMA':['www.ema.europa.eu'],'NMPA':['english.nmpa.gov.cn'],'MHRA':['assets.publishing.service.gov.uk'],'PR Newswire':['mma.prnewswire.com','mmx.prnewswire.com'],'GlobeNewswire':['ml.globenewswire.com','www.globenewswire.com'],'BioSpace':['static.biospace.com']};
const rejectImg=/logo|social[-_]?graphic|default[-_]?image|placeholder|favicon|generic[-_]?social|share[-_]?default|istock|getty|shutterstock|stock photo|adobe[-_ ]?stock|unsplash|untitled[-_ ]?design|EMA_building|StandardGuidanceGraphic|illustration|3d render|concept|watermark/i;

function validCover(story){
  // Support existing validated story.cover plus optional story.imageUrl / imageSource.
  const c=story?.cover;
  try{
    if(c&&c.article===story.url&&typeof c.url==='string'&&c.url.length<=1800){
      const u=new URL(c.url);
      if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.hash&&coverHosts[story.source]?.includes(u.hostname)&&!rejectImg.test(decodeURIComponent(c.url)+' '+(c.alt||''))){
        if(story.source==='BioSpace'){const n=u.searchParams.getAll('url');if(!c.alt||n.length!==1||new URL(n[0]).origin!=='https://k1-prod-biospace.s3.us-east-2.amazonaws.com')return null;}
        return {url:c.url,alt:c.alt||'',source:story.source,href:story.url};
      }
    }
    if(typeof story?.imageUrl==='string'&&story.imageUrl.length<=1800){
      const u=new URL(story.imageUrl);
      if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.hash&&!rejectImg.test(decodeURIComponent(story.imageUrl)))
        return {url:story.imageUrl,alt:story.imageAlt||'',source:story.imageSource||story.source||'Publisher',href:story.url};
    }
  }catch{}
  return null;
}

function bodyTag(s){
  const text=`${s.source||''} ${s.title||''}`;
  if(s.source==='FDA'||/\bFDA\b|\bCDER\b|\bPDUFA\b|\bGDUFA\b/i.test(s.source||''))return 'FDA';
  if(s.source==='EMA'||/\bEMA\b|\bCHMP\b/i.test(s.source||''))return 'EMA';
  if(s.source==='NMPA'||/\bNMPA\b/i.test(text))return 'NMPA';
  return 'Industry';
}
function placeholderFor(s){
  const b=bodyTag(s);
  if(b==='FDA')return '/news-placeholder-fda.svg';
  if(b==='EMA')return '/news-placeholder-ema.svg';
  if(b==='NMPA')return '/news-placeholder-nmpa.svg';
  return '/news-placeholder-lab.svg';
}
function categoryOf(s){
  const rt=s.resourceType||'';
  if(rt==='regulatory-training')return 'training';
  if(rt==='biologics-nda')return 'biologics';
  const txt=`${s.title||''} ${s.summary||''}`;
  if(/\b(bispecific|monoclonal|fusion protein|antibody|adc trial)\b/i.test(txt))return 'biologics';
  if(/\b(sbia|learning resource|training|webinar|formal meetings under pdufa)\b/i.test(txt))return 'training';
  if(/\b(approv|nda|bla|chmp|inspection|pre-approval|reject|safety|halts|recall|pdufa|gdufa|framework|legislation|untitled|compliance|warning|rare disease|meeting)\b/i.test(txt))return 'approvals';
  if(/\b(cdmo|cmo|manufactur|plant|site|facility|layoff|cuts|scale-up|transfer|purification|biotech|m&a|investment|partnership|molecular glue|rebounding)\b/i.test(txt))return 'cdmo';
  return 'api';
}
const catLabel=(cat,zh)=>({
  approvals:T(zh,'Approvals & Inspections','审批与检查'),
  biologics:T(zh,'Biologics & NDA Filings','生物药与注册受理'),
  training:T(zh,'Regulatory Training & Resources','监管培训与资料'),
  cdmo:T(zh,'CDMO & Manufacturing','CDMO 与制造'),
  api:T(zh,'API & Intermediates','原料药与中间体')
}[cat]||T(zh,'API & Intermediates','原料药与中间体'));

function dateMetaLabel(item,zh){
  if(item.publishedAtLabel||item.publishedAtLabelZh)return T(zh,'Published '+item.publishedAtLabel,'原文发布 '+(item.publishedAtLabelZh||item.publishedAtLabel));
  if(item.eventDate)return T(zh,`Event ${fmtDate(item.eventDate,false)}${item.collectedAt?' · Collected '+fmtDate(item.collectedAt,false):''}`,`活动日期 ${fmtDate(item.eventDate,true)}${item.collectedAt?' · 收录 '+fmtDate(item.collectedAt,true):''}`);
  if(item.resourceType==='regulatory-training'&&!item.date)return T(zh,`Evergreen resource${item.collectedAt?' · Collected '+fmtDate(item.collectedAt,false):''}`,`常设资料库${item.collectedAt?' · 收录 '+fmtDate(item.collectedAt,true):''}`);
  if(item.date)return T(zh,`Published ${fmtDate(item.date,false)}`,`原文发布 ${fmtDate(item.date,true)}`);
  return T(zh,`Collected ${fmtDate(item.collectedAt||item.editionDate,false)}`,`收录 ${fmtDate(item.collectedAt||item.editionDate,true)}`);
}

function editorialAnalysis(s,cat,zh){
  const txt=`${s.title||''} ${s.summary||''}`.toLowerCase();
  if(/gsk halts|5 adc trials/.test(txt))return {
    exec:T(zh,'GSK paused enrollment across five ADC studies during a safety review, highlighting heightened scrutiny on payload-linker programs.','GSK 在安全性审查期间暂停 5 项 ADC 临床入组，凸显监管层对高活性偶联药物项目的审慎态度。'),
    impact:T(zh,'Separate high-potency payload OEB-5 sourcing from standard API vendors and audit containment qualification records early.','ADC/高活性项目需将 OEB-5 毒素与普通原料药供应商隔离评估，提前核查密闭防护验证记录。')
  };
  if(/19 biotechs closed/.test(txt))return {
    exec:T(zh,'Even amid broader market recovery, 19 biotechs wound down operations in 2026, underscoring persistent sponsor financing pressure.','尽管板块回暖，2026 年仍有 19 家生物科技企业关停，显示中小研发企业现金流压力依然显著。'),
    impact:T(zh,'Structure milestone-based raw-material POs and confirm partner solvency before committing to multi-year dedicated capacity.','签署长周期专属产能前，建议采用分阶段采购订单并核实合作方财务稳健度。')
  };
  if(/m&a deals/.test(txt))return {
    exec:T(zh,'2026 biopharma M&A concentrated capital around differentiated assets with clear late-stage manufacturing pathways.','2026 年医药并购高度集中于具备明确后期制造与商业化路径的差异化管线。'),
    impact:T(zh,'Review change-control and site-assignment clauses during post-merger supplier consolidations to prevent supply gaps.','并购整合期应重点复核变更控制与厂址转移条款，防范供货衔接中断。')
  };
  if(/investment trends/.test(txt))return {
    exec:T(zh,'Investor priorities shifted toward capital-efficient clinical execution and resilient cross-border supply chains in 2026.','2026 年资本更偏好高效临床推进与更具韧性的跨国供应链布局。'),
    impact:T(zh,'Benchmark total landed cost alongside regulatory-dossier readiness rather than unit price alone during RFQ comparisons.','比价阶段应综合考量到岸总成本与注册档案成熟度，而非单一单价。')
  };
  if(/rebounding markets/.test(txt))return {
    exec:T(zh,'Broad market recovery coexisted with pricing and rare-disease policy debates across major pharmaceutical markets.','行业复苏与罕见病定价、监管政策争议在 2026 年并行出现。'),
    impact:T(zh,'Plan dual-region backup supply for specialty and orphan-drug APIs sensitive to pricing or policy resets.','对政策与价格敏感的专科/罕见病原料药，宜提前规划双区域备选供应。')
  };
  if(/volrustomig/.test(txt))return {
    exec:T(zh,'AstraZeneca discontinued its late-stage volrustomig program after Phase 3 setbacks, illustrating sudden commercial-demand shifts.','阿斯利康在 III 期受挫后终止 volrustomig，反映晚期临床项目对产能与中间体需求的突然波动。'),
    impact:T(zh,'Build flexible batch-size tiers and exit clauses into clinical-phase CDMO and key-intermediate supply agreements.','临床阶段 CDMO 与关键中间体协议中应设置弹性批量阶梯与终止机制。')
  };
  if(/molecular glue|hitgen/.test(txt))return {
    exec:T(zh,'Pfizer expanded collaboration with China-based HitGen on molecular glues, reflecting sustained global appetite for Chinese discovery chemistry.','辉瑞与成都先导拓展分子胶合作，体现跨国药企对中国创新化学与早期工艺能力的持续关注。'),
    impact:T(zh,'Protect IP boundaries under mutual NDA and verify analytical-method transfer rights when sourcing novel intermediates from China.','在中国开展新型中间体合作时，须以双向 NDA 固化知识产权边界并明确分析方法转移权。')
  };
  if(/asymchem|pre-approval inspection/.test(txt))return {
    exec:T(zh,'Asymchem disclosed an EMA-coordinated pre-approval inspection outcome at its Tianjin 3 API facility.','凯莱英披露天津第三原料药工厂获批前检查进展，为出口欧盟高端 API 产能提供重要参考。'),
    impact:T(zh,'Request recent inspection history summaries and CAPA closure records when evaluating export-oriented China API sites.','评估出口型中国 API 场地时，应同步核验近期检查历史摘要与 CAPA 闭环情况。')
  };
  if(/novo continues cuts|layoffs|indiana/.test(txt))return {
    exec:T(zh,'Footprint restructuring at an established US manufacturing site highlights ongoing capacity rebalancing across global networks.','跨国药企对美国基地的人力与产能调整，反映了全球制造网络持续再平衡。'),
    impact:T(zh,'Monitor lead-time drift and line-allocation notices when primary fill-finish or API supply depends on restructuring sites.','若主供或制剂厂址正处调整期，需重点跟踪交期偏移与产线排产变动。')
  };
  if(/jiacra|esuavet|antimicrobial/.test(txt))return {
    exec:T(zh,'Joint EU antimicrobial reports strengthen monitoring of veterinary and human antibiotic consumption and resistance trends.','欧盟多机构联合报告强化了人用与兽用抗微生物药物消耗及耐药趋势监测。'),
    impact:T(zh,'Verify EU-grade residual-solvent, potency and environmental-discharge compliance across β-lactam and antibiotic API suppliers.','出口欧盟的头孢/抗生素原料药须同步核查环保合规、效价与残留溶剂标准。')
  };
  if(/rare disease drug approvals|rare disease news/.test(txt))return {
    exec:T(zh,'FDA highlighted orphan and rare-disease drug approval programs emphasizing small-batch flexibility and expedited quality review.','FDA 聚焦罕见病审批通道，强调小批量柔性生产与加速质量审评衔接。'),
    impact:T(zh,'Select CMOs experienced in low-volume commercial validation and ICH Q7 traceability for rare-disease APIs.','罕见病 API 应优先考察具备小批量商业验证经验与完整 ICH Q7 追溯能力的场地。')
  };
  if(/eu pharmaceutical legislation|npl/.test(txt))return {
    exec:T(zh,'Updated EU pharmaceutical legislation revises regulatory timelines, supply-continuity obligations and environmental assessments.','欧盟新医药立法更新了审评周期、断供预防义务及环境风险评估要求。'),
    impact:T(zh,'Update EU-bound supplier quality agreements to address mandatory shortage-notification windows and CEP continuity.','面向欧盟市场的质量协议应纳入断供预警窗口与 CEP 持续维护条款。')
  };
  if(/nmpa|innovent|efdamrofusp/.test(txt))return {
    exec:T(zh,'China NMPA accepted Innovent\'s NDA for a recombinant bispecific fusion protein (biologic, not a small-molecule API).','国家药监局受理信达生物重组双特异融合蛋白新药申请（属生物药注册受理，非小分子原料药）。'),
    impact:T(zh,'Track domestic biologics filings separately from small-molecule API capacity; verify drug-substance vs chemical-API scope per site.','应将生物药注册动态与小分子原料药产能分开评估，按场地明确原液与化学原料药范围。')
  };
  if(/sbia|small business/.test(txt))return {
    exec:T(zh,'FDA Small Business & Industry Assistance resources help generic, API and emerging drug sponsors prepare compliant submissions.','FDA 中小企业与产业援助资源（SBIA）为原料药与仿制药企业提供申报合规指引。'),
    impact:T(zh,'Check whether overseas API partners follow current FDA CDER electronic filing and Q7 inspection-readiness standards.','核对海外原料药合作方是否具备最新版 FDA CDER 电子申报与 ICH Q7 迎检规范。')
  };
  if(/gdufa/.test(txt))return {
    exec:T(zh,'GDUFA III updates generic-drug user-fee commitments and facility review schedules affecting ANDA and Type II DMF timelines.','GDUFA III 更新仿制药审评付费与设施评审周期，直接关系 ANDA 与 II 类 DMF 进度。'),
    impact:T(zh,'Verify active DMF fee status and letter-of-access lead times before locking an API site into an ANDA filing.','在 ANDA 申报前核实原厂 DMF 付费激活状态及授权函出具周期。')
  };
  if(/pdufa|formal meeting/.test(txt))return {
    exec:T(zh,'FDA outlines structured PDUFA VII meeting timelines and communication practices supporting predictable NDA and BLA reviews.','FDA 明确 PDUFA VII 正式会议节点与沟通实践，提升 NDA/BLA 申报与沟通可预期性。'),
    impact:T(zh,'Synchronize API process-validation lots and stability commitments with sponsor pre-NDA meeting milestones.','将原料药工艺验证批次与稳定性计划提前对齐申办方 Pre-NDA 会议里程碑。')
  };
  if(/pre-approval inspection|reject|manufacturing issues|safety review|halts/.test(txt))return {
    exec:T(zh,'Facility inspections and clinical safety reviews continue to drive approval timelines and supply-continuity risk across drug programs.','场地获批前检查与安全性审查仍直接决定药品审批节奏与商业化断供风险。'),
    impact:T(zh,'Qualify a backup API manufacturing site with verified ICH Q7 batch traceability and documented impurity comparability.','建议提前储备具备 ICH Q7 原厂批次追溯与杂质谱比对记录的第二供应商，降低单一场地停产风险。')
  };
  if(/chmp|ema|eu pharmaceutical|antimicrobial|jiacra|esuavet|npl/.test(txt))return {
    exec:T(zh,'European regulatory updates shape dossier expectations, antimicrobial stewardship and market-access criteria for EU-bound supply chains.','欧盟监管动态持续更新注册档案要求、抗微生物药管理及准入标准，影响出口欧盟供应链。'),
    impact:T(zh,'Confirm site-specific CEP applicability, EU GMP scope and residual-impurity alignment prior to qualification lots.','面向欧盟市场的项目须在评估样阶段确认具体厂址 CEP 适用性、EU GMP 范围及杂质控制一致性。')
  };
  if(/molecular glue|m&a|investment|biotechs closed|rebounding|stocks|volrustomig/.test(txt))return {
    exec:T(zh,'Capital reallocation and strategic partnerships reflect shifting demand toward differentiated, complex API and CDMO capabilities.','资本重新配置与战略合作表明市场需求正进一步向高壁垒原料药、差异化工艺与定制 CDMO 能力集中。'),
    impact:T(zh,'Re-verify partner financial stability, dedicated capacity commitment and change-control clauses during annual supplier reviews.','年度供应商复审中应重新评估合作方财务稳健性、专属产能承诺及变更控制条款。')
  };
  return {
    exec:T(zh,`Regulatory and industry signal published by ${s.source||'source publication'} affecting pharmaceutical sourcing and quality planning.`,`来自 ${s.source||'原始媒体'} 的行业与监管信号，对原料药采购、质量合规及供应商评估具有参考意义。`),
    impact:cat==='approvals'
      ?T(zh,'Verify whether site licenses, batch COAs and DMF/CEP status match your destination market before qualification.','在推进项目准入前，核查目标厂址生产许可、原厂批次 COA 与对应市场 DMF/CEP 状态是否匹配。')
      :cat==='cdmo'
      ?T(zh,'Benchmark partner process capability, containment level and tech-transfer documentation before signing supply terms.','签约前评估制造合作方工艺能力、密闭防护等级与技术转移文件完整性。')
      :T(zh,'Confirm CAS identity, pharmacopoeia grade, impurity profile and dual-source availability per project.','按具体项目确认 CAS 身份、药典等级、杂质谱及双来源供应可行性。')
  };
}

function relatedCaps(s,cat,zh){
  const txt=`${s.title||''} ${s.summary||''}`.toLowerCase();
  const out=[];
  if(/ferment|antibiotic|polyene|antifungal|antimicrobial|macrolide/.test(txt))out.push([T(zh,'Fermentation APIs','发酵原料药'),L(zh,'/sourcing/fermentation-apis/')]);
  if(/cephalosporin|beta-lactam|sterile/.test(txt))out.push([T(zh,'Cephalosporin APIs','头孢类原料药'),L(zh,'/sourcing/cephalosporin-apis/')]);
  if(/inhal|respirat|microniz|psd/.test(txt))out.push([T(zh,'Inhalation APIs','吸入用原料药'),L(zh,'/sourcing/inhalation-apis/')]);
  if(/cdmo|manufactur|plant|inspection|partnership|molecular glue/.test(txt))out.push([T(zh,'CDMO & Tech Transfer','CDMO 与技术转移'),L(zh,'/sourcing/cdmo/fermentation-cdmo/')]);
  if(/fda|ema|nmpa|pdufa|gdufa|chmp|regulatory|approval|legislation/.test(txt))out.push([T(zh,'Quality & ICH Q7','质量与 ICH Q7 评估'),L(zh,'/quality/')]);
  if(!out.length)out.push([T(zh,'API & Intermediate Catalog','原料药与中间体目录'),L(zh,'/products')]);
  if(out.length<2)out.push([T(zh,'Second-Source Qualification','二供评估指南'),L(zh,'/insights/second-source-api-qualification/')]);
  return out.slice(0,3);
}

const css=`
.lt-nr{width:min(1240px,calc(100% - 48px));margin:0 auto;padding:28px 0 64px;color:#0f172a}
.lt-nr-hero{padding:24px 0 32px;border-bottom:1px solid #e2e8f0}
.lt-nr-kicker{font:600 12px/1.3 var(--font-mono);letter-spacing:.06em;text-transform:uppercase;color:#0f766e;margin:0 0 10px}
.lt-nr-hero h1{font-size:clamp(30px,3.6vw,46px);line-height:1.12;letter-spacing:-.03em;margin:0 0 12px;max-width:26ch;color:#0f172a}
.lt-nr-lead{font-size:17px;line-height:1.6;color:#475569;max-width:74ch;margin:0 0 26px}
.lt-nr-hero-grid{display:grid;grid-template-columns:minmax(0,1.85fr) minmax(0,1fr);gap:24px;align-items:stretch}
.lt-nr-guide{display:flex!important;flex-direction:column!important;justify-content:center;background:linear-gradient(155deg,#0f172a 0%,#0c4a6e 100%)!important;color:#fff!important;border:0!important;border-radius:12px!important;padding:24px 26px!important;text-decoration:none!important}
.lt-nr-guide .press-copy{padding:0!important;display:flex;flex-direction:column;gap:12px}
.lt-nr-guide-badge{display:inline-flex;align-self:flex-start;padding:4px 10px;border-radius:999px;background:rgba(56,189,248,.18);border:1px solid rgba(186,230,253,.35);color:#e0f2fe;font:600 11.5px/1.2 var(--font-mono);letter-spacing:.04em;text-transform:uppercase}
.lt-nr-guide h2{color:#fff!important;font-size:clamp(22px,2.3vw,30px);line-height:1.22;margin:0}
.lt-nr-guide p{color:#cbd5e1!important;font-size:15px;line-height:1.6;margin:0;max-width:58ch}
.lt-nr-guide-actions{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:8px;padding-top:6px}
.lt-nr-btn-light{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 18px;border-radius:8px;border:0;background:#fff;color:#0f172a;font-size:14px;font-weight:600;cursor:pointer;text-decoration:none}
.lt-nr-btn-light:hover{background:#f0f9ff;color:#0369a1}
.lt-nr-link-light{display:inline-flex;align-items:center;min-height:44px;padding:0 4px;color:#e0f2fe!important;font-size:14px;font-weight:500;text-decoration:underline!important;text-underline-offset:4px}
.lt-nr-link-light:hover{color:#fff!important}
.lt-nr-guide-points{list-style:none;margin:8px 0 0;padding:16px 0 0;border-top:1px solid rgba(255,255,255,.16);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px 14px;font-size:13px;color:#e2e8f0}
.lt-nr-guide-points li::before{content:"✓ ";color:#38bdf8;font-weight:700}
.lt-nr-feed-zone{margin-top:0}
@media(max-width:720px){.lt-nr-guide-points{grid-template-columns:1fr}}
.lt-nr-alerts{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:20px;display:flex;flex-direction:column;gap:12px}
.lt-nr-alerts-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;border-bottom:1px solid #e2e8f0;padding-bottom:10px}
.lt-nr-alerts-head h2{font-size:16px;margin:0;color:#0f172a}
.lt-nr-alerts-head span{font:500 11.5px/1.2 var(--font-mono);color:#475569;white-space:nowrap}
.lt-nr-alert{display:grid;gap:4px;padding-bottom:12px;border-bottom:1px solid #e2e8f0;text-decoration:none;color:inherit}
.lt-nr-alert:last-child{border-bottom:0;padding-bottom:0}
.lt-nr-alert-meta{font:500 11.5px/1.3 var(--font-mono);color:#475569}
.lt-nr-alert strong{font-size:14px;line-height:1.4;color:#0f172a}
.lt-nr-alert:hover strong{color:#0369a1}
.lt-nr-impact-mini{font-size:12.5px;line-height:1.48;color:#115e59;background:#f0fdfa;border-left:2px solid #0f766e;padding:5px 8px;border-radius:0 4px 4px 0;margin:2px 0 0}
.lt-nr-filterbar{position:sticky;top:60px;z-index:25;background:rgba(255,255,255,.96);backdrop-filter:blur(12px);border-bottom:1px solid #e2e8f0;padding:12px 0;margin:0 0 24px;display:grid;gap:10px}
.lt-nr-filter-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;justify-content:space-between}
.lt-nr-pill-group{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.lt-nr-filter-label{font:600 11px/1 var(--font-mono);text-transform:uppercase;letter-spacing:.05em;color:#475569;margin-right:2px}
.lt-nr-chip{min-height:34px;padding:0 12px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-size:12.5px;font-weight:500;cursor:pointer;white-space:nowrap}
.lt-nr-chip:hover{border-color:#0369a1;color:#0369a1}
.lt-nr-chip[aria-pressed=true]{background:#0f172a;border-color:#0f172a;color:#fff}
.lt-nr-search-row{display:flex;align-items:center;gap:10px;flex:1 1 240px;max-width:360px;margin-left:auto}
.lt-nr-search-row input{width:100%;height:38px;border:1px solid #cbd5e1;border-radius:8px;padding:0 12px;font-size:13.5px;background:#fff}
.lt-nr-count{font:500 12px/1.2 var(--font-mono);color:#475569;white-space:nowrap}
.lt-nr-reset{border:0;background:none;color:#0369a1;font-size:12.5px;font-weight:600;cursor:pointer;padding:4px 6px}
.lt-nr-body{display:grid;grid-template-columns:minmax(0,2.2fr) minmax(270px,1fr);gap:32px;align-items:start}
.lt-nr-feed{display:grid;gap:18px;min-width:0}
.lt-nr-card{display:grid;grid-template-columns:260px minmax(0,1fr);gap:20px;padding:18px;border:1px solid #e2e8f0;border-radius:12px;background:#fff;transition:border-color .16s ease}
.lt-nr-card:hover{border-color:#94a3b8}
.lt-nr-thumb{margin:0;display:flex;flex-direction:column;gap:6px;min-width:0}
.lt-nr-thumb-box{display:block;position:relative;aspect-ratio:16/9;width:100%;border-radius:8px;overflow:hidden;background:#f1f5f9;border:1px solid #e2e8f0}
.lt-nr-thumb img{width:100%;height:100%;object-fit:cover;display:block}
.lt-nr-thumb figcaption{font-size:11px;line-height:1.35;color:#475569}
.lt-nr-thumb figcaption a{color:#0369a1;text-decoration:none}
.lt-nr-thumb figcaption a:hover{text-decoration:underline}
.lt-nr-card-body{display:flex;flex-direction:column;gap:9px;min-width:0}
.lt-nr-card-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;font:500 12px/1.3 var(--font-mono);color:#475569}
.lt-nr-cat{background:#f1f5f9;color:#0f172a;padding:2px 8px;border-radius:999px;font:600 11px/1.4 var(--font-sans)}
.lt-nr-card h3{font-size:18px;line-height:1.34;margin:0;color:#0f172a}
.lt-nr-card h3 a{color:inherit;text-decoration:none}
.lt-nr-card h3 a:hover{color:#0369a1;text-decoration:underline;text-underline-offset:3px}
.lt-nr-exec{font-size:14px;line-height:1.55;color:#334155;margin:0}
.lt-nr-implication{font-size:13.5px;line-height:1.5;color:#115e59;background:#f0fdfa;border-left:3px solid #0f766e;padding:8px 11px;border-radius:0 6px 6px 0;margin:0}
.lt-nr-caps{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:auto;padding-top:4px}
.lt-nr-caps span{font:600 11px/1 var(--font-mono);color:#475569;text-transform:uppercase;letter-spacing:.04em;margin-right:2px}
.lt-nr-caps a{font-size:12px;font-weight:500;color:#0369a1;background:#f0f9ff;border:1px solid #bae6fd;padding:3px 9px;border-radius:999px;text-decoration:none;white-space:nowrap}
.lt-nr-caps a:hover{background:#0369a1;color:#fff;border-color:#0369a1}
.lt-nr-cta-band{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px 20px;background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1;border-left:4px solid #0369a1;border-radius:10px;padding:18px 22px}
.lt-nr-cta-band strong{display:block;font-size:16px;color:#0f172a;margin-bottom:3px}
.lt-nr-cta-band p{margin:0;font-size:13.5px;color:#475569}
.lt-nr-cta-actions{display:flex;flex-wrap:wrap;gap:10px}
.lt-nr-cta-primary{display:inline-flex;align-items:center;min-height:42px;padding:0 16px;border-radius:8px;background:#0369a1;color:#fff;font-size:13.5px;font-weight:600;text-decoration:none}
.lt-nr-cta-primary:hover{background:#075985;color:#fff}
.lt-nr-cta-secondary{display:inline-flex;align-items:center;min-height:42px;padding:0 14px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:13.5px;text-decoration:none}
.lt-nr-cta-secondary:hover{border-color:#0369a1;color:#0369a1}
.lt-nr-sidebar{position:sticky;top:150px;display:grid;gap:18px;min-width:0}
.lt-nr-widget{background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:20px;display:grid;gap:12px}
.lt-nr-widget h2{font-size:16px;margin:0;color:#0f172a}
.lt-nr-widget p{font-size:13px;line-height:1.5;color:#475569;margin:0}
.lt-nr-widget form{display:grid;gap:10px}
.lt-nr-widget label{font-size:12.5px;font-weight:600;color:#0f172a;display:grid;gap:4px}
.lt-nr-widget input,.lt-nr-widget select{width:100%;height:40px;border:1px solid #cbd5e1;border-radius:8px;padding:0 10px;background:#fff;font-size:13.5px}
.lt-nr-widget button{min-height:42px;border:0;border-radius:8px;background:#0369a1;color:#fff;font-size:14px;font-weight:600;cursor:pointer}
.lt-nr-widget button:hover{background:#075985}
.lt-nr-tags{display:flex;flex-wrap:wrap;gap:6px}
.lt-nr-tags a{font-size:12.5px;font-weight:500;color:#0f172a;background:#fff;border:1px solid #cbd5e1;padding:5px 10px;border-radius:6px;text-decoration:none}
.lt-nr-tags a:hover{border-color:#0369a1;color:#0369a1}
.lt-nr-sources-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.lt-nr-sources-grid a{display:grid;gap:2px;padding:9px 10px;border:1px solid #e2e8f0;border-radius:8px;background:#fff;text-decoration:none;color:#0f172a}
.lt-nr-sources-grid a:hover{border-color:#0369a1}
.lt-nr-sources-grid strong{font-size:12.5px}
.lt-nr-sources-grid span{font-size:11px;color:#475569;line-height:1.3}
.lt-nr-empty{padding:28px;border:1px dashed #cbd5e1;border-radius:12px;text-align:center;background:#f8fafc;display:grid;gap:10px;justify-items:center}
.lt-nr-archive{margin-top:44px;padding-top:28px;border-top:1px solid #e2e8f0}
.lt-nr-archive>h2{font-size:24px;margin:0 0 8px}
.lt-nr-archive>p{font-size:14px;color:#475569;margin:0 0 18px}
.lt-nr-month{border:1px solid #e2e8f0;border-radius:10px;margin-bottom:10px;background:#fff;overflow:hidden}
.lt-nr-month summary{cursor:pointer;padding:14px 18px;font-weight:600;color:#0f172a;display:flex;justify-content:space-between;align-items:center;list-style:none}
.lt-nr-month summary::-webkit-details-marker{display:none}
.lt-nr-month summary span{font:500 12px/1 var(--font-mono);color:#475569}
.lt-nr-month ul{list-style:none;margin:0;padding:0 18px 14px;display:grid;gap:8px;border-top:1px solid #e2e8f0}
.lt-nr-month li{display:flex;justify-content:space-between;align-items:baseline;gap:14px;padding-top:10px;border-top:1px solid #f1f5f9;font-size:14px}
.lt-nr-month li:first-child{border-top:0}
.lt-nr-month a{color:#0f172a;text-decoration:none;font-weight:500}
.lt-nr-month a:hover{color:#0369a1;text-decoration:underline}
.lt-nr-month time{font:500 12px/1.2 var(--font-mono);color:#475569;white-space:nowrap}
.lt-nr-dialog{border:0;padding:0;background:transparent;max-width:min(520px,calc(100vw - 24px));width:100%}
.lt-nr-dialog::backdrop{background:rgba(15,23,42,.52);backdrop-filter:blur(4px)}
.lt-nr-dialog-card{background:#fff;border:1px solid #cbd5e1;border-radius:14px;padding:26px;display:grid;gap:14px;box-shadow:0 24px 60px rgba(15,23,42,.22)}
.lt-nr-dialog-head{display:flex;justify-content:space-between;align-items:start;gap:12px}
.lt-nr-dialog-head h2{font-size:20px;margin:0;color:#0f172a}
.lt-nr-dialog-close{width:36px;height:36px;border-radius:50%;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:18px;cursor:pointer;flex:none}
.lt-nr-dialog-card p{font-size:14px;line-height:1.55;color:#475569;margin:0}
.lt-nr-dialog-actions{display:grid;gap:10px}
.lt-nr-dialog-primary{display:inline-flex;align-items:center;justify-content:center;min-height:44px;border-radius:8px;background:#0369a1;color:#fff;font-weight:600;font-size:14px;text-decoration:none;border:0;cursor:pointer;padding:0 16px}
.lt-nr-dialog-primary:hover{background:#075985;color:#fff}
.lt-nr-dialog-form{display:grid;gap:10px;padding-top:12px;border-top:1px solid #e2e8f0}
.lt-nr-dialog-form label{font-size:12.5px;font-weight:600;display:grid;gap:4px}
.lt-nr-dialog-form input{height:40px;border:1px solid #cbd5e1;border-radius:8px;padding:0 12px;font-size:14px}
.lt-nr-dialog-note{font-size:12px;color:#475569}
@media(max-width:1024px){.lt-nr-body{grid-template-columns:1fr}.lt-nr-sidebar{position:static}.lt-nr-hero-grid{grid-template-columns:1fr}.lt-nr-alerts{order:-1}}
html[lang^=zh] .lt-nr-hero h1{max-width:100%}
@media(max-width:720px){.lt-nr{width:calc(100% - 32px);padding-top:18px}.lt-nr-card{grid-template-columns:1fr;gap:14px;padding:14px}.lt-nr-search-row{max-width:100%;margin-left:0}.lt-nr-filterbar{position:static}.lt-nr-chip{min-height:40px}.lt-nr-month li{flex-direction:column;gap:4px}.lt-nr-cta-band{padding:18px}.lt-nr-guide{padding:22px!important}}
`;

const sourceDirectory=[
  ['FDA','https://www.fda.gov/news-events/newsroom/press-announcements','US drug regulation','美国药品监管'],
  ['EMA','https://www.ema.europa.eu/en/news-events/rss-feeds','EU medicines regulation','欧盟药品监管'],
  ['NMPA','https://english.nmpa.gov.cn/news.html','China medicines regulation','中国药品监管'],
  ['BioSpace','https://www.biospace.com/all-news','Biopharma industry news','医药产业新闻'],
  ['MHRA','https://www.gov.uk/government/organisations/medicines-and-healthcare-products-regulatory-agency','UK medicines regulation','英国药品监管'],
  ['PR Newswire','https://www.prnewswire.com/news-releases/health-latest-news/','Company announcements','企业公告']
];

export function renderNewsroomV2(html,path,archive,contentNews,zhMap={}){
  const zh=path.startsWith('/zh/');
  const pdf=zh?'/uploads/public-guides/lentotech-buyer-qualification-zh.pdf':'/uploads/public-guides/lentotech-buyer-qualification-en.pdf';
  const guide=contentNews.find(x=>x.id==='editorial-cdmo-guide')||{id:'editorial-cdmo-guide',title:'A practical starting point for API manufacturing and CDMO selection',summary:'Evaluate technical fit, quality systems, documentation scope and transfer readiness before committing to a manufacturing partner.'};
  const guideHref='/news-'+guide.id;
  const extraZh={
    'CDER Small Business and Industry Assistance (SBIA) Learn':'FDA CDER 中小企业与产业援助学习资源',
    'CDER Small Business & Industry Assistance (SBIA)':'FDA CDER 中小企业与产业援助学习资源',
    '5 biopharma stocks to watch in 2027':'2027 年值得关注的 5 家生物医药企业动向',
    'GDUFA III Reauthorization':'GDUFA III 仿制药用户付费法案续授权',
    'Multi-agency report emphasises need for sustained action on antimicrobial use to tackle resistance':'多机构联合报告强调持续加强抗微生物药物使用管理',
    'Rare Disease Drug Approvals':'FDA 罕见病药物审批动态',
    'Meeting highlights from the Committee for Medicinal Products for Human Use (CHMP) 7-10 December 2026':'EMA CHMP 2026 年 12 月 7–10 日会议要点',
    'Meeting highlights from CHMP 7-10 December 2026':'EMA CHMP 2026 年 12 月 7–10 日会议要点',
    'With a year or less of cash on hand, 3 biotechs cut staff in California, Massachusetts':'现金储备不足一年：3 家生物科技企业在美裁员',
    'New report provides first EU-level analysis of antimicrobial sales and use in animals':'欧盟发布首份兽用抗微生物药物销售与使用分析报告',
    'EMA welcomes publication of new EU pharmaceutical legislation':'EMA 欢迎欧盟新医药立法正式发布',
    'EMA Management Board: highlights of December 2026 meeting':'EMA 管理委员会 2026 年 12 月会议要点',
    'The FDA\'s notable approvals list records its decision for Awiqli on October 23.':'FDA 重要批准清单记录了 10 月 23 日对 Awiqli（周制剂胰岛素）的批准决定。',
    'The October CHMP meeting included positive opinions for six medicines.':'EMA CHMP 10 月会议给出 6 项药品的积极推荐意见。',
    'The FDA approval of asundexian opens a defined add-on role in secondary stroke prevention.':'FDA 批准 asundexian 为卒中二级预防开辟新的辅助治疗路径。',
    'Asymchem says the EMA coordinated pre-approval inspection at its Tianjin 3 API plant ended with zero critical observations.':'凯莱英表示 EMA 协调的天津第三原料药工厂获批前检查零严重缺陷通过。'
  };
  const allZh={...zhMap,...extraZh};
  const localizeTitle=t=>zh?(allZh[t]||allZh[cleanTitle(t)]||cleanTitle(t)):cleanTitle(t);
  const localizeSummary=txt=>{if(!zh||!txt)return txt||'';const exact=allZh[txt.trim()];if(exact)return exact;if(/[\u4e00-\u9fff]/.test(txt))return txt;return '';};

  // Build normalized feed items from industry-news.json + editorial insights.
  const digestEditions=[];
  const feedItems=[];
  const seenUrls=new Set();
  for(const ed of archive||[]){
    const kept=(ed.stories||[]).filter(v=>!unsafeRetail.test(v.title)&&relevantRx.test(`${v.title} ${v.summary||''}`)).map(v=>({...v,title:cleanTitle(v.title)}));
    if(!kept.length)continue;
    digestEditions.push({date:ed.date,publishedAt:ed.publishedAt||ed.date,modifiedAt:ed.modifiedAt||ed.publishedAt||ed.date,headline:kept[0].title,count:kept.length,slug:'/news-industry-brief-'+ed.date});
    for(const s of kept){
      if(s.url&&seenUrls.has(s.url))continue;
      if(s.url)seenUrls.add(s.url);
      feedItems.push({
        type:'digest',
        title:s.title,
        source:s.source||'Industry',
        body:bodyTag(s),
        cat:categoryOf(s),
        date:s.date||'',
        eventDate:s.eventDate||'',
        collectedAt:s.collectedAt||'',
        publishedAtLabel:s.publishedAtLabel||'',
        publishedAtLabelZh:s.publishedAtLabelZh||'',
        resourceType:s.resourceType||'',
        editionDate:ed.date,
        url:s.url,
        href:'/news-industry-brief-'+ed.date+'#'+storyId(s),
        cover:validCover(s),
        placeholder:placeholderFor(s),
        summary:s.summary||''
      });
    }
  }
  const latestEdition=digestEditions[0];
  // Exclude evergreen training resources and past events from Top 3 highlights.
  const topAlerts=feedItems.filter(x=>latestEdition&&x.editionDate===latestEdition.date&&x.cat!=='training'&&!x.eventDate).slice(0,3);

  // Include non-featured editorial insights in main feed.
  const editorialItems=(contentNews||[]).filter(x=>x.title&&x.id!=='editorial-cdmo-guide'&&!unsafeRetail.test(x.title)).map(x=>({
    type:'insight',
    title:cleanTitle(x.title),
    source:x.category||'LentoTech',
    body:bodyTag({source:x.category||'',title:x.title}),
    cat:categoryOf(x),
    date:x.date||'2026-10-15',
    editionDate:x.date||'2026-10-15',
    url:O+'/news-'+x.id,
    href:'/news-'+x.id,
    cover:validCover(x),
    placeholder:placeholderFor({source:x.category||'',title:x.title}),
    summary:x.summary||''
  }));

  // Combine: latest digest items first, then editorial insights, then remaining recent digest items (cap feed DOM cleanly at 24 cards; archive holds all 33 editions!).
  const feed=[...feedItems.slice(0,12),...editorialItems,...feedItems.slice(12,21)];

  const renderThumb=item=>{
    const imgSrc=item.cover?item.cover.url:item.placeholder;
    const alt=item.cover
      ?(item.cover.alt||`${item.cover.source} ${T(zh,'original article image: ','原文配图：')}${localizeTitle(item.title)}`)
      :'';
    const caption=item.cover
      ?`${T(zh,'Image source: ','图片来源：')}<a href="${E(item.cover.href)}" target="_blank" rel="nofollow noopener noreferrer">${E(item.cover.source)}</a>`
      :T(zh,'Section graphic · Not source photo','栏目图示 · 非原文配图');
    return `<figure class="lt-nr-thumb" data-nr-thumb><span class="lt-nr-thumb-box"><img src="${E(imgSrc)}" alt="${E(alt)}"${item.cover?'':' aria-hidden="true"'} width="640" height="360" loading="lazy" decoding="async"${item.cover?' referrerpolicy="no-referrer" data-fallback="'+E(item.placeholder)+'" data-fallback-label="'+E(T(zh,'Section graphic · Not source photo','栏目图示 · 非原文配图'))+'"':''}></span><figcaption>${caption}</figcaption></figure>`;
  };

  const renderCtaBand=idx=>`<aside class="lt-nr-cta-band" data-nr-infeed="${idx}" aria-label="${E(T(zh,'Sourcing quote assistance','采购报价协助'))}"><div><strong>${T(zh,'24-Hour Backup API & CDMO Sourcing Quotes','24 小时备选原料药与 CDMO 寻源评估')}</strong><p>${T(zh,'Share molecule, CAS number and target market to verify qualified China manufacturing sites and COA/DMF scope.','提交分子名、CAS 号与目标市场，核验中国合规生产场地与 COA/DMF 资料范围。')}</p></div><div class="lt-nr-cta-actions"><a class="lt-nr-cta-primary" href="${E(L(zh,'/contact')+'?source=news-infeed')}">${T(zh,'Request backup quote →','申请备选报价 →')}</a><a class="lt-nr-cta-secondary" href="${E(L(zh,'/products'))}">${T(zh,'Browse 95 APIs','浏览 95 项原料')}</a></div></aside>`;

  const feedHtml=feed.map((item,i)=>{
    const an=editorialAnalysis(item,item.cat,zh);
    const caps=relatedCaps(item,item.cat,zh);
    const displayTitle=localizeTitle(item.title);
    const searchKey=E(`${item.title} ${displayTitle} ${item.source} ${item.body} ${catLabel(item.cat,zh)} ${item.date}`.toLowerCase());
    const timeAttr=item.eventDate||item.date||item.collectedAt||item.editionDate;
    const card=`<article class="lt-nr-card" data-body="${E(item.body)}" data-cat="${E(item.cat)}" data-search="${searchKey}">${renderThumb(item)}<div class="lt-nr-card-body"><div class="lt-nr-card-meta"><span>${E(item.source)}</span><span aria-hidden="true">·</span><span class="lt-nr-cat">${E(catLabel(item.cat,zh))}</span><span aria-hidden="true">·</span><time datetime="${E(timeAttr)}">${E(dateMetaLabel(item,zh))}</time></div><h3><a href="${E(item.href)}">${E(displayTitle)}</a></h3><p class="lt-nr-exec">${E(localizeSummary(item.summary)||an.exec)}</p><p class="lt-nr-implication"><strong>${T(zh,'LentoTech Supply Chain Implication: ','兰途供应链研判：')}</strong>${E(an.impact)}</p><div class="lt-nr-caps"><span>${T(zh,'Related','相关能力')}</span>${caps.map(([lbl,u])=>`<a href="${E(u)}">${E(lbl)}</a>`).join('')}</div></div></article>`;
    return ((i===5||i===13)&&i<feed.length-1)?card+renderCtaBand(i===5?1:2):card;
  }).join('');

  // Group all editions by month for crawlable collapsible accordion.
  const byMonth=new Map();
  for(const ed of digestEditions){
    const ym=String(ed.date||'').slice(0,7);
    if(!byMonth.has(ym))byMonth.set(ym,[]);
    byMonth.get(ym).push(ed);
  }
  const archiveHtml=[...byMonth.entries()].map(([ym,list],idx)=>`<details class="lt-nr-month"${idx===0?' open':''}><summary>${E(fmtMonth(ym,zh))}<span>${list.length} ${zh?'期':(list.length===1?'edition':'editions')}</span></summary><ul>${list.map(ed=>`<li><a href="${E(ed.slug)}">${E(localizeTitle(ed.headline))}</a><time datetime="${E(ed.date)}">${E(fmtDate(ed.date,zh))} · ${ed.count} ${zh?'条':(ed.count===1?'item':'items')}</time></li>`).join('')}</ul></details>`).join('');

  const pageTitle=T(zh,'Pharma Supply Chain, Regulatory & API Sourcing Intelligence | LentoTech','医药供应链、法规动态与原料药寻源情报 | 兰途科技 LentoTech');
  const pageDesc=T(zh,'Daily FDA, EMA and NMPA regulatory alerts, API manufacturing intelligence and CDMO selection guides with supply-chain analysis and sourcing support.','聚焦 FDA、EMA、NMPA 药品监管动态、原料药制造与 CDMO 选型指南，提供供应链影响分析、原厂合规资料核查与备选寻源支持。');
  const h1=T(zh,'Pharma Supply Chain, Regulatory & API Sourcing Intelligence','医药供应链、法规动态与原料药寻源情报');
  const main=`<main id="main" class="lt-nr">
    <section class="lt-nr-hero" aria-labelledby="lt-nr-title">
      <p class="lt-nr-kicker">${T(zh,'LentoTech · Regulatory & Supply Intelligence','兰途科技 · 法规与供应链情报台')}</p>
      <h1 id="lt-nr-title">${E(h1)}</h1>
      <p class="lt-nr-lead">${T(zh,'Track FDA, EMA and NMPA compliance developments, API manufacturing signals and CDMO selection benchmarks with supply-chain impact takeaways for sourcing teams.','围绕 FDA、EMA、NMPA 监管动态、原料药与中间体制造以及 CDMO 选型，提供可执行的质量合规研判与备选寻源指引。')}</p>
      <div class="lt-nr-hero-grid">
        <article class="press-feature lt-nr-guide">
          <div class="press-copy">
            <span class="lt-nr-guide-badge">${T(zh,'Featured Procurement Guide · LT-QA-01','精选采购指南 · LT-QA-01')}</span>
            <h2>${T(zh,'A practical starting point for API manufacturing and CDMO selection','原料药制造与 CDMO 合作方评估实用起点')}</h2>
            <p>${T(zh,'Structured evaluation framework covering process fit, ICH Q7 quality systems, original COA / DMF / CEP dossier readiness and technology-transfer execution before commercial commitment.','系统梳理工艺匹配度、ICH Q7 质量体系、原厂批次 COA / DMF / CEP 资料范围与技术转移准备要点，降低单一场地与跨国合规风险。')}</p>
            <ul class="lt-nr-guide-points">
              <li>${T(zh,'Site & license verification','实体厂址与许可核验')}</li>
              <li>${T(zh,'Original COA & MOA alignment','原厂 COA 与 MOA 对齐')}</li>
              <li>${T(zh,'DMF / CEP & change control','DMF / CEP 与变更控制')}</li>
            </ul>
            <div class="lt-nr-guide-actions">
              <button type="button" class="lt-nr-btn-light" data-open-checklist>${T(zh,'Download PDF Checklist','下载 PDF 核查清单')}</button>
              <a class="lt-nr-link-light" href="${E(guideHref)}">${T(zh,'Read full guide →','阅读完整指南 →')}</a>
            </div>
          </div>
        </article>
        <aside class="lt-nr-alerts" aria-label="${E(T(zh,'Latest Edition Highlights','最新一期重点动态'))}">
          <div class="lt-nr-alerts-head">
            <h2>${T(zh,'Latest Edition Highlights','最新一期重点动态')}</h2>
            ${latestEdition?`<span>${T(zh,'Edition: ','编发：')}${E(fmtDate(latestEdition.date,zh))}</span>`:''}
          </div>
          ${topAlerts.map(a=>{const an=editorialAnalysis(a,a.cat,zh);return `<a class="lt-nr-alert" href="${E(a.href)}"><span class="lt-nr-alert-meta">${E(a.source)} · <time datetime="${E(a.date||a.editionDate)}">${E(dateMetaLabel(a,zh))}</time></span><strong>${E(localizeTitle(a.title))}</strong><p class="lt-nr-impact-mini"><strong>${T(zh,'LentoTech Impact: ','兰途研判：')}</strong>${E(an.impact)}</p></a>`;}).join('')}
        </aside>
      </div>
    </section>

    <div class="lt-nr-feed-zone">
    <div class="lt-nr-filterbar" role="region" aria-label="${E(T(zh,'News filter controls','新闻筛选栏'))}">
      <div class="lt-nr-filter-row">
        <div class="lt-nr-pill-group" data-filter-group="body">
          <span class="lt-nr-filter-label">${T(zh,'Regulator','监管机构')}</span>
          ${[['all',T(zh,'All','全部')],['FDA','FDA'],['EMA','EMA'],['NMPA','NMPA'],['Industry',T(zh,'Industry','行业动态')]].map(([v,lbl])=>`<button type="button" class="lt-nr-chip" data-filter-body="${v}" aria-pressed="${v==='all'?'true':'false'}">${E(lbl)}</button>`).join('')}
        </div>
        <div class="lt-nr-search-row">
          <input type="search" id="lt-nr-search" aria-label="${E(T(zh,'Filter headlines, regulator or keyword','按标题、机构或关键词检索'))}" placeholder="${E(T(zh,'Search headlines, FDA, CDMO…','检索标题、机构或关键词…'))}" maxlength="120" autocomplete="off">
        </div>
      </div>
      <div class="lt-nr-filter-row">
        <div class="lt-nr-pill-group" data-filter-group="cat">
          <span class="lt-nr-filter-label">${T(zh,'Category','主题分类')}</span>
          ${[['all',T(zh,'All','全部')],['api',T(zh,'API & Intermediates','原料药与中间体')],['cdmo',T(zh,'CDMO & Manufacturing','CDMO 与制造')],['approvals',T(zh,'Approvals & Inspections','审批与检查')],['biologics',T(zh,'Biologics & NDA','生物药与注册')],['training',T(zh,'Training & Resources','培训与资料')]].map(([v,lbl])=>`<button type="button" class="lt-nr-chip" data-filter-cat="${v}" aria-pressed="${v==='all'?'true':'false'}">${E(lbl)}</button>`).join('')}
        </div>
        <div class="lt-nr-pill-group">
          <span class="lt-nr-count" id="lt-nr-count" aria-live="polite">${T(zh,`Showing ${feed.length} of ${feed.length} briefings`,`共 ${feed.length} 条情报`)}</span>
          <button type="button" class="lt-nr-reset" id="lt-nr-reset" hidden>${T(zh,'Reset','重置筛选')}</button>
        </div>
      </div>
    </div>

    <div class="lt-nr-body">
      <div class="lt-nr-feed" id="lt-nr-feed">
        ${feedHtml}
        <div class="lt-nr-empty" id="lt-nr-empty" hidden>
          <p>${T(zh,'No briefings match your active filters. Reset filters or ask our Shanghai technical desk about your specific molecule or regulatory requirement.','未找到匹配该筛选条件的情报。您可以重置筛选，或直接向上海技术台查询具体物料与法规需求。')}</p>
          <a class="lt-nr-cta-primary" href="${E(L(zh,'/contact')+'?source=news-empty')}">${T(zh,'Submit sourcing request →','提交定制寻源需求 →')}</a>
        </div>
      </div>

      <aside class="lt-nr-sidebar" aria-label="${E(T(zh,'Quick sourcing and topic hubs','快捷寻源与专题导航'))}">
        <section class="lt-nr-widget" aria-labelledby="lt-nr-qs-title">
          <h2 id="lt-nr-qs-title">${T(zh,'Quick Sourcing Request','快捷寻源评估')}</h2>
          <p>${T(zh,'Enter material and market to jump straight into our private, Turnstile-verified RFQ desk.','填写物料与目标市场，跳转至受保护的私密询单页（自动预填，不通过 URL 传递邮箱）。')}</p>
          <form id="lt-nr-quick-form" action="${E(L(zh,'/contact'))}">
            <input type="hidden" name="source" value="news-sidebar">
            <label>${T(zh,'API / CAS Number','API / CAS 号')}<input type="text" name="product" maxlength="120" placeholder="${E(T(zh,'e.g. Amphotericin B or 1397-89-3','例如 Amphotericin B 或 1397-89-3'))}" required></label>
            <label>${T(zh,'Target Market','目标市场')}<select name="market"><option value="US">${T(zh,'United States (US / FDA)','美国 (US / FDA)')}</option><option value="EU">${T(zh,'European Union (EU / EMA)','欧盟 (EU / EMA)')}</option><option value="CN">${T(zh,'China (CN / NMPA)','中国 (CN / NMPA)')}</option><option value="Global">${T(zh,'Global / Other','多市场 / 其他')}</option></select></label>
            <label>${T(zh,'Priority Need','需求类型')}<select name="topic"><option value="Product sourcing">${T(zh,'Backup API / Intermediate Sourcing','备选 API / 中间体寻源')}</option><option value="CDMO project">${T(zh,'CDMO Development & Scale-Up','CDMO 定制研发与放大')}</option><option value="Supplier search">${T(zh,'Second-Source & COA/DMF Review','二供评估与 COA/DMF 核查')}</option></select></label>
            <button type="submit">${T(zh,'Continue to Quote & Dossier →','前往提交报价与资料需求 →')}</button>
          </form>
        </section>

        <section class="lt-nr-widget" aria-labelledby="lt-nr-hubs-title">
          <h2 id="lt-nr-hubs-title">${T(zh,'Topic Hubs','核心专题枢纽')}</h2>
          <div class="lt-nr-tags">
            <a href="${E(L(zh,'/sourcing/fermentation-apis/'))}">${T(zh,'Fermentation','发酵原料药')}</a>
            <a href="${E(L(zh,'/sourcing/inhalation-apis/'))}">${T(zh,'Inhalation','吸入微粉化')}</a>
            <a href="${E(L(zh,'/sourcing/cephalosporin-apis/'))}">${T(zh,'Cephalosporins','头孢无菌线')}</a>
            <a href="${E(L(zh,'/sourcing/quinolone-apis/'))}">${T(zh,'Quinolones','喹诺酮手性')}</a>
            <a href="${E(L(zh,'/quality/'))}">DMF / CEP</a>
            <a href="${E(L(zh,'/sourcing/cdmo/fermentation-cdmo/'))}">${T(zh,'CDMO Scale-Up','CDMO 放大')}</a>
            <a href="${E(L(zh,'/insights/second-source-api-qualification/'))}">${T(zh,'Second-Source','二供评估')}</a>
            <a href="${E(L(zh,'/sourcing/pharmaceutical-intermediates/'))}">${T(zh,'Intermediates','重点中间体')}</a>
          </div>
        </section>

        <section class="lt-nr-widget" id="news-sources" aria-labelledby="lt-nr-src-title">
          <h2 id="lt-nr-src-title">${T(zh,'News Sources','官方与权威信息源')}</h2>
          <div class="lt-nr-sources-grid">
            ${sourceDirectory.map(([n,u,enD,zhD])=>`<a href="${E(u)}" target="_blank" rel="noopener noreferrer"><strong>${E(n)}</strong><span>${E(T(zh,enD,zhD))}</span></a>`).join('')}
          </div>
        </section>
      </aside>
    </div>
    </div>

    <section class="lt-nr-archive" id="previous-editions" aria-labelledby="lt-nr-arch-title">
      <h2 id="lt-nr-arch-title">${T(zh,'Monthly Regulatory Brief Archive','按月归档的往期日报')}</h2>
      <p>${T(zh,'Previous daily briefings are grouped by month for cleaner scanning while keeping every edition directly crawlable.','所有往期编发日报按月份折叠归档，保持页面简洁且便于全文检索与查阅。')}</p>
      ${archiveHtml}
    </section>

    <dialog class="lt-nr-dialog" id="lt-checklist-dialog" aria-labelledby="lt-cl-title">
      <div class="lt-nr-dialog-card">
        <div class="lt-nr-dialog-head">
          <h2 id="lt-cl-title">${T(zh,'Download LT-QA-01 Buyer Qualification Checklist','下载 LT-QA-01 买方资质核查清单')}</h2>
          <button type="button" class="lt-nr-dialog-close" data-close-checklist aria-label="${E(T(zh,'Close','关闭'))}">×</button>
        </div>
        <p>${T(zh,'Covers legal manufacturing site verification, batch COA/MOA alignment, DMF/CEP applicability and change-control checkpoints (direct PDF download).','包含实体制造场地核验、原厂批次 COA/MOA 对齐、DMF/CEP 适用性及变更控制要点（真实 PDF 文件，直接下载）。')}</p>
        <div class="lt-nr-dialog-actions">
          <a class="lt-nr-dialog-primary" href="${E(pdf)}" download>${T(zh,'Download PDF Checklist →','立即下载 PDF 清单 →')}</a>
        </div>
        <form class="lt-nr-dialog-form" action="${E(L(zh,'/contact'))}">
          <input type="hidden" name="source" value="news-checklist">
          <input type="hidden" name="intent" value="documents">
          <input type="hidden" name="docs" value="COA">
          <label>${T(zh,'Need a molecule-specific dossier checklist? Enter API / CAS','需要按具体物料定制核查包？输入 API / CAS')}<input type="text" name="product" maxlength="120" placeholder="${E(T(zh,'e.g. Caspofungin acetate · 179463-17-3','例如 Caspofungin acetate · 179463-17-3'))}"></label>
          <button type="submit" class="lt-nr-dialog-primary" style="background:#0f172a">${T(zh,'Request tailored checklist →','前往上海技术台申请定制清单 →')}</button>
          <p class="lt-nr-dialog-note">${T(zh,'Privacy note: corporate email and verification are collected only inside our private /contact desk.','提示：保密联系信息与人机校验仅在 /contact 私密通道填写。')}</p>
        </form>
      </div>
    </dialog>
  </main>`;

  // Rich CollectionPage + ItemList + NewsArticle + BreadcrumbList JSON-LD
  const canonicalUrl=O+(zh?'/zh/news':'/news');
  const schema={
    '@context':'https://schema.org',
    '@graph':[
      {'@type':'BreadcrumbList','@id':canonicalUrl+'#breadcrumbs',itemListElement:[
        {'@type':'ListItem',position:1,name:T(zh,'Home','首页'),item:O+(zh?'/zh/':'/')},
        {'@type':'ListItem',position:2,name:T(zh,'News & Intelligence','情报与法规'),item:canonicalUrl}
      ]},
      {'@type':'CollectionPage','@id':canonicalUrl+'#collection',url:canonicalUrl,name:pageTitle,description:pageDesc,inLanguage:zh?'zh-CN':'en',isPartOf:{'@id':O+'/#website'},breadcrumb:{'@id':canonicalUrl+'#breadcrumbs'},mainEntity:{'@id':canonicalUrl+'#newslist'}},
      {'@type':'ItemList','@id':canonicalUrl+'#newslist',numberOfItems:feed.length,itemListElement:feed.slice(0,20).map((item,i)=>({
        '@type':'ListItem',position:i+1,item:{
          '@type':'NewsArticle',
          headline:localizeTitle(item.title),
          url:O+item.href,
          datePublished:item.date||item.eventDate||undefined,
          dateModified:item.collectedAt||item.editionDate||item.date||undefined,
          inLanguage:zh?'zh-CN':'en',
          ...(item.cover?{image:item.cover.url}:{}),
          author:{'@type':'Organization',name:'LentoTech Regulatory & Supply Intelligence Desk'},
          publisher:{'@type':'Organization','@id':O+'/#organization',name:'LentoTech PharmTech Co., Ltd.'},
          mainEntityOfPage:O+item.href,
          ...(item.url&&item.type==='digest'?{citation:item.url}:{})
        }
      }))}
    ]
  };

  let out=html
    .replace(/<title>[^<]*<\/title>/,`<title>${E(pageTitle)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${E(pageDesc)}">`)
    .replace(/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="${E(pageTitle)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="${E(pageDesc)}">`)
    .replace(/<meta name="twitter:title" content="[^"]*">/,`<meta name="twitter:title" content="${E(pageTitle)}">`)
    .replace(/<meta name="twitter:description" content="[^"]*">/,`<meta name="twitter:description" content="${E(pageDesc)}">`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g,m=>m.includes('"@type":"Organization"')||m.includes('"@type":"WebSite"')?m:'')
    .replace('</head>',`<style>${css.replace(/\n/g,'')}</style><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script></head>`)
    .replace(/<main\b[^>]*>[\s\S]*?<\/main>/,main);
  return out;
}
