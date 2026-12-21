import type { Paper } from "@/lib/papers";
const paper = {
  slug: "freehand",
  title: "Freehand：把 Bitter Lesson 带到 agent harness",
  navTitle: "Freehand",
  paperTitle: "Freehand: The Bitter Lesson Comes to Agent Harnesses",
  desc: "主流 harness 在模型看到任务之前就固定了提示词、工具集、超时与压缩阈值；Freehand 只给模型一个 shell、自己的记忆和一个 meter。五个领域、三个前沿模型家族，11 个设置全部超过第一方 harness，平均 +5.1 分、成本低 45%、对手耗时多 17–62%。",
  motivation: "Bitter Lesson 说，人为注入的知识一开始有用，最终会被通用方法超越。Freehand 的动机是把这条规律用到 agent harness：前沿模型不需要预设工作流，越少替模型做决定， harness 反而越强。",
  tags: ["Agentic 训练", "推理优化", "基础架构", "工具使用", "语言模型", "评测与基准"],
  icon: "🖐️",
  authors: ["Zezi Zeng", "Yuke Zhao", "Muzhao Tian", "et al."],
  venue: "arXiv",
  year: 2026,
  arxivUrl: "https://arxiv.org/abs/2612.02442",
  sourceUrl: "https://arxiv.org/pdf/2612.02442",
  codeUrl: "https://github.com/microsoft/FreeHand",
} satisfies Paper;
export default paper;
