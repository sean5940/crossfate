/**
 * 설날이 하루 갈리는 까닭을 보이는 그림이다. 두 도시의 날짜를 자정에서 자르고 합삭의 순간을 세로줄 하나로 긋는다.
 * 줄이 왼쪽 도시의 자정 앞에 떨어지고 다른 도시의 자정 뒤에 떨어지는 것이 한눈에 보인다.
 */
import type { JSX } from "react";

import { KR_BODY, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import type { AbroadYearView } from "@/server/birth-year/abroad-view";

import { AFTER, anchored, BEFORE } from "./SignRibbon";

/** 글을 칸 왼쪽에 붙인다. 가운데 두면 세로줄이 글자를 지난다. */
const CELL = `${KR_BODY} flex min-w-0 items-center px-3 font-bold whitespace-nowrap`;

export function MoonFigure({
  figure,
  moon,
  caption,
  uxKey,
}: {
  figure: AbroadYearView["why"]["figure"];
  /** 세로줄의 이름이다. */
  moon: string;
  caption: string;
  uxKey: string;
}): JSX.Element {
  return (
    <figure data-ux-key={uxKey} className="m-0">
      {/* 그림의 뜻은 앞 문단과 아래 글이 다 말한다. */}
      <div aria-hidden="true" className="relative">
        <span
          className={`${KR_CAPTION} absolute top-0 bg-(--kr-text) px-2 py-0.5 font-bold whitespace-nowrap text-(--kr-bg)`}
          style={anchored(figure.moonAt)}
        >
          {moon}
        </span>
        <span
          data-new-moon=""
          className="absolute inset-y-0 z-10 w-[3px] -translate-x-full bg-(--kr-text)"
          style={{ left: `${figure.moonAt}%` }}
        />
        <div className="grid gap-4 pt-9">
          {figure.cities.map(({ name, midnightAt, before, after, clock }) => (
            <div key={name}>
              <p className={`${KR_LABEL} mb-1.5 flex justify-between gap-4`}>
                <span>{name}</span>
                <span className="font-bold tabular-nums">{clock}</span>
              </p>
              <div className="flex h-14 border-2 border-(--kr-text)">
                <span className={`${CELL} ${BEFORE} shrink-0 border-r-2 border-(--kr-text)`} style={{ width: `${midnightAt}%` }}>
                  {before}
                </span>
                <span className={`${CELL} ${AFTER} flex-1`}>{after}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <figcaption className={`${KR_LABEL} mt-3 max-w-[640px]`}>{caption}</figcaption>
    </figure>
  );
}
