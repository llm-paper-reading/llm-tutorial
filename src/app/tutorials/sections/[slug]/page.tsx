import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import {
  getCategoriesNested,
  getTutorial,
  tutorials,
  type Tutorial,
} from "@/lib/tutorials";
import {
  getTopicSection,
  getTutorialSectionBySlug,
  tutorialSections,
} from "@/lib/tutorial-sections";
import { getSectionContent } from "@/lib/tutorial-section-content";

// 静态导出：只为注册表里的章节生成页面，未知 slug 直接 404。
export const dynamicParams = false;

export function generateStaticParams() {
  return tutorialSections
    .filter((section) => !section.href && !section.staticPage)
    .map((section) => ({ slug: section.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const section = getTutorialSectionBySlug(slug);
  if (!section) return {};
  const url = `${SITE_URL}/tutorials/sections/${section.slug}`;
  return {
    title: `${section.name} · 教程`,
    description: section.description,
    alternates: { canonical: url },
    openGraph: {
      title: `${section.name} · 教程`,
      description: section.description,
      url,
      type: "article",
    },
  };
}

/** 领域页的默认全景：列出该领域下的板块（不展开到每篇教程）。 */
function defaultPanorama(sectionName: string) {
  const category = getCategoriesNested().find((c) => c.name === sectionName);
  if (!category) return undefined;
  const items = category.topics
    .filter((topic) => topic.name)
    .map((topic) => ({
      title: topic.name as string,
      desc: getTopicSection(topic.name as string)?.description ?? "",
    }));
  return items.length > 0 ? items : undefined;
}

/** 没有自定义路径时，取前 4 篇作为「建议从这几篇开始」，不铺全量目录。 */
function defaultLearningPath(items: Tutorial[]) {
  return [
    {
      title: "建议从这几篇开始",
      slugs: items.slice(0, 4).map((tutorial) => tutorial.slug),
    },
  ];
}

export default async function TutorialSectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const section = getTutorialSectionBySlug(slug);
  if (!section) notFound();

  const content = getSectionContent(slug);
  const items = tutorials.filter((tutorial) =>
    section.kind === "topic"
      ? tutorial.topic === section.name
      : tutorial.category === section.name,
  );
  const overview = content?.overview ?? [section.description];
  const panorama =
    content?.panorama ??
    (section.kind === "category" ? defaultPanorama(section.name) : undefined);
  const learningPath = content?.learningPath ?? defaultLearningPath(items);

  return (
    <div>
      <div className="text-4xl">{section.icon}</div>
      <h1 className="mt-3 text-3xl font-bold tracking-tight">{section.name}</h1>

      {content?.image && (
        <figure className="my-6">
          <img
            src={content.image.src}
            alt={content.image.alt}
            loading="lazy"
            decoding="async"
            className="mx-auto h-auto max-w-full rounded-lg border border-zinc-200 shadow-sm dark:border-zinc-800"
          />
          <figcaption className="mt-2 text-center text-xs text-zinc-500 dark:text-zinc-400">
            <span className="figure-caption-main">{content.image.caption}</span>
            {content.image.source && (
              <span className="figure-caption-source">
                {content.image.source}
              </span>
            )}
          </figcaption>
        </figure>
      )}

      <div className="mt-6 space-y-4">
        {overview.map((paragraph) => (
          <p
            key={paragraph}
            className="leading-7 text-zinc-700 dark:text-zinc-300"
          >
            {paragraph}
          </p>
        ))}
      </div>

      {panorama && panorama.length > 0 && (
        <>
          <h2 className="mt-12 text-2xl font-semibold tracking-tight">这一章覆盖什么</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {panorama.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60"
              >
                <h3 className="!text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </>
      )}

      {learningPath.length > 0 && (
        <>
          <h2 className="mt-12 text-2xl font-semibold tracking-tight">建议学习路径</h2>
          <div className="mt-4 space-y-5">
            {learningPath.map((group) => (
              <div key={group.title}>
                <h3 className="!text-sm font-semibold !text-zinc-500 dark:!text-zinc-400">
                  {group.title}
                </h3>
                <ol className="mt-2 space-y-2 !list-none !pl-0">
                  {group.slugs.map((tutorialSlug, index) => {
                    const tutorial = getTutorial(tutorialSlug);
                    if (!tutorial) return null;
                    return (
                      <li key={tutorialSlug}>
                        <Link
                          href={`/tutorials/${tutorial.slug}`}
                          className="group flex items-start gap-3 rounded-xl border border-zinc-200 p-3 !no-underline transition hover:border-emerald-400 hover:shadow-sm dark:border-zinc-800 dark:hover:border-emerald-500"
                        >
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-100 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-900">
                            {index + 1}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-medium text-zinc-900 group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">
                              {tutorial.title}
                            </span>
                            <span className="mt-0.5 block text-sm leading-6 text-zinc-500 dark:text-zinc-400">
                              {tutorial.desc}
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-zinc-400 dark:text-zinc-500">
            完整教程列表见左侧导航；这里只给出一条建议路径。
          </p>
        </>
      )}

      {content?.references && content.references.length > 0 && (
        <>
          <h2 className="mt-12 text-2xl font-semibold tracking-tight">参考资料</h2>
          <ol className="mt-3 space-y-2 !list-none !pl-0 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            {content.references.map((reference, index) => (
              <li key={reference.text} className="flex gap-2">
                <span className="shrink-0 text-zinc-400">{index + 1}.</span>
                <span>
                  {reference.url ? (
                    <a
                      href={reference.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-emerald-600 underline underline-offset-2 dark:text-emerald-400"
                    >
                      {reference.text}
                    </a>
                  ) : (
                    reference.text
                  )}
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
