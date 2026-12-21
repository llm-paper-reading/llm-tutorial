import type { Report } from "@/lib/posts";

const report = {
  slug: "attention-evolution",
  title: "从 MHA、MQA、GQA 到 MLA：注意力结构怎么省 KV cache",
  navTitle: "注意力结构演进",
  desc: "同一条主线上看四种注意力：MHA 的完整 KV、MQA 的单 KV、GQA 的分组共享，以及 MLA 的低秩 latent cache；公式、显存账与代表模型。",
  tags: ["基础结构", "技术趋势"],
  icon: "🧩",
  date: "2026-11",
  scope: "MHA → MQA → GQA → MLA 的机制与 KV cache 对比",
} satisfies Report;

export default report;
