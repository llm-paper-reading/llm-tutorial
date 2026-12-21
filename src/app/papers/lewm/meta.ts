import type { Paper } from "@/lib/papers";

const paper = {
  slug: "lewm",
  title: "LeWorldModel：从像素端到端训练的稳定 JEPA 世界模型",
  navTitle: "LeWM",
  paperTitle:
    "LeWorldModel: Stable End-to-End Joint-Embedding Predictive Architecture from Pixels",
  desc: "只用下一帧嵌入预测与 SIGReg 两项损失，从原始像素端到端训练 15M 参数的 JEPA 世界模型：单卡数小时训练，规划比 DINO-WM 至多快 48×，Push-T 成功率达到 96%，并能从潜空间探测物理量、检测违反物理连续性的事件。",
  motivation:
    "JEPA 世界模型长期靠多损失项、EMA、stop-gradient 或冻结预训练编码器来避免表征崩塌，端到端方案调参复杂，且在简单环境之外容易失稳。LeWM 用下一帧嵌入预测加 SIGReg 两项损失，把潜表征约束到各向同性高斯，只保留一个有效超参数，做到从原始像素稳定端到端训练，并在多个 2D/3D 控制任务上以 15M 参数取得有竞争力的规划性能。",
  tags: ["基础架构", "自监督学习", "世界模型", "视觉", "机器人", "表示学习"],
  icon: "🌍",
  authors: [
    "Lucas Maes",
    "Quentin Le Lidec",
    "Damien Scieur",
    "Yann LeCun",
    "Randall Balestriero",
  ],
  venue: "arXiv",
  year: 2026,
  publishedAt: "2026-03-13",
  updatedAt: "2026-06-03",
  arxivUrl: "https://arxiv.org/abs/2603.19312",
  sourceUrl: "https://arxiv.org/pdf/2603.19312",
  codeUrl: "https://github.com/lucas-maes/le-wm",
} satisfies Paper;

export default paper;
