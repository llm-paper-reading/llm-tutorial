"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

interface Heading {
  id: string;
  text: string;
  level: number;
}

/**
 * 教程内「本页章节目录」(On this page)。
 * 从正文 DOM 中读取 h2/h3 标题,点击滚动跳转,并随滚动高亮当前小节。
 * 注意:与左侧「教程之间」的 Sidebar 不同,这里只列出当前这一篇的章节。
 */
export default function TableOfContents() {
  const pathname = usePathname();
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    // App Router 软导航切换教程时,layout(含本组件)不重挂,只换 <article> 正文。
    // 因此必须依赖 pathname 重新扫描;否则目录会停留在上一篇。
    setActiveId("");

    let observer: IntersectionObserver | null = null;
    let raf = 0;

    const scanHeadings = () => {
      observer?.disconnect();
      observer = null;

      const article = document.querySelector("article");
      if (!article) return;
      const nodes = Array.from(article.querySelectorAll("h2, h3")) as HTMLElement[];
      const items = nodes
        .filter((n) => n.id)
        .map((n) => ({
          id: n.id,
          text: n.textContent ?? "",
          level: Number(n.tagName.substring(1)),
        }));
      setHeadings(items);

      if (items.length === 0) return;

      // 用 IntersectionObserver 跟踪当前可见的小节
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible.length > 0) {
            setActiveId(visible[0].target.id);
          }
        },
        // 顶部留出导航栏高度,提前一点激活
        { rootMargin: "-80px 0px -70% 0px", threshold: 0 }
      );

      nodes.forEach((n) => n.id && observer!.observe(n));
    };

    const scheduleScan = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(scanHeadings);
    };

    scheduleScan();

    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, [pathname]);

  if (headings.length === 0) return null;

  const handleClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: "smooth" });
      setActiveId(id);
    }
  };

  return (
    <nav className="text-xs" aria-label="本页目录">
      <div className="mb-2 px-2 text-[13px] font-medium text-[#8491a5] dark:text-zinc-500">
        本页目录
      </div>
      <ul className="relative space-y-0.5">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[2px] rounded-full bg-gradient-to-b from-zinc-200/40 via-zinc-200/90 to-zinc-200/40 dark:from-zinc-800/40 dark:via-zinc-700 dark:to-zinc-800/40"
        />
        {headings.map((h) => {
          const active = activeId === h.id;
          const isSub = h.level === 3;
          return (
            <li key={h.id} className="relative">
              <a
                href={`#${h.id}`}
                onClick={(e) => handleClick(e, h.id)}
                title={h.text}
                className={`relative block truncate rounded-r-lg py-[5px] pr-2 text-[12px] leading-5 no-underline transition-all duration-150 ${
                  isSub ? "pl-6" : "pl-3.5"
                } ${
                  active
                    ? "bg-gradient-to-r from-emerald-100/95 via-emerald-50/90 to-transparent font-semibold text-emerald-800 dark:from-emerald-500/25 dark:via-emerald-500/10 dark:text-emerald-300"
                    : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-100"
                }`}
              >
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute -left-px top-1/2 h-5 w-[4px] -translate-y-1/2 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.14)] dark:bg-emerald-400 dark:shadow-[0_0_0_3px_rgba(52,211,153,0.16)]"
                  />
                ) : null}
                {h.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
