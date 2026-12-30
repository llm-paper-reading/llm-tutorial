import type { PaperFAQ } from "@/lib/paper-faq";

const faq: PaperFAQ = [
  {
    id: "returned-decisions",
    question: "Freehand 究竟把哪些决策从 harness 交还给了模型？",
    answer: [
      "主流 harness 在模型看到任务之前，就把三类决策固定下来：策略（提示词、workflow、运行时提醒）、执行（工具集、单次动作大小、命令超时）、记忆（何时压缩、保留哪些历史）。Freehand 把这三类任务级决策交还给模型，只保留一个可自定超时的 bash、一个可编辑的原生 transcript，以及每轮一行 token、成本、时间状态。",
      "它的提示词只有约 200 词，只说明运行时怎么工作、有哪些接口，不规定 workflow、不写 coding convention。权限、沙箱和总预算仍留在 host，因为它们限制 agent 能做什么，而不是规定它该怎么解题。"
    ],
    bullets: [
      "策略：不注入 workflow，模型自己拆解与验证。",
      "执行：只有 bash，命令超时由模型逐条指定。",
      "记忆：模型直接修改 transcript.json，不用阈值压缩。",
      "反馈：每轮 meter 报告轮次、上下文、token、成本与时间。"
    ],
    takeaway: "Freehand 交还的是任务级决策，安全与预算仍由执行环境兜底。"
  },
  {
    id: "bash-only-difference",
    question: "Freehand 和 mini-swe-agent 都只给一个 bash，为什么结果不同？",
    answer: [
      "mini-swe-agent 也只有一个 bash，但它仍硬编码六步 SWE 模板和 30 秒命令超时；Pi 减少了提示词和工具，却保留文件工具与阈值压缩。两者说明「工具少」不等于「把决策交还模型」：只要 workflow、超时或记忆仍由 harness 固定，模型就没有拿到对应的杠杆。",
      "在 Terminal-Bench 4 上，Freehand 比 mini-swe-agent 高 3.5 个百分点（57.1% 对 53.7%），成本低 23%，跨轮标准差几乎减半（±3.0 对 ±5.5）。论文把差异归因于固定模板与固定超时，而不是 bash 本身。"
    ],
    takeaway: "同样是 bash-only，决策权不同，结果就不同。"
  },
  {
    id: "editable-transcript",
    question: "让模型直接编辑 transcript，不会把对话格式弄坏吗？",
    answer: [
      "Freehand 把当前对话历史序列化成 transcript.json，放在会话目录里，并使用模型提供方的原生消息格式。模型可以通过 bash 检查、删除、缩短、重组历史；如果文件被修改，下一轮就发送改过的版本；格式非法或被 API 拒绝时，harness 会自动回退并给出错误反馈。",
      "这样做有三个连带效果。记忆管理变成一次普通文件编辑，不需要专用接口；模型可以把截图 base64 编码后作为原生 image block 插入 transcript，下一轮直接看见图像；未编辑的前缀仍能命中 prompt cache，编辑则用一次部分 cache 重建换取后续更低的上下文体积。",
      "消融也支持这个定位：把自管理换成 90% 阈值自动压缩，两个 benchmark 的分数统计上不变，但成本分别上升 18% 与 5%，累计输入 token 增加 56% 与 41%。也就是说，自管理主要买的是成本，不是分数。"
    ],
    takeaway: "记忆管理从全局阈值变成模型按任务需要做的文件操作。"
  },
  {
    id: "model-controlled-timeout",
    question: "timeout_s 只是一个参数，为什么说它是关键设计？",
    answer: [
      "Freehand 的 bash 接口是 bash(command, timeout_s?)。timeout_s 省略时默认 120 秒，但模型可以为每条命令指定 1 到 86,400 秒。固定超时会把长任务切成一轮轮轮询；自定超时让模型用一条命令等到任务完成。",
      "Terminal-Bench 4 的 ctr-optimization 是典型例子：mini-swe-agent 的 30 秒硬超时把一次长等待切成 334 次轮询、403 次调用，单轮成本 70.77 美元；Freehand 自己设 timeout_s，一次调用等 24 分钟，42 次调用，成本 2.28 美元。",
      "这个参数之所以关键，是因为「这条命令值多少时间」本来是任务级判断：harness 不知道当前是快速 grep 还是全系统构建，模型看得见任务、错误信息与运行时间估计。把超时交给模型，等于把执行节奏的控制权一起交出去。"
    ],
    takeaway: "超时不是单纯的安全参数，而是模型才能做出的任务判断。"
  },
  {
    id: "read-eleven-settings",
    question: "11/11 设置同时更高分、更低成本，这个结果应该怎么读？",
    answer: [
      "论文在 5 个跨领域 benchmark 上评测，覆盖 GPT-6-astra、Claude Opus 5.5 与 Gemini 4 Carbon 三个模型家族，共 11 个 model–benchmark 设置。结果是 11/11 设置上 Freehand 官方分数最高且每任务成本最低，不是平均更好，而是每个设置都严格优于所有基线。",
      "把 10 个 GPT-6-astra 与 Claude Opus 5.5 设置平均，Freehand 是 63.2%、3.41 美元、31.7 分钟；第一方 harness 是 58.4%、6.48 美元、33.0 分钟。相对第一方 harness 平均 +5.1 个百分点、成本低 45%；同机复跑中其他 harness 平均耗时多 17% 到 62%。",
      "成本按官方 list price 记账，reasoning token 计入输出；运行时间用统一净运行时，排除 429/5xx backoff 等待，并跨硬件代际、并发度与 API 速度做归一化。主表共 175 个评测轮次、23,955 个 trial。读这类 agent 结果时，成本口径与时间归一化和分数同样重要。"
    ],
    takeaway: "这不是单点最优，而是 11 个设置上同时取得更高分与更低成本。"
  },
  {
    id: "ablation-sources",
    question: "消融实验说明收益到底来自哪里？",
    answer: [
      "消融把三条轴拆开。去掉上下文自管理、换成 90% 阈值自动压缩后，Agents’ Last Exam 分数 67.7% ± 1.0 对 67.5% ± 0.4，Terminal-Bench 4 是 56.8% ± 2.1 对 57.1% ± 3.0，统计上不变；成本分别上升 18% 与 5%，累计输入 token 增加 56% 与 41%。",
      "保持 Freehand 的循环与记忆，只恢复 Codex 的 system prompt 和专用工具，Agents’ Last Exam 从 67.5% 掉到 63.7%（−3.8 个百分点），成本上升 67%；Terminal-Bench 4 从 57.1% 掉到 54.6%（−2.5 个百分点），成本上升 52%。这说明策略与工具预设是分数损失和成本膨胀的主因。",
      "第三个对照是同样 bash-only 的 mini-swe-agent：它在 Terminal-Bench 4 上低 3.5 个百分点、成本高 30%、跨轮标准差几乎翻倍，隔离出六步模板与固定 30 秒超时的代价。三条消融合起来，收益不是来自某一句提示词，而是来自把执行时间、记忆和策略的决定权交给模型。"
    ],
    takeaway: "记忆自管理主要省钱，策略与工具预设才同时伤分数和成本。"
  },
  {
    id: "model-capability-boundary",
    question: "既然预设会变成笼子，是不是所有模型都该用 Freehand？",
    answer: [
      "不是。论文的假设有明确前提：前沿模型。Terminal-Bench 4 上，弱模型一侧配第一方 harness 反而领先 Freehand：GPT-6 Sol 配 Codex 领先 5.7 个百分点（34.9% 对 29.2%），Claude Sonnet 5.5 配 Claude Code 领先 6.7 个百分点（41.6% 对 34.9%），DeepSeek V4.1 Flash 配 DeepSeek Harness 领先 5.1 个百分点（28.9% 对 23.8%）。",
      "前沿模型一侧顺序反转：Freehand 对 GPT-6-astra 领先 2.5 个百分点，对 Claude Opus 5.5 领先 7.0 个百分点，对 Gemini 4 Carbon 领先 7.6 个百分点。更干净的证据是同一个 DeepSeek Harness 0.2.2rc2：它帮 DeepSeek V4.1 Flash 领先 Freehand 5.1 个百分点，却在 GPT-6-astra 上落后 6.0 个百分点、在 Claude Opus 5.5 上落后 4.4 个百分点。反转来自模型能力，而不是某个 harness 实现特别差。",
      "所以产品化时应按模型档位选择 harness 强度：弱模型仍需要脚手架接住错误，前沿模型才适合把任务级决策交出去。"
    ],
    takeaway: "预设的净收益取决于模型能力，弱模型上拐杖仍然大于笼子。"
  },
  {
    id: "shell-safety",
    question: "把 shell 交给模型，安全边界怎么办？",
    answer: [
      "Freehand 把任务决策交给模型，但把安全边界留给环境。shell 是图灵完备的，能读文件、跑网络、改环境；没有沙箱、审计、回滚与最小权限，就不应把这种 harness 放进生产。论文明确建议权限、沙箱、总预算由 host 或 OS 级机制强制执行，而不是写成提示词规则。",
      "论文的实验全部在隔离容器或虚拟机中运行，并使用受限凭证。即便如此，API payload 上限（32 MB）、图像数量上限（GPT 50 张、Claude 100 张）、classifier refusal、容器 OOM 等仍会造成提前终止；Freehand 通过主动清理图像缓解，但不能消除。",
      "因此「少做决定」不等于「少做防护」。给模型一个 shell，和给它一个能兜底、能回滚、能审计的执行环境，是配套关系，不是可选项。"
    ],
    takeaway: "任务决策可以交给模型，安全边界必须留给执行环境。"
  },
  {
    id: "token-efficiency",
    question: "分数更高是不是因为花了更多 token 探索？",
    answer: [
      "相反。Freehand 在 11/11 设置上分数更高且成本更低；10 个设置平均成本 3.41 美元，第一方 harness 是 6.48 美元。累计输入 token 相对第一方下降 44% 到 91%，因为静态前缀从 5.2K 到 15.1K 降到约 0.35K，而且模型会主动裁剪上下文。",
      "机制上，它不是用更多采样换分数，而是用更合适的抽象减少无效轮次。比如 Codex 在 Agents’ Last Exam 上平均每任务 11.6 次 write_stdin PTY 轮询，Freehand 是 0；Claude Code 在各 benchmark 上每任务注入 38 到 199 条运行时提醒，在命令数相当时几乎把模型轮次翻倍。",
      "这些开销在单看每一步时很小，但在长任务里会累积成上下文体积、token 成本和 wall-clock。Freehand 的更高分与更低成本来自同一件事：把无效轮询、重复读入和规则提醒删掉。"
    ],
    takeaway: "它省的是无效轮次和上下文，不是靠更多 token 探索换分数。"
  }
];

export default faq;
