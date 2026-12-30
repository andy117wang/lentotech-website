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
const relevantRx=/\b(?:api|apis|cdmo|cmo|gmp|cgmp|dmf|cep|cmc|manufactur\w*|ferment\w*|purification|supply chain|supply-chain|quality control|quality assurance|site inspection|drug shortages?|drug substance|drug product|active pharmaceutical|regulatory guidance|framework|process validation|process development|containment|technology transfer|user fee amendments|formulation|molecular glue partnership|drug application|PDUFA|GDUFA|CHMP|CDER|pharmaceutical legislation|rare disease drug|antimicrobial|biopharma|biotechs|Phase 3|ADC trials|investment trends|rebounding markets|accelerated approval|fda feedback|registrational)\b|原料药|制剂|发酵|生产|供应链|质量|药品监管/i;
const cleanTitle=t=>String(t||'').replace(/\s+-\s+\d{5,8}\s+-\s+\d{1,2}\/\d{1,2}\/\d{4}\s*$/,'').replace(/https?:\/\/[^\s]+/g,'').replace(/\s{2,}/g,' ').trim();
const coverHosts={'FDA':['www.fda.gov'],'EMA':['www.ema.europa.eu'],'NMPA':['english.nmpa.gov.cn'],'MHRA':['assets.publishing.service.gov.uk'],'PR Newswire':['mma.prnewswire.com','mmx.prnewswire.com'],'GlobeNewswire':['ml.globenewswire.com','www.globenewswire.com'],'BioSpace':['static.biospace.com']};
const rejectImg=/logo|social[-_]?graphic|default[-_]?image|placeholder|favicon|generic[-_]?social|share[-_]?default|istock|getty|shutterstock|stock photo|adobe[-_ ]?stock|unsplash|untitled[-_ ]?design|EMA_building|StandardGuidanceGraphic|illustration|3d render|concept|watermark/i;

function validCover(story){
  // Require a publisher cover tied to this exact article.
  const c=story?.cover;
  try{
    if(c&&c.article===story.url&&typeof c.url==='string'&&c.url.length<=1800){
      const u=new URL(c.url);
      if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.hash&&coverHosts[story.source]?.includes(u.hostname)&&!rejectImg.test(decodeURIComponent(c.url)+' '+(c.alt||''))){
        if(story.source==='BioSpace'){const n=u.searchParams.getAll('url');if(!c.alt||n.length!==1||new URL(n[0]).origin!=='https://k1-prod-biospace.s3.us-east-2.amazonaws.com')return null;}
        return {url:c.url,alt:c.alt||'',source:story.source,href:story.url};
      }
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
function categoryOf(s){
  const rt=s.resourceType||'';
  if(s.documentDate)return 'approvals';
  if(/anitocabtagene autoleucel|CAR[- ]T\b/i.test(s.title))return 'biologics';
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
  if(item.documentDate)return T(zh,'Letter ','文书日期 ')+fmtDate(item.documentDate,zh)+T(zh,' · Collected ',' · 简报收录 ')+fmtDate(item.editionDate,zh);
  if(item.publishedAtLabel||item.publishedAtLabelZh)return T(zh,'Published '+item.publishedAtLabel,'原文发布 '+(item.publishedAtLabelZh||item.publishedAtLabel));
  if(item.eventDate)return T(zh,`Event ${fmtDate(item.eventDate,false)}${item.collectedAt?' · Collected '+fmtDate(item.collectedAt,false):''}`,`活动日期 ${fmtDate(item.eventDate,true)}${item.collectedAt?' · 收录 '+fmtDate(item.collectedAt,true):''}`);
  if(item.resourceType==='regulatory-training'&&!item.date)return T(zh,`Evergreen resource${item.collectedAt?' · Collected '+fmtDate(item.collectedAt,false):''}`,`常设资料库${item.collectedAt?' · 收录 '+fmtDate(item.collectedAt,true):''}`);
  if(item.date)return T(zh,`Published ${fmtDate(item.date,false)}`,`原文发布 ${fmtDate(item.date,true)}`);
  return T(zh,`Collected ${fmtDate(item.collectedAt||item.editionDate,false)}`,`收录 ${fmtDate(item.collectedAt||item.editionDate,true)}`);
}

function editorialAnalysis(s,cat,zh){
  const txt=`${s.title||''} ${s.summary||''}`.toLowerCase();
  if(s.documentDate)return {
    exec:T(zh,'The two FDA letters concern one case at the Lianyungang site (FEI 3007373503). The December 2026 closeout follows the July 2024 warning letter.','两份 FDA 文书涉及同一连云港场地（FEI 3007373503）。2026 年 12 月的关闭函对应 2024 年 7 月的警告信。'),
    impact:T(zh,'Confirm the actual manufacturing site and the current inspection record. The closeout does not certify other sites.','核对实际生产地址和最新检查记录。该关闭函不涵盖企业其他场地。')
  };
  if(/anitocabtagene autoleucel/.test(txt))return {
    exec:T(zh,'Zenddmya is a BCMA-directed autologous CAR T-cell therapy. FDA granted accelerated approval on December 21, 2026.','Zenddmya 是靶向 BCMA 的自体 CAR-T 细胞疗法。FDA 于 2026 年 12 月 21 日给予加速批准。'),
    impact:T(zh,'Review the biologics license (BLA), chain of identity, chain of custody and site-specific handling records.','核对生物制品许可申请（BLA）批准范围、患者身份追溯、交接记录和具体场地的储运要求。')
  };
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
  if(/anitocabtagene autoleucel/i.test(s.title))return [[T(zh,'FDA · Zenddmya ↗','FDA · 细胞治疗产品档案 ↗'),'https://www.fda.gov/vaccines-blood-biologics/zenddmya']];
  if(s.documentDate)return [[T(zh,'FDA letter ↗','FDA 原函 ↗'),s.url]];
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
main.lt-nr{--line:1px solid #dbe4e9;--link:#006589;width:min(1140px,90%);margin:auto;padding:clamp(38px,5vw,78px) 0 100px;overflow-wrap:anywhere}
.lt-nr [hidden]{display:none!important}
.lt-nr :is(button,summary){font:inherit;color:var(--link);cursor:pointer;min-height:44px}
.lt-nr button:not(dialog *){background:none;border:0;padding:0 6px}
.lt-nr summary{display:flex;align-items:center;gap:14px;list-style:none}
.lt-nr summary::-webkit-details-marker{display:none}
.lt-nr summary:after{content:'+';font-size:1.15em}
.lt-nr details[open]>summary:after{content:'−'}
.nr-mast,.nr-tools,.lt-nr-pill-group,.nr-links,.lt-nr-tags,.lt-nr-caps{display:flex;align-items:center;flex-wrap:wrap;gap:6px 24px}
.nr-mast{justify-content:space-between;padding-bottom:22px;border-bottom:1px solid #90afbe}
.nr-mast h1{margin:0;font-size:clamp(32px,3.8vw,48px);line-height:1.18}
.nr-links,.lt-nr-tags,.lt-nr-caps,.nr-tools,.nr-analysis{font-size:15px}
.nr-links a,.lt-nr-tags a,.lt-nr-caps a{padding-block:10px}
.lt-nr .press-feature.nr-lead{background:none;border:0;display:grid;grid-template-columns:23% minmax(0,1fr);align-items:start;gap:6%;padding:clamp(44px,6vw,90px) 0}
.nr-edition{color:#087883;display:grid;justify-items:center;line-height:1.45;font-size:14.5px;white-space:nowrap}
.nr-edition b{font:350 clamp(76px,8.5vw,122px)/1 var(--display);letter-spacing:-.05em;margin:-.08em 0 .1em;white-space:nowrap;font-variant-numeric:tabular-nums}
.nr-edition span{white-space:nowrap}
.nr-lead .press-copy{padding:0}.nr-lead .nr-analysis{margin-top:6px}.nr-lead .nr-analysis summary{font-size:14px;color:#526577}
.nr-meta{color:#526577;font-size:14px;line-height:1.65}
.nr-meta strong{display:block;color:#116973;font-weight:550;font-size:15px;margin-bottom:4px}
.nr-lead .nr-meta strong{display:inline;margin-right:16px}
main.lt-nr .nr-lead h2{font-size:clamp(24px,2.5vw,34px);line-height:1.26;text-wrap:balance;margin:16px 0 22px;max-width:34ch}
main.lt-nr:lang(zh) .nr-mast h1{font-size:clamp(30px,3.4vw,44px)}
main.lt-nr:lang(zh) .nr-lead h2{line-height:1.42;font-size:clamp(22px,2.2vw,30px);word-break:auto-phrase;line-break:strict}
.lt-nr :is(h2,h3) a{color:inherit;text-decoration:none}
.lt-nr :is(h2,h3) a:hover{color:var(--link)}
.lt-nr .nr-read{color:var(--link);display:inline-block;padding:10px 0;font-size:16px;font-weight:550}
.nr-tools{padding:18px 0;border-block:var(--line);gap:8px 20px}
.nr-tools #lt-nr-search{width:min(355px,100%);margin-right:auto}
.lt-nr :is(input,select){font:inherit;font-size:16px;color:#14324a;padding:11px 14px;min-height:46px;border:1px solid #c0d0da;border-radius:6px;width:100%;background:white;min-width:0}
.lt-nr-count{color:#536476;font-size:14px}
.nr-tools details{flex:none}
.nr-tools details[open]{flex-basis:100%;order:2}
.lt-nr-pill-group{gap:4px 14px}
.lt-nr-filter-label{min-width:90px;color:#566774}
.nr-tools .lt-nr-chip[aria-pressed=true]{color:#132538;box-shadow:inset 0 -2px #087883}
.lt-nr-card{display:grid;grid-template-columns:23% minmax(0,1fr);gap:6%;padding:40px 0 32px;border-bottom:var(--line)}
.lt-nr-card h3{font-size:clamp(20px,1.7vw,25px);line-height:1.42;margin:0 0 6px;max-width:51ch;text-wrap:pretty}
.lt-nr-thumb{width:min(100%,215px);margin:0 0 14px}
.lt-nr-thumb img{width:100%;height:auto}
.lt-nr-thumb figcaption{font-size:12px}
.nr-analysis p{max-width:68ch;font-size:16px;line-height:1.75;color:#41536a}
.lt-nr-caps{gap:0 18px}
.lt-nr #nr-more{margin:24px auto;display:block}
.nr-resources{margin:54px 0 0}
.nr-resources>details{padding:10px 0;border-bottom:var(--line)}
.nr-resources>details>summary{justify-content:space-between;font-size:19px;min-height:56px;color:#102c3e}
.nr-resources>details[open]{padding-bottom:32px}
.lt-nr-month summary span{margin-left:auto;color:#536476;font-size:14px}
.lt-nr-month li{margin-block:16px}
.lt-nr-month time,.lt-nr-sources-grid span{display:block;font-size:14px;color:#526577}
.lt-nr-sources-grid,#lt-nr-quick-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:20px;align-items:end;margin:18px 0;font-size:15px}
#lt-nr-quick-form :is(input,select){margin-top:8px}
@media(max-width:760px){
.lt-nr .nr-lead.press-feature,.lt-nr-card{grid-template-columns:100%;gap:16px;padding:30px 0}
.nr-edition{display:flex;align-items:baseline;gap:8px;font-size:15px;white-space:nowrap}
.nr-edition b{display:none}
.nr-lead .nr-meta strong{display:block}
.nr-mast{padding-bottom:12px}
.nr-links{gap:0 16px;font-size:14px}
.nr-tools #lt-nr-search{width:100%}
.lt-nr-month ul{padding-left:18px}
.nr-tools{gap:4px 12px}
.nr-tools details{flex:auto}
.lt-nr-filter-label{width:100%;margin-top:12px}
.lt-nr-thumb{width:100%}
}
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
`;

const sourceDirectory=[
  ['FDA','https://www.fda.gov/news-events/newsroom/press-announcements','US drug regulation','美国药品监管'],
  ['EMA','https://www.ema.europa.eu/en/news-events/rss-feeds','EU medicines regulation','欧盟药品监管'],
  ['NMPA','https://english.nmpa.gov.cn/news.html','China medicines regulation','中国药品监管'],
  ['BioSpace','https://www.biospace.com/all-news','Biopharma industry news','医药产业新闻'],
  ['MHRA','https://www.gov.uk/government/organisations/medicines-and-healthcare-products-regulatory-agency','UK medicines regulation','英国药品监管'],
  ['PR Newswire','https://www.prnewswire.com/news-releases/health-latest-news/','Company announcements','企业公告']
];

export function renderNewsroomV2(html,path,archive,contentNews,zhMap={},home=false){
  const zh=path.startsWith('/zh/');
  const pdf=zh?'/uploads/public-guides/lentotech-buyer-qualification-zh.pdf':'/uploads/public-guides/lentotech-buyer-qualification-en.pdf';
  const guideHref='/news-editorial-cdmo-guide';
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
    'FDA grants accelerated approval to anitocabtagene autoleucel for relapsed or refractory multiple myeloma':'FDA 加速批准 anitocabtagene autoleucel 用于复发/难治性多发性骨髓瘤（原文为英文）',
    'Medicus Pharma Receives FDA Feedback Supporting Initial Stage of Teverelix® Phase 2b/3 Registrational Intent Advanced Prostate Cancer Study':'Medicus Pharma 获得 FDA 反馈，支持 Teverelix IIb/III 期研究启动（原文为英文）',
    'NRx Pharmaceuticals Announces Cooperative Research and Development Agreement to Advance Rapid Depression Trial for Active-Duty Military':'NRx 宣布合作研发协议推进快速抗抑郁临床试验（原文为英文）',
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
    const kept=(ed.stories||[]).filter(v=>!unsafeRetail.test(v.title)&&(relevantRx.test(`${v.title} ${v.summary||''}`)||v.url?.startsWith('https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/'))).map(v=>({...v,title:cleanTitle(v.title)}));
    if(!kept.length)continue;
    for(const s of kept)if(s.titleZh)allZh[s.title]=s.titleZh;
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
        date:s.documentDate||s.date||'',
        documentDate:s.documentDate,
        eventDate:s.eventDate||'',
        collectedAt:s.collectedAt||'',
        publishedAtLabel:s.publishedAtLabel||'',
        publishedAtLabelZh:s.publishedAtLabelZh||'',
        resourceType:s.resourceType||'',
        editionDate:ed.date,
        url:s.url,
        href:'/news-industry-brief-'+ed.date+'#'+storyId(s),
        cover:validCover(s),
        summary:s.summary||''
      });
    }
  }
  digestEditions.sort((a,b)=>b.date.localeCompare(a.date));
  const latestEdition=digestEditions[0];
  // Lead with current reporting from this edition.
  const lead=feedItems.find(x=>latestEdition&&x.editionDate===latestEdition.date&&x.cat!=='training'&&!x.eventDate)||feedItems.find(x=>x.editionDate===latestEdition?.date);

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
    summary:x.summary||''
  }));

  // The pinned edition participates in filters, but stays out of the chronological list.
  const stamp=item=>item.eventDate||item.date||item.collectedAt||item.editionDate;
  const known=new Set();
  const timeline=[...feedItems,...editorialItems]
    .filter(x=>x!==lead&&!(lead?.documentDate&&x.documentDate&&x.editionDate===lead.editionDate))
    .sort((a,b)=>stamp(b).localeCompare(stamp(a)))
    .filter(x=>{
      const key=x.title.toLowerCase().replace(/[^a-z0-9]+/g,'');
      if(!key)return true;
      if(known.has(key))return false;
      known.add(key);return true;
    });
  const feed=[...(lead?[lead]:[]),...timeline.slice(0,23)];

  // The lead is a link into the same dated archive as the feed.
  const leadTitle=lead&&localizeTitle(lead.title);
  const displayLead=lead?.title==='Innovent Announces NMPA Acceptance of a New Drug Application for Efdamrofusp Alfa (VEGFR/CR1), a First-in-class Bispecific Antibody for nAMD'
    ?T(zh,'NMPA accepts Innovent’s application for efdamrofusp alfa in nAMD','NMPA 受理信达生物 Efdamrofusp Alfa 治疗 nAMD 的新药申请')
    :leadTitle;
  if(home){
    if(!lead)return html;
    const closeout=latestEdition.date==='2026-12-30'&&lead.url?.includes('679790-12152026');
    const homeTitle=closeout?T(zh,'FDA closeout letter for Jiangsu Hengrui’s Lianyungang site','FDA 发布恒瑞连云港场地结案函'):displayLead;
    const featured=`<article><a href="${E(lead.href)}"><time datetime="${E(latestEdition.date)}">${E(fmtDate(latestEdition.date,zh))}</time> <h3>${E(homeTitle)}${zh?(closeout?' <small>中文解读</small>':' <small>英文简报</small>'):''}</h3></a></article>`;
    const earlier=digestEditions.slice(1,3).map(ed=>{
      const story=feedItems.find(x=>x.editionDate===ed.date&&x.cat!=='training'&&!x.eventDate);
      return '<article><a href="'+E(story?.href||ed.slug)+'"><time datetime="'+E(ed.date)+'">'+E(fmtDate(ed.date,zh))+'</time> <h3>'+E(localizeTitle(story?.title||ed.headline))+'</h3></a></article>';
    }).join('');
    const more=earlier?'<details><summary>'+T(zh,'Earlier briefings','往期简报')+'</summary>'+earlier+'</details>':'';
    return html.replace(/(<div data-buyer-news>)<article>[\s\S]*?<\/article>(?:<details>[\s\S]*?<\/details>)?/,(_,tag)=>tag+featured+more);
  }
  const thumb=item=>item.cover?`<figure class="source-cover lt-nr-thumb"><img src="${E(item.cover.url)}" alt="${E(item.cover.alt)}" width="640" height="360" loading="lazy" decoding="async" referrerpolicy="no-referrer"><figcaption>${T(zh,'Image by ','图片来源 ')}<a href="${E(item.cover.href)}" target="_blank" rel="nofollow noopener noreferrer">${E(item.cover.source)}</a></figcaption></figure>`:'';
  const meta=item=>`<div class="nr-meta"><strong>${E(item.source)}</strong> <time datetime="${E(item.eventDate||item.date||item.collectedAt||item.editionDate)}">${E(dateMetaLabel(item,zh))}</time></div>`;
  const hero=lead?`<article class="press-feature nr-lead">
    <div>${thumb(lead)}<time class="nr-edition" datetime="${E(latestEdition.date)}" aria-label="${T(zh,'Edition ','编发日期 ')}${E(fmtDate(latestEdition.date,zh))}"><small>${T(zh,'Latest edition','最新简报')}</small><b aria-hidden="true">${E(latestEdition.date.slice(-2))}</b><span>${E(fmtDate(latestEdition.date,zh))}</span></time></div>
    <div class="press-copy">
      ${meta(lead)}
      <h2><a href="${E(lead.href)}" title="${E(leadTitle)}">${E(displayLead)}</a></h2>
      <a class="nr-read" href="${E(lead.href)}">${T(zh,'Read the briefing →','阅读英文简报 →')}</a>
    </div>
  </article>`:'';
  const feedHtml=feed.map(item=>{
    const an=editorialAnalysis(item,item.cat,zh);
    const caps=relatedCaps(item,item.cat,zh);
    const displayTitle=localizeTitle(item.title);
    const searchKey=E(`${item.title} ${displayTitle} ${item.source} ${item.body} ${catLabel(item.cat,zh)} ${item.date}`.toLowerCase());
    return `<article class="lt-nr-card" ${item===lead?'data-lead hidden':''} data-body="${E(item.body)}" data-cat="${E(item.cat)}" data-search="${searchKey}">
      <div>${thumb(item)}${meta(item)}</div>
      <div><h3><a href="${E(item.href)}">${E(displayTitle)}${zh?' <small>英文原文</small>':''}</a></h3>
        <details class="nr-analysis"><summary>${T(zh,'Summary & sourcing notes','摘要与采购解读')}</summary>
          <p>${E(localizeSummary(item.summary)||an.exec)}</p>
          <p><strong>${T(zh,'LentoTech view','兰途观点')}</strong> · ${E(an.impact)}</p>
          <div class="lt-nr-caps">${caps.map(([lbl,u])=>`<a href="${E(u)}">${E(lbl)}</a>`).join('')}</div>
        </details>
      </div>
    </article>`;
  }).join('');
  // Group all editions by month for crawlable collapsible accordion.
  const byMonth=new Map();
  for(const ed of digestEditions){
    const ym=String(ed.date||'').slice(0,7);
    if(!byMonth.has(ym))byMonth.set(ym,[]);
    byMonth.get(ym).push(ed);
  }
  const archiveHtml=[...byMonth.entries()].map(([ym,list])=>`<details class="lt-nr-month"><summary>${E(fmtMonth(ym,zh))}<span>${list.length} ${zh?'期':(list.length===1?'edition':'editions')}</span></summary><ul>${list.map(ed=>`<li><a href="${E(ed.slug)}">${E(localizeTitle(ed.headline))}</a><time datetime="${E(ed.date)}">${E(fmtDate(ed.date,zh))} · ${ed.count} ${zh?'条':(ed.count===1?'item':'items')}</time></li>`).join('')}</ul></details>`).join('');

  const pageTitle=T(zh,'Pharma Supply Chain, Regulatory & API Sourcing Intelligence | LentoTech','医药供应链、法规动态与原料药寻源情报 | 兰途科技 LentoTech');
  const pageDesc=T(zh,'Daily FDA, EMA and NMPA regulatory alerts, API manufacturing intelligence and CDMO selection guides with supply-chain analysis and sourcing support.','聚焦 FDA、EMA、NMPA 药品监管动态、原料药制造与 CDMO 选型指南，提供供应链影响分析、原厂合规资料核查与备选寻源支持。');
  const main=`<main id="main" class="lt-nr">
    <div class="nr-mast">
      <h1>${T(zh,'Pharma intelligence','医药情报')}</h1>
      <div class="nr-links">
        <a href="#previous-editions">${T(zh,'Archive','往期简报')}</a>
        <a href="#buyer-guide">${T(zh,'Buyer’s guide','采购指南')}</a>
      </div>
    </div>
    ${hero}
    <div class="nr-tools" role="search" hidden>
      <input type="search" id="lt-nr-search" aria-label="${E(T(zh,'Filter headlines, regulator or keyword','按标题、机构或关键词检索'))}" placeholder="${E(T(zh,'Search headlines, FDA, CDMO…','检索标题、机构或关键词…'))}" maxlength="120" autocomplete="off">
      <details><summary>${T(zh,'Filters','筛选')}</summary>
        <div class="lt-nr-pill-group" data-filter-group="body">
          <span class="lt-nr-filter-label">${T(zh,'Regulator','监管机构')}</span>
          ${[['all',T(zh,'All','全部')],['FDA','FDA'],['EMA','EMA'],['NMPA','NMPA'],['Industry',T(zh,'Industry','行业动态')]].map(([v,lbl])=>`<button type="button" class="lt-nr-chip" data-filter-body="${v}" aria-pressed="${v==='all'?'true':'false'}">${E(lbl)}</button>`).join('')}</div>
<div class="lt-nr-pill-group" data-filter-group="cat">
          <span class="lt-nr-filter-label">${T(zh,'Category','主题分类')}</span>
          ${[['all',T(zh,'All','全部')],['api',T(zh,'API & Intermediates','原料药与中间体')],['cdmo',T(zh,'CDMO & Manufacturing','CDMO 与制造')],['approvals',T(zh,'Approvals & Inspections','审批与检查')],['biologics',T(zh,'Biologics & NDA','生物药与注册')],['training',T(zh,'Training & Resources','培训与资料')]].map(([v,lbl])=>`<button type="button" class="lt-nr-chip" data-filter-cat="${v}" aria-pressed="${v==='all'?'true':'false'}">${E(lbl)}</button>`).join('')}</div>
      </details>
      <span class="lt-nr-count" id="lt-nr-count" aria-live="polite"></span>
      <button type="button" id="lt-nr-reset" hidden>${T(zh,'Reset','重置')}</button>
    </div>
    <section id="lt-nr-feed" aria-label="${T(zh,'More stories','更多动态')}">
      ${feedHtml}
      <p id="lt-nr-empty" hidden>${T(zh,'No stories found. Try another keyword.','未找到相关情报，请更换关键词。')} <a href="${E(L(zh,'/contact')+'?source=news-empty')}">${T(zh,'Ask about sourcing →','提交寻源需求 →')}</a></p>
      <button type="button" id="nr-more" hidden>${T(zh,'Show more stories','查看更多')}</button>
    </section>
    <div class="nr-resources">
      <details id="previous-editions"><summary>${T(zh,'Briefing archive','往期简报')}</summary>${archiveHtml}</details>
      <details id="buyer-guide"><summary>${T(zh,'API & CDMO buyer’s guide','原料药与 CDMO 采购指南')}</summary>
        <div class="nr-links">
          <a href="${E(guideHref)}">${T(zh,'Read guide →','阅读采购指南 →')}</a>
          <button type="button" data-open-checklist>${T(zh,'Qualification checklist (PDF)','资质核查清单（PDF）')}</button>
          <noscript><a href="${E(pdf)}" download>PDF</a></noscript>
        </div>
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
      </details>
      <details><summary>${T(zh,'Request a quote','提交询价')}</summary>
        <form id="lt-nr-quick-form" action="${E(L(zh,'/contact'))}">
            <input type="hidden" name="source" value="news-sidebar">
            <label>${T(zh,'API / CAS Number','API / CAS 号')}<input type="text" name="product" maxlength="120" placeholder="${E(T(zh,'e.g. Amphotericin B or 1397-89-3','例如 Amphotericin B 或 1397-89-3'))}" required></label>
            <label>${T(zh,'Target Market','目标市场')}<select name="market"><option value="US">${T(zh,'United States (US / FDA)','美国 (US / FDA)')}</option><option value="EU">${T(zh,'European Union (EU / EMA)','欧盟 (EU / EMA)')}</option><option value="CN">${T(zh,'China (CN / NMPA)','中国 (CN / NMPA)')}</option><option value="Global">${T(zh,'Global / Other','多市场 / 其他')}</option></select></label>
            <label>${T(zh,'Priority Need','需求类型')}<select name="topic"><option value="Product sourcing">${T(zh,'Backup API / Intermediate Sourcing','备选 API / 中间体寻源')}</option><option value="CDMO project">${T(zh,'CDMO Development & Scale-Up','CDMO 定制研发与放大')}</option><option value="Supplier search">${T(zh,'Second-Source & COA/DMF Review','二供评估与 COA/DMF 核查')}</option></select></label>
            <button type="submit">${T(zh,'Continue →','继续填写 →')}</button>
          </form>
        <div class="nr-links"><a href="${E(L(zh,'/contact')+'?source=news-infeed')}">${T(zh,'Request a backup quote →','申请备选报价 →')}</a><a href="${E(L(zh,'/products'))}">${T(zh,'Browse catalog','浏览产品目录')}</a></div>
      </details>
      <details id="news-sources"><summary>${T(zh,'News sources','新闻来源')}</summary>
        <div class="lt-nr-sources-grid">
            ${sourceDirectory.map(([n,u,enD,zhD])=>`<a href="${E(u)}" target="_blank" rel="noopener noreferrer"><strong>${E(n)}</strong><span>${E(T(zh,enD,zhD))}</span></a>`).join('')}
          </div>
      </details>
    </div>
    <dialog class="lt-nr-dialog" id="lt-checklist-dialog" aria-labelledby="lt-cl-title">
      <div class="lt-nr-dialog-card">
        <div class="lt-nr-dialog-head">
          <h2 id="lt-cl-title">${T(zh,'Buyer checklist · LT-QA-01','买方核查清单 · LT-QA-01')}</h2>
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
