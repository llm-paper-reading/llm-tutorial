import type { Report } from "@/lib/posts";

const report = {
  slug: "speculative-decoding-survey",
  title: "Speculative Decoding 综述：draft-then-verify 的领域版图",
  navTitle: "投机解码综述",
  desc: "系统梳理 speculative decoding 的领域版图：八条 drafter 路线、树/最优传输验证、自适应长度与 SLO 调度、self-speculative、MoE / VLM / 长上下文外延，以及 benchmark 与能耗口径。",
  tags: ["技术趋势", "基础结构"],
  searchKeywords: ["MTP", "Multi-Token Prediction", "DeepSeek", "Medusa", "EAGLE-3", "DFlash", "DSpark", "speculative decoding", "投机解码"],
  icon: "🎲",
  date: "2026-12",
  scope: "draft-then-verify · 36 篇论文 · 2022–2026",
} satisfies Report;

export default report;
