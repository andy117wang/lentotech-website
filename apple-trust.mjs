import {conclusion} from './buyer-copy.mjs';
import {home} from './sourcing-home.mjs';
import {buyerTrustMarkup} from './buyer-trust.mjs';
import {PHASE3_TARGETS, PHASE3_BY_SLUG} from './phase3-hub.mjs';
/* Public presentation and evidence normalization; no private API or data changes. */
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const L=(zh,p)=>zh?(p==='/'?'/zh/':'/zh'+p):p;
const tr=(zh,en,cn)=>zh?cn:en;
const A=(p,t,c='')=>'<a class="'+c+'" href="'+E(p)+'">'+E(t)+'</a>';
const O='https://lentotech.com';
const han=/\p{Script=Han}/u;
const cleanEnglish=s=>String(s||'').replace(/[\p{Script=Han}]+/gu,'').replace(/（\s*α\s*）/g,' (Form α)').replace(/（([^）)]+)[）)]/g,' ($1)').replace(/[（]/g,' (').replace(/[）]/g,')').replace(/\s+/g,' ').trim();
const cnName=(r)=>r.zh||String(r.alias||'').split(/[;；\n]/).map(s=>s.trim()).find(x=>han.test(x))||r.name;
const proper=r=>r.cas==='717133-25-0'?'Citadiol hydrochloride':cleanEnglish(r.name);
const specificSummary={
 'amphotericin-b':["USP / EP targets · Confirm formulation requirements","目标标准 USP / EP · 剂型要求待核实"],
 'asundexian':['Factor XIa inhibitor API · Cardiovascular','FXIa 抑制剂原料药 · 心脑血管'],
 'caspofungin-acetate':["Injectable use · Review impurity profile","注射用途 · 核对杂质谱"],
 'micafungin-sodium':["Confirm sterility requirements and site scope","核对无菌要求与场地范围"],
 'anidulafungin':["Injectable use · Review degradation products","注射用途 · 核对降解产物"],
 'nystatin':["Oral or topical use · Confirm potency in IU/mg","口服或外用 · 核对效价（IU/mg）"],
 'pneumocandin-b0':["Caspofungin precursor · Review homolog profile","卡泊芬净前体 · 核对同系物谱"],
 'fr901379':["Micafungin intermediate · Confirm specifications","米卡芬净中间体 · 核对规格"],
 'rifamycin-o':['Oxidation-controlled rifamycin intermediate','氧化态控制 · 利福霉素中间体'],
 'rifamycin-b':['Fermentation precursor for rifamycin derivatives','利福霉素衍生物发酵前体'],
 'rifamycin-s':["Coupling intermediate · Confirm purity requirements","偶联中间体 · 确认纯度要求"],
 'rifamycin-sv':["Confirm the intended derivative and specification","核对目标衍生物与规格"],
 'rifampicin':["USP / EP targets · Confirm polymorph and assay","目标标准 USP / EP · 核对晶型与含量"],
 'rifaximin':["Oral use · Confirm the required polymorph","口服用途 · 确认目标晶型"],
 'natamycin':["Ophthalmic or topical use · Confirm specifications","眼用或外用 · 核对质量标准"],
 'tacrolimus':["Review trace impurities and formulation fit","核对痕量杂质与制剂要求"],
 'pimecrolimus':["Topical use · Review impurity profile","外用制剂 · 核对杂质谱"],
 'ascomycin':['FK520 fermentation precursor for pimecrolimus','吡美莫司发酵前体（FK520）'],
 'daptomycin':["Injectable use · Confirm sterility requirements","注射用途 · 核对无菌要求"],
 'dalbavancin':["IV use · Confirm material form and specification","静脉给药用途 · 核对物料形态与规格"],
 '7-aca':["Cephalosporin intermediate · Confirm volume and purity","头孢类中间体 · 确认用量与纯度"],
 '6-apa':['Penicillin nucleus · β-lactam containment','青霉素母核 · β-内酰胺隔离'],
 'cefovecin-sodium':["Veterinary use · Review stability data","兽用制剂 · 核对稳定性资料"],
 'budesonide':["Inhalation projects · Confirm particle size requirements","吸入项目 · 确认粒径要求"],
 'levofloxacin':["Review chiral purity and dosage form requirements","核对手性纯度与剂型要求"],
 'fluticasone-propionate':["Confirm particle size and moisture limits","核对粒径与水分限度"],
 'fluticasone-furoate':["Confirm intended use and particle size requirements","确认用途与粒径要求"],
 'formoterol-fumarate-dihydrate':["Review low-dose uniformity requirements","核对低剂量均匀性要求"],
 'tiotropium-bromide-monohydrate':["Confirm hydrate and crystal form","核对水合状态与晶型"],
 'ensifentrine':["Nebulizer projects · Confirm particle size range","雾化项目 · 确认粒径范围"],
 ...Object.fromEntries(PHASE3_TARGETS.map(x=>[x.slug,[x.summaryEn,x.summaryZh]]))
};

const focusType=(r,slug='')=>{const t=[r.name,r.kind,r.category,r.description].join(' ').toLowerCase();const inter=/intermediate/i.test([r.kind,r.category].join(' '));const hit=specificSummary[slug];const subEn=hit?.[0],subZh=hit?.[1];const project=PHASE3_BY_SLUG.get(slug);if(project)return ['Research','研发档案',project.kindEn,project.kindZh,subEn,subZh];if(slug==='6-apa')return ['Fermentation APIs','发酵与半合成','Penicillin intermediate','青霉素中间体',subEn,subZh];if(/ceph|cef[a-z]|7-aca|7-adca|7-acca|gcle/.test(t))return ['Cephalosporins','头孢类',inter?'Key intermediate':'β-lactam API',inter?'关键中间体':'β-内酰胺原料药',subEn||(inter?'Dedicated β-lactam containment · Coupling grade':'Dedicated β-lactam lines · Sterile & oral grades'),subZh||(inter?'β-内酰胺专用隔离 · 偶联纯度级':'β-内酰胺专用产线 · 无菌及口服级')];if(/inhalation|budesonide|fluticasone|formoterol|tiotropium|glycopyrr|ensifentrine|salbutamol|salmeterol|beclomethasone|mometasone|indacaterol|ipratropium|levalbuterol|revefenacin|umeclidinium|vilanterol/.test(t))return ['Inhalation APIs','吸入原料药',inter?'Inhalation-related intermediate':'Inhalation API',inter?'吸入药相关中间体':'吸入原料药',subEn||(inter?'Route suitability & impurity control':'Micronized PSD (D10/D50/D90) & polymorph control'),subZh||(inter?'合成路线适配及杂质控制':'微粉化粒径分布与晶型控制')];if(/quinolone|floxacin|nemonoxacin/.test(t))return ['Quinolones','喹诺酮类',inter?'Key intermediate':'Quinolone API',inter?'关键中间体':'喹诺酮原料药',subEn||(inter?'Chiral & isomer controlled synthesis precursor':'Chiral purity & USP / EP specification fit'),subZh||(inter?'手性与异构体纯度控制前体':'手性纯度与药典标准适配')];if(/ferment|polyene|echinocandin|rifamycin|nystatin|amphotericin|caspofungin|micafungin|anidulafungin|dalbavancin|vancomycin|pneumocandin|fr901379|daptomycin|tacrolimus|pimecrolimus/.test(t))return ['Fermentation APIs','发酵与半合成',inter?'Fermentation intermediate':'Fermentation API',inter?'发酵中间体':'发酵原料药',subEn||(inter?'Homolog-controlled semi-synthesis precursor':'Review potency and congener profile'),subZh||(inter?'同系物谱受控半合成前体':'效价含量与组分谱核验')];if(/vortioxetine|agomelatine|fluvoxamine|escitalopram|citadiol|duloxetine/.test(t))return [inter?'Key Intermediates':'Extended Catalog',inter?'重点中间体':'特色原料药',inter?'CNS intermediate':'CNS Specialty API',inter?'中枢神经中间体':'中枢神经 API',subEn||(inter?'Defined salt & chiral purity intermediate':'Defined polymorph & ICH impurity alignment'),subZh||(inter?'特定盐型与手性纯度中间体':'特定晶型与 ICH 杂质对齐')];if(/vonoprazan|tegoprazan|ilaprazole|dexlansoprazole|rabeprazole/.test(t))return [inter?'Key Intermediates':'Extended Catalog',inter?'重点中间体':'特色原料药',inter?'GI intermediate':'GI / P-CAB API',inter?'消化类中间体':'消化 / P-CAB API',subEn||(inter?'High-purity commercial route precursor':'Defined crystal form & low genotoxic impurities'),subZh||(inter?'高纯度商业化合成前体':'特定晶型与基因毒性杂质严控')];if(/apixaban|rivaroxaban|edoxaban|dabigatran|sacubitril|valsartan|empagliflozin|dapagliflozin|sitagliptin|linagliptin|semaglutide/.test(t))return [inter?'Key Intermediates':'Extended Catalog',inter?'重点中间体':'特色原料药',inter?'Cardiometabolic intermediate':'Cardiometabolic API',inter?'心脑代谢中间体':'心脑代谢 API',subEn||(inter?'Scalable route · Impurity carryover controlled':'Commercial second-source grade · Polymorph verified'),subZh||(inter?'可放大路线 · 杂质传递受控':'商业化二供级 · 晶型核验')];return [inter?'Key Intermediates':'Extended Catalog',inter?'重点中间体':'特色原料药',inter?'Key intermediate':'Specialty API',inter?'关键中间体':'特色原料药',subEn||(() => {const area=String(r.therapeuticArea||'').trim();if(inter)return /boronic|ester|acid/i.test(t)?'Coupling-grade intermediate · Residual-metal & impurity spec':/chiral|enantiom|stereo/i.test(t)?'Stereochemistry & chiral purity intermediate':'Route-matched purity & specified impurity control';if(area)return `${area} API · Compendial assay & impurity review`;if(/hydrochloride|\bhcl\b/i.test(t))return 'HCl salt API · Polymorph, assay & residual-solvent review';if(/oxalate|maleate|lactate|fumarate|mesylate|tartrate|citrate/i.test(t))return 'Defined salt form · Assay & genotoxic-impurity review';if(/sodium|potassium|calcium/i.test(t))return 'Salt-form API · Water content, assay & stability review';if(/peptide|amide|mab/i.test(t))return 'Complex molecule · Related-substance & stability review';return 'API sourcing · Compendial spec & batch COA alignment';})(),subZh||(() => {const area=String(r.therapeuticArea||'').trim();if(inter)return /boronic|ester|acid/i.test(t)?'偶联级中间体 · 残留金属与杂质控制':/chiral|enantiom|stereo/i.test(t)?'手性纯度与异构体控制中间体':'路线适配纯度与指定杂质受控';if(area)return `${area} 领域原料药 · 药典含量与杂质评估`;if(/hydrochloride|\bhcl\b/i.test(t))return '盐酸盐原料药 · 晶型、含量与残留溶剂核验';if(/oxalate|maleate|lactate|fumarate|mesylate|tartrate|citrate/i.test(t))return '特定盐型原料药 · 含量与基因毒性杂质评估';if(/sodium|potassium|calcium/i.test(t))return '成盐原料药 · 水分、含量与稳定性核验';return '原料药寻源 · 药典标准与原厂 COA 对齐';})()]};
function chem(r,m){return m[r.cas]||m['name:'+String(r.name).normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g,'')]}
const svgIcon=k=>'<svg class="trust-icon" viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+({vial:'<rect x="11" y="4" width="10" height="5" rx="1"/><path d="M12 9v4l-4 5v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8l-4-5V9M8 21h16"/>',notebook:'<rect x="7" y="4" width="19" height="24" rx="2"/><path d="M12 10h9M12 15h9M12 20h6M4 9h5M4 16h5M4 23h5"/>',transfer:'<rect x="3" y="8" width="9" height="16" rx="2"/><rect x="20" y="8" width="9" height="16" rx="2"/><path d="M12 12h8m-3-3 3 3-3 3M20 20h-8m3-3-3 3 3 3"/>',tube:'<path d="M11 4h10M13 4v15a5 5 0 0 0 10 0V4M13 14h10"/>'}[k]||'<circle cx="16" cy="16" r="10"/><path d="m11 16 3 3 7-7"/>')+'</svg>';
const shanghaiView=zh=>`<figure class="about-view">
  <img src="/shanghai-huangpu-1440.webp" srcset="/shanghai-huangpu-720.webp 720w, /shanghai-huangpu-1440.webp 1440w"
    sizes="(max-width:830px) 100vw, (max-width:1330px) 51vw, 660px"
    width="1440" height="960" fetchpriority="high"
    alt="${tr(zh,'Illustration of the Pudong skyline across the Huangpu River','隔江远眺上海陆家嘴天际线的插画')}">
  <figcaption>${tr(zh,'Shanghai, China · City illustration','中国上海 · 城市示意图')}</figcaption>
</figure>`;
function card(old,zh,all,focus,m,home){const target=old.match(/href="(\/(?:zh\/)?products\/[a-z0-9-]+)"/)?.[1]?.replace(/^\/zh/,'');if(!target||!all.has(target))return old;const slug=target.split('/').pop(),r={...all.get(target),...(focus.get(target)||{})},ty=focusType(r,slug),c=chem(r,m),name=proper(r),cn=cnName(r),n=zh&&cn!==name?cn:name,cas=/^\d{2,7}-\d{2}-\d$/.test(r.cas||'')?r.cas:'';
 const project=PHASE3_BY_SLUG.get(slug);
 const opening=old.match(/^<article[^>]*>/)[0].replace(/swiss-core-card/g,'').replace(/data-kind="[^"]*"/,v=>project?'data-kind="Research"':v).replace(/data-vertical="[^"]*"/g,'').replace(/>$/,' data-vertical="'+E(ty[0])+'">');
 const image=old.match(/<img[^>]+src="\/molecules\/[^"]+"[^>]*>/)?.[0];const visual=image?'<div class="molecule-structure">'+image.replace(/alt="[^"]*"/,()=> 'alt="'+(zh?'二维参考结构：':'2D reference structure: ')+E(n)+'"').replace(/loading="lazy"/,'loading="eager"')+'</div>':'<div class="identity-visual"><span>'+tr(zh,'Identity & specification','物料身份与规格')+'</span><strong>'+E(cas||tr(zh,'Form-specific','按具体形态'))+'</strong>'+(c?.formula?'<small>'+E(c.formula)+'</small>':'')+'<small>'+tr(zh,'Confirm exact composition with batch documentation','依据批次资料核对具体组分')+'</small></div>';
 const params=new URLSearchParams((old.match(/href="[^"]*\/contact\?([^"]+)"/)?.[1]||'').replace(/&(?:amp;)+/g,'&'));
 params.set('product',name);
 if(project){params.set('topic','CDMO project');params.set('source','phase3-pipeline')}
 if(cas)params.set('cas',cas);
 const quote=L(zh,'/contact')+'?'+params;
 return opening+'<div class="material-meta"><span class="kind">'+E(ty[zh?3:2])+'</span><span class="cas" style="font-variant-numeric:tabular-nums">'+(cas?'CAS '+E(cas):tr(zh,'Form-specific','形态待核'))+'</span></div>'+visual+'<div class="material-copy"><'+(home?'h3':'h2')+'>'+A(L(zh,target),n)+'</'+(home?'h3':'h2')+'>'+(zh&&n!==name?'<p class="material-inn">'+E(name)+'</p>':'')+'<p>'+E(ty[zh?5:4])+'</p></div><div class="'+(home?'molecule-bottom':'card-actions')+'">'+A(quote,project?tr(zh,'Discuss R&D','研发咨询'):tr(zh,'Request quote','索取报价'),home?'card-quote':'inquire')+'</div></article>';
}
const fiveGates=zh=>zh?[
['01','需求界定','确认 CAS、盐型晶型、等级、规模与目标法规市场。'],
['02','场地筛查','核对实际制造主体、厂址、隔离设施与排产批量。'],
['03','文件核验','评估原厂批次 COA、分析方法、杂质谱与 DMF/CEP 范围。'],
['04','样品与审计','协调评估批次、方法比对、质量审计与质量协议。'],
['05','商业交付','推进合同排产、跨境储运、变更通知与备选供应。']
]:[
['01','Scope','Confirm CAS, salt or crystal form, grade, scale and target market.'],
['02','Site review','Verify the physical manufacturing site, containment, licenses and capacity.'],
['03','Dossier','Review original batch COA, analytical methods, impurities and DMF/CEP scope.'],
['04','Samples','Coordinate evaluation lots, analytical comparability, audits and quality agreement.'],
['05','Supply','Execute contracted batches, logistics, change control and backup continuity.']];
function about(h,zh,all,focus){
 const n=all.size,counts={API:0,Intermediate:0,Research:0};for(const [p,row] of all){const r={...row,...(focus.get(p)||{})};const kind=PHASE3_BY_SLUG.has(p.split('/').pop())?'Research':/intermediate/i.test([r.kind,r.category].join(' '))?'Intermediate':'API';counts[kind]++;}
 const intro=tr(zh,
  'From Shanghai, we help pharmaceutical teams source APIs and intermediates across China.',
  '兰途科技立足上海，为国内外药企寻找中国原料药和中间体生产商。');
 const detail=tr(zh,
  'We review your specifications, assess potential sites and arrange samples and quality documents for sourcing and CDMO projects.',
  '您提供产品规格和目标市场后，我们会筛选生产场地，核对批次质量文件，并协调样品评估和 CDMO 项目对接。');
 const opening=`<div class="about-intro">
  <div>
    <h1>${tr(zh,'About LentoTech','关于兰途科技')}</h1>
    <p>${intro}</p>

    <div class="lead-actions">
      ${A(L(zh,'/contact')+'?topic=Company%20profile',tr(zh,'Request company profile','索取公司介绍'),'button')}
      ${A(L(zh,'/products'),tr(zh,'View catalog ›','查看产品目录 ›'),'quiet-link')}
    </div>
  </div>
  ${shanghaiView(zh)}
 </div>`;
 const factsRow=zh?[
  [String(n),`项档案，包括 ${counts.API} 项原料药、${counts.Intermediate} 项中间体和 ${counts.Research} 项研发项目`],
  ['中国','合作生产商分布在浙江、江苏、山东、内蒙古和四川'],
  ['NDA 后核验','资质文件、审计报告、样品与原厂 COA 在签署保密协议后线下或视频核验'],
  ['欢迎验厂','支持预约工厂参观与面对面技术会议，可安排陪同与行程']
 ]:[
  [String(n),`profiles covering ${counts.API} APIs, ${counts.Intermediate} intermediates and ${counts.Research} research projects.`],
  ['China','Partner network spans Zhejiang, Jiangsu, Shandong, Inner Mongolia and Sichuan'],
  ['NDA-backed','Audit reports, site credentials & COAs shared post-NDA via on-site or video verification'],
  ['On-site visits','Factory visits & face-to-face meetings welcome by appointment; escort & scheduling supported.']
 ];
 const scenarios=zh?[
  ['发酵与多烯原料药','围绕效价基准、同系物组分谱及常规/脂质体或无菌级要求匹配产线。'],
  ['微粉化吸入原料药','聚焦 D10/D50/D90 粒径分布、固态晶型与水分控制，适配干粉及雾化剂型。'],
  ['β-内酰胺母核与无菌 API','为 7-ACA、关键侧链和无菌头孢项目核查专用产线与隔离条件。']
 ]:[
  ['Fermentation & polyene APIs','Align potency basis, congener profiles and conventional, liposomal or sterile grades.'],
  ['Micronized inhalation APIs','Control PSD (D10/D50/D90), crystal form and moisture for DPI, MDI and nebulizers.'],
  ['β-Lactam nuclei & sterile APIs','Dedicated containment lines for 7-ACA, side chains and sterile cephalosporins.']
 ];
 const guidePDF='/uploads/public-guides/lentotech-buyer-qualification-'+(zh?'zh':'en')+'.pdf';
 const companyPDF='/uploads/public-guides/lentotech-company-quality-overview-'+(zh?'zh':'en')+'.pdf';
 const main='<main id="main" class="wrap trust-about">' + opening + '<section class="about-facts-band" aria-label="'+tr(zh,'Operating scope','运营覆盖范围')+'"><div class="about-facts">'+factsRow.map(([k,v])=>'<div><strong>'+E(k)+'</strong><span>'+E(v)+'</span></div>').join('')+'</div></section><section><h2>'+tr(zh,'How we assess manufacturers','如何评估生产商')+'</h2><p>'+detail+'</p><ol class="gate-list">'+fiveGates(zh).map(([num,a,b])=>'<li><span class="gate-num">'+E(num)+'</span><h3>'+E(a)+'</h3><p>'+E(b)+'</p></li>').join('')+'</ol></section><section><h2>'+tr(zh,'Technical focus','重点产品与技术要求')+'</h2><div class="scenario-grid">'+scenarios.map(([a,b])=>'<article><h3>'+E(a)+'</h3><p>'+E(b)+'</p></article>').join('')+'</div></section><section class="about-contact"><h2>'+tr(zh,'Contact and resources','联系方式与资料')+'</h2><div class="scenario-grid"><article><h3>'+tr(zh,'Shanghai team','上海团队')+'</h3><p>'+tr(zh,'Shanghai, China · Mon–Fri 09:00–18:00 (GMT+8)','中国 · 上海 · 周一至周五 09:00–18:00（北京时间）')+'<br><a href="mailto:info@lentotech.com">info@lentotech.com</a> · <a href="tel:+12132905118">+1 (213) 290-5118</a> '+tr(zh,'(international line)','（国际联络线）')+'<br>'+tr(zh,'Factory visits & video verification available by appointment. Response target: within 24 business hours.','支持预约工厂参观与视频核验；人工回复目标：24 个工作小时内。')+'</p></article><article><h3>'+tr(zh,'Quality and manufacturing','质量与生产资料')+'</h3><div class="doc-stack">'+A(L(zh,'/quality/'),tr(zh,'ICH Q7 quality & qualification governance ›','ICH Q7 质量与供应商评估规则 ›'),'quiet-link')+A(guidePDF,tr(zh,'LT-QA-01 buyer qualification checklist (PDF) ›','LT-QA-01 买方资质核查清单（PDF）›'),'quiet-link')+A(companyPDF,tr(zh,'Company & quality overview (PDF) ›','企业及质量能力概要（PDF）›'),'quiet-link')+A(L(zh,'/sourcing/cdmo/manufacturing-network/'),tr(zh,'Partner manufacturing network ›','中国合作制造网络与参考产能 ›'),'quiet-link')+A('/china-supply-network-'+(zh?'zh':'en')+'.svg',tr(zh,'View the regional network diagram (SVG) ›','查看区域合作网络图（SVG）›'),'quiet-link')+'</div></article></div></section></main>';
 return h.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,main);
}
function legal(h,zh,path){const privacy=path.endsWith('privacy');const sections=privacy?(zh?[
['收集与用途','网站业务询单会收集您主动提供的姓名、工作邮箱、公司、产品或项目、质量和交付需求。用于技术评估、询价及项目合规沟通。请勿在首次询单或公开查询工具中提交患者信息、敏感个人资料或保密工艺文件。'],['保密与处理范围','询单采用独立的非公开处理通道，并使用安全校验。经人工审核，仅公开产品信息与非识别性需求类别可用于获准的初步调研；客户联系方式、报价、保密项目原文和技术质量文件不进入该任务通道。报价、披露与商务承诺均由人工确认。'],['Cookie、本地存储与安全日志','本网站不使用广告或跨站追踪 Cookie。浏览器本地存储（localStorage）仅在您的设备上保存界面语言偏好和当前询盘篮物料列表。Cloudflare Pages 托管及 Turnstile 人机校验会在必要范围内处理请求元数据，仅用于防滥用与安全交付。'],['保存期限与删除标准','通过在线表单提交的询单记录仅在回复需求、跟进商业沟通及履行必要业务记录义务所需期限内保留；您可随时通过 info@lentotech.com 申请核查、更正或删除已提交信息，我们在核实身份后处理。'],['服务、跨境与第三方','网站托管、安全验证和邮件服务按其适用条款处理信息。跨境项目可能需要在合法和必要的范围内传递信息；保密文件应先确定 NDA 和经批准的传输方式。外部链接适用其自身政策。'],['生效与更新说明','本说明最近更新并生效于 2026 年 12 月 29 日。公开查询工具仅查找网站产品资料，不是保密沟通渠道。']
]:[
['Information we collect and why','Business inquiry forms collect the contact and project information you choose to provide, including name, work email, organization, material and specifications. We use it for technical assessment, quotation follow-up and compliance-related project communications. Do not submit patient data, sensitive personal information or confidential manufacturing files in an initial inquiry.'],['Confidentiality and processing boundaries','Inquiries use a non-public intake workflow with submission verification. Following human review, public product identities and broad non-identifying requirement categories may be released for preliminary research. Direct contact information, private project descriptions, quotations and quality documents are excluded from that workflow. Disclosure, quotations and purchasing commitments remain human-controlled.'],['Cookies, local storage and security logs','This website does not set advertising or cross-site tracking cookies. Browser local storage keeps only your selected language preference and inquiry-list items on your device. Cloudflare Pages hosting and Turnstile verification process request metadata solely as needed for bot mitigation and secure delivery.'],['Retention and deletion','Inquiry records are kept only for as long as needed to respond to your request, support active project discussions, or satisfy applicable business record obligations. Email info@lentotech.com to request access, correction, restriction or deletion of submitted information; requests are handled following verification.'],['Service providers and cross-border projects','Hosting, security verification and email services process information under their applicable terms. Cross-border projects may require limited, lawful information exchange. Agree an NDA and suitable transfer channel before sharing confidential documents. Linked external websites have their own practices.'],['Effective date and contact','This notice was last updated and took effect on December 29, 2026. The public product navigator searches public website information and is not a confidential communication channel. Contact: info@lentotech.com.']
]):(zh?[
['信息适用范围','公开目录、结构图及技术指南仅用于专业商务和技术评估，不构成正式报价、库存、采购承诺、批准资质或医疗建议。'],['项目确认','以实际生产商、生产场地、具体批次、代表性 COA、适用注册资料及最终质量协议和商业合同为准。交付条件、产能和交期须针对项目确认。'],['资料及知识产权','尊重原创内容、来源及相关权利。外部资料适用其来源条款。请勿未经授权披露第三方资料或保密技术。保密项目先约定 NDA。'],['适用规则与联络','具体交易由各方签署合同及适用法律确定。网站条款不替代采购、质量或技术协议。问题请联系 info@lentotech.com。']
]:[
['Scope of information','The public catalog, chemical references and technical guidance support professional business and technical evaluation. They do not constitute a firm quotation, stock confirmation, purchase commitment, regulatory approval or medical advice.'],['Project confirmation','The actual manufacturer, manufacturing site, batch-specific COA, applicable regulatory documentation, quality agreement and commercial contract establish the final scope. Capacity, pricing and delivery must be confirmed for each project.'],['Information and intellectual property','Respect original content, attribution and applicable rights. External materials are subject to their sources’ terms. Do not disclose third-party or confidential technical information without authorization; agree an NDA before confidential exchanges.'],['Applicable obligations and contact','Specific transactions are governed by the parties’ executed agreements and applicable law. These website terms do not replace a quality, purchase or technical agreement. Contact info@lentotech.com with questions.']]);
 return h.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,'<main id="main" class="wrap trust-legal"><h1>'+tr(zh,privacy?'Privacy policy':'Terms of use',privacy?'隐私政策':'使用条款')+'</h1><p>LentoTech PharmTech Co., Ltd. · '+tr(zh,'Shanghai, China · Updated Dec 29, 2026','中国上海 · 更新于 2026 年 12 月 29 日')+'</p>'+sections.map(([a,b])=>'<section><h2>'+E(a)+'</h2><p>'+E(b)+'</p></section>').join('')+'<p><a href="mailto:info@lentotech.com">info@lentotech.com</a></p></main>');
}
const compendiaSchema={'amphotericin-b':'USP / EP','rifampicin':'USP / EP','levofloxacin':'USP / EP','budesonide':'USP / EP','nystatin':'USP-NF / EP','caspofungin-acetate':'USP / In-house','micafungin-sodium':'JP / In-house','7-aca':'In-house / Coupling grade'};
const descUpgrades={
 '/contact':'Request a confidential API sourcing, intermediate, COA/DMF/CEP dossier or CDMO quote from LentoTech Shanghai. Response target: within 24 business hours.',
 '/insights/':'Technical API procurement guides covering China second-source qualification, ICH Q7 traceability, inhalation micronization, fermentation and sterile cephalosporins.',
 '/insights/fermentation-api-supply-chain/':'Technical framework for sourcing complex fermentation APIs and semi-synthetic intermediates: titer, congener control, COA/MOA review and ICH Q7 qualification.',
 '/insights/inhalation-api-micronization/':'Technical guide to inhalation API sourcing and micronization: PSD (D10/D50/D90), polymorph control, moisture limits, COA verification and supplier qualification.'
};
function graph(h,path,record,m,zh,all,focus){const nodes=[];h=h.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(whole,s)=>{try{const v=JSON.parse(s);nodes.push(...(v['@graph']||[v]));return ''}catch{return whole}});if(!nodes.length)return h;
 if(descUpgrades[path])h=h.replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${E(descUpgrades[path])}">`).replace(/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="${E(descUpgrades[path])}">`).replace(/<meta name="twitter:description" content="[^"]*">/,`<meta name="twitter:description" content="${E(descUpgrades[path])}">`);
 const unique=new Map();for(const item of nodes){delete item['@context'];const kind=item['@type'];if(kind==='Organization'&&(!item['@id']||item['@id'].endsWith('#organization'))){item.logo={'@type':'ImageObject',url:O+'/brand-logo.svg',width:512,height:512};item.contactPoint={'@type':'ContactPoint',contactType:'technical and sourcing inquiries',email:'info@lentotech.com',telephone:'+1-213-290-5118',availableLanguage:['English','Chinese']};if(path==='/'||path==='/zh/'||path==='/services'||path==='/zh/services'){item.hasOfferCatalog={'@type':'OfferCatalog',name:tr(zh,'Pharmaceutical Sourcing & CDMO Coordination','医药原料寻源与 CDMO 协调服务'),itemListElement:[['API & pharmaceutical intermediate sourcing','原料药与医药中间体寻源','/products'],['Research molecules, peptides & CDMO synthesis','研发分子、多肽与 CDMO 定制合成','/sourcing/phase-3-pipeline/'],['Custom unlisted CAS sourcing','目录外 CAS 定制寻源','/procurement-demand'],['Fermentation & semi-synthesis CDMO coordination','发酵与半合成 CDMO 合作协调','/sourcing/cdmo/fermentation-cdmo/'],['Second-source qualification & site screening','二供评估与制造场地筛查','/insights/second-source-api-qualification/'],['Quality & regulatory dossier coordination (COA/MOA/DMF/CEP)','质量与注册资料协调（COA/MOA/DMF/CEP）','/quality/']].map(([en,cn,u],i)=>({'@type':'ListItem',position:i+1,item:{'@type':'Service',name:tr(zh,en,cn),url:O+L(zh,u),provider:{'@id':O+'/#organization'}}}))};}}
 if(kind==='WebPage'&&(path==='/'||path==='/zh/')){
   item.name=h.match(/<title>(.*?)<\/title>/)?.[1].replaceAll('&amp;','&');
   item.description=h.match(/<meta name="description" content="([^"]+)"/)?.[1].replaceAll('&amp;','&');
   item.inLanguage=zh?'zh-CN':'en';
   item.mainEntity={'@id':O+path+'#materials'};
 }
 if(kind==='ItemList'&&(path==='/products'||path==='/zh/products')&&all?.size){
   item.numberOfItems=all.size;
   item.itemListElement=[...all].map(([p,rec],i)=>{const r={...rec,...(focus?.get(p)||{})};const nm=zh?cnName(r):proper(r);return {'@type':'ListItem',position:i+1,item:{name:nm,url:O+L(zh,p)}}});
 }
 if(kind==='Article'||kind==='NewsArticle'){if(!item.image||item.image===O+'/'||item.image===O)item.image=O+'/brand-og.png';item.author={'@type':'Organization',name:'LentoTech Regulatory & Supply Intelligence Desk'};item.mainEntityOfPage={'@type':'WebPage','@id':O+path};}
 if(kind==='Product'&&record){const slug=(zh?path.slice(3):path).split('/').pop();const aliases=String(record.alias||'').split(/[;；\n]/).map(s=>s.trim()).filter(Boolean);const altNames=[...new Set([cnName(record),proper(record),...aliases].filter(x=>x&&x!==proper(record)))];item.name=proper(record);if(altNames.length)item.alternateName=altNames;else delete item.alternateName;const comp=compendiaSchema[slug];if(comp&&!/intermediate/i.test(item.category)&&!(item.additionalProperty||[]).some(p=>p.name==='Target standard, subject to confirmation'))item.additionalProperty=[...(item.additionalProperty||[]),{'@type':'PropertyValue',name:'Target standard, subject to confirmation',value:comp}];const p3=PHASE3_BY_SLUG.get(slug);if(p3){item.alternateName=[p3.code];const extraProps=[['Regulatory scope',zh?p3.noteZh:p3.noteEn],['Record date','2026-12-30'],['Development code',p3.code],['Modality',p3.modalityEn],['Therapeutic area',p3.areaEn],['ClinicalTrials.gov reference',p3.nct.join(', ')]];item.additionalProperty=[...(item.additionalProperty||[]),...extraProps.map(([name,value])=>({'@type':'PropertyValue',name,value}))];item.sameAs=['https://pubchem.ncbi.nlm.nih.gov/compound/'+p3.cid];item.category=zh?p3.kindZh:p3.kindEn;item.description=zh?p3.noteZh:p3.noteEn;item.subjectOf=[...(p3.decision?.sources||[]).map(x=>x[1]),...p3.nct.map(id=>'https://clinicaltrials.gov/study/'+id)];}const c=chem(record,m);const cas=record.cas;if(cas&&/^\d{2,7}-\d{2}-\d$/.test(cas)){const entity={'@type':'MolecularEntity','@id':O+path+'#chemical',name:proper(record),identifier:{'@type':'PropertyValue',propertyID:'CAS',value:cas},...(c?.formula?{molecularFormula:c.formula}:{}),...(c?.molecularWeight?{molecularWeight:{'@type':'QuantitativeValue',value:c.molecularWeight,unitText:'g/mol'}}:{}),...(c?.cid?{sameAs:'https://pubchem.ncbi.nlm.nih.gov/compound/'+c.cid}:{})};unique.set(entity['@id'],entity);if(c?.cid&&!(item.additionalProperty||[]).some(p=>p.name==='PubChem CID'))item.additionalProperty=[...(item.additionalProperty||[]),{'@type':'PropertyValue',name:'PubChem CID',value:c.cid}];unique.set(O+path+'#page',{'@type':'WebPage','@id':O+path+'#page',url:O+path,mainEntity:{'@id':item['@id']},about:[{'@id':item['@id']},{'@id':entity['@id']}]})}}
 const key=item['@id']||(kind==='WebSite'?O+'/#website':String(kind)+':'+(item.url||item.name||''));if(!unique.has(key))unique.set(key,item);else if(kind==='WebSite')unique.set(key,{...unique.get(key),...item,'@id':O+'/#website'});}
 if((path==='/quality/'||path==='/zh/quality/')&&![...unique.values()].some(v=>v['@type']==='BreadcrumbList'))unique.set(O+path+'#breadcrumbs',{'@type':'BreadcrumbList','@id':O+path+'#breadcrumbs',itemListElement:[{'@type':'ListItem',position:1,name:tr(zh,'Home','首页'),item:O+L(zh,'/')},{'@type':'ListItem',position:2,name:tr(zh,'Quality & supplier qualification','质量与供应商资质评估'),item:O+path}]});
 if(path==='/'||path==='/zh/'){for(const [k,v] of unique)if(v['@type']==='WebSite')unique.delete(k);unique.set(O+'/#website',{'@type':'WebSite','@id':O+'/#website',name:'LentoTech',url:O+'/',publisher:{'@id':O+'/#organization'},potentialAction:{'@type':'SearchAction',target:{'@type':'EntryPoint',urlTemplate:O+'/products?q={search_term_string}'},'query-input':'required name=search_term_string'}})}
 return h.replace('</head>','<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':[...unique.values()]}).replace(/</g,'\\u003c')+'</script></head>');
}
const headlines={'FDA · Prescription Drug User Fee Amendments':'FDA：处方药用户付费法案相关动态','BioSpace · FDA rejects Camurus, Hansa approval filings over manufacturing issues':'BioSpace：FDA 因制造问题拒绝 Camurus、Hansa 的审批申请','PR Newswire · Asymchem reports pre-approval inspection at Tianjin 3 API plant':'PR Newswire：凯莱英报告天津第三原料药工厂获批前检查动态'};
export const newsCN={
 'Innovent Announces NMPA Acceptance of a New Drug Application for Efdamrofusp Alfa (VEGFR/CR1), a First-in-class Bispecific Antibody for nAMD':'信达生物宣布 NMPA 受理 Efdamrofusp Alfa（VEGFR/CR1）用于 nAMD 的新药申请',
 'PR Newswire · Innovent Announces NMPA Acceptance of a New Drug Application for Efdamrofusp Alfa (VEGFR/CR1), a First-in-class Bispecific Antibody for nAMD':'PR Newswire：信达生物宣布 NMPA 受理 Efdamrofusp Alfa（VEGFR/CR1）用于 nAMD 的新药申请',
 'CDER Small Business and Industry Assistance (SBIA) Learn':'FDA CDER 中小企业与产业援助学习资源',
 'Formal Meetings under PDUFA VII and Best Practices for Communication - 12/03/2026':'PDUFA VII 正式会议与沟通实践（2026 年 12 月 3 日）',
 '19 biotechs closed up shop in 2026 despite industry rebound':'BioSpace：尽管行业回暖，2026 年仍有 19 家生物技术企业关停',
 'GSK halts enrollment for 5 ADC trials amid safety review':'GSK 在安全性审查期间暂停 5 项 ADC 试验入组',
 'Most impactful biopharma M&A deals of 2026':'2026 年重要生物医药并购交易回顾',
 'Most impactful biopharma M&amp;A deals of 2026':'2026 年重要生物医药并购交易回顾',
 'BioSpace · Most impactful biopharma M&amp;A deals of 2026':'BioSpace：2026 年重要生物医药并购交易回顾',
 '5 top biopharma investment trends of 2026':'2026 年五大生物医药投资趋势',
 '2026: Rebounding markets, revolutionary treatments and rare disease controversy':'2026 年生物医药回顾：市场复苏、创新疗法与罕见病议题',
 'BioSpace · 2026: Rebounding markets, revolutionary treatments and rare disease controversy':'BioSpace：2026 年生物医药市场及罕见病议题回顾',
 'AstraZeneca scraps volrustomig—once billed as a $5B opportunity—after Phase 3 setbacks':'阿斯利康在 III 期受挫后终止 volrustomig 项目',
 'Prescription Drug User Fee Amendments':'处方药用户付费法案相关动态',
 'Pfizer crafts $250M molecular glue partnership with China’s HitGen':'辉瑞与成都先导达成分子胶合作，潜在交易额 2.5 亿美元',
 'FDA rejects Camurus, Hansa approval filings over manufacturing issues':'FDA 因制造问题拒绝 Camurus、Hansa 的审批申请',
 'Asymchem reports pre-approval inspection at Tianjin 3 API plant':'凯莱英报告天津第三原料药工厂获批前检查动态',
 'Novo continues cuts at Indiana manufacturing site, laying off 31':'诺和诺德继续调整印第安纳州制造基地，裁员 31 人',
 'FDA Rare Disease Framework Initiative Public Meeting - 10/28/2026':'FDA 罕见病框架倡议公开会议（2026 年 10 月 28 日）',
 'Generic Drug User Fee Amendments':'仿制药用户付费法案相关动态',
 'Rare Disease Framework':'罕见病框架',
 'Sunharbo and the Factor XIa Opportunity: A New Category in Stroke Prevention, Not Simply Another Blood Thinner':'Sunharbo 与凝血因子 XIa：卒中预防的新方向',
 'FDA lists a once-weekly insulin approval for pediatric type 2 diabetes':'FDA 公布每周一次胰岛素用于儿童 2 型糖尿病的批准信息',
 'EMA committee recommends six medicines for approval':'EMA 委员会建议批准六种药品',
 'A practical starting point for API manufacturing and CDMO selection':'原料药制造及 CDMO 合作方的评估要点',
 'The FDA approval of asundexian opens a defined add-on role in secondary stroke prevention. This analysis examines the evidence, safety boundaries and commercial questions.':'本文分析 asundexian 在卒中二级预防中的监管证据、安全边界及商业问题。',
 'The FDA&#39;s notable approvals list records its decision for Awiqli on October 23.':'FDA 重要批准名单记录了 10 月 23 日对 Awiqli 的决定。',
 'The October CHMP meeting included positive opinions for medicines across several therapeutic areas. Recommendations are subject to a European Commission decision.':'10 月 CHMP 会议对多个治疗领域药物给出积极意见，最终批准取决于欧盟委员会决定。',
 'Questions to use when discussing process knowledge, quality systems and technology transfer with potential partners.':'与潜在合作伙伴讨论工艺知识、质量体系及技术转移的关键问题。',
 'Quinolone APIs &amp; intermediates':'喹诺酮原料药及中间体',
 'Inhalation APIs &amp; intermediates':'吸入用原料药及中间体',
 'Expanded API &amp; intermediate sourcing':'原料药与中间体扩展寻源',
 'Explore the bilingual technical inquiry scope.':'查看技术询单范围。',
 'Priority APIs':'重点原料药',
 'Regulatory &amp; commercial insight':'法规与商业洞察'
};
function polishLocalized(h,path,zh){
 if(zh){for(const [a,b] of Object.entries(newsCN).sort((x,y)=>y[0].length-x[0].length))h=h.split('>'+a+'<').join('>'+b+'<');h=h.replace(/>(\d+) headlines · /g,'>$1 条新闻 · ').replace(/>关注原料药、生产制造、GMP质量与全球法规进展。原始新闻标题和来源保留英文，便于核验。</g,'>关注原料药、生产制造、GMP 质量与全球法规进展；保留原始信源以便核验。<');}
 else {h=h.replace(/<a[^>]*>中文专业领域<\/a>/g,'');if(path==='/supplier-partners'||path==='/procurement-demand')h=h.replace(/<(span|small|p) class="[^"]*"[^>]*>[\p{Script=Han}\p{L}\sβ-]+<\/\1>/gu,m=>/[\p{Script=Han}]/u.test(m)?'':m);}
 if(path==='/news')h=h.replace(/<h1>Daily pharma news<\/h1>/,'<h1>Regulatory & Pharmaceutical Supply Intelligence</h1><p class="news-intro">Regulatory updates, original publisher briefings and technical purchasing guidance.</p>');
 if(path==='/zh/news')h=h.replace(/<h1>医药监管与供应链洞察<\/h1>/,'<h1>医药监管与供应链情报</h1>');
 if(path==='/products'||path==='/zh/products')h=h.replace('Explore the product catalog.','API & intermediate catalog').replace('探索产品目录。','原料药与中间体目录').replaceAll('Select up to five products','Select up to 10 products').replaceAll('最多五个产品','最多 10 个产品');
 return h;
}

const materialNotes={
 'amphotericin-b':['Compare intended conventional or liposomal drug-product route, potency basis, related polyenes and relevant microbiological requirements. The same CAS does not establish interchangeability between grades.','区分常规与脂质体制剂用途，核对效价基准、相关多烯杂质及适用微生物指标。同一 CAS 不代表不同等级可互换。'],
 'asundexian':['Confirm free-base or salt identity, polymorphic form, assay basis, chiral purity and impurity profile for the target market and dosage form. Request site-specific batch COA and stability data during qualification.','确认游离碱或盐型身份、晶型、含量基准、手性纯度及与目标市场和制剂对应的杂质谱；准入评估时核对具体厂址的批次 COA 与稳定性资料。'],
 'nystatin':['Confirm component profile, potency in IU/mg, water basis and applicable pharmacopoeial grade. A single molecular drawing cannot represent every component of the material.','核对组分谱、IU/mg 效价、水分计算基准和适用药典等级；单一结构式不能代表所有组分。'],
 'caspofungin-acetate':['Confirm acetate form, peptide-related impurity profile, residual solvents, degradation controls and comparability with the downstream sterile product specification.','核对醋酸盐形态、肽类有关杂质、残留溶剂、降解控制及与下游无菌制剂质量标准的可比性。'],
 'micafungin-sodium':['Evaluate sodium form, fermentation-derived impurities, process-related degradants, moisture and stability under the intended handling conditions.','评估钠盐形态、发酵相关杂质、工艺降解物、水分及实际储运条件下的稳定性。'],
 'pneumocandin-b0':['Treat this as a fermentation precursor, not caspofungin API. Evaluate B0 identity, homolog profile, chromatographic purity and downstream conversion suitability.','按发酵前体而非卡泊芬净成品 API 评估，核对 B0 身份、同系物谱、色谱纯度及后续转化适配性。'],
 'fr901379':['Confirm precursor identity, component profile and impurity transfer to subsequent deacylation and semi-synthesis. Define the agreed form and analytical method.','确认母核前体身份、组分谱及对后续脱酰基和半合成的杂质传递；明确约定物料形态及方法。'],
 'rifamycin-o':['Verify the exact rifamycin intermediate, oxidation state, related congeners and downstream reaction requirements; do not substitute an adjacent rifamycin based on family name.','核对具体利福霉素中间体、氧化状态、同系物及下游反应要求，不能依据类别名称互换相邻化合物。'],
 '7-aca':['Determine exact nucleus material, assay and named impurities relevant to the downstream side-chain coupling. Verify actual dedicated β-lactam manufacturing controls.','核对母核身份、含量及影响侧链偶联的指定杂质；核验实际 β-内酰胺专用生产控制。'],
 'cefovecin-sodium':['Verify sodium form, water and assay basis, related substances, storage conditions and the relevant veterinary drug-product market specification.','核对钠盐形态、水分及含量基准、有关物质、储存条件及兽药目标市场适用标准。'],
 'levofloxacin':['Specify anhydrous form or other defined form, optical purity, related substances, assay basis and residual solvents. Confirm equivalence before switching grade.','明确无水形态或其他具体形态、光学纯度、有关物质、含量基准与残留溶剂；切换等级前进行适配性确认。'],
 'budesonide':['Define epimer ratio, solid-state form and measurement method for PSD (D10/D50/D90); evaluate micronization, moisture and intended inhalation formulation performance.','明确差向异构体比例、固态形态及粒径 D10/D50/D90 测定方法；评估微粉化、水分及目标吸入制剂性能。'],

};
const procurementQA=[
['Is a CAS number enough to specify a material?','No. Confirm form, grade, intended application and analytical specification.'],
['Does a catalog listing establish stock?','No. Confirm a specific supplier, available batch and delivery terms in a technical inquiry.'],
['Can LentoTech provide a COA?','Request representative manufacturer-specific batch documents through the technical desk.'],
['Does a DMF number prove FDA approval?','No. Verify the holder, scope and applicable authorized reference path.'],
['Does a CEP replace a batch COA?','No. CEP, GMP and batch evidence serve distinct purposes.'],
['How do buyers qualify a second source?','Review site, grade, methods, impurity comparability and regulatory requirements before approval.'],
['How is fermentation output assessed?','Evaluate campaign schedule, recoverable yield, downstream throughput and quality release rather than nominal tank volume.'],
['What matters for inhalation APIs?','Particle-size distribution, measurement method, solid form, moisture and intended drug-product performance.'],
['How are cephalosporin materials qualified?','Confirm exact nucleus or API identity, applicable dedicated manufacturing controls and downstream requirements.'],
['How should a precursor be specified?','Define the downstream reaction, chemical form, grade, impurities and method.'],
['What can be included in a CDMO request?','Process stage, scale, desired deliverables, target market and non-confidential technical constraints.'],
['How are confidential files handled?','Arrange an approved transfer channel and NDA before disclosure.'],
['Are commercial lead times guaranteed?','No. Establish a specific batch, site, quality scope and agreed delivery schedule.'],
['Can suppliers submit a proposal?','Yes, through the separate supplier qualification intake. Buyer and supplier submissions are not public.'],
['What is the public product navigator?','A public catalog and technical route lookup, not a quotation or confidential advice system.']
];

export function appleTrust(h,path,all,m,focus){const zh=path.startsWith('/zh/'),en=zh?path.slice(3):path,t=(a,b)=>tr(zh,a,b),rec=all.get(en),r=rec?{...rec,...(focus.get(en)||{})}:null;
 if(path==='/'||path==='/zh/')h=home(h,zh,all,focus,m,cnName);
 if(en==='/products'){
  h=h.replace(/<article class="(?:catalog-card|featured-molecule)[^"]*"[^>]*>[\s\S]*?<\/article>/g,x=>card(x,zh,all,focus,m,path==='/'||path==='/zh/'));
  if(en==='/products')h=h.replace('<div class="catalog-grid">','<div class="catalog-view-toggle"><button type="button" data-catalog-view="grid" aria-pressed="false">'+t('Grid','卡片')+'</button><button type="button" data-catalog-view="table" aria-pressed="true">'+t('List','列表')+'</button></div><div class="catalog-grid compact-view">');
 }
 if(en==='/products'){
  const secondary=[];
  h=h.replace(/<div class="specialties-crosslink">[\s\S]*?<\/div><p class="eyebrow">[^<]*<\/p>/,'')
     .replace(/<p class="catalog-scope-(?:note|link)">[\s\S]*?<\/p>|<details class="topic-featured"[\s\S]*?<\/details>|<section class="catalog-scope-link fermentation-discovery"[^>]*>(<details>[\s\S]*?<\/details>)/g,(whole,links)=>{
       secondary.push(links||whole);return links?whole.replace(links,''):'';
     })
     .replace(/(<p id="product-count"[^>]*>[^<]*<\/p>)\s*(<div class="catalog-view-toggle">)/,'$2$1')
     .replace('</main>',()=>'<aside class="directory-links">'+secondary.join('')+'</aside></main>');
 }
 if(en==='/about')h=about(h,zh,all,focus);
 if(en==='/privacy'||en==='/terms')h=legal(h,zh,en);
 if(en==='/contact'){h=h.replace(/<label class="consent" for="privacy-consent">[\s\S]*?<\/label>/,'<label class="consent" for="privacy-consent"><input id="privacy-consent" type="checkbox" required><span>'+t('I agree to the ','我已阅读并同意 ')+A(L(zh,'/privacy'),t('Privacy policy','隐私政策'))+t(' and authorize contact regarding this inquiry.','，并授权就本次需求与我联系。')+'</span></label>');h=h.replace(/(<textarea id="requirement"[^>]*><\/textarea>)/,'$1<p class="file-note">'+t('Need to share a specification sheet (PDF, XLSX, CSV or DOCX)? Request an agreed secure transfer channel; do not upload confidential files here.','如需提供 PDF、XLSX、CSV 或 DOCX 规格清单，请先联系技术团队确认传输通道；此处不上传保密文件。')+'</p>')}
 if(en==='/products/asundexian'){
   const notice='<p class="identity-source">'+A('https://www.accessdata.fda.gov/drugsatfda_docs/nda/2026/221291Orig1s000Approv.pdf','FDA · NDA 221291 ↗')+' '+t('The US approval on 9 November 2026 covers Sunharbo tablets with antiplatelet therapy for specified adults at risk of stroke. It grants LentoTech no API supply rights. Market-specific authorization and patent clearance must be checked before any quotation.','美国 FDA 于 2026 年 11 月 9 日批准 Sunharbo 片剂与抗血小板治疗联合用于降低特定成人患者的卒中风险。该批准不授予兰途科技原料药供应权。报价前须核对目标市场授权及专利实施自由。')+'</p>';
   h=h.replace('<div class="product-hero-actions tds-mobile-cta">',()=>notice+'<div class="product-hero-actions tds-mobile-cta">').replaceAll('Request a quote</a></div><details>','Discuss feasibility</a></div><details>').replace('索取商务报价','咨询项目可行性');
 }
 if(en==='/products/asundexian')h=h.replace(/<section class="related-products">[\s\S]*?<\/section>/,'');
 if(r){const key=en.split('/').pop(),note=materialNotes[key],decision=conclusion(key,zh);if(note)h=h.replace('</main>','<section class="impact-note"><h2>'+(decision?t('Buying decision','采购判断'):t('Material-specific evaluation priorities','品种专项技术评估'))+'</h2><p>'+E(decision||note[zh?1:0])+'</p></section></main>');if(!zh)h=h.replace(/<p class="product-alias">[^<]*<\/p>/g,'');h=h.replace(/<a class="structure-reference"[^>]*>[\s\S]*?<\/a>/g,'');const c=chem(r,m);if(c?.cid)h=h.replace('</main>','<p class="identity-source">'+t('Reference chemical identifier: ','参考化学标识：')+A('https://pubchem.ncbi.nlm.nih.gov/compound/'+c.cid,'PubChem CID '+c.cid)+'</p></main>');const referenceOnly={
 '951313-26-1':['https://comptox.epa.gov/dashboard/chemical/details/DTXSID10241765','US EPA CompTox · DTXSID10241765','Formula and molar mass refer to two nemonoxacin molecules, two malic acid molecules and one water molecule (2:2:1). Confirm the hydrate by batch.','分子式和摩尔质量按奈诺沙星、苹果酸与水 2:2:1 的组成单元列示。实际水合状态须按批次核实。'],
 '37413-91-5':['https://pubchem.ncbi.nlm.nih.gov/compound/10926647','PubChem CID 10926647','Steroid intermediate, not a finished API.','甾体合成中间体，不是成品原料药。'],
 '183814-30-4':['https://pubchem.ncbi.nlm.nih.gov/compound/9919001','PubChem CID 9919001','Confirm the stereoisomer profile and hydration state from batch documentation.','依据批次资料确认立体异构体组成和水合状态。'],
 '942195-55-3':['https://pubchem.ncbi.nlm.nih.gov/compound/23582846','PubChem CID 23582846','The CAS identifies tegoprazan; Form A requires independent XRPD confirmation.','CAS 对应替戈拉生；A 晶型须独立核查 XRPD。'],
 '1400-61-9':['https://doi.org/10.31003/USPNF_M58060_02_01','USP-NF Nystatin monograph','Fermentation-derived composition may include multiple components; potency and composition must be confirmed by batch.','发酵产物可能由多个组分构成；按批次核查效价及组分。'],
 '2381089-83-2':['https://pubchem.ncbi.nlm.nih.gov/compound/2381089-83-2','PubChem · UNII NOP2Y096GV','Free-peptide reference formula (C221H342N46O68); confirm salt form and sequence identity by batch.','游离肽参考分子式（C221H342N46O68）；盐型与序列身份须按批次确认。']
 }[r.cas];if(referenceOnly)h=h.replace('</main>','<p class="identity-source">'+E(referenceOnly[zh?3:2])+' '+A(referenceOnly[0],referenceOnly[1])+'</p></main>');if(r.cas==='717133-25-0')h=h.replaceAll('4-(4-(Dimethylamino)-1-(4-Fluorophenyl)-1-Hydroxybutyl)-3-(Hydroxymethyl)Benzonitrile Hydrochloride Or','Citadiol hydrochloride');}
 if(en==='/services')h=h.replace(/>五类合作工厂与产能对接</g,'>Manufacturing network & capacity<').replace(/>中文 CDMO 服务</g,'>CDMO services in Chinese<');
 if(/^\/news-/.test(en))h=h.replace(/(<h1>[\s\S]*?<\/h1>)/,'$1<p class="editorial-byline">Compiled by LentoTech · Industry intelligence</p>');
 if(zh&&(path==='/zh/'||path==='/zh/news'))for(const [a,b] of Object.entries(headlines))h=h.replaceAll(a,b);
 h=h.replace(/<time datetime="(\d{4}-\d{2}-\d{2})"([^>]*)>[^<]*<\/time>/g,(_m,d,a)=>'<time datetime="'+d+'"'+a+'>'+new Intl.DateTimeFormat(zh?'zh-CN':'en-US',{year:'numeric',month:zh?'long':'short',day:'numeric',timeZone:'UTC'}).format(new Date(d+'T00:00:00Z'))+'</time>');
 h=h.replace(/<div data-medical-icon="([^"]+)">\s*<\/div>/g,(_m,k)=>'<div class="trust-icon-wrap">'+svgIcon(k)+'</div>').replace(/<h2\b[^>]*>\s*<\/h2>/gi,'').replace(/<kbd[^>]*>⌘K<\/kbd>/g,'').replaceAll('Co., Ltd..','Co., Ltd.').replaceAll('Co., Ltd.。','Co., Ltd. ·').replace(/技术客服技术客服/g,'技术客服');
 h=h.replace(/<meta name="theme-color"[^>]*>/g,'').replace('</head>','<meta name="theme-color" content="#fbfbfd"><link rel="alternate" type="text/plain" title="LentoTech LLMs Index" href="https://lentotech.com/llms.txt"></head>');
 h=h.replace(/\b(catalogue|enquiries|enquiry|nebulisers|tonnes|licence|programmes)\b/g,x=>({catalogue:'catalog',enquiries:'inquiries',enquiry:'inquiry',nebulisers:'nebulizers',tonnes:'metric tons',licence:'license',programmes:'programs'}[x]));
 h=polishLocalized(h,path,zh);h=buyerTrustMarkup(h,path,all);
 if(r){
   if(!zh){h=h.replaceAll('Vortioxetine Hydrobromide（α）','Vortioxetine Hydrobromide (Form α)').replaceAll('Tegoprazan（Form A)','Tegoprazan (Form A)');}
   // Do not print identifiers twice when they are already present beside the structure.
   const hero=h.match(/<dl class="spec-table">[\s\S]*?<\/dl>/)?.[0]||'';
   h=h.replace(/(<section class="(?:swiss|lt)-dossier"><h2>[^<]+<\/h2><dl>)([\s\S]*?)(<\/dl>)/,(_,start,rows,end)=>
     start+rows.replace(/<dt>[^<]*<\/dt><dd>([^<]*)<\/dd>/g,(row,value)=>value&&hero.includes('<dd>'+value+'</dd>')?'':row)+end);
 }
 h=h.replace(/(<nav id="primary-links"[^>]*>[\s\S]*?)(<\/nav>)/,'$1'+A(L(zh,'/contact'),t('Request quote','提交询价'),'mobile-inquiry-link')+'$2');return graph(h,path,r,m,zh,all,focus).replace(/\bswiss-([a-z-]+)/g,'lt-$1');
}
export function facts(all,focus,m){const rows=[...all].map(([p,r])=>{const slug=p.split('/').pop();r={...r,...(focus.get(p)||{})};const ty=focusType(r,slug),c=chem(r,m),comp=compendiaSchema[slug]||'',aliases=[cnName(r),...String(r.alias||'').split(/[;；\n]/).map(s=>s.trim()).filter(Boolean)].filter((v,i,a)=>v&&v!==proper(r)&&a.indexOf(v)===i).slice(0,4).join('; ');return '| '+[proper(r),aliases||'—',r.cas||'Form-specific',c?.formula||'—',c?.molecularWeight?c.molecularWeight+' g/mol':'—',c?.cid?'CID '+c.cid:'—',comp?comp+' (target only, confirm per project)':'Project-specific',ty[0],ty[4],'COA, MOA, GMP and applicable DMF/CEP coordinated per project',O+p,O+'/zh'+p].map(x=>String(x).replaceAll('|','/')).join(' | ')+' |'});return '\n## Material identity and qualification facts\n| Material | Chinese / Synonyms | CAS | Formula | MW | PubChem | Pharmacopoeia | Platform | Technical evaluation focus | Dossier coordination | EN URL | ZH URL |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n'+rows.join('\n')+'\n\n## Procurement questions\n'+procurementQA.map(([a,b])=>'### '+a+'\n'+b).join('\n\n')+'\n'}
