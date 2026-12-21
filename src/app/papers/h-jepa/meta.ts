import type { Paper } from "@/lib/papers";

const paper = {
  slug: "h-jepa",
  title: "H-JEPA：把世界模型拆成时间尺度上的层级",
  navTitle: "H-JEPA",
  paperTitle:
    "H-JEPA: End-to-End Learning of Hierarchical World Models for Visual Planning",
  desc: "每个层级在自己的潜空间、以更粗的时间步预测更远的未来，规划时自上而下把高层预测变成低层子目标。Visual AntMaze 上三层把成功率从 18% 提到 73%，且规划计算更少；加入逆动力学损失后可扩展到 DROID 真实机器人视频。",
  motivation:
    "长程视觉规划通常在单一潜空间、单一时间尺度上预测，预测误差随步数累积，动作搜索空间也越来越大；同一个潜空间既要承载低层动力学、又要做目标匹配，面对抽象目标时代价信号并不可靠。H-JEPA 把世界模型拆成时间尺度递增的 JEPA 层级，让高层在自己的潜空间预测更远的未来，并在规划时把高层预测逐级转化为低层子目标。",
  tags: ["基础架构", "强化学习", "世界模型", "自监督学习", "视觉", "机器人"],
  icon: "🪜",
  authors: [
    "Wancong Zhang",
    "Basile Terver",
    "Michael Rabbat",
    "Yann LeCun",
    "Randall Balestriero",
  ],
  venue: "arXiv",
  year: 2026,
  publishedAt: "2026-10-05",
  updatedAt: "2026-11-01",
  arxivUrl: "https://arxiv.org/abs/2610.06805",
  sourceUrl: "https://arxiv.org/pdf/2610.06805",
} satisfies Paper;

export default paper;
