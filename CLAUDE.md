# 项目内容规范

## 构建与开发服务器

- 运行 `npm run build` 前先停掉 dev server（`lsof -ti:3742 | xargs kill`）：build 与 dev 同时跑会双份编译，内存峰值翻倍。
- dev server 的 Turbopack 缓存（`.next/dev/`）会随文件改动持续膨胀，超过 2–3GB 时停掉 dev server 后 `rm -rf .next/dev` 再重启；该目录不影响 `out/` 静态产物，重启后增量重建。
- 站内搜索索引由 `postbuild` 写入 `out/pagefind`，dev server 不直接服务 `out/`。`npm run dev` 的 `predev` 会把最近一次构建的索引同步到 `public/pagefind`（已在 `.gitignore` 中忽略），所以开发期搜索用的是构建快照。
- 不想重新 `npm run build` 时，可在 dev server 运行中用 `npm run search:dev` 从当前 dev 页面重新抓取并生成索引；新增或修改内容后执行一次即可让搜索反映最新页面。

## 质量检查

- 提交前运行 `npm run check`：依次执行 ESLint、`tsc --noEmit` 与内容检查。
- 内容检查脚本为 `scripts/check-content.mjs`，覆盖：论文 `meta.ts` 必填字段、标签数量 / 重复 / 注册情况、论文 FAQ 文件与 `paperFAQBySlug` 注册、`<Cite>` 与 `<References>` 的悬空编号、MDX 图片路径、站内链接目标。
- 文件大小检查：单张图片超过 1 MB 警告、超过 2 MB 报错；确有必要的超长截图可在脚本的 `imageSizeExceptions` 中登记上限与原因。单个 `page.mdx` 超过 150 KB 警告、超过 300 KB 报错，优先拆分或压缩。
- CI 在 `.github/workflows/ci.yml` 中对 PR 执行 lint、typecheck、内容检查与完整构建；`deploy.yml` 仍只负责合并后的 Pages 部署。
- ESLint 使用 `eslint-config-next` 的 flat config；React 19 的 `set-state-in-effect`、`immutability`、`refs` 规则暂列为 warning，新增代码不应再引入同类问题。

## 标题编号规范

教程、论文、博客统一使用**手写编号**，不依赖渲染期自动编号。

- **二级标题**：`## 一、标题`。中文数字 + `、`，`、` 后不加空格；`## 小结`、`## 参考资料` 不编号。
- **三级标题**：`### 2.1 标题`。使用「父级 h2 序号.序号」的阿拉伯数字，编号与标题之间空一格。
- **四级标题**：默认不编号（`#### 标题`）；同一 h3 下确需并列编号时用 `#### 2.1.1 标题`。
- **连续性**：h2 从「一、」开始，h3 在每个 h2 内从 `.1` 开始；插入或删除章节后，手动更新后续 h2 与对应 h3 编号，不能跳号、重号。
- **不编号的标题**：`## 小结`、`## 参考资料` 固定不编号；代码块、引用块里的 `#` 不参与编号。
- **导语/附录例外**：个别长文的导语、附录可以不编号，使用带 `id` 的 `<h2 id="...">…</h2>` 显式保留锚点，并从正文序号中排除；正文主章节仍从「一、」连续编号。
- 编号直接写在 MDX 源文件里，正文与右侧 TOC 共用同一标题文本；不要只在 CSS 或客户端补编号。
- 标题编号会进入 `id`，修改编号或标题文字后必须同步更新站内锚点链接（`](#...)` 与 `/tutorials/...#...` 等），提交前检查锚点是否命中目标标题。

## 图编号规范

教程、论文、博客统一使用**全文连续编号**，不依赖渲染期自动编号；每篇文章独立从 `图 1` 开始。

- **编号顺序**：按图在正文中首次出现的顺序编号为 `图 1`、`图 2`、`图 3`……；每篇教程 / 论文 / 博客各自从 `图 1` 重新开始。
- **图注格式**：图注位于图下方，`figure-caption-main` 的开头统一写 `图 N：`，例如 `图 1：FlashAttention 分块计算示意`；图源仍放在 `figure-caption-source` 中。
- **正文引用**：正文引用统一写「如图 N 所示」「见图 N」；多个子图可用 `图 N(a)`、`图 N(b)`，不为主子图另分配主编号。
- **手动维护**：编号直接写在 MDX 源文件中；插入、删除或移动图片后，必须手动更新同页后续图号及正文引用，不能跳号、重号。
- **不自动编号**：不要在 CSS 或客户端用计数器自动补编号；图号与正文引用必须都能直接从 MDX 源文件读到。

## 教程与论文图片规范

- 教程和论文页面应尽量包含关键图片或图表，尤其是能帮助理解模型架构、训练流程、算法机制、实验对比的核心图。
- 图片必须注明来源：图注先说明图展示的内容，再标注论文、报告或官方资料名称及 Figure / Table 编号；来源信息使用更小字号，样式由全站统一组件或布局控制。
- 论文图片优先使用原始论文中的图。矢量内容优先抽取为 SVG，避免截图失真；原始资料不是图片格式时也优先转矢量；只有矢量效果不好或原图本身是位图时，才使用高分辨率 PNG / JPG。
- 从论文抽图时去掉论文自带的 caption，在 MDX 页面中使用本站统一风格的中文图注。
- **抽图必须用 `pdf-figure-extract` skill**（https://github.com/llm-paper-reading/pdf-figure-extract，独立维护），不要手估坐标直接裁——历史上 24 张图因手估 bbox 出现贴边裁字（顶部/底部文字被切一半）或图区误判（把正文、页眉、表格裁进图里）。安装：`npx skills add llm-paper-reading/pdf-figure-extract`，或把仓库中的 `skills/pdf-figure-extract/` 目录复制到项目的 `.claude/skills/` 下；用法、`--clip` 与双栏 / 特殊图注等已知坑见 skill 的 `SKILL.md`，此处不重复。

## 新增论文流程

1. **检索与选题**：先用 `web-access` 的浏览器模式检索（不使用 `WebSearch`），确认论文 / 报告 / 官方博客的一手来源，并检查站内是否已有同主题精读，避免重复收录。
2. **下载并核对原始资料**：把 PDF 下载到临时目录（如 `/tmp/<slug>.pdf`），不要放进 `public/`；用 arXiv API 核对编号、标题、作者、首次提交与最近修订时间，会议论文核对官网或 `openaccess.thecvf.com` 的届次与年份，官方博客 / 报告确认标题、机构与发布日期。
3. **通读与取证**：读摘要、引言、方法、实验与局限，列出核心贡献、关键数字、图表编号和不确定处；后续正文与引用都以原文为准，不凭摘要或二手转述补细节。
4. **定 slug 与目录**：slug 同时作为路由与图片目录名，三者保持一致——`src/app/papers/<slug>/meta.ts`、`src/app/papers/<slug>/page.mdx`、`public/papers/<slug>/`。
5. **写 `meta.ts`**：至少包含 `slug`、`title`、`navTitle`、`paperTitle`、`desc`、`motivation`、`tags`、`icon`、`authors`、`venue`、`year`、`publishedAt`、`updatedAt`、`arxivUrl`、`sourceType`、`sourceUrl`、`codeUrl` 等字段。`motivation` 第一句写「痛点」并以「。」结尾，第二句起写「突破」；无 arXiv 的资料必须填 `date`（`YYYY-MM`），并用 `sourceType: "blog" | "report"` 区分。
6. **抽图**：按「教程与论文图片规范」用 `pdf-figure-extract` 从下载的 PDF 抽取到 `public/papers/<slug>/`，抽完执行 `check_border.py` 并逐张预览，确认无论文 caption、页眉或正文残留。
7. **写 `page.mdx`**：固定使用 `import paper from "./meta"`、`paperMetadata`、`export const metadata` 与 `<PaperHeader slug={paper.slug} />`；正文重要论断加 `<Cite>`，图片使用站点统一的 `<figure>` 结构，末尾用 `<References>` 列出来源，并补充站内相关教程 / 精读链接。
8. **注册到 `src/lib/papers.ts`**：新增 `import <var> from "@/app/papers/<slug>/meta"`，并把变量加入 `papers` 数组；漏加会导致页面不进入导航、搜索与 sitemap。
9. **校验标签**：
   - 每篇 `meta.ts` 至少 5 个 `tags`，且每个标签都要与论文内容直接相关，不为凑数堆砌无关关键词。
   - 标签名必须来自 `src/lib/paper-tags.ts` 的 `KEYWORDS`；新增标签先在该文件注册 `name`、`english`、`icon`、`hint`，再在 `meta.ts` 中引用。
   - 同一篇论文内标签不得重复；系列标签（如 `DeepSeek 系列`、`Qwen 系列`）不要超过一个，其余标签应覆盖架构、训练目标、任务、数据类型或应用场景等不同维度。
   - 时序论文建议组合「时间序列 + 时序基础模型 / 概率预测 / 长时序预测 + 自监督学习 / 预训练 / 高效训练」；视觉与世界模型论文使用「视觉 / 视频 / 世界模型 / 机器人」等更具体的标签，不要只写「基础架构」。
   - 可参考论文平台的结构化关键词做候选：arXiv 主分类 / 交叉分类、OpenReview 的 keywords、ACM CCS / IEEE Index Terms、官方仓库 topics；但必须映射到本站 `KEYWORDS`，不直接照搬，也不把平台分类当作论文结论。
   - 调整后遍历 `src/app/papers/*/meta.ts` 做一致性检查：每篇至少 5 个、无重复、且全部能在 `KEYWORDS` 中找到对应条目。
10. **写 FAQ（必要）**：每篇论文必须新增 `src/app/papers/<slug>/faq.ts`，至少包含 5 个问答，优先覆盖常见的面试追问、机制解释与易错点；并在 `src/lib/paper-faq.ts` 中 import 后加入 `paperFAQBySlug` 映射。缺少 `faq.ts`、问答数不足或未注册都会被内容检查拦截。
11. **验证与构建**：检查 MDX / KaTeX 可编译、`Cite` 编号与 `<References>` 一一对应、图片路径存在、FAQ 已生成并注册、`npx tsc --noEmit` 通过；按「构建与开发服务器」先停 dev server，再执行 `npm run build`，确认 `out/papers/<slug>/index.html`、图片产物与 Pagefind 页数正确，最后重启 dev server 并访问 `/papers/<slug>/` 确认返回 200。

## 知识溯源与引用规范

- 教程和论文页面的重要知识点必须添加引用，包括核心定义、算法公式、模型结构、训练流程、实验数字、参数规模、benchmark 结果和关键结论。
- 引用优先使用一手来源：原始论文、官方技术报告、官方文档、官方博客、项目 README、模型卡；第三方博客只能作为补充。
- 参数量、训练 token 数、GPU hours、benchmark 分数、上下文长度、吞吐提升等数字必须可追溯到明确来源；不确定时使用“报告称”“论文给出”等限定表达。
- 不补造未公开细节，包括 loss、teacher routing、数据配比、训练超参、系统架构等。
- 转述论文、博客或官方资料时忠于原文：不擅自补充原文未明确陈述的内容，自己的解释要与原文事实区分；关键术语首次出现时保留原始英文词，如“周模式（weekly pattern）”“满意化（satisficing）”。
- 页面末尾尽量使用 `<References>` 统一列出来源，并说明每个来源支撑的内容；“参考资料”标题不纳入正文章节编号，统一写作 `## 参考资料`。
- 正文中的重要论断应在句末添加引用角标 `<Cite n={N} />`（多条用 `<Cite n={[1,4]} />`），编号与 `<References>` 列表条目一一对应；核心定义、公式、实验数字、benchmark 结果、关键结论必须带角标，同一论断只在首次出现处标注，小结/表格/FAQ 等汇总内容不重复标注。
- 引用位置采用 ML 会议（NeurIPS / ICML / ICLR）的常规写法：`<Cite>` 紧跟它所支撑的词、短语或分句，而不是句末标点之后。
  - 引用覆盖整句时，写在句末标点前：`...<Cite n={1} />。`
  - 引用只支撑句中的某个论断时，写在对应论断后、后续标点或连接词前：`...<Cite n={1} />，...`
  - 不要写成 `...。<Cite n={1} />`。冒号引出的列表或公式：引用支撑引导句中的论断时，放在冒号前（`包括三类方法<Cite n={1} />：`）；引用支撑整个列表/公式时，放在内容结束之后（`...；Transformer<Cite n={1} />。`）；不要悬在冒号后、列表前（`包括：<Cite n={1} />`）。表格、标题、小结不重复标注。
- 站内已有相关教程或精读时，优先添加内部链接。
- 不同 harness、token budget、工具条件或评测口径下的结果，不直接横向排名。
- 追加引用时，若论文提供 tex 源（如 arXiv 源码），先读原文的 `\citep{...}` 使用位置与 `thebibliography` 的映射，再按正文短语反查对应工作，不凭印象补 arXiv 编号。
- 所有将进入 `<References>` 的 arXiv 链接，写入前必须用 arXiv API（`export.arxiv.org/api/query?id_list=...`）批量核对编号与标题一致；无 arXiv 的重要会议论文（KDD / CVPR / ECCV / NeurIPS workshop 等）优先使用 `openaccess.thecvf.com`、`dl.acm.org` 或会议官网（如 `kdd.org`）链接，并核对链接页面所示届次与年份是否和论文一致（URL 中的年份可能误导，例如接受列表挂在下一年站点下）。
- 原论文参考文献表也可能存在错误著录，关键条目（尤其跨界、重名、同缩写论文）需二次核实后再引用，不能整段照抄。
- 完成编辑后做一次编号一致性自检：`grep -oE 'Cite n=\{[^}]+\}' <page>.mdx | sort | uniq -c`，确认正文中出现的每个编号在 `<References>` 中都有且仅有一个对应条目，无错位、无悬空。
- 找不到稳定一手链接的引用，写明作者、题名、会议/期刊与年份即可，不强行附链接；严禁为了凑链接而引用错误或二手页面。
