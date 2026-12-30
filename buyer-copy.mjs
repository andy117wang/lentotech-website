// The Chinese definitions and the decision criteria use the existing product records.
// The checks describe evidence to request, never an assertion of grade or availability.
const decisions={
 'amphotericin-b':[
   '两性霉素B（AmB）是多烯类抗真菌原料药。常规制剂与脂质体项目对原料的评价要求可能不同。',
   '两批原料含量相近，仍需结合多烯杂质谱和制剂适用性数据，才能判断是否值得开展替代评估。',
   'Similar assay results alone do not justify a source change. Compare the polyene impurity profiles and performance in the intended formulation.'],
 nystatin:[
   '制霉菌素是发酵来源的多烯类抗真菌原料药。采购时需同时核对组分谱和效价（IU/mg）。',
   '一份报价按干基计价，另一份按原样计价时，应先统一水分和效价基准，再计算单位效价成本。',
   'When one lot is tested as received and another on a dry basis, reconcile moisture and potency before comparing the cost per unit of activity.'],
 'rifamycin-o':[
   '利福霉素O是利福霉素系列中间体。采购文件应写明具体品种，避免与利福霉素 S 或 SV 混淆。',
   '供应商若只写“利福霉素”，应先核实具体结构与品种，再判断现有杂质报告是否适用。',
   'If an offer names only the rifamycin family, establish the exact structure before relying on the impurity report.'],
 'pneumocandin-b0':[
   'Pneumocandin B0 是卡泊芬净半合成所用的发酵前体。询价时需明确 B0 的鉴别方式与同系物限度。',
   '总纯度相近的两批前体，同系物分布也可能不同。应逐项比较与下游质量相关的组分。',
   'Two lots with similar total purity can differ in homolog distribution. Compare the components relevant to downstream quality.'],
 fr901379:[
   'FR901379 是米卡芬净半合成所用的发酵中间体。采购时需确认物料形态、相关组分及批次来源。',
   '评价新来源时，先确认两套方法是否分别报告相同组分，再判断两份色谱结果能否比较。',
   'Before comparing two chromatograms, establish whether both methods resolve and report the same components.'],
 'caspofungin-acetate':[
   '醋酸卡泊芬净是棘白菌素类抗真菌原料药。报价及检验报告应说明含量按醋酸盐还是活性组分计算。',
   '只有在盐型、水分与折算口径一致后，按公斤计算的报价才能用于比较实际采购成本。',
   'Compare price per kilogram only after reconciling salt form, water content and the basis used to calculate active content.'],
 'micafungin-sodium':[
   '米卡芬净钠是棘白菌素类抗真菌原料药。评估样品时需核对钠盐形态、有关物质及储运记录。',
   '样品与拟供批次的运输条件若不同，应先评估温度差异对降解物的影响，再判断样品代表性。',
   'When shipping conditions differ, check whether temperature exposure could change the degradation profile before treating a sample as representative.'],
 '7-aca':[
   '7-氨基头孢烷酸是头孢菌素类药物的母核中间体，常用简称为 7-ACA。询价时请与 7-ADCA 区分。',
   '总杂质符合约定，并不能说明影响后续偶联的指定杂质均符合要求。应核对单项结果。',
   'A total impurity result cannot establish that each impurity relevant to coupling is within its agreed limit. Request individual results.'],
 levofloxacin:[
   '左氧氟沙星是氟喹诺酮类原料药。询价时应注明所需水合形态，核对光学纯度和含量计算基准。',
   '无水物与水合物的报价需按约定基准换算。含量结果不能代替光学纯度检查。',
   'Reconcile the assay basis for anhydrous and hydrated material. An assay result cannot establish optical purity.'],
 budesonide:[
   '布地奈德是糖皮质激素类原料药。吸入制剂项目需关注微粉化后的粒径分布、晶型和差向异构体比例。',
   '两批物料即使 D90 相同，细颗粒比例也可能不同。比较时还需核查 D10、D50 和分散条件。',
   'Matching D90 values can conceal differences in the fine fraction. Compare D10, D50 and dispersion conditions as well.']
};
export const definition=slug=>decisions[slug]?.[0];
export const conclusion=(slug,zh)=>decisions[slug]?.[zh?1:2];
