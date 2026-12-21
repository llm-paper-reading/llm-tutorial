import type { Paper } from "@/lib/papers";
const paper = {
  slug: "sam-dinov2",
  title: "SAM 与 DINOv2：视觉基础模型的两条路线",
  navTitle: "SAM 与 DINOv2",
  paperTitle: "Segment Anything",
  desc: "SAM 用 11M 图像、1B masks 训练可提示分割模型，零样本迁移到新分布；DINOv2 用自监督在 curated 数据上训练通用视觉特征，冻结 backbone 的线性探针即可跨任务使用。两者分别代表「任务专用基础模型」与「通用表征基础模型」。",
  motivation: "视觉模型长期依赖任务标注与微调。SAM 的动机是把分割变成可提示的通用任务，DINOv2 的动机是学一套无需微调的通用视觉特征；两条路线共同推动视觉基础模型。",
  tags: ["基础架构", "视觉", "自监督学习", "表示学习", "评测与基准"],
  icon: "🖼️",
  authors: ["Meta AI"],
  venue: "ICCV 2023 / TMLR 2024",
  year: 2023,
  arxivUrl: "https://arxiv.org/abs/2304.02643",
  sourceUrl: "https://arxiv.org/pdf/2304.02643",
} satisfies Paper;
export default paper;
