"use client";

import { useState, useEffect, useId, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** Sidebar 渲染所需的最小叶子形状:tutorials 与 papers 都满足。 */
export interface NavLeaf {
  slug: string;
  title: string;
  /** 导航栏(侧边栏/移动端抽屉)展示的短标题;不填则导航与正文共用 title */
  navTitle?: string;
  icon: string;
  /** 可选:叶子旁的补充信息(如论文的发表年月) */
  hint?: string;
}

export interface NavTopic<L extends NavLeaf> {
  name: string | null;
  leaves: L[];
  /** 板块主页；存在时标题渲染为链接，折叠按钮独立在右侧 */
  href?: string;
}

export interface NavTree<L extends NavLeaf> {
  name: string;
  icon: string;
  /** 领域主页；存在时领域标题渲染为链接，折叠按钮独立在右侧 */
  href?: string;
  topics: NavTopic<L>[];
}

export interface SidebarProps<L extends NavLeaf> {
  tree: NavTree<L>[];
  basePath: string;
  heading: string;
  /** 备用组织方式:提供后显示树切换按钮(如 列表 ↔ 关键词 ↔ 时间) */
  altTree?: NavTree<L>[];
  altLabel?: string;
  treeLabel?: string;
  /** 第三种组织方式(可选):与 altTree 并列,再追加一个切换按钮 */
  altTree2?: NavTree<L>[];
  altLabel2?: string;
  showLeafIcons?: boolean;
  /** 是否显示领域标题前的图标(教程导航关掉) */
  showCategoryIcons?: boolean;
}

/** 树切换按钮组(列表 ↔ 关键词 ↔ 时间)。胶囊分段控件:选中项白底浮起,带图标。 */
function TreeSwitch({
  value,
  onChange,
  labels,
}: {
  value: string;
  onChange: (v: string) => void;
  labels: Array<{ key: string; label: string }>;
}) {
  return (
    <div
      role="tablist"
      className="mb-3 flex gap-0.5 rounded-full bg-zinc-100 p-0.5 dark:bg-zinc-800/80"
    >
      {labels.map((l) => {
        const selected = value === l.key;
        return (
          <button
            key={l.key}
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(l.key)}
            className={`flex min-w-0 flex-1 items-center justify-center gap-0.5 whitespace-nowrap rounded-full px-1.5 py-1 text-xs transition-all duration-200 ${
              selected
                ? "bg-white font-medium text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-50"
                : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            <TreeSwitchIcon kind={l.key} />
            {l.label}
          </button>
        );
      })}
    </div>
  );
}

/** 切换项的小图标:按组织方式区分。 */
function TreeSwitchIcon({ kind }: { kind: string }) {
  const common = "h-3 w-3 shrink-0";
  if (kind === "alt") {
    // 关键词分组:标签
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={common}>
        <path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V4a2 2 0 0 1 2-2h8l8.59 8.59a2 2 0 0 1 0 2.82z" />
        <circle cx="7" cy="7" r="1" fill="currentColor" />
      </svg>
    );
  }
  if (kind === "alt2") {
    // 时间分组:日历
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={common}>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <line x1="8" y1="3" x2="8" y2="7" />
        <line x1="16" y1="3" x2="16" y2="7" />
      </svg>
    );
  }
  // 不分组:三条等长横线(平铺列表)
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className={common}>
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
    </svg>
  );
}

/** 单个叶子链接行,侧边栏与展开的主题内复用。 */
function LeafLink<L extends NavLeaf>({
  leaf,
  active,
  basePath,
  showIcon,
}: {
  leaf: L;
  active: boolean;
  basePath: string;
  showIcon: boolean;
}) {
  return (
    <Link
      href={`${basePath}/${leaf.slug}`}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-2 rounded-md border-l-2 px-2 py-1.5 text-[13px] leading-snug transition ${
        active
          ? "border-emerald-500 bg-emerald-50 font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
          : "border-transparent text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
      }`}
    >
      {showIcon && <span className="text-base">{leaf.icon}</span>}
      <span className="flex-1 truncate" title={leaf.title}>
        {leaf.navTitle ?? leaf.title}
      </span>
      {leaf.hint && (
        <span className="shrink-0 font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
          {leaf.hint}
        </span>
      )}
    </Link>
  );
}

/**
 * 可折叠的主题(Topic)。
 * 标题与折叠按钮分离：有 href 时标题是链接（去板块主页），右侧 chevron 才是折叠按钮；
 * 没有 href 时标题只是标签，折叠同样只由右侧按钮触发。
 * 当前叶子所在主题、或当前就在板块主页时默认展开，允许手动折叠（临时覆盖）。
 */
function TopicGroup<L extends NavLeaf>({
  name,
  leaves,
  href,
  pathname,
  activeHere,
  basePath,
  showLeafIcons,
}: {
  name: string;
  leaves: L[];
  href?: string;
  pathname: string;
  activeHere: boolean;
  basePath: string;
  showLeafIcons: boolean;
}) {
  const [override, setOverride] = useState<boolean | null>(null);
  const panelId = useId();
  const sectionActive = !!href && pathname === normalizePath(href);
  const active = activeHere || sectionActive;

  useEffect(() => {
    setOverride(null);
  }, [pathname, active]);

  const open = override ?? active;

  // 没有章节主页时（论文/博客的标签分组）保留原行为：整行标题可点击折叠。
  if (!href) {
    return (
      <div>
        <button
          onClick={() => setOverride(!open)}
          aria-expanded={open}
          className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-sm font-semibold transition ${
            active
              ? "text-emerald-700 dark:text-emerald-400"
              : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
          }`}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`shrink-0 transition-transform ${open ? "rotate-90" : ""}`}
          >
            <polyline points="9 6 15 12 9 18" />
          </svg>
          <span className="flex-1 text-left">{name}</span>
          <span className="font-normal text-zinc-400 dark:text-zinc-600">
            {leaves.length}
          </span>
        </button>
        {open && (
          <ul className="mt-0.5 space-y-0.5 border-l border-zinc-200 pl-2 dark:border-zinc-800">
            {leaves.map((leaf) => (
              <li key={`${name}::${leaf.slug}`}>
                <LeafLink
                  leaf={leaf}
                  active={pathname === normalizePath(`${basePath}/${leaf.slug}`)}
                  basePath={basePath}
                  showIcon={showLeafIcons}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  const baseTitle =
    "flex min-w-0 flex-1 items-center gap-1.5 rounded-md px-2 py-1 text-sm font-semibold transition";
  const color = active
    ? "text-emerald-700 dark:text-emerald-400"
    : "text-zinc-500 dark:text-zinc-400";
  const titleInner = (
    <>
      <span className="truncate">{name}</span>
      <span className="font-normal text-zinc-400 dark:text-zinc-600">
        {leaves.length}
      </span>
    </>
  );

  return (
    <div>
      <div className="flex items-center gap-0.5">
        {href ? (
          <Link
            href={href}
            aria-current={sectionActive ? "page" : undefined}
            className={`${baseTitle} ${color} hover:bg-zinc-100 dark:hover:bg-zinc-800/60 ${
              active ? "" : "hover:text-zinc-800 dark:hover:text-zinc-200"
            }`}
          >
            {titleInner}
          </Link>
        ) : (
          <span className={`${baseTitle} ${color}`}>{titleInner}</span>
        )}
        <button
          type="button"
          onClick={() => setOverride(!open)}
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={`${open ? "收起" : "展开"} ${name}`}
          className="shrink-0 rounded-md p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`transition-transform ${open ? "rotate-90" : ""}`}
          >
            <polyline points="9 6 15 12 9 18" />
          </svg>
        </button>
      </div>
      {open && (
        <ul
          id={panelId}
          className="mt-0.5 space-y-0.5 border-l border-zinc-200 pl-3 dark:border-zinc-800"
        >
          {leaves.map((leaf) => (
            <li key={`${name}::${leaf.slug}`}>
              <LeafLink
                leaf={leaf}
                active={pathname === normalizePath(`${basePath}/${leaf.slug}`)}
                basePath={basePath}
                showIcon={showLeafIcons}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * 可折叠的领域(category)。
 * 标题链接去领域主页，右侧 chevron 是独立折叠按钮；内容里是板块（TopicGroup）
 * 与无板块教程（平铺列表）。默认展开，手动折叠后换页会恢复。
 */
function CategoryGroup<L extends NavLeaf>({
  name,
  icon,
  href,
  topics,
  pathname,
  basePath,
  showLeafIcons,
  showIcon,
}: {
  name: string;
  icon: string;
  href?: string;
  topics: NavTopic<L>[];
  pathname: string;
  basePath: string;
  showLeafIcons: boolean;
  showIcon: boolean;
}) {
  const [override, setOverride] = useState<boolean | null>(null);
  const panelId = useId();
  const sectionActive = !!href && pathname === normalizePath(href);
  const topicActive = (topic: NavTopic<L>) =>
    topic.leaves.some(
      (leaf) => pathname === normalizePath(`${basePath}/${leaf.slug}`),
    ) || (!!topic.href && pathname === normalizePath(topic.href));
  const childActive = topics.some(topicActive);
  const active = sectionActive || childActive;

  useEffect(() => {
    setOverride(null);
  }, [pathname]);

  const open = override ?? true;

  return (
    <div>
      <div className="flex items-center gap-0.5">
        {href ? (
          <Link
            href={href}
            aria-current={sectionActive ? "page" : undefined}
            className={`flex min-w-0 flex-1 items-center gap-1.5 rounded-md px-2 py-1 text-[15px] font-semibold transition hover:bg-zinc-100 dark:hover:bg-zinc-800/60 ${
              active
                ? "text-emerald-700 dark:text-emerald-400"
                : "text-zinc-900 dark:text-zinc-100"
            }`}
          >
            {showIcon && <span>{icon}</span>}
            <span className="truncate">{name}</span>
          </Link>
        ) : (
          <span className="flex min-w-0 flex-1 items-center gap-1.5 px-2 py-1 text-[15px] font-semibold text-zinc-900 dark:text-zinc-100">
            {showIcon && <span>{icon}</span>}
            <span className="truncate">{name}</span>
          </span>
        )}
        <button
          type="button"
          onClick={() => setOverride(!open)}
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={`${open ? "收起" : "展开"} ${name}`}
          className="shrink-0 rounded-md p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`transition-transform ${open ? "rotate-90" : ""}`}
          >
            <polyline points="9 6 15 12 9 18" />
          </svg>
        </button>
      </div>
      {open && (
        <div id={panelId} className="mt-1 space-y-1.5 pl-2">
          {topics.map((topic) => {
            if (topic.name === null) {
              return (
                <ul key="__flat__" className="space-y-0.5">
                  {topic.leaves.map((leaf) => (
                    <li key={`${name}::${leaf.slug}`}>
                      <LeafLink
                        leaf={leaf}
                        active={pathname === normalizePath(`${basePath}/${leaf.slug}`)}
                        basePath={basePath}
                        showIcon={showLeafIcons}
                      />
                    </li>
                  ))}
                </ul>
              );
            }
            return (
              <TopicGroup<L>
                key={topic.name}
                name={topic.name}
                leaves={topic.leaves}
                href={topic.href}
                pathname={pathname}
                activeHere={topicActive(topic)}
                basePath={basePath}
                showLeafIcons={showLeafIcons}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function Sidebar<L extends NavLeaf>({
  tree,
  basePath,
  heading,
  altTree,
  altLabel,
  treeLabel,
  altTree2,
  altLabel2,
  showLeafIcons = true,
  showCategoryIcons = true,
}: SidebarProps<L>) {
  const pathname = normalizePath(usePathname());
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [which, setWhich] = useState<string>("main");
  const navRef = useRef<HTMLElement>(null);

  const trees = new Map<string, NavTree<L>[]>([["main", tree]]);
  if (altTree) trees.set("alt", altTree);
  if (altTree2) trees.set("alt2", altTree2);
  const active = trees.get(which) ?? tree;

  const switchLabels = [
    { key: "main", label: treeLabel ?? "默认" },
    ...(altTree ? [{ key: "alt", label: altLabel ?? "关键词" }] : []),
    ...(altTree2 ? [{ key: "alt2", label: altLabel2 ?? "时间" }] : []),
  ];

  // 软导航切换 basePath(教程 ↔ 论文)时回到默认树,不携带另一模块的切换状态
  useEffect(() => {
    setWhich("main");
  }, [basePath]);

  useEffect(() => {
    if (basePath !== "/papers") {
      setActiveTag(null);
      return;
    }
    const readTag = () => {
      setActiveTag(new URLSearchParams(window.location.search).get("tag"));
    };
    readTag();
    const timer = window.setInterval(readTag, 250);
    window.addEventListener("popstate", readTag);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("popstate", readTag);
    };
  }, [basePath, pathname]);

  useEffect(() => {
    if (basePath === "/papers" && activeTag && altTree) {
      setWhich("alt");
    }
  }, [activeTag, altTree, basePath]);

  // 页面加载或切换后，将侧边栏自身的滚动位置移到当前条目，
  // 避免当前条目位于长列表底部时被藏在可视区域之外。
  useEffect(() => {
    const scrollToActive = () => {
      const activeEl = navRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
      if (!activeEl) return;

      let container = activeEl.parentElement;
      while (container && container !== document.body) {
        const style = window.getComputedStyle(container);
        if (
          /(auto|scroll)/.test(style.overflowY) &&
          container.scrollHeight > container.clientHeight
        ) {
          break;
        }
        container = container.parentElement;
      }
      if (!container || container === document.body) return;

      const containerRect = container.getBoundingClientRect();
      const activeRect = activeEl.getBoundingClientRect();
      const padding = 24;
      const fullyVisible =
        activeRect.top >= containerRect.top + padding &&
        activeRect.bottom <= containerRect.bottom - padding;
      if (fullyVisible) return;

      const target =
        container.scrollTop +
        activeRect.top -
        containerRect.top -
        container.clientHeight / 2 +
        activeRect.height / 2;
      container.scrollTo({
        top: Math.max(0, target),
        behavior: "auto",
      });
    };

    scrollToActive();
    const timer = window.setTimeout(scrollToActive, 60);
    return () => window.clearTimeout(timer);
  }, [pathname, which, active]);

  return (
    <nav ref={navRef} className="text-sm">
      <div className="mb-4 px-2 text-xs font-semibold text-zinc-400">
        {heading}
      </div>
      {switchLabels.length > 1 && (
        <TreeSwitch value={which} onChange={setWhich} labels={switchLabels} />
      )}
      <div className="space-y-6">
        {active.map((dir) =>
          dir.href ? (
            <CategoryGroup<L>
              key={dir.name}
              name={dir.name}
              icon={dir.icon}
              href={dir.href}
              topics={dir.topics}
              pathname={pathname}
              basePath={basePath}
              showLeafIcons={showLeafIcons}
              showIcon={showCategoryIcons}
            />
          ) : (
            <div key={dir.name}>
              <div className="mb-2 flex items-center gap-1.5 px-2 text-[15px] font-semibold text-zinc-900 dark:text-zinc-100">
                {showCategoryIcons && <span>{dir.icon}</span>}
                <span>{dir.name}</span>
              </div>
              <div className="space-y-1.5">
                {dir.topics.map((topic) => {
                  // 论文是多关键词的:当前叶子可能出现在多个分组里,
                  // 只自动展开最靠前的一个,其余保持收起(可手动展开)。
                  const firstActiveTopicIdx = dir.topics.findIndex((t) =>
                    t.leaves.some(
                      (leaf) => pathname === normalizePath(`${basePath}/${leaf.slug}`),
                    ),
                  );
                  const activeHere = activeTag && which === "alt"
                    ? topic.name === activeTag
                    : dir.topics.indexOf(topic) === firstActiveTopicIdx;
                  if (topic.name === null) {
                    return (
                      <ul key="__flat__" className="space-y-0.5">
                        {topic.leaves.map((leaf) => (
                          <li key={`${dir.name}::${leaf.slug}`}>
                            <LeafLink
                              leaf={leaf}
                              active={pathname === normalizePath(`${basePath}/${leaf.slug}`)}
                              basePath={basePath}
                              showIcon={showLeafIcons}
                            />
                          </li>
                        ))}
                      </ul>
                    );
                  }
                  return (
                    <TopicGroup<L>
                      key={topic.name}
                      name={topic.name}
                      leaves={topic.leaves}
                      href={topic.href}
                      pathname={pathname}
                      activeHere={activeHere}
                      basePath={basePath}
                      showLeafIcons={showLeafIcons}
                    />
                  );
                })}
              </div>
            </div>
          ),
        )}
      </div>
    </nav>
  );
}

function normalizePath(pathname: string) {
  if (pathname === "/") return pathname;
  return pathname.replace(/\/$/, "");
}
