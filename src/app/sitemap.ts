import type { MetadataRoute } from "next";
import { tutorials } from "@/lib/tutorials";
import { tutorialSections } from "@/lib/tutorial-sections";
import { SITE_URL } from "@/lib/site";
import { papers } from "@/lib/papers";
import { reports } from "@/lib/posts";

// 静态导出(output: 'export')要求 metadata 路由显式声明静态
export const dynamic = "force-static";

// 由注册表自动生成站点地图 —— 新增教程 / 论文 / 报告无需改动这里。
export default function sitemap(): MetadataRoute.Sitemap {
  const home = {
    url: SITE_URL,
    changeFrequency: "monthly" as const,
    priority: 1,
  };
  const about = {
    url: `${SITE_URL}/about`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  };
  const resources = {
    url: `${SITE_URL}/resources`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  };
  const tutorialEntries = tutorials.map((t) => ({
    url: `${SITE_URL}/tutorials/${t.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));
  const tutorialSectionEntries = tutorialSections
    .filter((section) => !section.href)
    .map((section) => ({
      url: `${SITE_URL}/tutorials/sections/${section.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));
  const paperIndex = {
    url: `${SITE_URL}/papers`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  };
  const paperEntries = papers.map((p) => ({
    url: `${SITE_URL}/papers/${p.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));
  const frontierIndex = {
    url: `${SITE_URL}/posts`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  };
  const frontierEntries = reports.map((r) => ({
    url: `${SITE_URL}/posts/${r.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));
  return [
    home,
    about,
    resources,
    ...tutorialEntries,
    ...tutorialSectionEntries,
    paperIndex,
    ...paperEntries,
    frontierIndex,
    ...frontierEntries,
  ];
}
