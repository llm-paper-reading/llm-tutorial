import type { Paper } from "@/lib/papers";

const paper = {
  slug: "tvm",
  title: "TVM：端到端的深度学习编译器",
  navTitle: "TVM",
  paperTitle: "TVM: An Automated End-to-End Optimizing Compiler for Deep Learning",
  desc: "TVM 论文精读：用计算图重写器做高层融合与代数改写，用声明式张量表达式与调度原语描述算子变体，再用基于机器学习代价模型的自动优化器搜索低层循环程序；后端覆盖 CPU、GPU、移动 GPU 与 FPGA。跨硬件相对现有框架和手写算子库取得 1.2–3.8× 加速，奠定了现代 DL compiler 的 graph + operator 双层优化范式。",
  motivation: "深度学习框架依赖少数厂商手写算子库，新硬件、新算子需要大量人工调优，图级优化与算子级优化也被割裂。TVM 用统一 IR、声明式调度空间和自动调优把高层模型端到端编译到多种硬件后端，在不牺牲性能的前提下获得跨平台可移植性。",
  tags: ["编译器优化", "推理优化", "基础架构", "可扩展系统", "高效训练"],
  icon: "🧰",
  authors: ["Tianqi Chen", "Thierry Moreau", "Ziheng Jiang", "et al."],
  venue: "OSDI 2018",
  year: 2018,
  arxivUrl: "https://arxiv.org/abs/1802.04799",
  sourceUrl: "https://arxiv.org/pdf/1802.04799",
  codeUrl: "https://github.com/apache/tvm",
} satisfies Paper;

export default paper;
