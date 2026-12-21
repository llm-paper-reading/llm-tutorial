import type { Paper } from "@/lib/papers";

const paper = {
  slug: "react",
  title: "ReAct：推理与行动交替的 agent 范式",
  navTitle: "ReAct",
  paperTitle: "ReAct: Synergizing Reasoning and Acting in Language Models",
  desc: "让模型交替生成「思考—行动—观察」：推理帮助决定下一步动作，动作返回的外部反馈又修正推理；在 HotpotQA、ALFWorld、WebShop 上同时提升可解释性与任务表现。",
  motivation: "Chain-of-Thought 只会在内部推理、无法获得外部反馈；Act-only 只会行动、缺少计划。ReAct 的动机是把两者交织起来，让模型在真实环境里边想边做。",
  tags: ["Agentic 训练", "语言模型", "工具使用", "少样本学习", "评测与基准"],
  icon: "🔁",
  authors: ["Shunyu Yao", "Jeffrey Zhao", "Dian Yu", "Nan Du", "Izhak Shafran", "Karthik Narasimhan", "Yuan Cao"],
  venue: "ICLR 2023",
  year: 2023,
  arxivUrl: "https://arxiv.org/abs/2210.03629",
  sourceUrl: "https://arxiv.org/pdf/2210.03629",
  codeUrl: "https://github.com/ysymyth/ReAct",
} satisfies Paper;

export default paper;
