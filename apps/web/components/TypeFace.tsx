import type { JSX } from "react";

import { typeFaceSrc } from "@/lib/design/type-face";

/** 놓는 크기(px)마다의 모양이다. 나란한 그림은 솔기 굵기만큼 겹쳐 솔기 한 줄을 함께 쓴다. */
const LOOK = {
  80: { place: "not-first:-ml-0.5", face: "size-20 border-2" },
  48: { place: "not-first:-ml-px", face: "size-12 border" },
  32: { place: "not-first:-ml-px", face: "size-8 border" },
} as const;

/**
 * 그림을 받지 못하면 깨진 그림 표시를 덮고 대체 글의 색도 지워 솔기만 두른 빈 조각으로 보인다.
 * 브라우저는 `img` 의 `after` 를 그림이 없을 때만 그린다. 대체 글은 화면낭독기에 그대로 남는다.
 */
const EMPTY_PATCH =
  "relative overflow-hidden text-transparent after:absolute after:inset-0 after:bg-(--kr-yeonchija) dark:after:bg-(--kr-ottchil-raised)";

/**
 * 조각보의 한 조각처럼 놓는 작은 유형 그림이다. `alt` 를 주지 않으면 장식이다.
 * `picture` 로 감싸는 까닭은 React 다. 감싸지 않으면 `lazy` 가 아닌 그림마다 `<link rel="preload">` 를 문서 머리에 넣어 글꼴과 다툰다.
 */
export function TypeFace({ art, size, alt = "", lazy = false }: { art: string; size: keyof typeof LOOK; alt?: string; lazy?: boolean }): JSX.Element {
  const { place, face } = LOOK[size];
  return (
    <picture className={`block flex-none ${place}`}>
      <img
        src={typeFaceSrc(art)}
        alt={alt}
        width={size}
        height={size}
        loading={lazy ? "lazy" : undefined}
        className={`${face} border-(--kr-seam-line) ${EMPTY_PATCH}`}
      />
    </picture>
  );
}
