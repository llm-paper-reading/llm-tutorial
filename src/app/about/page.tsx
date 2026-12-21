import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { getFirstTutorial } from "@/lib/tutorials";
import { GITHUB_ISSUES_URL, GITHUB_URL } from "@/lib/site";

/**
 * 带悬停/聚焦提示的技术名词。
 * 说明放在浮层里，不占正文高度；键盘 Tab 到词上也会显示。
 */
function TechTerm({
  id,
  tip,
  align = "center",
  children,
}: {
  id: string;
  tip: string;
  align?: "left" | "center" | "right";
  children: ReactNode;
}) {
  const position =
    align === "left"
      ? "sm:left-0 sm:translate-x-0"
      : align === "right"
        ? "sm:left-auto sm:right-0 sm:translate-x-0"
        : "sm:left-1/2 sm:-translate-x-1/2";

  return (
    <span
      tabIndex={0}
      aria-describedby={`${id}-tip`}
      className="group relative inline-block cursor-help rounded-sm underline decoration-dotted decoration-zinc-400 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 dark:decoration-zinc-500"
    >
      {children}
      <span
        id={`${id}-tip`}
        role="tooltip"
        className={`pointer-events-none fixed bottom-4 left-1/2 z-40 w-[calc(100vw-2rem)] max-w-sm -translate-x-1/2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-left text-xs font-normal leading-5 text-zinc-600 opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 sm:absolute sm:bottom-full sm:mb-1.5 sm:w-64 sm:max-w-[70vw] ${position}`}
      >
        {tip}
      </span>
    </span>
  );
}

export const metadata: Metadata = {
  title: "关于",
  description: "关于大模型与机器学习教程的内容定位、学习方式、技术实现与内容生产",
};

export default function AboutPage() {
  const first = getFirstTutorial();

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-16">
      <div className="text-center">
        <div className="text-5xl">🤖</div>
        <h1 className="mt-4 text-4xl font-bold tracking-tight">关于这个教程</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          这是一个面向中文读者的大模型与机器学习教程站，目标是把抽象概念讲清楚，
          把公式、代码和直觉放在同一个学习路径里。
        </p>
      </div>

      <div className="mt-12 space-y-10">
        <section>
          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">内容定位</h2>
          <p className="mt-4 leading-7 text-zinc-700 dark:text-zinc-300">
            站点覆盖机器学习基础、深度学习、强化学习、大模型对齐和论文精读,并设有博客板块,
            记录技术路线梳理、结构对比、模型分析与工程笔记。每篇内容尽量从问题动机出发,
            解释方法为什么被提出、解决了什么限制,以及它和其他方法之间的关系。
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">学习方式</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {[
              ["循序渐进", "按教程顺序从基础概念一路学到强化学习与大模型专题。"],
              ["动手验证", "通过交互图表和浏览器内 Python，把关键公式变成可观察的现象。"],
              ["论文导读", "用中文拆解重要论文的动机、方法、实验和局限。"],
            ].map(([title, desc]) => (
              <div key={title} className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
                <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">技术实现</h2>
          <p className="mt-4 leading-7 text-zinc-700 dark:text-zinc-300">
            本站基于{" "}
            <TechTerm
              id="nextjs"
              align="left"
              tip="Next.js 是基于 React 的全栈框架，提供服务端渲染（SSR）、静态站点生成（SSG）和路由等能力；本站的评论、搜索、Python 运行等动态能力都在浏览器或外部服务完成，不需要服务端为每个请求渲染文章页，因此本站使用路由和静态站点生成（SSG），不使用服务端渲染（SSR）。"
            >
              Next.js
            </TechTerm>
            、
            <TechTerm
              id="mdx"
              tip="MDX 让正文、公式、交互组件和代码块写在同一份源文件里，适合长文教程。"
            >
              MDX
            </TechTerm>
            、
            <TechTerm
              id="katex"
              tip="KaTeX 在构建期排版公式，不必在浏览器里加载 MathJax，首屏更轻。"
            >
              KaTeX
            </TechTerm>
            、
            <TechTerm
              id="codemirror"
              tip="CodeMirror 提供带 Python 语法高亮的可编辑代码框，示例可以直接改。"
            >
              CodeMirror
            </TechTerm>
            、
            <TechTerm
              id="pyodide"
              tip="Pyodide 在浏览器里运行 Python，读者不用安装本地环境。"
            >
              Pyodide
            </TechTerm>{" "}
            和{" "}
            <TechTerm
              id="pagefind"
              align="right"
              tip="Pagefind 在构建期生成静态搜索索引，无服务端；只收录标题、摘要和标签。"
            >
              Pagefind
            </TechTerm>{" "}
            构建。MDX 用来组织长文内容，KaTeX 负责公式排版，CodeMirror + Pyodide
            让代码示例在浏览器内直接编辑运行；搜索使用 Pagefind，在构建期生成静态索引，只收录每篇文章的标题、摘要与标签。
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">内容生产</h2>
          <p className="mt-4 leading-7 text-zinc-700 dark:text-zinc-300">
            论文配图优先从原始 PDF 抽取并矢量化，使用{" "}
            <a
              href="https://github.com/llm-paper-reading/pdf-figure-extract"
              target="_blank"
              rel="noreferrer"
              title="pdf-figure-extract 从论文 PDF 抽取配图，避免手估坐标导致裁切错误，优先输出矢量图。"
              className="text-emerald-600 underline underline-offset-2 dark:text-emerald-400"
            >
              pdf-figure-extract
            </a>{" "}
            等工具处理裁剪与图注；引用编号和链接在写入前核对一手来源。页面、搜索索引和静态资源在 CI 中统一构建并部署。
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">开源与贡献</h2>
          <p className="mt-4 leading-7 text-zinc-700 dark:text-zinc-300">
            本站内容在 GitHub 上开源，欢迎通过 Issue 或 Pull Request 参与改进。你可以帮助修正错别字、补充引用来源、优化图示说明，或建议新的教程与论文精读主题。
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-emerald-500 dark:hover:text-emerald-400"
            >
              GitHub 项目
            </a>
            <a
              href={GITHUB_ISSUES_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700 hover:shadow-md dark:hover:bg-emerald-500"
            >
              提交 Issue / PR
            </a>
          </div>
        </section>
      </div>

      <div className="mt-12 flex flex-wrap justify-center gap-3">
        <Link
          href={`/tutorials/${first.slug}`}
          className="rounded-xl bg-emerald-600 px-6 py-3 font-medium text-white shadow-sm transition hover:bg-emerald-700 hover:shadow-md dark:hover:bg-emerald-500"
        >
          从头开始学
        </Link>
        <Link
          href="/papers"
          className="rounded-xl border border-zinc-200 px-6 py-3 font-medium text-zinc-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-emerald-500 dark:hover:text-emerald-400"
        >
          查看论文精读
        </Link>
        <Link
          href="/posts"
          className="rounded-xl border border-zinc-200 px-6 py-3 font-medium text-zinc-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-emerald-500 dark:hover:text-emerald-400"
        >
          博客
        </Link>
      </div>
    </main>
  );
}
