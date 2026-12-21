import type { Paper } from "@/lib/papers";

const paper = {
  slug: "timemixer",
  title: "TimeMixer：多尺度混合，让 MLP 重新赢回时序预测",
  navTitle: "TimeMixer",
  paperTitle: "TimeMixer: Decomposable Multiscale Mixing for Time Series Forecasting",
  desc: "ICLR 2024：把序列平均池化成多尺度，用「过去可分解混合」在尺度间分别混合季节（自下而上）与趋势（自上而下），再用「未来多预测器混合」集成各尺度预测。全 MLP 架构在 8 个长程与 PeMS/M4 短程基准上取得 SOTA，序列长度 3072 时显存约为 PatchTST 的 1/11、速度快约 6 倍。",
  motivation: "时序的复杂变化常被拆成季节与趋势、或多周期分别建模，但多数方法只在单一时间尺度上做分解，长程预测时难以同时利用微观细节和宏观趋势。TimeMixer 把「尺度」本身做成建模维度：过去的季节信息自下而上补充细节、趋势信息自上而下提供宏观先验，未来再由多个尺度各自的预测器集成输出。",
  tags: ["时间序列", "基础架构", "长时序预测", "高效训练", "推理优化"],
  icon: "🎛️",
  authors: ["Shiyu Wang", "Haixu Wu", "Xiaoming Shi", "Tengge Hu", "Huakun Luo", "Lintao Ma", "James Y. Zhang", "Jun Zhou"],
  venue: "ICLR",
  year: 2024,
  arxivUrl: "https://arxiv.org/abs/2405.14616",
  sourceUrl: "https://arxiv.org/pdf/2405.14616",
  codeUrl: "https://github.com/kwuking/TimeMixer",
} satisfies Paper;

export default paper;
