import type { Paper } from "@/lib/papers";

const paper = {
  slug: "v-jepa",
  title: "V-JEPA：用特征预测学习视频表征",
  navTitle: "V-JEPA",
  paperTitle:
    "Revisiting Feature Prediction for Learning Visual Representations from Video",
  desc: "把掩码建模从像素搬到表征空间：在 200 万视频上只训 9 万次迭代，ViT-H/16384 冻结评估达到 Kinetics-400 81.9、Something-Something-v2 72.2，ImageNet-1K 77.4（两层 attentive probe 77.9）；同架构下冻结评估优于像素重建，且训练更快、更省标签。",
  motivation:
    "视频自监督长期依赖像素重建，模型要把大量容量与算力花在不可预测的像素细节上，学到的表征在冻结评估下也不够通用。V-JEPA 把掩码建模搬到表征空间：用 EMA target encoder 提供稳定目标、用窄 predictor 预测被遮住的时空块，只靠特征预测就在 200 万视频上学到同时擅长运动与外观任务的视觉表征。",
  tags: ["基础架构", "自监督学习", "表示学习", "视频", "视觉"],
  icon: "🎞️",
  authors: [
    "Adrien Bardes",
    "Quentin Garrido",
    "Jean Ponce",
    "Xinlei Chen",
    "Michael Rabbat",
    "Yann LeCun",
    "Mahmoud Assran",
    "Nicolas Ballas",
  ],
  venue: "arXiv",
  year: 2024,
  publishedAt: "2024-02-15",
  updatedAt: "2024-02-15",
  arxivUrl: "https://arxiv.org/abs/2404.08471",
  sourceUrl: "https://arxiv.org/pdf/2404.08471",
  codeUrl: "https://github.com/facebookresearch/jepa",
} satisfies Paper;

export default paper;
