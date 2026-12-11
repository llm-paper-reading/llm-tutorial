import type { Report } from "@/lib/posts";

const report = {
  slug: "model-reasoning-planning",
  title: "大模型推理与任务规划能力提升调研报告",
  navTitle: "推理与规划调研",
  desc: "2025–2026 年推理能力的范式从「RLVR + 长思维链」演进为「以 Agent 轨迹为训练单位的长程 RL」:奖励密集化、Agent 自驱动数据合成、规划外化;并拆解 verl/AReaL/rllm 开源生态与 Claude Code / Codex 的 harness 实现。",
  tags: ["技术趋势"],
  icon: "🧠",
  date: "2026-09",
  scope: "arXiv 150+ 篇论文线索 + 开源仓库 + 官方文档",
} satisfies Report;

export default report;
