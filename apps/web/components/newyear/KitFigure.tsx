import { KIT_BOOK_ASSET, kitImageSrc, type KitAsset, type KitSize } from "@/server/newyear/kit-names";

/** 그림이 놓이는 자리의 역할이다. 바탕 색은 판마다 `--kr-surface-<역할>` 이 정한다. */
export type KitSurface = "head" | "ddi" | "book";

/**
 * 신년 그림 한 장의 자리다(ADR-0077 6절). 바깥 칸이 크기를 미리 잡아 그림이 늦어도 글이 밀리지 않는다.
 * `surface` 가 없으면 `asset` 으로 고른다. 머리 판은 `"head"` 를 직접 준다.
 */
export function KitFigure({
  asset,
  size,
  box,
  alt,
  eager = false,
  className,
  surface = asset === KIT_BOOK_ASSET ? "book" : "ddi",
}: {
  asset: KitAsset;
  size: KitSize;
  /** 그림 자리 한 변의 px 다. */
  box: number;
  alt: string;
  eager?: boolean;
  className?: string;
  surface?: KitSurface;
}) {
  if (process.env.NODE_ENV !== "production" && alt.trim() === "") {
    throw new Error(`KitFigure: ${asset} 의 대체 글이 비었다`);
  }
  return (
    <span
      className={["inline-block shrink-0", className].filter(Boolean).join(" ")}
      style={{ width: box, height: box, background: `var(--kr-surface-${surface})` }}
      data-kit-slot=""
      data-kit-surface={surface}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- 크기별 사본을 미리 만들어 둔 정적 그림이라 이미지 최적화를 쓰지 않는다 */}
      <img
        className="block h-full w-full object-contain"
        src={kitImageSrc(asset, size)}
        width={box}
        height={box}
        alt={alt}
        decoding="async"
        loading={eager ? "eager" : "lazy"}
        data-kit-asset={asset}
      />
    </span>
  );
}
