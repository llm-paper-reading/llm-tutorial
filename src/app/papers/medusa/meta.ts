import type { Paper } from "@/lib/papers";

const paper = {
  slug: "medusa",
  title: "Medusa：多个解码头与树状验证的投机解码",
  navTitle: "Medusa",
  paperTitle: "Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads",
  desc: "Medusa 论文精读：在目标模型最后一层 hidden state 上追加多个轻量解码头，一次前向并行预测多个 future token；再用树状注意力同时验证多条候选。Medusa-1 冻结 backbone，报告 >2.2× 无损加速；Medusa-2 与 backbone 联合微调，让表示更适合后续 heads 预测并用训练配方保持原模型质量，报告 2.3–2.8×。论文还提出 typical acceptance、self-distillation 与优化树构造。",
  motivation: "投机解码需要单独维护一个 draft model，训练和部署成本高，draft 与目标模型存在分布偏移，也难集成到分布式 serving 系统。Medusa 在目标模型上直接追加多个解码头，用一次前向预测多个 token，再通过树状注意力并行验证多条候选；Medusa-1 冻结 backbone 保持无损，Medusa-2 联合微调 backbone 与 heads 以提高接受率，并用特殊配方控制质量退化，另外补充典型接受、自蒸馏和树结构搜索。",
  tags: ["推理优化", "注意力机制", "基础架构", "语言模型", "生成模型"],
  icon: "🐍",
  authors: ["Tianle Cai", "Yuhong Li", "Zhengyang Geng", "et al."],
  venue: "ICML 2024",
  year: 2024,
  arxivUrl: "https://arxiv.org/abs/2401.10774",
  sourceUrl: "https://arxiv.org/pdf/2401.10774",
  codeUrl: "https://github.com/FasterDecoding/Medusa",
} satisfies Paper;

export default paper;
