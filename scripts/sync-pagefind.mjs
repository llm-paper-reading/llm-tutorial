import { cpSync, existsSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, "out", "pagefind");
const target = path.join(root, "public", "pagefind");

if (!existsSync(path.join(source, "pagefind-entry.json"))) {
  console.log(
    "[search] 未找到 out/pagefind，dev 下搜索暂不可用；先运行 npm run build 再重启 dev server。",
  );
  process.exit(0);
}

rmSync(target, { recursive: true, force: true });
cpSync(source, target, { recursive: true });
console.log("[search] 已把构建期 Pagefind 索引同步到 public/pagefind（仅用于 dev）。");
