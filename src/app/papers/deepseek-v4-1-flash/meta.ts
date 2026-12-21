import type { Paper } from "@/lib/papers";

const paper = {
  slug: "deepseek-v4-1-flash",
  title: "DeepSeek-V4.1-Flash：把 KV Cache 压到极限",
  navTitle: "DeepSeek-V4.1-Flash",
  paperTitle: "DeepSeek-V4.1-Flash: Pushing the Limits of KV Cache Compression",
  desc: "552B 骨干 + 196B Engram 的多模态 MoE，1M 上下文；CED 架构让 prefill 只激活 8B、decode 激活 16B；CSA2 跨层复用 + FP4 KV 把全局 KV 压到 890 字节/token（约 V4-Flash 的 1/4），持久化 KV 约为 1/8。",
  motivation: "长程 agent 让输入越来越重：prefill 计算、KV cache 的 HBM 占用、SSD 容量与传输带宽同时成为部署成本的主项。DeepSeek-V4.1-Flash 的动机是用 CED 把 prefill 计算减半，再用 CSA2 跨层复用与 FP4 KV 缓存把每 token 的缓存压到极限，而不是靠缩小模型换成本。",
  tags: ["DeepSeek 系列", "MoE 架构", "注意力机制", "长上下文", "多模态", "推理优化", "高效训练"],
  icon: "🌊",
  authors: ["DeepSeek-AI"],
  venue: "arXiv",
  year: 2026,
  arxivUrl: "https://arxiv.org/abs/2609.19969",
  sourceUrl: "https://arxiv.org/pdf/2609.19969",
  codeUrl: "https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash",
} satisfies Paper;

export default paper;
