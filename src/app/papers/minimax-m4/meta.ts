import type { Paper } from "@/lib/papers";

const paper = {
  slug: "minimax-m4",
  title: "MiniMax-M4：算力约束下的模型智能扩展",
  navTitle: "MiniMax-M4",
  paperTitle: "MiniMax-M4: Scaling Model Intelligence Under Compute Constraints",
  desc: "2.74T 总参 / 66B 激活、1M 上下文、原生多模态 MoE。MSA2 用共享 KV MQA + 16-token 细粒度块选择把每 query 的注意力预算压到 2048 token；MFlashKV 把运行时 KV 卸载到 SSD；后训练用 28 个领域 RL 专家 + MOPD 在线蒸馏汇总。",
  motivation: "算力约束不只来自参数规模：长程 agent 的 KV cache 会持续膨胀，HBM、显存带宽、SSD 传输和异构加速器利用率会同时成为瓶颈。MiniMax-M4 的动机是把模型、内核、存储与 RL 训练系统放在一起协同设计，让更大的模型在有限算力上仍然训得动、部署得起。",
  tags: ["MiniMax 系列", "MoE 架构", "注意力机制", "多模态", "长上下文", "强化学习", "在线蒸馏", "高效训练", "推理优化", "Agentic 训练"],
  icon: "🪶",
  authors: ["MiniMax"],
  venue: "arXiv",
  year: 2026,
  arxivUrl: "https://arxiv.org/abs/2612.11484",
  sourceUrl: "https://arxiv.org/pdf/2612.11484",
} satisfies Paper;

export default paper;
