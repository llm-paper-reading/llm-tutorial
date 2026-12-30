import type { Report } from "@/lib/posts";

const report = {
  slug: "llm-ensemble",
  title: "LLM Ensemble：从 Self-Consistency 到 Mixture-of-Agents",
  navTitle: "LLM 集成方案",
  desc: "按推理前 / 推理中 / 推理后三层梳理 LLM Ensemble：路由、级联、投票、LLM-Blender、Mixture-of-Agents、模型合并与多智能体辩论；并给出成本、延迟、多样性与选型建议。",
  tags: ["技术趋势", "评测与分析"],
  icon: "🧩",
  date: "2026-12",
  scope: "推理前/中/后 taxonomy + 代表工作与选型",
} satisfies Report;

export default report;
