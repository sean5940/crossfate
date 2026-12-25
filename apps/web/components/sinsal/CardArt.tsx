import type { JSX } from "react";

import { cardArtPath, type CardSlug } from "@/lib/sinsal/cards";

/** 자개 패 한 장이다. 이름은 곁의 글이 맡아서 그림은 읽어 주지 않는다. 칸 크기는 부르는 쪽이 정한다. */
export function CardArt({ slug, sizes, eager = false, className = "" }: { slug: CardSlug; sizes: string; eager?: boolean; className?: string }): JSX.Element {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- 크기별 사본을 미리 만들어 둔 정적 그림이라 이미지 최적화를 쓰지 않는다
    <img
      src={cardArtPath(slug, 240)}
      srcSet={`${cardArtPath(slug, 240)} 240w, ${cardArtPath(slug, 480)} 480w`}
      sizes={sizes}
      width={240}
      height={320}
      alt=""
      decoding="async"
      loading={eager ? "eager" : "lazy"}
      className={`block aspect-[3/4] w-full ${className}`}
    />
  );
}
