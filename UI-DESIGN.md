# LentoTech 公开网站视觉规范

## 2026-12-28 Editorial Bento / Apple-inspired

采用 #FFFFFF / #F5F5F7 / #1D1D1F / #6E6E73 / #111318 / #0071E3；editorial.css 统一公共导航、页脚、Spotlight、胶囊CTA、无框展台和双栏产品详情。全局检索只使用 public-search.json 内的已公开产品、寻源物料与CDMO专题。product-url-map.json 固化72个产品语义路径，旧地址在 _redirects 中逐一301，原产品ID、管理数据、询单、382项寻源保持不变；旧生成文件留作兼容诊断。分子图仅通过已核实的PubChem名称/CAS/CID，未确认使用标注通用图标；无CAS品种仅标记名称参考结构。


## 2026-12-28 Precision Life-Science 升级

以 precision.css 为最终公共设计层，采用 #0B1F3A / #1D5FA7 / #F8FAFC / #0F172A / #475569 / #E2E8F0，数值使用等宽字体。首页以搜索和五类合作能力、100 t/mo 发酵参考值为主；保留原管理数据、产品 ID、382 项寻源范围、旧网址及询单双队列，不将询单规模视为真实可交付产能。公开分子图由 PubChem CAS 与名称同义词及唯一 CID 核验后，用 RDKit.js 离线渲染为 SVG；molecule-index.json 保留 CID、来源、核验日期；未确认身份、混合物或冲突 CAS 不绘制。新闻编辑展示聚焦生产、API、GMP、CDMO 和供应链，原始历史存档保留。SEO 路径保留；/sourcing/fermentation/ 永久跳转。新增隐私信息及使用说明，实际法律主体和监管资格按项目核实。


## 当前公开站设计（2026-12-21）

公共模板由 `build.mjs` 最后加载 `lentotech.css` 和 `lentotech.js`。新版颜色、间距、字重、组件尺寸和动效以样式表开头的变量为准。主蓝 #0F8ECE，深蓝 #043156，浅蓝 #E6F4FA，新闻区 #F4F8FB。小号文字和按钮使用对比度更高的同系深蓝。桌面版心 1240 px，页头从 76 px 收至 64 px。1150 px 及以下使用折叠导航，菜单断点须与 app.js 和 assistant-widget.js 一致。

首屏药瓶图片沿用原始 JPG 和 WebP，使用蓝色蒙层与 1.15 倍饱和度，后端可继续更换主图。首屏三个入口支持鼠标、触摸、方向键及 Home / End。无脚本时保留实际链接与目录表单。目录条目总数与含 CAS 号的比例由已发布产品计算，比例向下取整。此指标只反映字段填写情况。文件标签表示可在询盘中提出的资料需求，任何资质和可用性须按项目确认。

首页按产品、每日新闻、询盘指南和技术转移体验排列。消息链接仍由正式采集和发布流程生成。保留原始语言的产品名、新闻标题和来源。避免改动产品标识、日期、收录链接或询盘数据。

使用 `node --test tests/*.test.mjs` 与 `node build.mjs`。在安装了 Chrome 和 playwright-core 的环境中运行 `node tests/responsive.cjs`。测试仅访问隔离的静态构建，禁止实际提交询单。发布前核对五语界面、菜单、CAS 检索、详情链接、三种项目入口、产品预填、工作台按钮和移动端截图。

---

以下为旧版设计与历史审计记录，仅供追溯。

## 栏目分工

首页用浅绿灰底、深松绿文字与少量琥珀点缀，展示品牌介绍、目录快搜和产品、服务、资讯三组入口。首图为原创的制药玻璃容器示意图，较小屏幕或长文案可自然滚动。精选产品归入产品目录，技术能力归入服务，新闻归入行业资讯，公司简介和公开数据统计归入关于，询盘表单与流程归入联系。小屏幕和放大字号时允许自然滚动。

## 视觉审计

| 优先级 | 生产基线问题 | 处理 |
|---|---|---|
| 高 | 部分焦点环对白底约 2.11:1，询盘输入框的原边界对底色约 1.35:1 | 使用 3px 科学蓝焦点环、独立控件边框和更醒目的原生无效状态 |
| 高 | 移动导航部分链接最小高度 30px，匹配结果和操作低至 10–11px | 导航及独立操作采用 44px 触控高度，输入框 48px，常用标签 14px |
| 中 | 首屏搜索、证据统计、询盘各用不同渐变，精选卡片有六种轮换底色 | 白色表面、同一组浅灰与科学蓝。首屏既有实验室示意图保留说明 |
| 中 | 原样式中的多套字号、间距、圆角和阴影相互覆盖 | 由公共样式表统一公共页面的关键组件并沿用已有页面结构 |
| 中 | 链接文字和图标 hover 放大，目录卡片 hover 上浮 | 状态反馈改用颜色、边框与下划线，统一减少动态效果规则 |

## 设计原则和变量

视觉重心是可直接使用的公开目录搜索。以清晰的段落、版心和数据对齐表现专业度。深蓝或青绿承担语义一致的主操作，实验室示意图使用克制色温，产品图和科学内容图保持可读的原比例。

| 类别 | CSS 变量与值 |
|---|---|
| 画布与表面 | `--ui-canvas` #FAFBFC，`--ui-white` #FFF，`--ui-soft` #F1F5F7 |
| 文字 | `--ui-ink` #101820，`--ui-copy` #4A5560，`--ui-muted` #65717C |
| 分割线与控件 | `--ui-line` #E3E8EC，`--ui-edge` #798993，`--ui-focus` 3px，`--ui-focus-offset` 2px |
| 默认品牌与强调 | `--ui-brand` #0B3B5C，`--ui-hover` #0F4C74，`--ui-accent` #0E6E6B。青绿主题交换品牌与强调色，hover 为 #0A5856 |
| 语义 | 成功 #1B7F4B / 浅底 #EDF6F0，警告 #B7791F / 文字 #76500D，错误 #B3261E，禁用边界 #C7CFD5 |
| 字体与字重 | `--ui-font` 系统无衬线并配置中日文回退。常规字重 400、`--ui-med` 500、`--ui-bold` 600 |
| 字号与行高 | H1 桌面 48–64px、移动 32–44px。H2 桌面 32–44px、移动 26–34px。H3 22–26px、H4 20px、正文 16px、导语 18px、标签/按钮 14px、元信息 13px。行高分别使用 1.14 / 1.24 / 1.65 / 1.45 |
| 间距与版心 | `--ui-s1` 至 `--ui-s11` 对应 4、8、12、16、24、32、40、56、64、96、128px。最大版心 1312px，文章版心 72ch |
| 组件尺寸 | 导航基准 80px，独立触控目标 44px，输入和主要操作 48px，边框 1px，圆角 4/8/12px |
| 阴影与图形 | 浮动联系面板使用 `--ui-float`，线性图标笔画 1.5px，装饰照片主比例 3:2 |
| 动效 | 操作反馈 160ms，既有浮层出现 240ms，照片过渡预留 320ms。统一 `cubic-bezier(.22, 1, .36, 1)`。系统减少动态效果时关闭补间 |

正文弱化色在画布和浅灰表面上为 4.82:1 和 4.55:1。控件边框在白色和浅灰表面上为 3.61:1 和 3.29:1。白色与深蓝为 11.70:1。规范以 [WCAG 2.2](https://www.w3.org/TR/WCAG22/) 对比度阈值和本项目的 44px 触控目标验收。

## 组件视觉规范

| 组件 | 样式与状态 |
|---|---|
| 导航与页脚 | 导航细底边框、当前项下划线、语言选择自然换行。页脚浅灰分组、链接和邮箱可换行 |
| 按钮与输入 | 主操作实色、目录和重复入口描边、文字入口用下划线。独立焦点环、原生校验配合虚线错误边界、禁用浅灰。使用原有表单校验和状态文案 |
| 卡片与标签 | 白底、统一边框和圆角。元信息用 13px。证据标签沿用原文字，浅色底补充区分 |
| 表格与图表 | 既有表格采用 56px 行高、细横线、等宽数字。有现成数字字段标记时右对齐。首页数据保持公开统计的原有标签和数字 |
| 图片与图标 | 首页和服务使用原有示意图。装饰照片裁切只应用于已有照片模块，文章与产品信息图保留比例。SVG 描边使用统一笔画 |

## 页面验收范围

| 页面 | 核对基线 | 视觉变更 |
|---|---|---|
| 首页 | 介绍、目录匹配、公开指标、公司介绍和现有入口 | 深蓝介绍与搜索区配合通高实验室照片，统一字体与留白 |
| 服务及技术指南 | 服务能力、伙伴限定提示、技术内容、导航 | 统一版心、标题、插图、分隔线及操作状态 |
| 产品目录及详情 | 名称、CAS、搜索筛选、产品链接、详情和询盘参数 | 三列/两列/一列密度，统一标签、卡片、事实面板 |
| 新闻及文章 | 标题、日期、列表顺序、来源和正文 | 调整字号、版心、链接和文章页操作层级 |
| 联系页、首页询盘和浮层 | 字段、默认展开状态、表单校验、邮件备用 | 输入框、标签、边界、焦点、状态区和窄屏单列 |

桌面 1200px 起，使用 12 栏和 64–96px 版心边距。平板为 768–1199px，使用 32–48px 边距和两列目录。手机低于 768px，使用 4 栏、20–24px 边距和单列目录。

## 接入与验收

`build.mjs` 在现有公共样式之后挂载 `clinical-ui.css`，浏览器按内容哈希缓存。组件变量用法如下。

```css
:root {
  --ui-brand: #0b3b5c;
  --ui-field: 3rem;
  --ui-r2: .5rem;
}
```

- 构建并运行 `node --test tests/*.test.mjs`。去除新增样式引用后，构建输出中的 HTML 应逐字节一致。
- 用 320、390、768、1024、1440px 验证首页、目录、详情、服务、技术指南、新闻、文章和联系。验证五种界面语言、CAS 搜索、询盘预填、默认展开状态、键盘焦点和控件尺寸。
- 检查文本、控件和焦点的对比度，确认窄屏无整页横向溢出。宽表格如由后续内容引入，应验收局部滚动和可辨识提示。
- 对比压缩后样式体积及网络请求数。用相同设备和网络条件检查 LCP 与 CLS，记录现场性能数据。
- 合并后确认 Cloudflare 生产发布，并验证正式域名首页、目录、产品和联系入口返回新样式。实际询盘验证使用隔离测试。

## Unified intent portal — 2026-12-27
The homepage uses a pale scientific canvas, a controlled pharmaceutical illustration, navy typography, one primary search, short intent links and editorial sections. No role tabs, floating assistant on the home page or dashboard metrics. Public material and insight pages keep stable independent URLs; supplier intake uses a dedicated route with the same editorial language and no exposed buyer data.
Dry-run gates: actual browser dimensions for search controls, readable document action, six viewport widths/five interface languages, real public scope/CAS matches, exact known product prefill, separate buyer/supplier roles, mock RFQ reconciliation, canonical sitemap/llms inclusion, and rollback via prior production commit.

## V4 specialty-first update

Use the crystal illustration as a non-literal scientific accent, not a manufacturing-site or product photo; preserve the original logo. Five specialty links are a single compact editorial row, stacked on mobile. The home intent search remains the only main search and routes category terms to the relevant public specialty; exact molecule/CAS, quality documents, news and supplier intentions retain the existing paths. New topics use restrained navy/cyan, original brand mark, single H1, short regulatory guidance, per-material quote/document links and a private contact path. Do not present supplier and buyer information together. The specialty views have actual EN/ZH canonical versions; the original home still supports five UI languages.
