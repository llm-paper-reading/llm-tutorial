import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const appDir = path.join(root, "src", "app");
const papersDir = path.join(appDir, "papers");
const publicDir = path.join(root, "public");

const errors = [];
const warnings = [];

function fail(message) {
  errors.push(message);
}

function warn(message) {
  warnings.push(message);
}

function formatSize(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function read(file) {
  return readFileSync(file, "utf8");
}

function listDirs(dir) {
  return readdirSync(dir).filter((name) => statSync(path.join(dir, name)).isDirectory());
}

// 1. 论文 meta 与 FAQ：必填字段、标签数量与注册情况、FAQ 文件与注册
const keywordsFile = path.join(root, "src", "lib", "paper-tags.ts");
const keywords = new Set(
  [...read(keywordsFile).matchAll(/name:\s*"([^"]+)"/g)].map((match) => match[1]),
);
const paperFaqFile = path.join(root, "src", "lib", "paper-faq.ts");
const paperFaqRegistry = read(paperFaqFile);
// 教程章节主页是动态路由，不存在对应目录；从注册表读取合法 slug。
const sectionsFile = path.join(root, "src", "lib", "tutorial-sections.ts");
const sectionSlugs = new Set(
  [...read(sectionsFile).matchAll(/slug:\s*"([^"]+)"/g)].map((match) => match[1]),
);
const requiredFields = ["slug", "title", "desc", "tags", "icon", "authors", "year", "sourceUrl"];

const readingSlugs = new Set();
for (const slug of listDirs(papersDir)) {
  const metaFile = path.join(papersDir, slug, "meta.ts");
  if (!existsSync(metaFile)) {
    fail(`papers/${slug}: 缺少 meta.ts`);
    continue;
  }
  const meta = read(metaFile);
  const slugMatch = meta.match(/slug:\s*"([^"]+)"/);
  if (!slugMatch) {
    fail(`papers/${slug}: meta.ts 缺少 slug`);
    continue;
  }
  if (slugMatch[1] !== slug) {
    fail(`papers/${slug}: slug "${slugMatch[1]}" 与目录名不一致`);
  }
  readingSlugs.add(slugMatch[1]);

  const faqFile = path.join(papersDir, slug, "faq.ts");
  if (!existsSync(faqFile)) {
    fail(`papers/${slug}: 缺少 faq.ts（论文 FAQ 为必填）`);
  } else {
    const faqItems = (read(faqFile).match(/^\s*["']?id["']?\s*:/gm) ?? []).length;
    if (faqItems < 5) {
      fail(`papers/${slug}: faq.ts 只有 ${faqItems} 个问答，至少需要 5 个`);
    }
  }
  const escapedSlug = slug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (!new RegExp(`"${escapedSlug}"\\s*:`).test(paperFaqRegistry)) {
    fail(`papers/${slug}: 未在 src/lib/paper-faq.ts 的 paperFAQBySlug 中注册`);
  }

  for (const field of requiredFields) {
    if (!new RegExp(`${field}:\\s*`).test(meta)) {
      fail(`papers/${slug}: meta.ts 缺少字段 ${field}`);
    }
  }

  const tagsMatch = meta.match(/tags:\s*\[([^\]]*)\]/);
  if (!tagsMatch) {
    fail(`papers/${slug}: meta.ts 缺少 tags 数组`);
    continue;
  }
  const tags = [...tagsMatch[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]);
  if (tags.length < 5) {
    fail(`papers/${slug}: 只有 ${tags.length} 个标签，至少需要 5 个`);
  }
  if (new Set(tags).size !== tags.length) {
    fail(`papers/${slug}: 标签重复`);
  }
  for (const tag of tags) {
    if (!keywords.has(tag)) {
      fail(`papers/${slug}: 标签 "${tag}" 未在 paper-tags.ts 注册`);
    }
  }
}

// 2. MDX：引用编号、图片、站内链接
const mdxFiles = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (name === "page.mdx") mdxFiles.push(full);
  }
}
walk(appDir);

for (const file of mdxFiles) {
  const relative = path.relative(root, file);
  const content = read(file);
  const fileSize = statSync(file).size;

  if (fileSize > 300 * 1024) {
    fail(`${relative}: 页面文件 ${formatSize(fileSize)}，超过 300 KB 上限`);
  } else if (fileSize > 150 * 1024) {
    warn(`${relative}: 页面文件 ${formatSize(fileSize)}，建议拆分或压缩到 150 KB 以内`);
  }

  const citeNumbers = new Set();
  for (const match of content.matchAll(/Cite\s+n=\{([^}]+)\}/g)) {
    for (const number of match[1].matchAll(/\d+/g)) citeNumbers.add(Number(number[0]));
  }

  if (content.includes("<References>")) {
    const referenceBlock = content.split("<References>").pop() ?? "";
    const refNumbers = new Set(
      [...referenceBlock.matchAll(/^(\d+)\.\s/gm)].map((match) => Number(match[1])),
    );
    for (const number of citeNumbers) {
      if (!refNumbers.has(number)) fail(`${relative}: Cite ${number} 没有对应 References 条目`);
    }
    for (const number of refNumbers) {
      if (!citeNumbers.has(number)) {
        // 参考资料允许作为延伸阅读列出，不强制正文逐一引用。
        warn(`${relative}: References ${number} 未在正文引用`);
      }
    }
  } else if (citeNumbers.size > 0) {
    fail(`${relative}: 使用了 <Cite> 但缺少 <References>`);
  }

  const segments = relative.split(path.sep);
  const sectionIndex = segments.indexOf("app") + 1;
  const section = segments[sectionIndex];
  const slug = segments[sectionIndex + 1];
  for (const match of content.matchAll(/src="\.\/([^"]+)"/g)) {
    const image = match[1];
    const imagePath = path.join(publicDir, section, slug, image);
    if (!existsSync(imagePath)) {
      fail(`${relative}: 图片不存在 public/${section}/${slug}/${image}`);
    }
  }

  for (const match of content.matchAll(/\]\((\/(?:papers|posts|tutorials)\/[^)#\s]+)/g)) {
    const href = match[1].split("?")[0].replace(/\/$/, "");
    if (href.startsWith("/tutorials/sections/")) {
      const sectionSlug = href.slice("/tutorials/sections/".length);
      if (!sectionSlugs.has(sectionSlug)) {
        warn(`${relative}: 站内链接目标不存在 ${match[1]}`);
      }
      continue;
    }
    const target = path.join(appDir, href);
    if (!existsSync(target)) {
      warn(`${relative}: 站内链接目标不存在 ${match[1]}`);
    }
  }
}

// 3. 图片文件大小
const imageExtensions = /\.(?:png|jpe?g|webp|gif|svg|avif)$/i;
const imageWarningSize = 1024 * 1024;
const imageErrorSize = 2 * 1024 * 1024;
// 单个文件的显式例外：用于确有必要的超长截图等，需在此写明上限与原因。
const imageSizeExceptions = new Map([
  [
    "public/posts/jepa-debate/x-post-sun-jepa.svg",
    {
      limit: 10 * 1024 * 1024,
      reason: "X 帖子与回复的整页 SVG 快照，包含内嵌字体与 HTML 结构",
    },
  ],
]);

function checkPublicDir(dir) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      checkPublicDir(full);
      continue;
    }
    if (!imageExtensions.test(name)) continue;

    const relative = path.relative(root, full);
    const exception = imageSizeExceptions.get(relative);
    const errorLimit = exception?.limit ?? imageErrorSize;
    if (stat.size > errorLimit) {
      fail(`${relative}: 图片 ${formatSize(stat.size)}，超过 ${formatSize(errorLimit)} 上限`);
    } else if (stat.size > imageWarningSize) {
      warn(
        `${relative}: 图片 ${formatSize(stat.size)}，建议压缩到 1 MB 以内` +
          (exception ? `（已登记例外：${exception.reason}）` : ""),
      );
    }
  }
}
checkPublicDir(publicDir);

// 4. 输出
for (const message of warnings) console.warn(`WARN  ${message}`);
for (const message of errors) console.error(`ERROR ${message}`);

console.log(
  `\n检查完成：${readingSlugs.size} 篇论文、${mdxFiles.length} 个 MDX 页面；` +
    `${errors.length} 个错误、${warnings.length} 个警告。`,
);

if (errors.length > 0) process.exit(1);
