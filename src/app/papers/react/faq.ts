import type { PaperFAQ } from "@/lib/paper-faq";

const faq: PaperFAQ = [
  {
    id: "vs-cot",
    question: "ReAct 和 Chain-of-Thought 的本质区别是什么？",
    answer: [
      "CoT 让模型在内部写出推理链，整个推理发生在模型内部，拿不到外部反馈；一旦某一步想错，后面会沿着错误继续走。ReAct 把推理和行动交织起来：先写 Thought，再输出 Action，环境返回 Observation，然后进入下一轮。",
      "关键差别不在「有没有推理」，而在推理是否被外部信息修正。CoT 的推理链是封闭的；ReAct 的 Thought 不是最终答案的一部分，而是为下一步 Action 服务的中间状态。"
    ],
    bullets: [
      "CoT：只推理、不行动，无法获得环境反馈。",
      "Act-only：只行动、不推理，长任务里容易迷路。",
      "ReAct：Thought → Action → Observation 循环，推理与反馈互相修正。"
    ],
    takeaway: "ReAct 的增量不是更长的推理，而是让推理接受环境反馈。"
  },
  {
    id: "thought-role",
    question: "Thought 在 ReAct 里到底起什么作用？能不能去掉？",
    answer: [
      "Thought 是每一步动作之前的自然语言计划：模型先写「我需要先查什么」，再选择一个动作。它把隐式的决策过程外显出来，既帮助模型组织下一步，也让人类能看懂「为什么做这个动作」。",
      "去掉 Thought 就退化成 Act-only：环境反馈还在，但缺少计划，在多步任务里更容易迷路。论文在 ALFWorld 上报告，ReAct 比 Act-only 提升约 34 个百分点（绝对），而且只需要 1–2 个 in-context 示例。"
    ],
    takeaway: "Thought 不是答案的一部分，而是动作之前的计划。"
  },
  {
    id: "why-thought-with-feedback",
    question: "Act-only 也能拿到环境反馈，为什么还需要 Thought？",
    answer: [
      "Act-only 的问题是「会做的不想」：模型直接输出动作，没有显式计划，在需要多步规划的任务里容易迷路。ReAct 让模型在动作前先用自然语言说明意图，相当于把一部分规划从隐式策略搬到上下文里。",
      "要注意的是，ReAct 与 Act-only 共享同一个模型和同一个动作空间，差别来自 prompt 里示范的结构，而不是模型参数发生了变化。这也是为什么示例质量和动作空间设计会显著影响结果。"
    ],
    takeaway: "反馈解决「看到了什么」，Thought 解决「下一步为什么这么做」。"
  },
  {
    id: "prompting-not-training",
    question: "ReAct 是训练算法吗？为什么说它是提示范式？",
    answer: [
      "不是。ReAct 不训练新模型，同一个模型只要在 prompt 里被示范「边想边做」，就能在问答、文本游戏、网页购物等任务上同时提升表现与可解释性。",
      "工程含义很直接：换任务就要重新设计 prompt 与动作集合，没有可以复用的训练产物。这也是它的主要局限之一——效果依赖示例，而不是依赖一份稳定的权重。"
    ],
    takeaway: "ReAct 改的是上下文里的交互结构，不是模型权重。"
  },
  {
    id: "observation-source",
    question: "Observation 是谁产生的？模型能自己编一个吗？",
    answer: [
      "Observation 来自环境，不是模型生成的。模型输出 Action 之后，外部系统执行动作，把结果作为 Observation 拼回上下文；动作空间由具体任务定义，可以是搜索、点击、移动、完成等。",
      "一旦 Observation 不是来自真实环境，而是模型自己「想象」的结果，ReAct 就退化成只推理不行动，外部反馈修正推理这条核心机制也就不存在了。"
    ],
    takeaway: "Observation 必须来自真实环境，否则 ReAct 就变回 CoT。"
  },
  {
    id: "error-analysis",
    question: "ReAct 的错误主要来自哪里？这对工程实现有什么启示？",
    answer: [
      "论文的错误分析显示，ReAct 的失败大多来自推理错误或动作格式错误，而不是「模型不知道下一步做什么」。这说明推理与行动的耦合确实在起作用，但也暴露了新的失败模式。",
      "工程上的启示有两条：prompt 里要把动作格式示范清楚，并对输出做格式校验与重试；推理一旦出错会污染后续 Observation，形成错误传播，需要验证步骤或人工兜底。"
    ],
    takeaway: "ReAct 的瓶颈常在推理质量与动作格式，而不是知识本身。"
  },
  {
    id: "hotpotqa-reading",
    question: "HotpotQA 上 ReAct 一定比 CoT 强吗？",
    answer: [
      "不能这么读。页面的结论是：在 PaLM-540B 上，ReAct 优于 Act-only，推理链更容易解释，与 CoT-SC 结合时效果最好。它并没有说 ReAct 单独就一定超过 CoT。",
      "这也符合任务特点：HotpotQA 是多跳问答，CoT 拿不到外部证据，ReAct 可以主动 Search；但 ReAct 同时引入了动作格式与检索失败的新错误源。所以更准确的说法是两者各有优势、可以结合，而不是谁全面替代谁。"
    ],
    takeaway: "ReAct 在 HotpotQA 上的主要对照是 Act-only，与 CoT 是互补关系。"
  },
  {
    id: "alfworld-vs-webshop",
    question: "ALFWorld 的 +34 和 WebShop 的 +10 该怎么读？为什么收益差这么多？",
    answer: [
      "两个数字都是相对 Act-only 的绝对百分点提升：ALFWorld 约 34，WebShop 约 10。它们是在同一模型、同一动作空间下换 prompt 结构的对比，不是跨模型排名，「约」也说明是近似值。",
      "一种合理解释是任务结构不同：ALFWorld 是文本家居环境，动作与状态转移比较明确，Thought 带来的计划更容易兑现成正确动作；WebShop 是网页购物，页面信息更杂、动作空间更开放，同样的推理不一定能转化成正确操作。"
    ],
    takeaway: "收益大小取决于任务里「计划」能多大程度兑现成正确动作。"
  }
];

export default faq;
