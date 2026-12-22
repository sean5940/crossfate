import type { KitAsset, KitSize } from "@/server/newyear/kit";

/** 그림이 놓이는 자리의 역할이다. */
export type KitSurface = "head" | "ddi" | "book";

/** 신년 그림 한 장의 자리다(ADR-0077 6절). `surface` 가 없으면 `asset` 으로 고른다. */
export function KitFigure(props: {
  asset: KitAsset;
  size: KitSize;
  box: number;
  alt: string;
  eager?: boolean;
  className?: string;
  surface?: KitSurface;
}) {
  void props;
  return <span />;
}
