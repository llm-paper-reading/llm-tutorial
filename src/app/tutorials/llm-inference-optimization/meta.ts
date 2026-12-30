import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "llm-inference-optimization",
  title: "LLM 推理优化总览：指标、KV cache、调度与并行",
  navTitle: "LLM 推理优化",
  desc: "一张图串起 LLM 推理优化的六层：模型量化、投机解码、KV cache、batching 与调度、GPU kernel、并行与部署；讲清 TTFT / TPOT / 吞吐 / Goodput 指标，以及每类优化解决什么问题、代价是什么。",
  category: "推理与系统",
  icon: "🚀",
} satisfies Tutorial;

export default tutorial;
