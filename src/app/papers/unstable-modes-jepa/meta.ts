import type { Paper } from "@/lib/papers";

const paper = {
  slug: "unstable-modes-jepa",
  title: "不稳定模态：逆动力学如何让 JEPA 世界模型守住控制信息",
  navTitle: "Unstable Modes",
  paperTitle:
    "Preserving Unstable Modes Through Inverse Dynamics in JEPA World Models",
  desc: "标准 JEPA 的下一步潜预测加 SIGReg，可以在编码器丢掉全部不稳定模态时仍取到最小损失；论文用端点逆动力学从首尾潜状态重建整段动作，证明精确重建会让编码器在有限步可达子空间上单射。CartPole 的潜空间 LQR 成功率从 0% 升到 100%，Walker2D 前向位移从 0.06 m 提到 9.15 m。",
  motivation:
    "JEPA 世界模型用下一步潜预测加防崩塌正则训练，但这两项可以在编码器把不稳定模态全部丢进零空间时同时取到最小值——潜表征看起来没有崩塌，基于它设计的反馈控制器却稳不住本来可稳的系统。论文用端点逆动力学（EP-IDM）从首尾潜状态重建整段动作序列，证明精确重建会让编码器在有限步可达子空间上单射，从而把反馈镇定必须「看见」的不稳定方向留在表示里。",
  tags: ["世界模型", "基础架构", "自监督学习", "视觉", "机器人", "表示学习"],
  icon: "🌀",
  authors: [
    "Leonardo F. Toso",
    "Yann LeCun",
    "James Anderson",
    "Oumayma Bounou",
  ],
  venue: "arXiv",
  year: 2026,
  publishedAt: "2026-10-06",
  updatedAt: "2026-10-06",
  arxivUrl: "https://arxiv.org/abs/2610.07540",
  sourceUrl: "https://arxiv.org/pdf/2610.07540",
  codeUrl: "https://jepa-control.github.io/",
} satisfies Paper;

export default paper;
