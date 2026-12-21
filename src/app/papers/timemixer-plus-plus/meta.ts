import type { Paper } from "@/lib/papers";

const paper = {
  slug: "timemixer-plus-plus",
  title: "TimeMixer++：从预测模型到通用时间序列模式机",
  navTitle: "TimeMixer++",
  paperTitle: "TimeMixer++: A General Time Series Pattern Machine for Universal Predictive Analysis",
  desc: "ICLR 2025：把多尺度序列转成多分辨率「时间图像」，用双轴注意力分离季节与趋势，再经跨尺度、跨分辨率混合，统一处理预测、插补、分类、异常检测等 8 类任务；在 30 个基准、27 个基线上取得 SOTA，并给出跨任务表征相似度分析。",
  motivation: "预测、插补、分类和异常检测对表征的需求并不一致：预测偏好稳定的层间模式，插补和异常检测则更依赖多尺度、多周期的差异信息，已有通用时序模型很难同时满足。TimeMixer++ 把序列转成多分辨率时间图像，用双轴注意力在潜空间里分离季节与趋势，再让跨尺度、跨分辨率的混合按任务自适应地整合这些模式。",
  tags: ["时间序列", "基础架构", "长时序预测", "高效训练", "评测与基准"],
  icon: "🖼️",
  authors: ["Shiyu Wang", "Jiawei Li", "Xiaoming Shi", "Zhou Ye", "Baichuan Mo", "Wenze Lin", "Shengtong Ju", "Zhixuan Chu", "Ming Jin"],
  venue: "ICLR",
  year: 2025,
  arxivUrl: "https://arxiv.org/abs/2410.16032",
  sourceUrl: "https://arxiv.org/pdf/2410.16032",
  codeUrl: "https://github.com/kwuking/TimeMixer",
} satisfies Paper;

export default paper;
