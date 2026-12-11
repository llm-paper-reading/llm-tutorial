"use client";

import { useEffect, useRef, useState, type ComponentProps, type ComponentType } from "react";

type CodeRunnerProps = ComponentProps<typeof import("./CodeRunner").default> & {
  /** MDX 里部分代码块会顺便传标题/语言，原样转发给真正的 CodeRunner。 */
  title?: string;
  language?: string;
};

/**
 * CodeRunner 的懒加载包装。
 *
 * CodeRunner 依赖 CodeMirror，构建产物里约 788KB（gzip 230KB）。此前它被
 * mdx-components 静态引入，导致所有文章页（包括完全不用代码块的论文页）
 * 首屏都要下载这块 JS。
 *
 * 这里改为：
 *  - 服务端/首屏先渲染一个带原始代码文本的 <pre> 占位，保证内容可读、可 SEO，
 *    也避免加载前后布局大幅跳动；
 *  - 元素滚动到视口附近（rootMargin 500px）时才动态 import 真正的编辑器；
 *  - CodeTabs 里被 hidden 的面板不会提前加载，切到该标签页时才按需加载。
 */
export default function CodeRunnerLazy(props: CodeRunnerProps) {
  const [Runner, setRunner] = useState<ComponentType<CodeRunnerProps> | null>(null);
  const [requested, setRequested] = useState(false);
  const placeholderRef = useRef<HTMLDivElement>(null);

  // 接近视口时再开始加载，避免一次性下载所有代码块编辑器。
  useEffect(() => {
    const el = placeholderRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setRequested(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRequested(true);
          observer.disconnect();
        }
      },
      { rootMargin: "500px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!requested) return;
    let cancelled = false;
    import("./CodeRunner")
      .then((mod) => {
        if (!cancelled) setRunner(() => mod.default);
      })
      .catch(() => {
        // 加载失败时保留占位代码，至少还能阅读/复制。
      });
    return () => {
      cancelled = true;
    };
  }, [requested]);

  if (Runner) return <Runner {...props} />;

  const code = props.defaultCode.trim();
  const lineCount = code.split("\n").length;
  // leading-6 = 24px；给 3–30 行一个近似的最小高度，减少加载前后的高度跳变。
  const minHeight = Math.min(Math.max(lineCount, 3), 30) * 24 + 24;

  return (
    <div
      ref={placeholderRef}
      data-code-runner-placeholder=""
      onPointerEnter={() => setRequested(true)}
      className="my-6 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
    >
      <pre
        className="overflow-x-auto px-4 py-3 text-sm leading-6 text-zinc-700 dark:text-zinc-300"
        style={{ minHeight }}
      >
        <code>{code}</code>
      </pre>
      <div className="flex items-center gap-2 border-t border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800">
        <span className="text-sm text-zinc-400 dark:text-zinc-500">编辑器加载中…</span>
        <span className="ml-auto text-xs text-zinc-500 dark:text-zinc-500">Python · Pyodide</span>
      </div>
    </div>
  );
}
