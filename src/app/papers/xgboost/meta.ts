import type { Paper } from "@/lib/papers";

const paper = {
  slug: "xgboost",
  title: "XGBoost：可扩展的梯度提升树系统",
  navTitle: "XGBoost",
  paperTitle: "XGBoost: A Scalable Tree Boosting System",
  desc: "Chen & Guestrin 2016 的可扩展梯度提升树系统：用二阶泰勒展开与正则化目标推导出统一的结构分数与切分增益；稀疏感知默认方向、加权分位数草图、列块并行、缓存预取与外存/分布式设计，让单机也能处理 17 亿样本。Kaggle 2015 的 29 个冠军方案中有 17 个用了 XGBoost。",
  motivation: "梯度提升树（GBDT）精度高、天然处理表格数据，但已有实现要么只支持稠密输入，要么难以扩展到大数据：精确贪心要对每个特征全量排序，单机内存放不下就只能采样或放弃。XGBoost 用二阶泰勒展开 + 正则化目标推导出统一的结构分数与切分增益，再配合稀疏感知、加权分位数草图、列块并行、缓存预取与外存/分布式设计，把「精确/近似」「单机/分布式」收敛到同一套可扩展系统里。",
  tags: ["梯度提升", "树模型", "集成学习", "稀疏学习", "可扩展系统"],
  icon: "🌲",
  authors: ["Tianqi Chen", "Carlos Guestrin"],
  venue: "KDD",
  year: 2016,
  publishedAt: "2016-03-09",
  updatedAt: "2016-06-10",
  arxivUrl: "https://arxiv.org/abs/1603.02754",
  sourceUrl: "https://arxiv.org/pdf/1603.02754v3",
  codeUrl: "https://github.com/dmlc/xgboost",
} satisfies Paper;

export default paper;
