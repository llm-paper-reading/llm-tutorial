import type { Paper } from "@/lib/papers";
const paper = {
  slug: "llama-4",
  title: "Llama 4：MoE、多模态与超长上下文",
  navTitle: "Llama 4",
  paperTitle: "The Llama 4 herd: Multimodal intelligence",
  desc: "Llama 4 Scout 109B/17B 激活、16 专家、10M 上下文；Maverick 400B/17B 激活、128 专家、1M 上下文；Behemoth 288B 激活作为教师。交替 dense/MoE、共享专家、early fusion 多模态与 iRoPE 是核心设计。",
  motivation: "Llama 3 的 dense 路线在推理成本上受限，单一文本模态也难以覆盖真实应用。Llama 4 的动机是用 MoE 把总参数做大、激活参数压低，并用 early fusion 与 iRoPE 把图像和超长上下文统一进同一个模型。",
  tags: ["Llama 系列", "MoE 架构", "多模态", "长上下文", "预训练", "语言模型"],
  icon: "🦙",
  authors: ["Meta AI"],
  venue: "Meta AI Blog",
  year: 2025,
  date: "2025-04",
  sourceType: "blog",
  sourceUrl: "https://ai.meta.com/blog/llama-4-multimodal-intelligence/",
} satisfies Paper;
export default paper;
