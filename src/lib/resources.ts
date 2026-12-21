export type ResourceLink = {
  title: string;
  href: string;
  tag?: string;
  /** 作者 / 机构，图书条目用于单独一行展示 */
  author?: string;
  /** 首次出版日期（YYYY 或 YYYY-MM-DD） */
  publishedAt?: string;
  /** 最后更新日期（YYYY、YYYY-MM 或 YYYY-MM-DD） */
  updatedAt?: string;
  desc: string;
};

export type ResourceGroup = {
  id: string;
  title: string;
  desc: string;
  links: ResourceLink[];
};

export const featuredResources: ResourceLink[] = [
  {
    title: "Hugging Face Papers",
    href: "https://huggingface.co/papers/trending",
    tag: "趋势发现",
    desc: "Papers with Code Trending 当前会跳转到这里，适合快速扫大模型、多模态与开源模型的每日热门论文。",
  },
  {
    title: "arXiv Recent",
    href: "https://arxiv.org/list/cs.CL/recent",
    tag: "一手来源",
    desc: "预印本源头入口，可从 cs.CL、cs.LG、cs.AI 等分类追踪最新提交。",
  },
  {
    title: "Arxiv Daily",
    href: "https://www.arxivdaily.com/",
    tag: "每日追踪",
    desc: "按日期和方向浏览 arXiv 每日新增论文，适合快速发现大模型、机器学习与多模态新工作。",
  },
  {
    title: "Cool Papers",
    href: "https://papers.cool/",
    tag: "快速浏览",
    desc: "苏剑林推出的沉浸式 arXiv 论文筛选与浏览辅助工具。",
  },
  {
    title: "Semantic Scholar",
    href: "https://www.semanticscholar.org/",
    tag: "引用检索",
    desc: "查作者、引用、相关论文和影响力，适合从一篇论文扩展到完整文献网络。",
  },
];

/**
 * 公开可读的机器学习 / 大模型书籍。
 * 只收录作者或出版方公开提供的版本（开源教材或免费电子版），链接均指向官方页面。
 */
export const bookResources: ResourceLink[] = [
  {
    title: "动手学深度学习",
    href: "https://zh.d2l.ai/",
    tag: "中文 · 开源",
    author: "Aston Zhang、李沐 等",
    publishedAt: "2020",
    updatedAt: "2026-12-09",
    desc: "以「可运行代码 + 数学推导 + 讨论」组织深度学习，中文版持续建设。",
  },
  {
    title: "动手学强化学习",
    href: "https://hrl.boyuai.com/",
    tag: "中文 · 开源",
    author: "张伟楠、沈键、俞勇",
    publishedAt: "2022",
    updatedAt: "2022-11",
    desc: "围绕强化学习算法与代码实践展开，配套在线课程、习题与开源实现。",
  },
  {
    title: "大语言模型（LLMBook）",
    href: "https://llmbook-zh.github.io/",
    tag: "中文 · 开源",
    author: "赵鑫、李军毅、周昆、唐天一、文继荣",
    publishedAt: "2024",
    updatedAt: "2025-09-02",
    desc: "系统讲解大语言模型的预训练、微调与对齐，中文开放教材。",
  },
  {
    title: "机器学习公式详解（南瓜书）",
    href: "https://datawhalechina.github.io/pumpkin-book/",
    tag: "中文 · 开源",
    author: "Datawhale",
    publishedAt: "2019",
    updatedAt: "2026-12-09",
    desc: "对周志华《机器学习》（西瓜书）中的公式逐条推导与补充，适合作为配套读物。",
  },
  {
    title: "Deep Learning",
    href: "https://www.deeplearningbook.org/",
    tag: "在线免费",
    author: "Ian Goodfellow、Yoshua Bengio、Aaron Courville",
    publishedAt: "2016",
    updatedAt: "2016",
    desc: "深度学习经典教材「花书」的免费在线版本。",
  },
  {
    title: "Mathematics for Machine Learning",
    href: "https://mml-book.github.io/",
    tag: "免费 PDF",
    author: "Marc P. Deisenroth、A. Aldo Faisal、Cheng Soon Ong",
    publishedAt: "2020",
    updatedAt: "2020",
    desc: "机器学习所需的线性代数、概率与优化数学基础。",
  },
  {
    title: "An Introduction to Statistical Learning",
    href: "https://www.statlearning.com/",
    tag: "免费 PDF",
    author: "Gareth James、Daniela Witten、Trevor Hastie、Robert Tibshirani",
    publishedAt: "2013",
    updatedAt: "2021",
    desc: "偏应用的统计学习入门，配 R / Python 代码与练习。",
  },
  {
    title: "The Elements of Statistical Learning",
    href: "https://web.stanford.edu/~hastie/ElemStatLearn/",
    tag: "免费 PDF",
    author: "Trevor Hastie、Robert Tibshirani、Jerome Friedman",
    publishedAt: "2001",
    updatedAt: "2009",
    desc: "统计学习领域的权威教材，侧重方法背后的统计原理。",
  },
  {
    title: "Probabilistic Machine Learning",
    href: "https://probml.github.io/pml-book/",
    tag: "免费 PDF",
    author: "Kevin P. Murphy",
    publishedAt: "2022",
    updatedAt: "2023",
    desc: "从概率视角系统梳理机器学习，分基础与进阶两卷，草稿与代码公开。",
  },
  {
    title: "Understanding Deep Learning",
    href: "https://udlbook.github.io/udlbook/",
    tag: "免费 PDF",
    author: "Simon J. D. Prince",
    publishedAt: "2024",
    updatedAt: "2024",
    desc: "以图示与直觉讲现代深度学习，含大量习题与交互笔记。",
  },
  {
    title: "Speech and Language Processing",
    href: "https://web.stanford.edu/~jurafsky/slp3/",
    tag: "在线免费",
    author: "Daniel Jurafsky、James H. Martin",
    publishedAt: "2000",
    updatedAt: "2026-08-19",
    desc: "自然语言处理经典教材第 3 版在线草稿，涵盖 Transformer 与大语言模型。",
  },
  {
    title: "Reinforcement Learning: An Introduction",
    href: "http://incompleteideas.net/book/the-book-2nd.html",
    tag: "免费 PDF",
    author: "Richard S. Sutton、Andrew G. Barto",
    publishedAt: "1998",
    updatedAt: "2018",
    desc: "强化学习奠基教材第 2 版，覆盖表格方法与函数近似。",
  },
];

export const resourceGroups: ResourceGroup[] = [
  {
    id: "paper-reading",
    title: "论文精读",
    desc: "用精读、脉络梳理和社区讨论补足原文阅读。",
    links: [
      {
        title: "李沐论文精读",
        href: "https://github.com/mli/paper-reading",
        desc: "经典与前沿论文精读视频、路线图与笔记索引。",
      },
      {
        title: "Emergent Mind",
        href: "https://www.emergentmind.com/",
        desc: "按主题聚合论文、趋势和技术脉络解读。",
      },
    ],
  },
  {
    id: "reading-tools",
    title: "阅读工具",
    desc: "辅助管理、标注、翻译和讨论论文内容。",
    links: [
      {
        title: "alphaXiv",
        href: "https://www.alphaxiv.org/",
        desc: "arXiv 论文评论、讨论与社区解读。",
      },
      {
        title: "ReadPaper",
        href: "https://readpaper.com/",
        desc: "论文收藏、标注、翻译与 AI 辅助阅读。",
      },
    ],
  },
  {
    id: "citation-maps",
    title: "引用图谱",
    desc: "从一篇论文扩展到相关工作、作者网络和引用脉络。",
    links: [
      {
        title: "Connected Papers",
        href: "https://www.connectedpapers.com/",
        desc: "从种子论文生成相似论文关系图。",
      },
      {
        title: "ResearchRabbit",
        href: "https://www.researchrabbitapp.com/",
        desc: "跟踪作者、合集与引用网络。",
      },
      {
        title: "Litmaps",
        href: "https://www.litmaps.com/",
        desc: "可视化文献网络并追踪新增论文。",
      },
      {
        title: "Inciteful",
        href: "https://inciteful.xyz/",
        desc: "基于引用关系扩展相关论文。",
      },
    ],
  },
  {
    id: "conference-archives",
    title: "会议归档",
    desc: "回到会议、期刊或开放评审平台核对一手资料。",
    links: [
      {
        title: "OpenReview",
        href: "https://openreview.net/",
        desc: "ICLR 等会议投稿、评审与讨论。",
      },
      {
        title: "ACL Anthology",
        href: "https://aclanthology.org/",
        desc: "ACL 系列 NLP 论文官方归档。",
      },
      {
        title: "CVF Open Access",
        href: "https://openaccess.thecvf.com/",
        desc: "CVPR、ICCV、ECCV 论文开放归档。",
      },
    ],
  },
  {
    id: "ai-news-trends",
    title: "AI 资讯与趋势",
    desc: "跟踪 AI 研究、工程、产品和产业社区的最新变化。",
    links: [
      {
        title: "The Gradient",
        href: "https://thegradient.pub/",
        desc: "机器学习研究长文与观点文章。",
      },
      {
        title: "Latent Space",
        href: "https://www.latent.space/",
        desc: "大模型工程、产品与社区趋势。",
      },
      {
        title: "Interconnects",
        href: "https://www.interconnects.ai/",
        desc: "开源模型、训练与政策分析。",
      },
      {
        title: "AI News",
        href: "https://news.smol.ai/",
        desc: "AI 每日新闻摘要与社区链接。",
      },
      {
        title: "机器之心",
        href: "https://www.jiqizhixin.com/",
        desc: "中文 AI 资讯、论文与产业动态。",
      },
    ],
  },
];
