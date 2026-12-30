import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "llm-batching",
  title: "Batching 与 Chunked Prefill：静态、动态与连续批处理",
  navTitle: "Batching 与 Chunked Prefill",
  desc: "从 GPU 权重复用出发，讲清 static / dynamic / continuous batching 的差别，并解释 padding、ragged tensor、iteration-level scheduling、chunked prefill 与 decode-maximal batching；附两个可交互调度模拟器。",
  category: "推理与系统",
  icon: "📦",
} satisfies Tutorial;

export default tutorial;
