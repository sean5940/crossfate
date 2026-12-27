import type { JSX } from "react";

import { KR_CAPTION } from "@/components/newyear/kr-ui";

import { HeadText } from "./HeldText";

/** 넓은 폭에서는 왼쪽에 입력과 판, 오른쪽에 글을 둔다. */
export const DESK_COLUMNS =
  "grid grid-cols-[minmax(0,1fr)] gap-y-5 min-[1100px]:grid-cols-[minmax(0,456px)_minmax(0,1fr)] min-[1100px]:items-start min-[1100px]:gap-x-8";

/** 판의 마지막 줄 옆에 놓는 글이다. `swap` 이면 누르면 차례가 바뀐다는 화살표를 점수 옆에 단다. 점수가 없는 쪽은 자리가 남아 세 줄까지 둔다. */
export function SideText({ name, percent, swap = false }: { name: string; percent?: number; swap?: boolean }): JSX.Element {
  return (
    <span className={`${KR_CAPTION} flex h-full flex-col items-center justify-center px-1 text-center leading-[17px]!`}>
      <span className={`${percent === undefined ? "line-clamp-3" : "line-clamp-2"} shrink-0`}><HeadText text={name} /></span>
      {percent === undefined ? null : (
        <span className="flex shrink-0 items-center gap-1 text-[15px] font-bold tabular-nums">
          {swap ? (
            <svg viewBox="0 0 20 12" width={17} height={10} aria-hidden="true" focusable="false" className="fill-none stroke-(--kr-text)">
              <path d="M2 3.5H17M14 .8L17 3.5L14 6.2M18 8.5H3M6 5.8L3 8.5L6 11.2" strokeWidth={1.4} />
            </svg>
          ) : null}
          {percent}%
        </span>
      )}
    </span>
  );
}

/** 판 바로 아래에 두는 첫 두 칸의 셈이다. */
export function SumBelow({ text }: { text: string }): JSX.Element {
  return <p className={`${KR_CAPTION} mt-2 tabular-nums`}>{text}</p>;
}
