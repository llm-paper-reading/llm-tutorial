/**
 * 章节主页的可选内容（仅服务端读取）。
 *
 * 大多数章节用 `tutorial-sections.ts` 里的一句话导读 + 自动生成的
 * 「覆盖方向 / 建议学习路径」即可；需要更完整总览的章节可以在这里登记，
 * 或者像「监督学习」一样直接放一份独立的 MDX 章节页
 * （`src/app/tutorials/sections/<slug>/page.mdx`，并在注册表里标记 `staticPage`）。
 */
export interface SectionContent {
  /** 简介/总览段落；不填时用 section.description */
  overview?: string[];
  /** 可选配图（public 下的绝对路径） */
  image?: { src: string; alt: string; caption: string; source?: string };
  /** 全景：该章节覆盖的关键方向 */
  panorama?: { title: string; desc: string }[];
  /** 建议学习路径：分组的有序教程 slug */
  learningPath?: { title: string; slugs: string[] }[];
  /** 参考资料 */
  references?: { text: string; url?: string }[];
}

export const sectionContentBySlug: Record<string, SectionContent> = {};

export function getSectionContent(slug: string): SectionContent | undefined {
  return sectionContentBySlug[slug];
}
