import type { PaperFAQ } from "@/lib/paper-faq";

const faq: PaperFAQ = [
  {
    id: "two-level-recursion",
    question: "Harness² 的两层递归分别在改什么，为什么只改任务级不够？",
    answer: [
      "Harness² 把 agent 写成 Agent = Model + Harness，模型参数全程冻结，改的是文件级 harness。任务级 recursion 在当前任务内改 execution harness：先跑参考执行，再提出候选、探测行为、组合出后继 harness。Harness 级 recursion 改的是 improvement harness：把这次改进的经验沉淀下来，指导未来任务怎么改。前者是被改进的系统，后者是改进机制本身。",
      "只做任务级不够，因为每次任务都从同一套编辑策略出发，任务之间的经验没有变成「更会改 harness」的能力；为当前任务写死的规则、脚本、skill，换个任务还可能变成负资产。论文的关键主张是，后者不是前者的自动副产品，必须显式反思与沉淀。",
      "实现上，harness 被拆成 8 个可编辑组件：system prompt、guardrails、memory、tool guidance、subagents、skills、scripts、plugin。每个组件都是运行时里的一个文件，所以一次编辑就是一次 diff；C5 是唯一增加推理上下文的组件，C8 则在模型裁量之外强制执行行为。"
    ],
    takeaway: "任务级解决「这次怎么改」，harness 级解决「以后怎么改」。"
  },
  {
    id: "no-verifier-signal",
    question: "没有 ground-truth verifier，Propose–Probe–Compose 凭什么判断一次编辑好不好？",
    answer: [
      "它不问「哪个输出正确」，而问「这组编辑是否改变了我们想改变的行为」。先跑一次参考执行，它只揭示 harness 当前怎么行为，不告诉你交付物是否正确。然后编辑组件文件，提出候选；每个候选在相同的模型与环境配置下执行同一任务，再把轨迹与交付物和参考执行对比，得到 behavioral contrast。",
      "这个对比只能说明编辑是否缓解了目标缺陷、行为是否没变、还是引入了回归，不能验证任务正确性。执行有随机性，模型又有共享偏差，所以对比是为后续组合提供证据，而不是给出一个可信分数。这正是它和「用 verifier 选最优」方法的根本区别。",
      "组合出的 harness 会再执行一次，所有决定与证据写入记录。因此一个对比步骤返回的不是一个分数，而是一个已执行的 harness 及其改进依据。"
    ],
    takeaway: "它优化的是行为证据，不是正确性判定。"
  },
  {
    id: "invariant-vs-domain",
    question: "候选为什么要分成 invariant harness 和 domain harness？",
    answer: [
      "invariant harness 针对跨领域复发的 agentic 缺陷，例如规划、工具使用、上下文管理、委派；domain harness 针对当前领域或环境的知识、流程与约束。两者都是候选 harness，可以复用或改编 improvement library 里的组件，但任务特定事实必须用当前任务的证据核对。库提供的是可复用的「做法」，不是可以直接套用的「答案」。",
      "分开的作用不是贴标签，而是让两个编辑带着不同假设去读轨迹。消融里，把两个有作用域的 editor 换成两个通用 editor，候选数、证据与预算都相同，WorkBuddy-Bench 掉 2.9 分，JobBench 掉 3.7 分。说明「分工的视角」本身有价值，不只是多了一个候选。"
    ],
    takeaway: "invariant 找跨领域复发的缺陷，domain 找当前环境的特殊性，分工本身就是信息。"
  },
  {
    id: "compose-not-vote",
    question: "Compose 为什么不直接给候选打分、选最高分？",
    answer: [
      "Composer 读取参考执行、候选 harness、它们相对当前 harness 的 diff，以及任务内全部执行证据，然后形成后继 harness。组合是选择性的：可以合并有支持的改动、修正冲突、采纳某一个候选，或保留当前 harness；每个决定都要绑定一个具体观察，而不是假定的分数增益。",
      "这和投票或打分选最高分不同。投票假设候选是互斥的备选，且存在一个可比较的分数；但这里没有 verifier，候选的改动可能各自解决不同缺陷，也可能互相冲突。把它们当「部件」而不是「备选」，才有机会合并出更好的 harness。",
      "消融支持这一点：探测两个候选后直接选证据更强的一个、不尝试合并，WorkBuddy-Bench 掉 1.6 分，JobBench 掉 1.9 分。组合不是锦上添花，而是任务级递归的一部分。"
    ],
    takeaway: "候选是待合并的部件，不是待投票的备选。"
  },
  {
    id: "parallel-vs-sequential",
    question: "并行 recursion 和顺序 recursion 有什么区别，k 到底代表什么？",
    answer: [
      "并行 recursion 收集 k 次参考执行，独立提出 k 个 invariant 与 k 个 domain 候选，再让 k 个组合 session 各自看到完整候选池，独立组合并执行。这里的 k 是宽度：一次 population update 的候选数。",
      "顺序 recursion 从公共初始 harness 出发，链式执行 k 个对比步骤，每一步都带上一步的 harness 与累计证据。这里的 k 是深度：连续修订的步数。k=1 时两种形式都退化为基本对比步骤，跳过 selector。",
      "k 大于 1 时还有一个 agentic selector：它比较匿名化的交付物与任务请求、源材料，只能选择已有输出，不能看输出对应的 harness，也不能合成新内容。被选中的 harness 记为 H_t★，星号表示「被采纳」，不等于「已验证最优」。"
    ],
    takeaway: "并行买宽度、顺序买深度，k 是递归预算而不是简单的采样次数。"
  },
  {
    id: "library-not-copy",
    question: "Improvement library 是不是把上一个任务的 harness 复制过来？",
    answer: [
      "不是。下一个任务仍从公共初始 harness H_0 出发，库只通过 Propose 被选择性复用或改编。更新公式是 R_(t+1) = Update(R_t, H_t★, D_t)：库的每个条目包含一个可执行 harness 与一份 EXPERIENCE.md，记录适用情境、经验与支撑证据，索引让后续 session 按需查看相关条目。",
      "实测复用方式也不是整份复制：修改文件中只有 2% 到 10% 保留了条目至少一半的行，22% 到 47% 能追溯到库条目；skills 与 scripts 大约占每个 benchmark 编辑量的一半。多数情况是改编，而不是照搬。",
      "消融里去掉 library，每个任务仍照常改进，但既不读也不写库，WorkBuddy-Bench 掉 3.1 分、JobBench 掉 1.8 分。k=5 积累的库还能在不额外探测的情况下，在 Code、Web、Office 上带来 +0.9、+4.4、+5.1 分；JobBench 得到的库用于 WorkBuddy-Bench，也有 +0.6、+0.5、+2.9 分。"
    ],
    takeaway: "库沉淀的是可执行组件加「为什么有效」的经验，不是上一轮的整份 harness。"
  },
  {
    id: "weak-executor-gains",
    question: "WorkBuddy-Bench 上单步 +11.5 分说明了什么，为什么弱执行器受益更多？",
    answer: [
      "WorkBuddy-Bench 上，GLM-5 / OpenCode 从 64.2 升到 75.7，单步 +11.5 分，是表上相对 base harness 的最大单步增益；四种 executor–harness 配置下 Harness² 都超过所有基线。JobBench 单步最大 +4.5 分（31.5 到 36.0），LAB 单步最大 +11.8 个百分点（59.6 到 71.4）。k=5 的并行 recursion 在 WorkBuddy-Bench、JobBench 与 LAB 上再分别增加 2.9 到 3.9 分、3.0 到 4.2 分、2.6 到 6.7 个百分点。",
      "弱执行器受益更多：WorkBuddy-Bench 与 LAB 上，GLM-5 的绝对增益大于 Gemini 3.5 Flash；单步后 GLM-5 在 WorkBuddy-Bench 上到 75.7（OpenCode）与 75.3（Codex），已经超过 Gemini 的 base 分数 72.4 与 74.5。换句话说，一个较弱模型配上被改好的 harness，可以打赢一个较强模型配原始 harness。",
      "这不是说 harness 可以替代模型能力，而是说在开放世界里，harness 适配的边际收益对弱模型更大：它们原本被通用 harness 浪费的能力更多，改好接口与流程后提升更明显。"
    ],
    takeaway: "harness 改进能部分补偿模型能力，弱执行器的边际收益更大。"
  },
  {
    id: "recursion-budget",
    question: "递归预算 k 越大越好吗，成本应该怎么权衡？",
    answer: [
      "在论文测试的 k=1 到 k=5 范围内，并行与顺序 recursion 在 WB-code 与 WB-office 上都单调提升：并行在 Code 上从 76.5 升到 80.8，在 Office 上从 79.5 升到 83.4。但每次探测都要真实执行，editor session 也要成本；预算越大，推理成本越高，论文只刻画了有限预算区间，没有给出普适最优分配。",
      "更值得注意的是，Harness² 两种递归形式在 k=2 时就超过所有对照基线在 k=5 时的表现。这说明「把预算花在递归改 harness」比「把预算花在重复采样或单次改写」更有效。k=5 时并行略高于顺序，但在 Code 上 k=2 时顺序更高，两种形式各有适用区间。",
      "成本侧，论文把执行与改进的 token 都计入最终交付前的总计算。在 JobBench 与 WorkBuddy-Bench 上，Harness² 的两种配置都落在经验 Pareto 前沿；Gemini 3.5 Flash / OpenCode 从 k=1 到 k=5，JobBench 相对 base 的增益从 4.5 升到 7.5 分，WorkBuddy-Bench 从 5.1 升到 8.4 分。更合理的做法是按任务难度与先验经验相关性自适应分配预算，这也是论文列出的未来方向。"
    ],
    takeaway: "预算应花在递归改 harness，而不是重复采样；但收益与成本同步上升，只在有限区间内被验证。"
  },
  {
    id: "failure-modes",
    question: "递归也会改坏吗，失败模式与安全边界是什么？",
    answer: [
      "论文没有只报成功。失败案例分成三类：selector 选中更弱的候选，把「覆盖度」误判成「精度」，例如 96 降到 55、100 降到 70、54 降到 26；错误前提被编辑写进 harness 并在候选中传播，例如 50 降到 42、75 降到 64、83 降到 81；以及执行波动或 judge 故障等非 harness 因素，例如双峰评分把 31 拉到 24、judge 三次都没返回 verdict 把 44 拉到 10。",
      "最危险的一类不是「改错了代码」，而是「editor 写的 checker 抓不到 editor 自己的假设」。在 header injection 任务里，编辑写下 key 必须保留原名、不能改成小写，而 reference 恰恰要求小写，四个候选都继承了这条规则；在 validator cache 任务里，编辑认为 id 键的缓存足够，自己写的 checker 连续三次报 PASS。还有一类是编辑有效、但对评分标准无效：court clerks 任务写了一个 PDF 填表 skill 并验证了 33/33 个写入值，但评分标准根本不读这些 PDF，16 降到 8，132 步里有 85 步花在无用功上。",
      "安全边界同样要讲清楚：editor 能改 guardrails、subagents、plugins，等于能改执行策略与强制行为。论文用 guard 阻止含 grader verdict、rubric 或 score 的工作目录进入 session，非法 tree 重试一次后回退到起始 tree；但生产部署仍需要沙箱、权限、审计、回滚与对自我修改的审批，不能只依赖 prompt 约束。"
    ],
    takeaway: "递归会改坏，最危险的是编辑自己的假设，以及「编辑有效但对评分标准无效」的努力。"
  }
];

export default faq;
