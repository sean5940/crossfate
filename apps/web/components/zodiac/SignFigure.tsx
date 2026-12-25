/** 이름 글 곁에 놓는 띠 인형이다. 이름은 곁의 글이 말해 대체 글을 비운다. 어두운 판에서는 옻칠 바탕에 묻히지 않게 모시 천을 깐다. */
import type { JSX } from "react";

import { kitAssetOfBranch, kitImageSrc, type KitSize } from "@/server/newyear/kit-names";

/** 어두운 판의 조각 위에 바로 놓을 때 쓰는 천이다. */
export const FIGURE_CLOTH = "dark:bg-(--kr-mosi-muted)";

export function SignFigure({ branch, box, size = 160, eager = false, className = "" }: { branch: number; box: number; size?: KitSize; eager?: boolean; className?: string }): JSX.Element {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- 크기별 사본을 미리 만들어 둔 정적 그림이라 이미지 최적화를 쓰지 않는다
    <img
      src={kitImageSrc(kitAssetOfBranch(branch), size)}
      width={box}
      height={box}
      alt=""
      decoding="async"
      loading={eager ? "eager" : "lazy"}
      className={`shrink-0 object-contain ${className}`}
    />
  );
}
