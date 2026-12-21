import type { Paper } from "@/lib/papers";

const paper = {
  slug: "qwen-svg",
  title: "Qwen-SVG：用纯代码统一视觉、语言与音频生成",
  navTitle: "Qwen-SVG",
  paperTitle: "Qwen-SVG: Unified Vision-Language-Audio Generation via Pure Code Representation",
  desc: "把图像、视频、文字和音频都表示成可执行代码：CodeLanguage、CodeImage、CodeVideo 与基于 MDCT 的 CodeAudio。一个 JavaScript renderer 负责渲染，模型只做统一的条件代码生成；论文用九个任务展示这套表示。",
  motivation: "视觉和音频通常被压成隐空间再与语言对齐，语义不透明、对齐成本高；语言本身却有显式语义。Qwen-SVG 的动机是用「可执行代码」作为三种模态的共享表示，让元素直接说明「渲染什么」以及可调的参数。",
  tags: ["Qwen 系列", "多模态", "基础架构", "代码生成", "视觉", "生成模型"],
  icon: "🎨",
  authors: ["Zekai Zhang", "Yanran Zhang", "Shengming Yin", "Kun Yan", "et al.", "Qwen-Image Team"],
  venue: "arXiv",
  year: 2026,
  arxivUrl: "https://arxiv.org/abs/2612.15631",
  sourceUrl: "https://arxiv.org/pdf/2612.15631",
  codeUrl: "https://github.com/QwenLM/Qwen-SVG",
} satisfies Paper;

export default paper;
