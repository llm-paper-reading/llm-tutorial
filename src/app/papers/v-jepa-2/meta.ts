import type { Paper } from "@/lib/papers";
const paper = {
  slug: "v-jepa-2",
  title: "V-JEPA 2：视频自监督与机器人规划",
  navTitle: "V-JEPA 2",
  paperTitle: "V-JEPA 2: Self-Supervised Video Models Enable Understanding, Prediction and Planning",
  desc: "在 100 万小时互联网视频与 100 万图像上预训练 1B 参数视频 JEPA；Something-Something v2 77.3 top-1、Epic-Kitchens-100 39.7 recall@5；再用 62 小时机器人数据做 action-conditioned 后训练，零样本部署到真实机器人规划。",
  motivation: "机器人需要从观察中学习世界如何变化，但带动作标签的数据很贵。V-JEPA 2 的动机是用大规模无动作视频学表征，再用少量机器人交互数据学动作条件预测，把「看懂视频」转成「能规划动作」。",
  tags: ["基础架构", "多模态", "强化学习", "自监督学习", "视频", "世界模型", "机器人"],
  icon: "🎥",
  authors: ["Meta FAIR"],
  venue: "arXiv",
  year: 2025,
  arxivUrl: "https://arxiv.org/abs/2506.09985",
  sourceUrl: "https://arxiv.org/pdf/2506.09985",
} satisfies Paper;
export default paper;
