import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "speculative-decoding",
  title: "投机解码:draft-then-verify 的领域版图",
  navTitle: "投机解码",
  desc: "系统梳理 speculative decoding 的领域版图:八条 drafter 路线、树/最优传输验证、自适应长度与 SLO 调度、self-speculative、MoE / VLM / 长上下文外延,以及 benchmark 与能耗口径。",
  searchKeywords: ["MTP", "Multi-Token Prediction", "DeepSeek", "Medusa", "EAGLE-3", "DFlash", "DSpark", "speculative decoding", "投机解码"],
  category: "推理与系统",
  icon: "🎲",
} satisfies Tutorial;

export default tutorial;
