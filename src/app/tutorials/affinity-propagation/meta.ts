import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "affinity-propagation",
  title: "Affinity Propagation",
  desc: "在样本间传递吸引与归属消息，自动选出代表点，不需要预设簇数。",
  category: "无监督学习",
  topic: "聚类",
  icon: "📡",
} satisfies Tutorial;

export default tutorial;
