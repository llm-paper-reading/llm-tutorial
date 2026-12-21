import type { Paper } from "@/lib/papers";

const paper = {
  slug: "v-jepa-2-1",
  title: "V-JEPA 2.1：解锁视频自监督的密集特征",
  navTitle: "V-JEPA 2.1",
  paperTitle:
    "V-JEPA 2.1: Unlocking Dense Features in Video Self-Supervised Learning",
  desc: "V-JEPA 2.1 用全 token 的密集预测损失、四层深度自监督与图像/视频双 tokenizer，把 V-JEPA 的全局理解补成密集特征：ViT-G 2B 在 Ego4D STA 达到 7.71 mAP、EK100 40.8 Recall@5、NYUv2 0.307 RMSE、SSv2 77.7，并把真实 Franka 抓取成功率从 V-JEPA 2-AC 的 60% 提到 80%。",
  motivation:
    "V-JEPA 2 擅长全局视频理解与动作预测，但预测损失只落在被遮住的 token 上，可见 token 缺少编码局部空间的激励，密集预测任务上的特征噪声大、线性探针性能低。V-JEPA 2.1 把预测损失扩展到全部 token，用距离加权、多层深度监督和模态专用 tokenizer，同时保住局部结构与全局语义。",
  tags: ["基础架构", "自监督学习", "视频", "视觉", "世界模型", "机器人"],
  icon: "🎞️",
  authors: [
    "Lorenzo Mur-Labadia",
    "Matthew Muckley",
    "Amir Bar",
    "Mido Assran",
    "Koustuv Sinha",
    "Mike Rabbat",
    "Yann LeCun",
    "Nicolas Ballas",
    "Adrien Bardes",
  ],
  venue: "arXiv",
  year: 2026,
  publishedAt: "2026-03-15",
  updatedAt: "2026-06-11",
  arxivUrl: "https://arxiv.org/abs/2603.14482",
  sourceUrl: "https://arxiv.org/pdf/2603.14482",
  codeUrl: "https://github.com/facebookresearch/vjepa2",
} satisfies Paper;

export default paper;
