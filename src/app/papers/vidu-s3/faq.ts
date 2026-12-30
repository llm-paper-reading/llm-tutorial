import type { PaperFAQ } from "@/lib/paper-faq";

const faq: PaperFAQ = [
  {
    id: "family-not-one-model",
    question: "Vidu S3 是一个模型还是一个系统家族？三个成员共享什么、差异在哪？",
    answer: [
      "它是一个家族，不是一个模型。S3-Avatar 做角色交互：输入语音、文本指令、首帧与可选视觉参考，输出带同步语音驱动的角色视频 chunk；S3-Editing 对到达的视频流做指令或参考编辑：输入源视频流、编辑指令与可选参考图，输出保持源运动与时序的编辑后视频；S3-Game 把游戏描述变成可玩世界：输入游戏描述、玩家操作与风格参考，代码定义玩法，流式模型渲染画面。",
      "三者共享 130B+ MoE 骨干，在消费级 GPU 上实时输出 1080p 视频，并支持左右眼同步的立体视图。共享的是流式 DiT、少步蒸馏与推理栈；差异在条件输入与任务定义，而不是各训一个完全无关的模型。",
      "论文还用了一个简单的需求模型解释产品假设：若每个用户对实时交互内容的需求为 α、对离线视频的需求为 β，离线视频可重复观看与分享，其生成需求大致按 βN/m 增长（m 为平均观看次数）；当 α≈β 且 m>100 时，实时交互生成的总需求远大于离线生成。论文自己说明这不是严格的产业测算。"
    ],
    takeaway: "一个共享的流式视频骨干，接三种不同的条件与任务。"
  },
  {
    id: "frame-aligned-attention",
    question: "S3-Editing 的 frame-aligned attention 为什么能保持源视频的运动？",
    answer: [
      "它让每个目标帧只 attend 到同一时间索引的源视频 token，而参考图作为全片共享的视觉条件。这样源视频的运动与时序被硬约束住，模型被允许改变的主要是外观；源音频也原样保留。",
      "如果允许目标帧 attend 任意时间位置的源 token，模型可能从其他时刻借运动，导致时序漂移或错位。frame-aligned 把「什么时候看哪一帧」固定下来，编辑指令与参考图只影响「长什么样」。",
      "它复用 Avatar 的 DiT 骨干但去掉音频条件，在同一模型里覆盖服装替换、风格迁移、背景替换、主体替换、局部编辑与视觉特效六类能力，按 chunk 流式生成，再用一步超分细化。"
    ],
    takeaway: "时间索引对齐管运动，参考图与指令管外观。"
  },
  {
    id: "bidirectional-to-causal",
    question: "为什么先在双向模型上训练、再做块因果适配？独立时间步起什么作用？",
    answer: [
      "双向训练时一次 attend 全片 M 个 chunk，每个 chunk 独立采样扩散时间步。独立时间步是关键设计：它让骨干提前适应「历史 chunk 处于不同噪声水平」的情形，为后面的 Diffusion Forcing 与块因果流式铺路。",
      "然后做因果适配：把双向时序注意力换成块因果注意力，并在 Teacher Forcing（干净历史）与 Diffusion Forcing（给历史加噪）之间采样，即 Hybrid Forcing。块因果注意力让模型可以逐 chunk 生成，干净首帧在整个流中持续提供外观锚点。",
      "推理时缓存不是全部历史，而是保留一个 attention sink 与最近 chunk 的滑动窗口，做法与 LongLive 一致。这样既能维持长程一致性，又不会让 KV cache 无限增长。"
    ],
    takeaway: "双向训练学全局关系，独立时间步与 Hybrid Forcing 把模型推向可控的流式推理。"
  },
  {
    id: "self-replay-forcing",
    question: "Self-Replay Forcing 解决什么问题？为什么不直接回放整段 rollout？",
    answer: [
      "仅靠 Teacher Forcing 会有曝光偏差：训练时历史永远干净，推理时历史来自模型自己、带有误差。SRF 让学生先跑一段无梯度的自回归 rollout，再在 rollout 上做可微回放，从而在训练中模拟推理时的误差累积。",
      "不回放整段 rollout 是显存原因。SRF 采样一个连续 chunk 窗口 [a, b]，只给窗口内的 chunk 加噪，并用一次可微的块因果前向重放；窗口之前的 KV 上下文 h_<a 被 detach 固定。梯度只能在窗口内从后向前传播，既模拟误差累积，又把显存控制在可接受范围。",
      "监督信号是 DMD 分布匹配蒸馏加一项感知损失（LPIPS 与 DINOv2，作用在解码后的帧上）。DMD 让少步学生匹配教师分布，感知损失补上像素级细节；重放得到速度预测后，用 x̂_i⁰ = x_i^t − t_i v̂_i 反推干净 latent。"
    ],
    takeaway: "在模型自己的输出上练，但只回放一个窗口，兼顾误差模拟与显存。"
  },
  {
    id: "fastvs2r-reference",
    question: "FastVS2R 为什么用上一 chunk 细化后的 RGB 作为参考，而不是低噪 latent cache？",
    answer: [
      "FastVS2R 把超分做成「每个细化 chunk 只跑一次双向 DiT」的一步超分：学习到的 latent upsampler 先做 2× 空间上采样，只保留新位置上采样后的 latent，再在固定噪声水平 t_r 下混入高斯噪声；然后一步速度预测恢复高分辨率 latent。",
      "它的参考 r_i^HR 不是低噪 latent cache，而是把上一个 chunk 最后一帧细化后的 RGB 重新编码得到的干净参考；音频条件 a_i^SR 是 chunk 对齐的语音条件，用来恢复口型。VAE 解码器跨 chunk 保留时间状态，训练时也让 refiner 吃自己生成的参考，以匹配推理分布。",
      "这样参考与最终输出处于同一 RGB 空间，而且来自已经细化的结果；编辑与游戏渲染复用同一套 FastVS2R，只是条件换成纯视频或 RGB 代理。论文没有单独报告这一设计相对 latent cache 的消融。"
    ],
    takeaway: "用已经细化过的 RGB 当锚点，让超分参考与推理分布对齐。"
  },
  {
    id: "game-rgb-proxy",
    question: "S3-Game 为什么让引擎输出低多边形 RGB，而不是深度图或语义分割图？",
    answer: [
      "S3-Game 把游戏拆成两层：coding agent 根据描述写或改代码，game engine 执行代码并渲染低多边形、低分辨率的 RGB 画面，携带场景布局、角色运动、相机轨迹与服装基础色；流式视频渲染器以这帧 RGB 为几何与运动条件，以独立风格图为外观条件，实时生成带纹理与光照的画面。",
      "选择 RGB 而不是深度或语义分割，是因为深度图不描述服装颜色与材质，语义分割会让不同服装的角色共享同一标签；RGB 代理能把「中途入场角色」的基础颜色也带进来。这是很务实的分工：几何与身份交给引擎，纹理与光照交给生成模型。",
      "三个专职 agent 分别负责叙事、角色扮演与代码精修；patch 原地生效、不重置会话，世界状态跨场景保留。代价是这套表示只适合风格化游戏，难以支撑需要精确物理、碰撞、遮挡与任意视角一致性的玩法。"
    ],
    takeaway: "代码负责逻辑，RGB 代理负责几何与身份，视频模型负责观感。"
  },
  {
    id: "realtime-stack",
    question: "「130B+ MoE 在消费级 GPU 上实时 1080p」是靠什么实现的？",
    answer: [
      "靠四块优化叠加，并强调软硬件协同。论文没有给出具体 GPU 型号、帧率、首帧延迟与端到端 p99，也没有拆分各优化的贡献；所以「real-time」应理解为系统级结论，而不是可直接复现的 SLA。",
      "MoE 降低每 token 激活计算，量化降低权重带宽，融合与 CUDA Graph 降低固定开销，并行把单卡放不下的模型摊开。编辑模型因为去噪步数与每 chunk 帧数更少、固定开销占比更高，干脆把整个网络捕获成一张 CUDA Graph，并用预分配 buffer 支持不同分辨率、参考图数量与 caption 长度。"
    ],
    bullets: [
      "分层混合注意力：逐层在 SageAttention、SpargeAttention 与 Sparse-Linear Attention 之间选择。",
      "W4A8 量化：权重 4-bit、激活 8-bit，配 SmoothQuant 与 grouped GEMM。",
      "Kernel fusion 与 CUDA Graph：降低短算子的 launch、同步与访存开销。",
      "多 GPU 并行：张量并行加 token 分片，通信与专家计算融合。"
    ],
    takeaway: "MoE 降计算，量化降带宽，融合与 Graph 降固定开销，并行把模型摊开。"
  },
  {
    id: "data-and-captions",
    question: "训练数据里的交互样本从哪里来？单向 caption 与双向 caption 为什么要分开？",
    answer: [
      "真实视频里很少有人对着镜头说「把书放下、拿起扇子、换件衣服」，更没有带时间戳的参考图切换，所以 Vidu S3 用编辑模型合成交互样本。Avatar 的数据从影视、直播、短剧、舞蹈、动画采样，先做镜头切分、画质与音画同步筛选，再用视觉语言模型剔除口型遮挡、浮动字幕等坏样本；交互样本由 V2V 编辑构造，让角色把物体拿进或拿出画面、在镜头中途换装、换背景，编辑时保留源音频与手势连续性。",
      "标注采用分层时序 caption：整片 caption 说明人物、场景与事件顺序，segment caption 用局部音视频写成，动词要反映动作进度（例如「拿着托特包」「移向画面边缘」「离开画面后完成动作」）。编辑数据同时生成单向 caption 与双向 caption：单向只能看到指令与参考，服务流式推理；双向能看到编辑结果，服务预训练。",
      "游戏数据需要「低保真 RGB 到高保真目标视频」的时间对齐配对，有两条路线：从真实游戏或影视重建粗 3D proxy，估计深度、尺度、实例轨迹与人体运动，再由 coding agent 搭低多边形场景并沿锁定相机路径渲染；或直接录制合成 3D 世界，再用图像编辑与 V2V 重绘出高保真目标。风格参考会被重绘成不同场景、同一风格，防止渲染器抄布局或角色身份。"
    ],
    takeaway: "交互数据靠编辑模型合成，caption 的可见信息要匹配训练或推理时的真实条件。"
  },
  {
    id: "vs-sora-genie",
    question: "Vidu S3 与 Sora、Genie 类世界模型相比，取舍和证据边界在哪？",
    answer: [
      "Sora 报告把视频生成视为世界模拟器，但主流系统仍以离线、被动的一次性 prompt 生成为主；Vidu S3 把重点放在实时、可交互、可编辑、可被代码驱动。S3-Game 与 Genie 类「生成可玩世界」的路线也不同：它让代码定义玩法与状态，视频模型只负责渲染观感，两者是分工而不是一个模型包办。",
      "评测上，论文自建 S3-Bench 500 例（Avatar 147、Editing 229、Game 124，其中 Game 含 89 例渲染与 35 例世界模型），并用了 MoChaBench、HOIVG、GroundedInter、RefVIE-Bench、TryAny-Bench 与 Sparkle。Avatar、Editing 在多项指标上领先；Game 世界模型赛道对 Happy Oyster、Genie 4、Hy-Nomas、LingBot World 2.0 的 tie-adjusted 偏好率为 0.8714–0.9429，但渲染赛道优势小得多（0.5674–0.7247）。",
      "证据边界要看清：S3-Bench 的任务、参考图分布与评分 prompt 都由作者设计，VLM-as-judge 可能受提示词影响；游戏部分只评估渲染片段的主观质量，不测试运行时改代码、交互规则正确性与可执行状态跨场景持久性。所以它不能被当成「真实 3D 引擎」或通用世界模拟器的证明。"
    ],
    takeaway: "实时交互与代码驱动是差异点，但评测仍是自建基准与短片段偏好。"
  }
];

export default faq;
