import type { PaperFAQ } from "@/lib/paper-faq";

const faq: PaperFAQ = [
  {
    id: "harness-spread",
    question: "同一个模型换 harness，分数和 token 会差多少？",
    answer: [
      "论文把同一个 M4 checkpoint 放进 8 种主流 coding harness，跑 230 个任务。结果是头部分数收敛：前六名差距在 1.31 个百分点以内；但每个任务的 token 成本最多相差 2.8 倍。",
      "这两条结果放在一起才是重点：分数接近，不代表成本接近。harness 决定了模型要读多少上下文、重试多少次、什么时候停下来问人，这些都会直接写进账单。"
    ],
    bullets: [
      "质量维度：头部 harness 差距在 1.31 个百分点以内。",
      "成本维度：每任务 token 最多相差 2.8 倍。"
    ],
    takeaway: "分数会收敛，token 不会。"
  },
  {
    id: "whole-system-efficiency",
    question: "whole-system efficiency 的公式为什么要把 human attention 和 reuse cost 放进分母？",
    answer: [
      "公式是 accepted work 除以 token、human attention 与 reuse cost 之和。只算 token 会把成本转嫁给盯着 agent 的人：人多切几次窗口、多纠几次错，账单上看不见，但确实是稀缺资源。",
      "reuse cost 进入分母，是因为一次构建的 workflow 可以被复用，复用成本决定了这套工作能不能摊薄。论文还加了 non-inferiority quality gate：效率优化不能以明显掉分为代价。"
    ],
    bullets: [
      "分子：被接受的工作，而不是生成的内容。",
      "分母：token、人类注意力、复用成本三类稀缺资源。",
      "约束：质量不得低于非劣性门槛。"
    ],
    takeaway: "效率的分子是「被接受的工作」，分母是所有被消耗的稀缺资源。"
  },
  {
    id: "token-efficiency",
    question: "Token Efficiency 这一层具体在省什么？",
    answer: [
      "页面把它概括为减少重复读上下文、压缩轨迹，代表机制包括 Prefix Freeze、Tool Search、PTC、CU/BU。这些机制围绕同一件事：不要让模型反复为已经读过的内容付 token。",
      "这一层是三层框架的起点。token 省下来，单次自主运行就能更长，后面的 Attention 和 Leverage 才有空间发挥作用。页面只列出了这些机制的名称和类别，没有展开每个缩写的实现细节。"
    ],
    takeaway: "Token 层省的是重复上下文，为更长的自主运行买时间。"
  },
  {
    id: "attention-efficiency",
    question: "Attention Efficiency 为什么也算效率，而不是体验问题？",
    answer: [
      "因为人的注意力是稀缺资源。论文把盯盘、纠错、切换窗口都算进成本，代表机制是 Coordinator、Non-blocking、Self-check，目标是减少人类介入的次数和频率。",
      "这一层的收益很难像 token 一样精确计价。页面把「人类注意力难以量化」列为局限，论文用的是代理指标，所以读这部分结论时要知道它是方向性的，不是精确的账单。"
    ],
    takeaway: "人盯盘也是成本，只是目前只能用代理指标计量。"
  },
  {
    id: "leverage-efficiency",
    question: "Leverage Efficiency 的复用是怎么反过来降低前两层成本的？",
    answer: [
      "这一层让一次构建的 workflow 复用多次，代表机制是 Skills、Plugins、Mini Apps、Shared Context。复用意味着下一次同类任务不必重新探索，也不必重新读一遍上下文。",
      "三层是串联的：token 省下来，单次运行更长；人从盯盘里解放出来，才有精力把验证过的流程封装成技能；技能复用又进一步降低后续任务的 token 与注意力成本。这是一个正反馈，而不是三个独立的优化项。"
    ],
    takeaway: "复用把一次投入变成多次收益，三层由此形成闭环。"
  },
  {
    id: "non-inferiority-gate",
    question: "为什么效率优化必须配一个 non-inferiority quality gate？",
    answer: [
      "因为「省 token」最容易的实现方式就是少干活：少读文件、少验证、早停。没有质量门槛，效率数字可以很好看，但交付的工作不被接受。",
      "论文的门槛是非劣性：优化后的质量要达到 Claude Code 的前沿质量，且不能超出非劣性边界。在这个前提下，每任务 token 才从 48.2M 降到 20.7M。门槛和效率是一起定义的，不能拆开引用。"
    ],
    takeaway: "先保证不掉分，再谈省了多少。"
  },
  {
    id: "token-numbers",
    question: "20.7M 对 48.2M、少 57% 这个数字应该怎么理解？",
    answer: [
      "它是每任务平均 token：MiniMax Code 20.7M，Claude Code 48.2M，相对少 57%。前提是同一个 M4 checkpoint、同一批 230 个任务、质量在非劣性门槛内。",
      "所以这不是「模型更强所以更省」，而是「同样的模型，换一种 harness 工程，单位算力交付更多被接受的工作」。跨任务集或跨模型家族时，这个比例不能直接搬用。"
    ],
    takeaway: "57% 省的是 harness 带来的单位任务成本，不是模型能力差。"
  },
  {
    id: "pareto-frontier",
    question: "「位于帕累托前沿」具体指什么？",
    answer: [
      "指在 8 个 harness 的对比里，没有谁能在更少 token 下拿到更高分，MiniMax Code 在质量和 token 两个维度上都没有被支配。",
      "帕累托前沿是一个相对说法，只对这批 harness 和这 230 个任务成立。页面也提示，换任务分布可能改变排名。"
    ],
    takeaway: "前沿是「在这组对比里没人同时更省更好」，不是绝对最优。"
  },
  {
    id: "transfer-risk",
    question: "这套结论迁移到别的模型或任务上，最大的风险是什么？",
    answer: [
      "页面列了四条：任务集与 harness 选择是论文构造的评测面；核心实验只围绕 M4 checkpoint；人类注意力用代理指标；某些优化可能依赖 M4 的特定能力。",
      "其中最后一条最容易被忽略。harness 和模型是耦合的，为 M4 调出来的上下文管理和工具协议，换一个模型未必同样有效。跨场景使用前，应该先在自己的任务分布上重测。"
    ],
    takeaway: "harness 优化和模型能力耦合，换模型就要重新验证。"
  }
];

export default faq;
