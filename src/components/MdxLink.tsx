import Link from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";

type MdxLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  children?: ReactNode;
};

/**
 * MDX 正文里的链接。
 *
 * 站内绝对路径（`/papers/...`、`/tutorials/...`）交给 next/link：
 *  - 自动补上部署子路径 basePath（GitHub Pages 在 /llm-tutorial 下），
 *    避免正文链接在线上 404；
 *  - 使用客户端软导航，不再整页刷新；
 *  - prefetch={false}：正文里站内链接可能很多，避免一次预取大量页面。
 *
 * 外链、协议链接、纯锚点（`#section`）保持原生 <a> 行为。
 */
export default function MdxLink({ href = "", children, ...props }: MdxLinkProps) {
  const isInternal = href.startsWith("/") && !href.startsWith("//");

  if (!isInternal) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} prefetch={false} {...props}>
      {children}
    </Link>
  );
}
