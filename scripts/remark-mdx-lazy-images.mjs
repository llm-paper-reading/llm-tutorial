/**
 * remark 插件：给 MDX 正文里手写的 <img> 补上 loading="lazy" 与 decoding="async"。
 *
 * 为什么不用 mdx-components 映射 `img`：MDX 里直接写的 JSX 标签（<img>、<figure>）
 * 不会走 components 映射，只有 Markdown 语法生成的节点才会。React 19 又会为初始渲染里
 * 非 lazy 的 <img> 输出 `<link rel="preload" as="image">`，结果整页所有大图都会在首屏
 * 被并发预加载。在编译期统一补属性可以覆盖全部手写 <img>；已有显式属性时不覆盖。
 */
export default function remarkMdxLazyImages() {
  return (tree) => walk(tree);
}

function walk(node) {
  if (!node || typeof node !== "object") return;
  const isImg =
    (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") && node.name === "img";
  if (isImg) {
    const attrs = node.attributes ?? (node.attributes = []);
    const has = (name) => attrs.some((a) => a.type === "mdxJsxAttribute" && a.name === name);
    if (!has("loading")) {
      attrs.push({ type: "mdxJsxAttribute", name: "loading", value: "lazy" });
    }
    if (!has("decoding")) {
      attrs.push({ type: "mdxJsxAttribute", name: "decoding", value: "async" });
    }
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) walk(child);
  }
}
