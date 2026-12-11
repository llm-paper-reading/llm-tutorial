"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";

type Preview = {
  src: string;
  alt: string;
  caption?: string;
  source?: string;
};

type Point = { x: number; y: number };

const MIN_SCALE = 1;
const MAX_SCALE = 8;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

// 正文图片灯箱：在布局层统一接管 `article figure img` 的点击，
// 用事件委托 + DOM 聚焦标记，避免逐个改动 MDX 里的手写 <img>。
// 点击后弹出深色遮罩、按视口放大展示，并带上所在 figure 的图注与来源。
// 缩放：滚轮 / 触控板双指 / 触摸双指，锚定指针位置；放大后可拖拽平移；
// 双击在「适应窗口 ↔ 2.5×」之间切换；顶部工具条提供 - / 百分比 / +。
// 关闭：点击遮罩 / Esc / 右上角 ×；打开时锁定页面滚动。
export default function ImageLightbox() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });
  const [grabbing, setGrabbing] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);
  // 供原生 wheel 监听与指针事件读取最新缩放值，避免闭包捕获旧 state。
  const zoomRef = useRef({ scale: 1, offset: { x: 0, y: 0 } });
  const pointers = useRef(new Map<number, Point>());
  const pinchRef = useRef<{ dist: number; mid: Point } | null>(null);
  const dragRef = useRef<Point | null>(null);
  const draggedRef = useRef(false);

  // 只在客户端挂载后才允许渲染 Portal，避免 SSR 期间访问 document。
  useEffect(() => setMounted(true), []);

  // 给正文图片补上键盘可聚焦与鼠标提示；layout 不随导航重挂，
  // 所以按 pathname 变化重新标注新页面里的图片。
  useEffect(() => {
    document.querySelectorAll<HTMLImageElement>("article figure img").forEach((img) => {
      if (img.dataset.zoomable === "true") return;
      img.dataset.zoomable = "true";
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute("title", "点击查看大图");
      if (!img.getAttribute("aria-label")) {
        const alt = img.getAttribute("alt")?.trim();
        img.setAttribute("aria-label", alt ? `查看大图：${alt}` : "查看大图");
      }
    });
  }, [pathname]);

  const resetZoom = () => {
    zoomRef.current = { scale: 1, offset: { x: 0, y: 0 } };
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  // 把偏移限制在允许范围内：图片比舞台小则居中，放大后可平移到边缘。
  const constrainOffset = (next: Point, nextScale: number): Point => {
    if (nextScale <= 1) return { x: 0, y: 0 };
    const stage = stageRef.current;
    const image = imageRef.current;
    if (!stage || !image) return next;
    const maxX = Math.max(0, (image.offsetWidth * nextScale - stage.clientWidth) / 2);
    const maxY = Math.max(0, (image.offsetHeight * nextScale - stage.clientHeight) / 2);
    return { x: clamp(next.x, -maxX, maxX), y: clamp(next.y, -maxY, maxY) };
  };

  const commitZoom = (nextScale: number, nextOffset: Point) => {
    const constrained = constrainOffset(nextOffset, nextScale);
    zoomRef.current = { scale: nextScale, offset: constrained };
    setScale(nextScale);
    setOffset(constrained);
  };

  // anchor 为相对舞台中心的坐标；传入时让该点在缩放前后保持在指针下。
  const applyZoom = (targetScale: number, anchor?: Point) => {
    const current = zoomRef.current;
    const nextScale = clamp(targetScale, MIN_SCALE, MAX_SCALE);
    if (nextScale === current.scale) return;
    const ratio = nextScale / current.scale;
    const nextOffset =
      nextScale === 1
        ? { x: 0, y: 0 }
        : anchor
          ? {
              x: anchor.x - ratio * (anchor.x - current.offset.x),
              y: anchor.y - ratio * (anchor.y - current.offset.y),
            }
          : { x: current.offset.x * ratio, y: current.offset.y * ratio };
    commitZoom(nextScale, nextOffset);
  };

  const toStageCoords = (clientX: number, clientY: number): Point => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: clientX - (rect.left + rect.width / 2),
      y: clientY - (rect.top + rect.height / 2),
    };
  };

  // 事件委托：点击或键盘 Enter/Space 打开灯箱。
  useEffect(() => {
    const openFromImage = (img: HTMLImageElement) => {
      if (img.closest("a")) return; // 图片包在链接里时保留链接行为
      const figure = img.closest("figure");
      const alt = img.getAttribute("alt")?.trim() ?? "";
      const caption = figure?.querySelector(".figure-caption-main")?.textContent?.trim();
      const source = figure?.querySelector(".figure-caption-source")?.textContent?.trim();

      lastFocused.current = document.activeElement as HTMLElement | null;
      resetZoom();
      setPreview({
        src: img.currentSrc || img.getAttribute("src") || "",
        alt,
        caption: caption || alt || undefined,
        source: source || undefined,
      });
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      const img = (event.target as Element | null)?.closest?.("article figure img");
      if (!(img instanceof HTMLImageElement)) return;
      event.preventDefault();
      openFromImage(img);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const target = event.target;
      if (!(target instanceof HTMLImageElement)) return;
      if (!target.matches("article figure img")) return;
      event.preventDefault();
      openFromImage(target);
    };

    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKeyDown);
    };
    // resetZoom 只读写 ref 和 setState，依赖稳定。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 打开时锁定滚动、接管 Esc/Tab 与缩放快捷键，关闭后把焦点还给触发元素。
  useEffect(() => {
    if (!preview) return;

    const html = document.documentElement;
    const previousHtmlOverflow = html.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setPreview(null);
      }
      if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        applyZoom(zoomRef.current.scale * 1.25);
      }
      if (event.key === "-") {
        event.preventDefault();
        applyZoom(zoomRef.current.scale / 1.25);
      }
      if (event.key === "0") {
        event.preventDefault();
        resetZoom();
      }
      // Tab 在弹层内循环：关闭按钮与缩放工具条。
      if (event.key === "Tab") {
        const focusables = Array.from(
          dialogRef.current?.querySelectorAll<HTMLElement>("button:not([disabled])") ?? [],
        );
        if (focusables.length === 0) return;
        event.preventDefault();
        const index = focusables.indexOf(document.activeElement as HTMLElement);
        const delta = event.shiftKey ? -1 : 1;
        const next = focusables[(index + delta + focusables.length) % focusables.length];
        next?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      html.style.overflow = previousHtmlOverflow;
      document.body.style.overflow = previousBodyOverflow;
      lastFocused.current?.focus?.();
    };
    // applyZoom/resetZoom 走 zoomRef，创建时的闭包即可正确处理缩放。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview]);

  // 滚轮缩放：原生监听并 passive: false，才能 preventDefault 阻止页面滚动。
  useEffect(() => {
    if (!preview) return;
    const stage = stageRef.current;
    if (!stage) return;

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const factor = Math.exp(-event.deltaY * 0.002);
      applyZoom(zoomRef.current.scale * factor, toStageCoords(event.clientX, event.clientY));
    };

    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    draggedRef.current = false;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    try {
      stageRef.current?.setPointerCapture(event.pointerId);
    } catch {
      // 合成 PointerEvent 或指针已释放时可能失败，不影响后续平移逻辑。
    }

    if (pointers.current.size === 1 && zoomRef.current.scale > 1) {
      dragRef.current = { x: event.clientX, y: event.clientY };
      setGrabbing(true);
    }
    if (pointers.current.size === 2) {
      const [a, b] = Array.from(pointers.current.values());
      pinchRef.current = {
        dist: Math.hypot(a.x - b.x, a.y - b.y),
        mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      };
      dragRef.current = null;
      setGrabbing(false);
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.current.size >= 2 && pinchRef.current) {
      const [a, b] = Array.from(pointers.current.values());
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const previous = pinchRef.current;
      if (previous.dist > 0) {
        applyZoom(zoomRef.current.scale * (dist / previous.dist), toStageCoords(previous.mid.x, previous.mid.y));
        // 双指整体移动时同步平移，让内容跟随手指。
        const dx = mid.x - previous.mid.x;
        const dy = mid.y - previous.mid.y;
        if (dx !== 0 || dy !== 0) {
          commitZoom(zoomRef.current.scale, {
            x: zoomRef.current.offset.x + dx,
            y: zoomRef.current.offset.y + dy,
          });
          draggedRef.current = true;
        }
      }
      pinchRef.current = { dist, mid };
      return;
    }

    if (dragRef.current) {
      const dx = event.clientX - dragRef.current.x;
      const dy = event.clientY - dragRef.current.y;
      dragRef.current = { x: event.clientX, y: event.clientY };
      if (Math.abs(dx) + Math.abs(dy) > 2) draggedRef.current = true;
      commitZoom(zoomRef.current.scale, {
        x: zoomRef.current.offset.x + dx,
        y: zoomRef.current.offset.y + dy,
      });
    }
  };

  const handlePointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinchRef.current = null;
    if (pointers.current.size === 0) {
      dragRef.current = null;
      setGrabbing(false);
    } else if (pointers.current.size === 1 && zoomRef.current.scale > 1) {
      const [point] = Array.from(pointers.current.values());
      dragRef.current = { x: point.x, y: point.y };
    }
  };

  const handleDoubleClick = (event: ReactMouseEvent<HTMLImageElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (zoomRef.current.scale > 1.01) {
      resetZoom();
    } else {
      applyZoom(2.5, toStageCoords(event.clientX, event.clientY));
    }
  };

  // 拖拽结束后的 click 不应被当成「点空白关闭」。
  const handleStageClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (draggedRef.current) {
      draggedRef.current = false;
      event.stopPropagation();
    }
  };

  if (!mounted || !preview) return null;

  return createPortal(
    <div
      ref={dialogRef}
      className="fixed inset-0 z-[100] flex animate-[lightbox-fade-in_150ms_ease-out] flex-col items-center justify-center gap-4 bg-black/85 p-4 backdrop-blur-sm sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="图片预览"
      onClick={() => setPreview(null)}
    >
      <button
        ref={closeRef}
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          setPreview(null);
        }}
        aria-label="关闭图片预览"
        className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>

      {/* 缩放工具条 */}
      <div
        className="absolute left-1/2 top-4 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full bg-black/50 px-2 py-1.5 text-white backdrop-blur"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => applyZoom(zoomRef.current.scale / 1.25)}
          disabled={scale <= MIN_SCALE}
          aria-label="缩小"
          title="缩小（-）"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-lg leading-none transition hover:bg-white/15 disabled:opacity-35 disabled:hover:bg-transparent"
        >
          −
        </button>
        <button
          type="button"
          onClick={resetZoom}
          aria-label="恢复适应窗口大小"
          title="恢复适应窗口大小（0）"
          className="min-w-14 rounded-full px-2 py-1 text-xs tabular-nums transition hover:bg-white/15"
        >
          {scale === 1 ? "适应" : `${scale.toFixed(1)}×`}
        </button>
        <button
          type="button"
          onClick={() => applyZoom(zoomRef.current.scale * 1.25)}
          disabled={scale >= MAX_SCALE}
          aria-label="放大"
          title="放大（+）"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-lg leading-none transition hover:bg-white/15 disabled:opacity-35 disabled:hover:bg-transparent"
        >
          +
        </button>
      </div>

      {/* 图片舞台：滚轮/双指缩放、拖拽平移；overflow-hidden 裁掉放大后超出舞台的部分。 */}
      <div
        ref={stageRef}
        className="relative flex min-h-0 w-full flex-1 touch-none items-center justify-center overflow-hidden"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onClick={handleStageClick}
      >
        <img
          ref={imageRef}
          src={preview.src}
          alt={preview.alt}
          draggable={false}
          onDragStart={(event) => event.preventDefault()}
          onDoubleClick={handleDoubleClick}
          onClick={(event) => event.stopPropagation()}
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
            transition: grabbing ? "none" : "transform 160ms ease-out",
          }}
          className={`max-h-full max-w-full select-none rounded-lg object-contain shadow-2xl ${
            scale > 1
              ? grabbing
                ? "cursor-grabbing"
                : "cursor-grab"
              : "cursor-zoom-in"
          }`}
        />
      </div>

      {/* 图注与来源阻止冒泡：点它们不关闭。 */}
      <div
        onClick={(event) => event.stopPropagation()}
        className="max-w-3xl px-2 text-center"
      >
        {preview.caption ? (
          <p className="text-sm leading-6 text-zinc-200">{preview.caption}</p>
        ) : null}
        {preview.source ? (
          <p className="mt-1 text-xs leading-5 text-zinc-400">{preview.source}</p>
        ) : null}
        <p className="mt-2 text-[11px] leading-4 text-zinc-500">
          滚轮 / 双指缩放 · 拖拽平移 · 双击放大 · Esc 关闭
        </p>
      </div>
    </div>,
    document.body,
  );
}
