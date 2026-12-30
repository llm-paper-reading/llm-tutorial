#!/usr/bin/env node
/**
 * 把 public/ 下体积较大的 PNG/JPG 转成 WebP，并同步改写源码里的引用。
 *
 * 用法:
 *   node scripts/optimize-images.mjs            # 执行转换与改写
 *   node scripts/optimize-images.mjs --dry-run  # 只打印预计收益，不改文件
 *   node scripts/optimize-images.mjs --min-kb=100 --max-width=1800 --quality=88
 *
 * 规则:
 *  - 只处理 >= min-kb 的位图（SVG 由 GitHub Pages gzip / svgo 处理，不在此范围）。
 *  - 宽度上限 max-width（正文栏 max-w-2xl≈672px，2x 屏约 1344px，1800 留出放大余量），
 *    不放大；输出 WebP，质量默认 88。
 *  - 仅当 WebP 体积小于原图 75% 才替换，否则跳过。
 *  - 引用改写：正文 MDX 写相对路径 `./<file>`，对应到
 *    public/<section>/<slug>/ ↔ src/app/<section>/<slug>/ 下的 .mdx；
 *    非相对引用（如 `/brand/...`）在全部 src 中按 `/public 相对路径` 查找替换。
 *  - 转换成功后删除原图（历史版本留在 git 中）。
 *  - 第二阶段处理 SVG：把 <image href="data:image/png|jpeg|webp;base64,..."> 里内嵌的
 *    位图重新编码为 WebP（宽度同样受 max-width 限制）再写回 SVG。内嵌位图是 SVG 里
 *    体积的大头，且 GitHub Pages 的 gzip 对 base64 几乎无效，换成 WebP 收益明显。
 *    只替换体积确实变小的内嵌图，SVG 的 <image> 尺寸属性保持不变（浏览器按属性缩放）。
 *
 * 依赖 sharp（Next.js 自带，无需额外安装）。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "public");
const srcDir = path.join(root, "src");

const args = new Map(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? "true"];
  }),
);
const dryRun = args.has("dry-run");
const minKb = Number(args.get("min-kb") ?? 100);
const maxWidth = Number(args.get("max-width") ?? 1800);
const quality = Number(args.get("quality") ?? 88);
const minSavingRatio = 0.75;

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function rewriteReferences(oldPublicRel, newPublicRel, converted) {
  const oldName = path.basename(oldPublicRel);
  const newName = path.basename(newPublicRel);
  const oldDir = path.dirname(oldPublicRel);
  const newDir = path.dirname(newPublicRel);
  const relDirChanged = oldDir !== newDir;

  // 1) 对应页面目录里的 MDX：相对引用 ./<file>
  const mdxDir = path.join(srcDir, "app", oldDir);
  for (const file of walk(mdxDir).filter((f) => /\.(mdx?|tsx?)$/.test(f))) {
    const text = fs.readFileSync(file, "utf8");
    if (!text.includes(`./${oldName}`)) continue;
    const next = text.split(`./${oldName}`).join(`./${newName}`);
    if (!dryRun) fs.writeFileSync(file, next);
    converted.push(`  ↳ ${path.relative(root, file)} (./${oldName} → ./${newName})`);
  }

  // 2) 非相对引用：源码里直接写 /public 相对路径（如 /brand/logo-mark.png）
  const absOld = `/${oldPublicRel.split(path.sep).join("/")}`;
  const absNew = `/${newPublicRel.split(path.sep).join("/")}`;
  for (const file of walk(srcDir).filter((f) => /\.(mdx?|tsx?|json)$/.test(f))) {
    const text = fs.readFileSync(file, "utf8");
    if (!text.includes(absOld)) continue;
    const next = text.split(absOld).join(absNew);
    if (!dryRun) fs.writeFileSync(file, next);
    converted.push(`  ↳ ${path.relative(root, file)} (${absOld} → ${absNew})`);
  }

  if (relDirChanged) {
    throw new Error(`输出目录变化需要手工处理引用: ${oldPublicRel} → ${newPublicRel}`);
  }
}

const candidates = walk(publicDir).filter((f) => /\.(png|jpe?g)$/i.test(f));
const svgCandidates = walk(publicDir).filter((f) => /\.svg$/i.test(f));
let before = 0;
let after = 0;
let done = 0;
let skipped = 0;

for (const file of candidates) {
  const size = fs.statSync(file).size;
  if (size < minKb * 1024) continue;
  const oldRel = path.relative(publicDir, file);
  if (fs.existsSync(file.replace(/\.(png|jpe?g)$/i, ".webp"))) {
    skipped++;
    continue;
  }
  const meta = await sharp(file).metadata();
  const width = Math.min(meta.width ?? maxWidth, maxWidth);
  const buf = await sharp(file)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, effort: 6 })
    .toBuffer();

  const display = `${path.relative(root, file)}  ${(size / 1024).toFixed(0)} KB → ${(buf.length / 1024).toFixed(0)} KB (${(100 - (buf.length / size) * 100).toFixed(0)}%)`;
  if (buf.length >= size * minSavingRatio) {
    console.log(`跳过  ${display}`);
    skipped++;
    continue;
  }
  console.log(`转换  ${display}`);
  before += size;
  after += buf.length;
  done++;

  if (dryRun) continue;

  const newFile = file.replace(/\.(png|jpe?g)$/i, ".webp");
  fs.writeFileSync(newFile, buf);
  const newRel = path.relative(publicDir, newFile);
  const notes = [];
  rewriteReferences(oldRel, newRel, notes);
  if (notes.length === 0) {
    console.log(`  警告：未找到对 ${oldRel} 的源码引用，请手工确认`);
  } else {
    console.log(notes.join("\n"));
  }
  fs.unlinkSync(file);
}

// 第二阶段：SVG 内嵌位图 → WebP
const DATA_URI = /data:image\/(png|jpe?g|webp);base64,([A-Za-z0-9+/=\s]+)/g;
const EMBED_MIN_BYTES = 8 * 1024;
const EMBED_MIN_RATIO = 0.8;
let svgDone = 0;
let svgBefore = 0;
let svgAfter = 0;

for (const svgFile of svgCandidates) {
  const source = fs.readFileSync(svgFile, "utf8");
  if (!source.includes("data:image/")) continue;
  let changed = false;
  let replaced = 0;
  const pieces = [];
  let last = 0;
  for (const match of source.matchAll(DATA_URI)) {
    const [whole, fmt, rawB64] = match;
    const b64 = rawB64.replace(/\s+/g, "");
    const buf = Buffer.from(b64, "base64");
    if (buf.length < EMBED_MIN_BYTES) continue;
    let out;
    try {
      const meta = await sharp(buf).metadata();
      out = await sharp(buf)
        .resize({ width: Math.min(meta.width ?? maxWidth, maxWidth), withoutEnlargement: true })
        .webp({ quality, effort: 6 })
        .toBuffer();
    } catch {
      continue;
    }
    if (out.length >= (buf.length * EMBED_MIN_RATIO)) continue;
    const newB64 = out.toString("base64");
    pieces.push(source.slice(last, match.index), `data:image/webp;base64,${newB64}`);
    last = match.index + whole.length;
    changed = true;
    replaced++;
    svgBefore += buf.length;
    svgAfter += out.length;
    console.log(
      `SVG内嵌  ${path.relative(root, svgFile)}  ${fmt} ${(buf.length / 1024).toFixed(0)} KB → webp ${(out.length / 1024).toFixed(0)} KB (${(100 - (out.length / buf.length) * 100).toFixed(0)}%)`,
    );
  }
  if (!changed) continue;
  pieces.push(source.slice(last));
  const next = pieces.join("");
  svgDone++;
  if (!dryRun) fs.writeFileSync(svgFile, next);
}

console.log(
  `\n${dryRun ? "[dry-run] " : ""}位图：完成 ${done} 个，跳过 ${skipped} 个；` +
    `合计 ${(before / 1024 / 1024).toFixed(1)} MB → ${(after / 1024 / 1024).toFixed(1)} MB` +
    (done ? `，减少 ${(100 - (after / before) * 100).toFixed(0)}%` : ""),
);
console.log(
  `SVG 内嵌位图：处理 ${svgDone} 个 SVG，合计 ${(svgBefore / 1024 / 1024).toFixed(1)} MB → ${(svgAfter / 1024 / 1024).toFixed(1)} MB`,
);
