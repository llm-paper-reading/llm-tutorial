import type { Paper } from "@/lib/papers";
const paper = {
  slug: "gptq-speculative",
  title: "GPTQ 与投机解码：LLM 推理加速的两条路",
  navTitle: "GPTQ 与投机解码",
  paperTitle: "GPTQ: Accurate Post-Training Quantization for Generative Pre-trained Transformers",
  desc: "GPTQ 用近似二阶信息做一次性权重量化，175B 模型约 4 GPU 小时压到 3–4 bit，A100 上约 3.25× 加速；投机解码用 draft model 起草、target model 并行验证，在不改变输出分布的前提下加速 2–3×。",
  motivation: "大模型推理同时受显存带宽与串行解码限制。GPTQ 从「权重更小、加载更快」入手，投机解码从「一次验证多个 token」入手，分别攻击两个不同的瓶颈。",
  tags: ["推理优化", "模型压缩", "量化", "语言模型", "基础架构"],
  icon: "⚡",
  authors: ["Elias Frantar", "Saleh Ashkboos", "Torsten Hoefler", "Dan Alistarh"],
  venue: "ICLR 2023",
  year: 2022,
  arxivUrl: "https://arxiv.org/abs/2210.17323",
  sourceUrl: "https://arxiv.org/pdf/2210.17323",
} satisfies Paper;
export default paper;
