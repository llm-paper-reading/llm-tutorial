import type { Paper } from "@/lib/papers";

const paper = {
  slug: "sadl",
  title: "SADL：给 JEPA 的编码器补上「供给」约束",
  navTitle: "SADL",
  paperTitle:
    "SADL: On the Demand-Supply Geometry of Representation Collapse",
  desc: "SADL 发现 JEPA 的编码器表征从初始化起就被跨样本共享分量主导，而 BN projector 让末端正则的梯度在共享方向上消失。它比较 endpoint 的需求容量与编码器的供给容量，只在供给不足时约束 H；十种子崩塌率从 50% 降到 0%，INTACT 四任务搜索式控制达到 95% 以上。",
  motivation:
    "JEPA 的 projector 输出看起来被正则得很好，编码器表征却可能从初始化起就被跨样本共享分量主导；BN projector 把共享方向放进 Jacobian 零空间，末端正则无法修到编码器，样本差异会一直缩小到崩塌。SADL 直接在编码器侧比较「需求容量」与「供给容量」，只在供给不足时加约束，不引入额外网络或可训练参数。",
  tags: ["基础架构", "自监督学习", "表示学习", "世界模型", "视觉", "机器人"],
  icon: "⚖️",
  authors: [
    "Junhan Sun",
    "Yigui Feng",
    "Mingzhe Liu",
    "Haoyan Xu",
    "Lei Ye",
    "Ziqi Han",
    "Hanru Bai",
    "Yanzhao Zhang",
    "Hao Zhao",
    "Guofeng Zhang",
  ],
  venue: "arXiv",
  year: 2026,
  publishedAt: "2026-11-16",
  updatedAt: "2026-12-17",
  arxivUrl: "https://arxiv.org/abs/2611.21596",
  sourceUrl: "https://arxiv.org/pdf/2611.21596",
  codeUrl: "https://github.com/zju3dv/SADL",
} satisfies Paper;

export default paper;
