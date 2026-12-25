/**
 * 모두의 소원줄 아래에 보이는 「내가 건 소원지」 다. 내 줄에 걸었던 것까지 이 브라우저에 남은 것을 나중 것부터 보인다.
 * 서버를 보지 않으므로 줄을 불러오지 못해도 그대로 있다. 장수가 늘어도 높이가 같게 옆으로 넘긴다.
 */
import type { JSX } from "react";

import { KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { wishPaper } from "@/lib/bell/wish";
import type { HungPaper } from "@/lib/bell/wish-paper";

import { WishWords } from "./WishWords";
import { dayText } from "./day-text";

export function MyPapers({
  title,
  papers,
  wishes,
  rows,
  locale,
}: {
  title: string;
  papers: readonly HungPaper[];
  wishes: readonly string[];
  rows: readonly (readonly string[])[] | undefined;
  locale: string;
}): JSX.Element | null {
  if (papers.length === 0) return null;
  return (
    <div className="mx-auto mt-8 max-w-[600px]">
      <h3 id="my-papers" className={`${KR_LABEL} px-5 text-(--kr-text-muted)`}>
        {title}
      </h3>
      {/* 옆으로 넘기는 칸이라 자판으로도 넘길 수 있게 초점을 받는다. */}
      <ul tabIndex={0} aria-labelledby="my-papers" className="mt-2 flex gap-2 overflow-x-auto px-5 pb-2">
        {papers.map(({ wish, day, own }, i) => (
          <li
            key={papers.length - i}
            className="flex w-[136px] shrink-0 flex-col justify-between gap-3 p-3 text-(--kr-ottchil)"
            style={{ backgroundColor: `var(--${wishPaper(wish)})` }}
          >
            <span className="font-[family-name:var(--kr-font-serif)] text-[15px] leading-[22px] font-bold text-balance">
              <WishWords text={wishes[wish - 1] ?? ""} row={rows?.[wish - 1]} own={own} />
            </span>
            <span className={KR_CAPTION}>{dayText(locale, day)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
