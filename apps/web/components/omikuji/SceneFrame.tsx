"use client";

import { useState, type JSX, type ReactNode } from "react";

const FRAME_KEY = "ux.crossfate_s3_design_md.02.scene_frame";

/** 장면 칸의 폭·높이(px)다. 좁은 화면과 넓은 화면이 다르다. */
export const SCENE_CANVAS_SIZE = { narrow: [294, 330], wide: [464, 476] } as const;

/**
 * 산통 장면을 감싸는 조각보 묶음이다(ADR-0078 6절, brief 「산통 장면 조각」).
 * 가운데 칸이 장면이고 양옆에 크기가 다른 조각을 둘씩 둔다. 칸 아래 32% 는 산통이 서는 바닥 조각이다. 산통 그림의 밑이 칸 높이의 73% 에 있어 바닥이 그보다 위에서 시작해야 떠 보이지 않는다.
 * 가운데 칸 요소를 `children` 에 넘긴다. 첫 렌더에서는 아직 붙기 전이라 null 이다.
 */
export function SceneFrame({
  uxKey = FRAME_KEY,
  children,
}: {
  uxKey?: "ux.crossfate_s3_design_md.02.scene_frame";
  children: (host: HTMLElement | null) => ReactNode;
}): JSX.Element {
  const [host, setHost] = useState<HTMLElement | null>(null);
  return (
    <div
      data-ux-key={uxKey}
      className="mx-auto grid w-full max-w-89.5 grid-cols-[minmax(0,1fr)_minmax(0,294px)_minmax(0,1fr)] gap-[2px] overflow-hidden bg-(--kr-seam-line) p-[2px] min-[1100px]:max-w-140 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,464px)_minmax(0,1fr)]"
    >
      <div aria-hidden="true" className="grid grid-rows-[3fr_2fr] gap-[2px]">
        <span data-scene-side="" className="bg-(--kr-yeonjjok) dark:bg-(--kr-jjok-night)" />
        <span data-scene-side="" className="bg-(--kr-yeonchija) dark:bg-(--kr-ssuk-night)" />
      </div>
      <div ref={setHost} className="relative h-[330px] min-w-0 bg-(--kr-saemosi) min-[1100px]:h-[476px] dark:bg-(--kr-mosi-muted)">
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[32%] border-t-2 border-(--kr-seam-line) bg-(--kr-changho)" />
        {children(host)}
      </div>
      <div aria-hidden="true" className="grid grid-rows-[1fr_2fr] gap-[2px]">
        <span data-scene-side="" className="bg-(--kr-yeonssuk) dark:bg-(--kr-ssuk-night)" />
        <span data-scene-side="" className="bg-(--kr-chija-mid) dark:bg-(--kr-jjok-night)" />
      </div>
    </div>
  );
}
