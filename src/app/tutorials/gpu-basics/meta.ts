import type { Tutorial } from "@/lib/tutorials";

const tutorial = {
  slug: "gpu-basics",
  title: "GPU 基础：内存层级、执行模型与 Roofline",
  navTitle: "GPU 基础",
  desc: "从 HBM、L2、Shared Memory、Register File 的存储层级出发，理解 SM、warp、Tensor Core、算术强度与 Roofline——为阅读 FlashAttention、FlashMLA、TileLang 等 GPU kernel 论文打基础。",
  category: "推理与系统",
  icon: "⚙️",
} satisfies Tutorial;

export default tutorial;
