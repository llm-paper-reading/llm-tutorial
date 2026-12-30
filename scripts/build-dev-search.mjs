import { createIndex } from "pagefind";

const origin = process.env.DEV_ORIGIN ?? "http://localhost:3742";
const limitArg = process.argv.find((arg) => arg.startsWith("--limit="));
const limit = limitArg ? Number(limitArg.split("=")[1]) : Infinity;

async function fetchWithRetry(url, attempts = 6) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await fetch(url);
    } catch (error) {
      lastError = error;
      if (attempt === attempts) throw error;
      console.warn(
        `[search] 请求失败（${error?.cause?.code ?? error?.message ?? error}），${attempt * 2}s 后重试 ${url}…`,
      );
      await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
    }
  }
  throw lastError;
}

const sitemapResponse = await fetchWithRetry(`${origin}/sitemap.xml`);
if (!sitemapResponse.ok) {
  console.error(
    `[search] 无法读取 ${origin}/sitemap.xml（HTTP ${sitemapResponse.status}），请先启动 dev server。`,
  );
  process.exit(1);
}

const sitemap = await sitemapResponse.text();
const paths = [
  ...new Set(
    [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => {
      const pathname = new URL(match[1]).pathname;
      if (!pathname || pathname === "/") return "/";
      return pathname.endsWith("/") ? pathname : `${pathname}/`;
    }),
  ),
].slice(0, limit);

if (paths.length === 0) {
  console.error("[search] sitemap 中没有可索引的页面。");
  process.exit(1);
}

console.log(`[search] 从 dev server 索引 ${paths.length} 个页面…`);

const { index, errors } = await createIndex({ forceLanguage: "zh-cn" });
if (!index) {
  console.error("[search] Pagefind 索引创建失败：", errors);
  process.exit(1);
}

let indexed = 0;
for (const pathname of paths) {
  const response = await fetchWithRetry(`${origin}${pathname}`);
  if (!response.ok) {
    console.warn(`[search] 跳过 ${pathname}（HTTP ${response.status}）`);
    continue;
  }
  const html = await response.text();
  const result = await index.addHTMLFile({ url: pathname, content: html });
  if (result.errors.length > 0) {
    console.warn(`[search] ${pathname} 索引警告：`, result.errors);
  }
  indexed += 1;
  if (indexed % 20 === 0) console.log(`[search] 已索引 ${indexed}/${paths.length}`);
}

const written = await index.writeFiles({ outputPath: "public/pagefind" });
if (written.errors.length > 0) {
  console.error("[search] 写入索引失败：", written.errors);
  process.exit(1);
}

console.log(`[search] 已写入 ${written.outputPath}，共 ${indexed} 页。`);
