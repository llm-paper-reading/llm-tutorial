import type { Paper } from "@/lib/papers";

const paper = {
  slug: "glm-5-4",
  title: "GLM-5.4：用循环深度换推理能力",
  navTitle: "GLM-5.4",
  paperTitle: "GLM-5.4: Toward Generalized Coding with Our First Loop Transformer",
  desc: "Z.ai 首个 Loop Transformer 旗舰：把 GLM-5 的 28 层循环两次，在 750B 规模上继续训练；配合门控更新、混合 KV 与稀疏索引复用，支持 1M 输入、128K 输出，权重计划在安全加固后开源。",
  motivation: "标准 Transformer 每层只跑一次，继续提升推理深度主要靠加参数或加数据，成本越来越高。GLM-5.4 的动机是把已预训练的 GLM-5 基座改造成循环结构，用权重共享的多次迭代增加有效深度，并通过门控、混合 KV 与索引复用来控制部署成本。",
  tags: ["GLM 系列", "基础架构", "长上下文", "推理优化", "语言模型", "高效训练"],
  icon: "🔁",
  authors: ["Z.ai GLM Team"],
  venue: "Z.ai Blog",
  year: 2026,
  date: "2026-11",
  sourceType: "blog",
  sourceUrl: "https://z.ai/blog/glm-5.4",
} satisfies Paper;

export default paper;
