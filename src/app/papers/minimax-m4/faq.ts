import type { PaperFAQ } from "@/lib/paper-faq";

const faq: PaperFAQ = [
  {
    id: "msa2-vs-msa",
    question: "MSA2 相对 MSA 改了哪四处？为什么共享 KV 之后反而能把块缩小？",
    answer: [
      "四处改动是共享 KV 的 MQA、更细的块选择、压缩索引器，以及 indexer lookahead。前两处改注意力本身，后两处改索引分支的成本与关键路径。",
      "块能缩小的原因是算术强度。MSA 用 B_k=128、k=16 的大块来维持内核算术强度；MSA2 的共享 KV MQA 把 query 头维度的计算密度拉高了一个数量级，于是可以改成 B_k=16、k=128。每个 query 的注意力预算仍是 2048 token，但选择粒度细了 8 倍。"
    ],
    bullets: [
      "共享 KV MQA：128 个 query 头共享 1 个 KV 头。",
      "细粒度块：从 128×16 改成 16×128，预算不变。",
      "压缩索引器：每 4 个连续索引 key 压一次。",
      "indexer lookahead：提前若干层算块选择。"
    ],
    takeaway: "共享 KV 先把计算密度做上去，细粒度块选择才有条件成立。"
  },
  {
    id: "shared-kv-ratio",
    question: "128 个 query 头共享 1 个 KV 头，KV 为什么只降到 1/4 而不是 1/128？",
    answer: [
      "1/4 是相对 MSA 的比值，不是相对「每头独立 KV」的比值。MSA 本身已经做过 KV 共享，MSA2 把共享程度再推一步：每个 token 每层只缓存一个 256 维的共享向量。",
      "收益不只是容量。128 个 query 头复用同一份 KV，等于把内核的算术强度提高一个数量级，摊薄了 softmax 里 exp 的开销。所以这项改动的目标是「更省内存」和「更高计算密度」同时成立。"
    ],
    takeaway: "1/4 的分母是 MSA 而不是 MHA；共享 KV 买的是容量和算术强度两份收益。"
  },
  {
    id: "rotary-free-values",
    question: "rotary-free values 是什么，为什么不直接对全部 256 维做旋转？",
    answer: [
      "共享 KV 每个 token 只有 256 维，其中 value 只取 192 个非旋转维度，key 仍保留完整的 256 维。原因是旋转位置编码要在 BF16/FP8 下做「先旋转、再反旋转」，这个来回会引入舍入误差。",
      "跳过 value 的旋转既避开了这部分误差，又不增加共享 KV 的占用。这是一个典型的低精度工程细节：数值格式越低，越要小心那些看起来可逆的变换。"
    ],
    takeaway: "key 保留完整维度做匹配，value 绕开旋转以减少低精度舍入。"
  },
  {
    id: "exact-softmax",
    question: "MSA2 主分支还是精确 softmax，那它算近似注意力吗？",
    answer: [
      "它的近似发生在「看哪些 token」这一步，而不是 softmax 本身。Index Branch 先按块打分，选出块集合 A_i，拼成 token 集合 S_i；主分支在 S_i 上做完整的 softmax 注意力，没有对 softmax 做线性化或核近似。",
      "所以更准确的说法是「稀疏感受野加精确注意力」。这也解释了为什么块选择的质量很关键：选错块，后面的精确 softmax 也救不回来。"
    ],
    takeaway: "近似在选块，不在 softmax。"
  },
  {
    id: "attention-budget-2048",
    question: "每个 query 2048 token 的注意力预算是什么含义？",
    answer: [
      "它是 B_k 乘 k 的结果：块大小 16、选 128 个块，合计 2048 个 token，对每个 query 固定，不随上下文长度增长。",
      "这直接支撑 1M 上下文：无论历史多长，每个 query 只看 2048 个 KV，注意力计算不随上下文线性增长。代价是感受野被裁剪，远处信息只有在被 Index Branch 选中时才可见。"
    ],
    takeaway: "2048 是固定预算，用感受野换掉了随长度增长的成本。"
  },
  {
    id: "indexer-lookahead",
    question: "indexer lookahead 解决的是什么工程问题？",
    answer: [
      "它把第 n 层的块选择提前到第 n−m 层计算，让索引分支和主注意力可以重叠执行，减少关键路径上的串行等待。",
      "配合压缩索引器，16 个索引 query 头加 1 个索引 key 头（d_I=128）、每 4 个连续索引 key 压一次，全上下文索引的二次成本被压下来。这两项都是为了让「先选块、再算注意力」这条串行链路，不至于吃掉稀疏化省下的时间。"
    ],
    takeaway: "稀疏注意力的对手不只是 FLOPs，还有关键路径上的串行等待。"
  },
  {
    id: "mflashkv-vs-swap",
    question: "MFlashKV 和普通的 KV swap 有什么区别？",
    answer: [
      "普通 swap 不知道哪些 KV 会被用到，只能按页或按整段搬运；MSA2 的块选择给出了明确的访问模式，MFlashKV 可以只把当前选中的块对应的工作集拉回计算路径，并做预取与流水。",
      "这让 KV 可以放在 SSD 上，支撑 Ascend 950DT 这类 HBM 容量有限的加速器。页面也把它列为强耦合设计：块选择、KV 布局、SSD 预取和内核是一起设计的，单独拿走 MSA2 不一定能复现同样的加速。"
    ],
    takeaway: "块选择先告诉系统要读什么，卸载才能从 swap 变成有预取的流水。"
  },
  {
    id: "mopd-scale-out-in",
    question: "28 个领域 RL 专家最后怎么合成一个模型？",
    answer: [
      "用 scale-out-then-scale-in：先在多个集群上并行训练 28 个领域 RL 专家，覆盖代码、软件工程、推理、科学、计算机使用、电路、金融等；再用 MOPD（multi-teacher on-policy distillation）把多个 teacher 的能力整合进一个 student。",
      "这样做的动机是避免把「多领域能力」变成推理时的多模型路由。代价是工程复杂度：跨集群训练、多教师蒸馏、专家调度都不是改配置能完成的。算力上，中训练和 RL 分别约占预训练算力的 20% 和 21%。"
    ],
    takeaway: "训练时把能力拆开并行做，推理前再蒸馏回一个模型。"
  },
  {
    id: "eval-27-of-30",
    question: "「30 个基准里 27 个开源第一」该怎么读？",
    answer: [
      "先读成「在论文给定的评测协议下，30 个基准里有 27 个是对比开源模型的最高分」。agentic 分数对 benchmark harness、提示词、工具协议、评分聚合都很敏感。",
      "页面把「自报 benchmark 与 harness 依赖」列为第一条局限，并指出报告没有给出每个 harness 的完整配置。所以这些数字适合用来看能力方向，不适合跨报告做绝对排名。"
    ],
    takeaway: "27/30 是论文口径下的第一，不是跨 harness 的绝对排名。"
  }
];

export default faq;
