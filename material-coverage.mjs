// Public, curated enquiry scope. Names are not commercial supply claims.
const H='https://lentotech.com';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const path=(slug,zh=false)=>'/sourcing/'+(zh?'zh/':'')+slug+'/';
const slugify=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const readRows=text=>text.trim().split('\n').map(line=>line.split('|').map(s=>s.trim()));
const groups=[];
function group(topic,section,cn,kind,quality,qualityCN,rows,refs=[]){groups.push({topic,section,cn,kind,quality,qualityCN,rows:readRows(rows),refs});}
const FDA=['FDA · Non-penicillin beta-lactam cross-contamination (final guidance)','https://www.fda.gov/regulatory-information/search-fda-guidance-documents/non-penicillin-beta-lactam-drugs-cgmp-framework-preventing-cross-contamination'];
const ICH=['FDA · ICH Q7 API GMP','https://www.fda.gov/regulatory-information/search-fda-guidance-documents/q7a-good-manufacturing-practice-guidance-active-pharmaceutical-ingredients'];
const EMA=['EMA · Pharmaceutical quality of inhalation and nasal products','https://www.ema.europa.eu/en/scientific-guidelines/pharmaceutical-quality-inhalation-nasal-products'];
const WHO=['WHO · Model List of Essential Medicines, 24th list (2025)','https://www.who.int/publications/i/item/B09474'];
group('cephalosporin-intermediates','Cephalosporin nuclei & protected cephems','头孢母核及保护型中间体','Intermediate','Confirm stereochemical identity, protection group, assay, related cephem isomers and downstream deprotection or coupling specification. Acronyms require exact structures.','核对立体结构、保护基、含量、相关头孢烯异构体及下游规格；缩写必须对应确切结构。',`
Cephalosporin C|头孢菌素C|CPC
7-ACA|7-氨基头孢烷酸|7-Aminocephalosporanic acid
7-ADCA|7-氨基去乙酰氧基头孢烷酸|7-Aminodeacetoxycephalosporanic acid
7-ANCA|7-ANCA（头孢母核）|7-ANCA
7-ACCA|7-氨基-3-氯头孢烯酸|Cefaclor nucleus
7-AVCA|7-氨基-3-乙烯基头孢烯酸|7-amino-3-vinyl cephalosporanic acid
GCLE|GCLE头孢中间体|GCLE cephem;7-phenylacetylamino-3-chloromethyl cephalosporanate
GVNE|GVNE头孢中间体|protected vinyl cephem
Deacetyl-7-ACA|去乙酰7-ACA|D-7-ACA;HACA
Glutaryl-7-ACA|戊二酰7-ACA|GL-7-ACA
7-Aminocephalosporanic acid lactone|7-氨基头孢烷酸内酯
7-amino-3-[(1-methylpyrrolidinio)methyl]cephem carboxylate|头孢吡肟母核|Cefepime nucleus
`,[FDA,['Patent · 7-AVCA / GCLE / GVNE','https://patents.google.com/patent/CN111592557A/en'],['PubChem · 7-ADCA identity','https://pubchem.ncbi.nlm.nih.gov/compound/33498']]);
group('cephalosporin-intermediates','Acyl side chains & C3 substituents','头孢侧链、活性酯及C3取代基','Intermediate','Identify exact syn/anti or D/L form, activation/leaving group, impurity method and moisture sensitivity; confirm storage and downstream compatibility.','确认顺反或D/L构型、活化基团、杂质检测及水分敏感性，核实储存与下游相容性。',`
D-Phenylglycine|D-苯甘氨酸|D-PG
D-4-Hydroxyphenylglycine|D-对羟基苯甘氨酸|D-HPG
D-Phenylglycine methyl ester|D-苯甘氨酸甲酯
D-4-Hydroxyphenylglycine methyl ester|D-对羟基苯甘氨酸甲酯
D-phenylglycyl chloride hydrochloride|D-苯甘氨酰氯盐酸盐
2-(2-Aminothiazol-4-yl)-(Z)-2-methoxyiminoacetic acid|氨噻肟酸|ATMA
MAEM active ester|MAEM活性酯|AE active ester;氨噻肟酸活性酯;2-mercaptobenzothiazolyl active ester
2-(2-Aminothiazol-4-yl)-(Z)-2-hydroxyiminoacetic acid|氨噻羟肟酸
Ceftazidime side-chain intermediate|头孢他啶侧链中间体|Ceftazidime side chain
Cefixime side-chain intermediate|头孢克肟侧链中间体
2-Mercapto-5-methyl-1,3,4-thiadiazole|2-巯基-5-甲基-1,3,4-噻二唑|MMTD
1-Methyl-1H-tetrazole-5-thiol|1-甲基-5-巯基四氮唑|NMTT;MMT
Ceftriaxone triazine thiol|头孢曲松三嗪硫醇侧链|Ceftriaxone side chain
2-Furancarboxylic acid|呋喃-2-甲酸|Furoic acid
Cefuroxime side-chain intermediate|头孢呋辛侧链中间体
Cefoperazone side-chain intermediate|头孢哌酮侧链中间体
Cefdinir side-chain intermediate|头孢地尼侧链中间体
Cefpodoxime proxetil intermediate|头孢泊肟酯中间体
Ceftiofur side-chain intermediate|头孢噻呋侧链中间体
Cefovecin side-chain intermediate|头孢维星侧链中间体
Cefiderocol route-specific intermediate|头孢地尔路线特定中间体
`,[['Patent · aminothiazole side-chain identity','https://patents.google.com/patent/EP0533047B1/en'],['Patent · MAEM identity','https://patents.google.com/patent/EP0806424A1/en'],FDA]);
group('cephalosporin-apis','Cephalosporin APIs: human & veterinary','人用及兽用头孢原料药','API','Confirm base, salt or prodrug form, compendial specification, sterility status, segregated β-lactam site and market-specific dossier.','明确游离态、盐或前药、药典规格及无菌状态，核实β-内酰胺隔离场地与目标市场资料。',`
Cefalexin|头孢氨苄|Cephalexin
Cefadroxil|头孢羟氨苄
Cefaclor|头孢克洛
Cefradine|头孢拉定|Cephradine
Cefazolin sodium|头孢唑林钠
Cefalotin sodium|头孢噻吩钠|Cephalothin sodium
Cefapirin sodium|头孢匹林钠
Cefuroxime sodium|头孢呋辛钠
Cefuroxime axetil|头孢呋辛酯
Cefotaxime sodium|头孢噻肟钠
Ceftriaxone sodium|头孢曲松钠
Cefoperazone sodium|头孢哌酮钠
Ceftazidime|头孢他啶
Cefixime|头孢克肟
Cefdinir|头孢地尼
Cefpodoxime proxetil|头孢泊肟酯
Cefepime hydrochloride|盐酸头孢吡肟
Cefamandole nafate|头孢孟多酯钠
Cefonicid sodium|头孢尼西钠
Cefmetazole sodium|头孢美唑钠
Cefotetan disodium|头孢替坦二钠
Cefoxitin sodium|头孢西丁钠
Cefotiam hydrochloride|盐酸头孢替安
Cefmenoxime hydrochloride|盐酸头孢甲肟
Ceftizoxime sodium|头孢唑肟钠
Cefodizime sodium|头孢地嗪钠
Cefpirome sulfate|硫酸头孢匹罗
Cefditoren pivoxil|头孢妥仑匹酯
Cefcapene pivoxil hydrochloride|盐酸头孢卡品匹酯
Cefteram pivoxil|头孢特仑匹酯
Ceftibuten|头孢布烯
Ceftaroline fosamil|头孢洛林酯
Ceftobiprole medocaril|头孢比普酯
Ceftolozane sulfate|硫酸头孢洛扎
Cefiderocol|头孢地尔
Cefovecin sodium|头孢维星钠
Ceftiofur sodium|头孢噻呋钠
Ceftiofur hydrochloride|盐酸头孢噻呋
Cefquinome sulfate|硫酸头孢喹肟
Cefalonium|头孢洛宁
`,[FDA,ICH]);
group('quinolone-apis','Quinolone and fluoroquinolone APIs','喹诺酮及氟喹诺酮原料药','API','Define base, hydrochloride or hydrate, chiral purity for enantiopure APIs, related substances, residual solvents, intended human/veterinary grade and regulatory documentation.','定义游离态、盐型或水合物；单一对映体关注手性纯度，核实有关物质、残留溶剂、人用/兽用标准及注册文件。',`
Ciprofloxacin|环丙沙星|Ciprofloxacin base|85721-33-1|2764
Ciprofloxacin hydrochloride|盐酸环丙沙星
Levofloxacin|左氧氟沙星|Levofloxacin anhydrous|100986-85-4|149096
Levofloxacin hemihydrate|左氧氟沙星半水合物|Levofloxacin 0.5 hydrate
Ofloxacin|氧氟沙星|Ofloxacin racemate|82419-36-1|4583
Norfloxacin|诺氟沙星||70458-96-7|4539
Moxifloxacin|莫西沙星
Moxifloxacin hydrochloride|盐酸莫西沙星
Gatifloxacin|加替沙星
Gemifloxacin mesylate|甲磺酸吉米沙星
Sparfloxacin|司帕沙星
Lomefloxacin hydrochloride|盐酸洛美沙星
Pefloxacin mesylate|甲磺酸培氟沙星
Fleroxacin|氟罗沙星
Enoxacin|依诺沙星
Pazufloxacin mesylate|甲磺酸帕珠沙星
Prulifloxacin|普卢利沙星
Sitafloxacin|西他沙星
Rufloxacin|芦氟沙星
Balofloxacin|巴洛沙星
Delafloxacin|德拉沙星
Nemonoxacin|奈诺沙星
Garenoxacin|加雷沙星
Enrofloxacin|恩诺沙星
Danofloxacin mesylate|甲磺酸达氟沙星
Marbofloxacin|麻保沙星
Difloxacin hydrochloride|盐酸二氟沙星
Orbifloxacin|奥比沙星
Sarafloxacin hydrochloride|盐酸沙拉沙星
Pradofloxacin|普拉多沙星
Nalidixic acid|萘啶酸
Oxolinic acid|噁喹酸
Pipemidic acid|吡哌酸
`,[WHO,ICH]);
group('quinolone-apis','Fluoroaromatic building blocks & quinolone cores','含氟芳香原料和喹诺酮母核','Intermediate','Specify substitution positions and isomer limits, free acid or ester, chiral configuration where relevant, residual reagent/solvent profile and exact structure for route-specific intermediates.','确认取代位置及异构体限度、酸或酯、必要的手性构型、残留物及具体路线结构。',`
2,4,5-Trifluorobenzoic acid|2,4,5-三氟苯甲酸|TFBA
2,3,4,5-Tetrafluorobenzoic acid|2,3,4,5-四氟苯甲酸|Tetrafluorobenzoic acid
2,4-Dichloro-5-fluorobenzoic acid|2,4-二氯-5-氟苯甲酸
2,3,4-Trifluoronitrobenzene|2,3,4-三氟硝基苯
2,4,5-Trifluoro-3-methoxybenzoic acid|2,4,5-三氟-3-甲氧基苯甲酸
Ethyl 2,4,5-trifluorobenzoylacetate|2,4,5-三氟苯甲酰乙酸乙酯
Ethyl 2,4-dichloro-5-fluorobenzoylacetate|2,4-二氯-5-氟苯甲酰乙酸乙酯
1-Cyclopropyl-6,7,8-trifluoro-4-oxoquinoline-3-carboxylic acid|1-环丙基-6,7,8-三氟-4-氧代喹啉-3-羧酸
1-Cyclopropyl-7-chloro-6-fluoro-4-oxoquinoline-3-carboxylic acid|环丙沙星氯代母核|Ciprofloxacin chloro intermediate
Ciprofloxacin route-specific intermediate|环丙沙星中间体
Levofloxacin chiral benzoxazine intermediate|左氧氟沙星手性苯并噁嗪中间体
Moxifloxacin chiral bicyclic amine intermediate|莫西沙星手性双环胺中间体
Gatifloxacin core intermediate|加替沙星母核中间体
Piperazine|哌嗪
N-Methylpiperazine|N-甲基哌嗪
N-Ethylpiperazine|N-乙基哌嗪
Cyclopropylamine|环丙胺
3-Aminopyrrolidine|3-氨基吡咯烷
`,[['Patent · trifluorobenzoic acid identity','https://patents.google.com/patent/US5336806A/en'],['Patent · quinolone core identity','https://patentimages.storage.googleapis.com/0b/00/44/328eeb9f323337/US4782180.pdf'],ICH]);
group('fermentation-apis','Antibiotic fermentation & semi-synthetic materials','抗生素发酵与半合成材料','Mixed','Specify upstream fermentation species/material identity, potency or assay, known congeners and intended API or intermediate grade; distinguish fermentation capacity from recovered output.','明确菌种/物料身份、效价或含量、同系物和API/中间体级别；发酵产能不等同回收成品产量。',`
Penicillin G potassium|青霉素G钾盐|Penicillin potassium salt
Penicillin V|青霉素V
Cephalosporin C|头孢菌素C|CPC
6-APA|6-氨基青霉烷酸
7-ACA|7-氨基头孢烷酸
Clavulanic acid|克拉维酸
Potassium clavulanate|克拉维酸钾
Amoxicillin|阿莫西林
Ampicillin|氨苄西林
Piperacillin sodium|哌拉西林钠
Erythromycin A|红霉素A
Erythromycin oxime|红霉素肟
Erythromycin|红霉素
Azithromycin|阿奇霉素
Clarithromycin|克拉霉素
Roxithromycin|罗红霉素
Spiramycin|螺旋霉素
Tylosin|泰乐菌素
Tylosin tartrate|酒石酸泰乐菌素
Tilmicosin|替米考星
Tulathromycin|泰拉霉素
Gamithromycin|加米霉素
Tildipirosin|泰地罗新
Josamycin|交沙霉素
Kanamycin A|卡那霉素A
Kanamycin sulfate|硫酸卡那霉素
Amikacin|阿米卡星
Tobramycin|妥布霉素
Gentamicin sulfate|硫酸庆大霉素
Streptomycin sulfate|硫酸链霉素
Neomycin sulfate|硫酸新霉素
Netilmicin sulfate|硫酸奈替米星
Isepamicin sulfate|硫酸异帕米星
Spectinomycin hydrochloride|盐酸大观霉素
Paromomycin sulfate|硫酸巴龙霉素
Sisomicin|西索米星
Oxytetracycline|土霉素
Chlortetracycline|金霉素
Tetracycline|四环素
Demeclocycline|去甲金霉素
Doxycycline hyclate|盐酸多西环素
Minocycline hydrochloride|盐酸米诺环素
Tigecycline|替加环素
Omadacycline|奥马环素
Eravacycline|依拉环素
Vancomycin hydrochloride|盐酸万古霉素
Teicoplanin|替考拉宁
A40926|A40926达巴万星发酵前体
Oritavancin|奥利万星
Telavancin|特拉万星
Dalbavancin|达巴万星
Daptomycin|达托霉素
Polymyxin B sulfate|硫酸多黏菌素B
Colistin sulfate|硫酸黏菌素
Colistimethate sodium|多黏菌素E甲磺酸钠
Rifamycin O|利福霉素O
Rifamycin B|利福霉素B
Rifamycin S|利福霉素S
Rifamycin SV|利福霉素SV
Rifampicin|利福平|Rifampin
Rifabutin|利福布汀
Rifapentine|利福喷丁
Rifaximin|利福昔明
Fusidic acid|夫西地酸
Sodium fusidate|夫西地酸钠
Pleuromutilin|截短侧耳素
Tiamulin|泰妙菌素
Valnemulin|沃尼妙林
Retapamulin|瑞他莫林
Lefamulin|来法莫林
Fosfomycin|磷霉素|route to confirm
Fosfomycin sodium|磷霉素钠
Fosfomycin trometamol|磷霉素氨丁三醇
Mupirocin|莫匹罗星
Lincomycin hydrochloride|盐酸林可霉素
Clindamycin hydrochloride|盐酸克林霉素
Clindamycin phosphate|磷酸克林霉素
Fidaxomicin|非达霉素
`,[ICH]);
group('fermentation-apis','Antifungals, immunosuppressants, statins & natural products','抗真菌药、免疫抑制剂、他汀及天然产物','Mixed','Confirm fermentation precursor versus modified API, component distribution or solid-state form, downstream purity, exact material and analytical comparability.','区分发酵前体与修饰API，核实组分、固态形态、下游纯度、具体物料及分析可比性。',`
Pneumocandin B0|卡泊芬净发酵前体
FR901379|米卡芬净发酵前体|FR-901379
FR179642|米卡芬净关联中间体|FR-179642
Echinocandin B nucleus|棘白菌素B母核
Caspofungin acetate|醋酸卡泊芬净
Micafungin sodium|米卡芬净钠
Anidulafungin|阿尼芬净
Amphotericin B|两性霉素B
Nystatin|制霉菌素
Natamycin|纳他霉素
Ascomycin (FK520)|子囊霉素|FK520;Ascomycin
Tacrolimus|他克莫司|FK506;FK-506
Pimecrolimus|吡美莫司
Sirolimus|西罗莫司|Rapamycin;雷帕霉素
Everolimus|依维莫司
Temsirolimus|替西罗莫司
Cyclosporin A|环孢素A|Cyclosporine A
Voclosporin|伏环孢素
Lovastatin|洛伐他汀
Compactin (mevastatin)|美伐他汀|Compactin
Simvastatin|辛伐他汀
Pravastatin sodium|普伐他汀钠
Mycophenolic acid|霉酚酸
Mycophenolate mofetil|吗替麦考酚酯
Mycophenolate sodium|麦考酚钠
Avermectin B1|阿维菌素B1
Abamectin|阿维菌素
Ivermectin|伊维菌素
Doramectin|多拉菌素
Eprinomectin|乙酰氨基阿维菌素
Moxidectin|莫昔克丁
Selamectin|塞拉菌素
Nemadectin|莫昔克丁关联发酵前体
Milbemycin oxime|米尔贝肟
Riboflavin|核黄素|Vitamin B2
Cyanocobalamin|氰钴胺|Vitamin B12
Mecobalamin|甲钴胺|Methylcobalamin
Inosine|肌苷
Guanosine|鸟苷
Adenosine|腺苷
Citicoline sodium|胞磷胆碱钠|route to confirm
Androstenedione (AD)|雄烯二酮
Androstadienedione (ADD)|雄二烯二酮
9α-Hydroxyandrostenedione|9α-羟基雄烯二酮|9-OH-AD
7-Ketolithocholic acid|7-酮基石胆酸
Hydrocortisone (bioconversion routes)|氢化可的松生物转化路线
Prednisolone (bioconversion routes)|泼尼松龙生物转化路线
Epothilone B|埃坡霉素B
Doxorubicin hydrochloride|盐酸多柔比星
Daunorubicin hydrochloride|盐酸柔红霉素
Epirubicin hydrochloride|盐酸表柔比星
Idarubicin hydrochloride|盐酸伊达比星
Mitomycin C|丝裂霉素C
Bleomycin sulfate|硫酸博来霉素
Ixabepilone|伊沙匹隆
`,[ICH]);
group('inhalation-apis','Inhalation APIs: corticosteroids, bronchodilators & specialty materials','吸入原料药：激素、支气管扩张剂及特色物料','API','Identify DPI, MDI, nebulized solution or suspension; solid-state form, particle-size distribution and measurement method, micronization evidence, microbial requirements and device-specific qualification when relevant.','明确DPI、MDI、雾化溶液或混悬液；适用时核对晶型、粒度分布与方法、微粉化证据、微生物要求和装置相关验证。',`
Budesonide|布地奈德||51333-22-3|5281004
Fluticasone propionate|丙酸氟替卡松||80474-14-2|444036
Fluticasone furoate|糠酸氟替卡松
Beclometasone dipropionate|二丙酸倍氯米松|Beclomethasone dipropionate
Mometasone furoate|糠酸莫米松
Ciclesonide|环索奈德
Triamcinolone acetonide|曲安奈德
Flunisolide|氟尼缩松
Salbutamol sulfate|硫酸沙丁胺醇|Albuterol sulfate
Levosalbutamol hydrochloride|盐酸左沙丁胺醇|Levalbuterol HCl
Terbutaline sulfate|硫酸特布他林
Formoterol fumarate dihydrate|富马酸福莫特罗二水合物
Arformoterol tartrate|酒石酸阿福莫特罗
Salmeterol xinafoate|昔萘酸沙美特罗
Indacaterol maleate|马来酸茚达特罗
Olodaterol hydrochloride|盐酸奥达特罗
Vilanterol trifenatate|三苯乙酸维兰特罗
Ipratropium bromide|异丙托溴铵
Tiotropium bromide monohydrate|一水合噻托溴铵
Glycopyrronium bromide|格隆溴铵|Glycopyrrolate
Umeclidinium bromide|芜地溴铵
Aclidinium bromide|阿地溴铵
Revefenacin|雷芬那辛
Ensifentrine|恩塞芬汀|RPL554|1884461-72-6|9934746
Cromolyn sodium|色甘酸钠|Sodium cromoglicate
Nedocromil sodium|奈多罗米钠
Tobramycin|妥布霉素|inhalation project
Colistimethate sodium|多黏菌素E甲磺酸钠
Aztreonam|氨曲南
Amikacin|阿米卡星
Treprostinil|曲前列尼尔
Iloprost|伊洛前列素
Acetylcysteine|乙酰半胱氨酸
`,[EMA,ICH]);
group('inhalation-apis','Respiratory API synthetic intermediates','呼吸系统药物合成中间体','Intermediate','Confirm exact structure, stereochemistry and protection state; define downstream impurity acceptance rather than assuming the intermediate must meet finished inhalation API particle attributes.','确认具体结构、立体构型及保护基；以下游杂质接受标准为准，不把成品吸入API粒度要求直接套用中间体。',`
16α-Hydroxyprednisolone|16α-羟基泼尼松龙|Budesonide intermediate
Fluticasone route-specific steroid intermediate|氟替卡松路线特定甾体中间体
Beclometasone route-specific steroid intermediate|倍氯米松路线特定甾体中间体
Formoterol chiral amino alcohol intermediate|福莫特罗手性氨基醇中间体
Salmeterol route-specific side-chain intermediate|沙美特罗路线特定侧链中间体
Scopine|Scopine（噻托溴铵中间体）|Tiotropium intermediate
Scopine oxalate|Scopine草酸盐
Di(2-thienyl)glycolic acid|二(2-噻吩基)羟基乙酸|DTGA
Methyl di(2-thienyl)glycolate|二(2-噻吩基)羟基乙酸甲酯|MDTG
N-Demethyltiotropium|去甲基噻托溴铵前体|Scopine di(2-thienyl)glycolate;tiotropium base
Tropine|托品醇
Tropic acid|托品酸
3-Quinuclidinol|3-奎宁环醇|Quinuclidin-3-ol
Diphenylglycolic acid|二苯基羟基乙酸|Benzilic acid
Glycopyrronium chiral intermediate|格隆溴铵手性中间体
Umeclidinium route-specific intermediate|芜地溴铵路线特定中间体
Aclidinium route-specific intermediate|阿地溴铵路线特定中间体
Vilanterol route-specific intermediate|维兰特罗路线特定中间体
`,[['Patent · tiotropium intermediates','https://patents.google.com/patent/US9090607B2/en'],EMA,ICH]);
group('priority-apis','Additional frequently requested therapeutic areas','其他重点通用药及原料药领域','API','For each product, confirm exact INN, salt/grade, pharmacopoeia, impurity profile, regulatory market and quote validity. This is a curated procurement watchlist, not a measured search-volume ranking.','逐项确认通用名、盐型/级别、药典、杂质、注册市场与报价有效期；这是重点寻源范围，不是已实测搜索量排名。',`
Paracetamol|对乙酰氨基酚|Acetaminophen
Metformin hydrochloride|盐酸二甲双胍
Ibuprofen|布洛芬
Diclofenac sodium|双氯芬酸钠
Aspirin|阿司匹林|Acetylsalicylic acid
Omeprazole|奥美拉唑
Esomeprazole magnesium|埃索美拉唑镁
Pantoprazole sodium|泮托拉唑钠
Lansoprazole|兰索拉唑
Vonoprazan fumarate|富马酸伏诺拉生
Trimebutine maleate|马来酸曲美布汀
Atorvastatin calcium|阿托伐他汀钙
Rosuvastatin calcium|瑞舒伐他汀钙
Amlodipine besylate|苯磺酸氨氯地平
Losartan potassium|氯沙坦钾
Valsartan|缬沙坦
Telmisartan|替米沙坦
Clopidogrel bisulfate|硫酸氢氯吡格雷
Rivaroxaban|利伐沙班
Apixaban|阿哌沙班
Dapagliflozin|达格列净
Empagliflozin|恩格列净
Sitagliptin phosphate|磷酸西格列汀
Linagliptin|利格列汀
Fluconazole|氟康唑
Itraconazole|伊曲康唑
Voriconazole|伏立康唑
Posaconazole|泊沙康唑
Isavuconazonium sulfate|硫酸艾沙康唑鎓
Meropenem|美罗培南
Imipenem|亚胺培南
Ertapenem sodium|厄他培南钠
Metronidazole|甲硝唑
Linezolid|利奈唑胺
Tedizolid phosphate|磷酸特地唑胺
Albendazole|阿苯达唑
Fenbendazole|芬苯达唑
Acyclovir|阿昔洛韦
Valacyclovir hydrochloride|盐酸伐昔洛韦
Oseltamivir phosphate|磷酸奥司他韦
Entecavir|恩替卡韦
Tenofovir disoproxil fumarate|富马酸替诺福韦二吡呋酯
Tenofovir alafenamide fumarate|富马酸丙酚替诺福韦
Enzalutamide|恩扎卢胺
Abiraterone acetate|醋酸阿比特龙
`,[WHO,ICH]);
group('priority-apis','Selected common pharmaceutical intermediates','其他重点医药中间体','Intermediate','Specify structure, stereochemistry, salt form, assay, downstream route and intended regulatory market.','明确结构、立体构型、盐型、含量、下游路线和目标市场。',`
4-Aminophenol|对氨基苯酚|Paracetamol intermediate
Dicyandiamide|双氰胺|Metformin intermediate
2-Mercaptobenzimidazole|2-巯基苯并咪唑
5-Methoxy-2-mercaptobenzimidazole|5-甲氧基-2-巯基苯并咪唑|Omeprazole intermediate
2-Cyano-4'-methylbiphenyl|2-氰基-4'-甲基联苯|Sartan intermediate
4'-(Bromomethyl)-2-cyanobiphenyl|4'-溴甲基-2-氰基联苯|Sartan intermediate
(R)-3-Amino-1-butanol|（R）-3-氨基-1-丁醇
3-Aminopiperidine|3-氨基哌啶
Oseltamivir route-specific intermediate|奥司他韦路线特定中间体
Meropenem route-specific intermediate|美罗培南路线特定中间体
Posaconazole route-specific intermediate|泊沙康唑路线特定中间体
Voriconazole route-specific intermediate|伏立康唑路线特定中间体
`,[ICH]);
// CID plus CAS included only where identifier was verified against PubChem record.
const mixedKinds=new Set(['Penicillin G potassium','Cephalosporin C','6-APA','7-ACA','Clavulanic acid','Erythromycin A','Erythromycin oxime','Kanamycin A','Sisomicin','A40926','Rifamycin O','Rifamycin B','Rifamycin S','Rifamycin SV','Pleuromutilin','Pneumocandin B0','FR901379','FR179642','Echinocandin B nucleus','Ascomycin (FK520)','Compactin (mevastatin)','Avermectin B1','Nemadectin','Androstenedione (AD)','Androstadienedione (ADD)','9α-Hydroxyandrostenedione','7-Ketolithocholic acid','Epothilone B']);
const all=groups.flatMap(g=>g.rows.map(([name,zh,alias='',cas='',cid=''])=>({name,zh,alias:[zh,alias].filter(Boolean).join(';'),cas,cid,kind:g.kind==='Mixed'?(mixedKinds.has(name)?'Intermediate':'API'):g.kind,topic:g.topic,category:g.section+' / '+g.cn,anchor:'material-'+slugify(name),quality:g.quality,qualityCN:g.qualityCN})));
export const coverageRecords=[...new Map(all.map(r=>[r.topic+'|'+r.name.toLowerCase(),r])).values()];
export const expandedScope=coverageRecords.map(r=>({...r,path:path(r.topic)+'#'+r.anchor,zhPath:path(r.topic,true)+'#'+r.anchor,inquiry:'/contact?'+new URLSearchParams({source:'sourcing-'+r.topic,role:'buy',product:r.name})}));
const highlights=[['cephalosporin-intermediates','Cephalosporin intermediates','头孢中间体'],['quinolone-apis','Quinolone APIs & intermediates','喹诺酮原料药与中间体'],['fermentation-apis','Fermentation materials','发酵原料药与中间体'],['inhalation-apis','Inhalation APIs & intermediates','吸入原料药与中间体'],['cephalosporin-apis','Cephalosporin APIs','头孢原料药'],['priority-apis','Additional priority APIs','其他重点原料药']];
export const coverageLinks=zh=>highlights.map(([slug,en,cn])=>'<a href="'+path(slug,zh)+'">'+esc(zh?cn:en)+'</a>').join('');
export const capacityCopy={en:'Partner-reported aggregate fermentation capacity: 100 metric tonnes per month across the sourcing network. This is not LentoTech-owned capacity. Reporting period and current allocation require confirmation. Actual allocable output depends on the material, manufacturing site, product mix and qualification; this is not a per-product stock or guaranteed order capacity.',zh:'合作方报告的发酵产能合计参考值为100吨/月，并非兰途自有产能。统计周期与当前可用额度须逐项确认。具体可分配产量根据品种、生产场地、产品组合和资质评估确认，不等同单品库存或承诺订单产能。'};
export const coverageGEO=highlights.map(([slug,en,cn])=>'- ['+en+']('+H+path(slug)+') · ['+cn+']('+H+path(slug,true)+'): '+coverageRecords.filter(r=>r.topic===slug).map(r=>r.name+' / '+r.zh+(r.cas?' (CAS '+r.cas+')':'')).join('; ')+'.').join('\n')+'\n- '+capacityCopy.en;
export function coverageSection(topic,zh){const t=(en,cn)=>zh?cn:en;const sections=groups.filter(g=>g.topic===topic);if(!sections.length)return '';
 const rfq=(r,docs=false)=>'/contact?'+new URLSearchParams({source:'sourcing-'+topic,role:'buy',product:r.name,...(zh?{lang:'zh'}:{}),...(docs?{intent:'documents'}:{})});
 return '<section class="sp-wrap sp-section coverage-section" id="expanded-scope"><h2>'+t('Expanded material enquiry scope','扩展产品寻源范围')+'</h2><p class="sp-note">'+t('Select the exact material for a private LentoTech inquiry. These are material and route families, not qualified inventory or confirmed procurement orders. For route-specific entries provide CAS or structure confidentially as appropriate.','点击精确物料发起LentoTech私下询价。以下为物料及路线分类，不是合格库存或已确认订单；路线特定中间体须另行确认CAS或结构。')+'</p>'+(topic==='fermentation-apis'?'<p class="sp-note"><strong>'+esc(t(capacityCopy.en,capacityCopy.zh))+'</strong></p>':'')+'<nav class="coverage-nav" aria-label="'+t('Material groups','物料分组')+'">'+sections.map((g,i)=>'<a href="#group-'+i+'">'+esc(t(g.section,g.cn))+'</a>').join('')+'</nav>'+sections.map((g,i)=>'<section class="coverage-group" id="group-'+i+'"><h3>'+esc(t(g.section,g.cn))+'</h3><p class="sp-note">'+esc(t(g.quality,g.qualityCN))+'</p><div class="sp-rows">'+coverageRecords.filter(r=>r.topic===topic&&r.category===g.section+' / '+g.cn).map(r=>'<article id="'+esc(r.anchor)+'"><div class="sp-material"><strong>'+esc(zh?r.zh:r.name)+'</strong><small>'+esc(zh?r.name:(r.alias.split(";").slice(1).filter(a=>!/[\p{Script=Han}]/u.test(a)).join("; ")||""))+(r.cas?' · <a href="https://pubchem.ncbi.nlm.nih.gov/compound/'+r.cid+'">CAS '+r.cas+'</a>':'')+'</small></div><span>'+t(r.kind==='API'?'API':'Intermediate',r.kind==='API'?'原料药':'中间体')+'</span><a class="sp-mini" href="'+esc(rfq(r))+'">'+t('Quote','询价')+'</a><a class="sp-mini" href="'+esc(rfq(r,true))+'">'+t('COA / docs','质量资料')+'</a></article>').join('')+'</div><p class="sp-source">'+g.refs.map(([name,url])=>'<a href="'+esc(url)+'">'+esc(name)+' ↗</a>').join(' · ')+'</p></section>').join('')+'</section>';
}
