import type { Paper } from "@/lib/papers";
const paper = {
  slug: "harness2",
  title: "Harness²：开放世界里的递归 agent harness",
  navTitle: "Harness²",
  paperTitle: "Harness^2: Recursive Agent Harnessing for an Open World",
  desc: "用两层递归让 harness 自我改进：任务级 recursion 用对比式 Propose-Probe-Compose 在没有 ground-truth verifier 时改当前 harness；harness 级 recursion 把经验沉淀成持续改进 harness。三个专业 benchmark 上最高 +11.5 分。",
  motivation: "开放世界任务在 harness 设计时往往没见过，部署时也没有可靠的 verifier；一次性的 harness 优化很难泛化。Harness² 的动机是把「改 harness」本身做成递归过程：任务内改、任务间学。",
  tags: ["Agentic 训练", "基础架构", "工具使用", "语言模型", "评测与基准"],
  icon: "🔁",
  authors: ["Ruiyao Xu", "Yanfei Chen", "Zhongying CuiZhu", "et al."],
  venue: "arXiv",
  year: 2026,
  arxivUrl: "https://arxiv.org/abs/2610.14224",
  sourceUrl: "https://arxiv.org/pdf/2610.14224",
} satisfies Paper;
export default paper;
