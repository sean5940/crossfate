/** 세는 법과 차례를 바꾼 네 점수다. 지금 판의 점수에는 색만이 아니라 글로도 표시를 단다. */
import type { JSX } from "react";

import { matchNames, STROKE_WAYS } from "@crossfate/engines/name-match";

import { KR_BRAND, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import type { NameMatchDeskCopy } from "@/content/name-match";

import { HeadText } from "./HeldText";
import { nameKey } from "./keys";

export function WaysTable({
  copy,
  names,
  heads,
  now,
}: {
  copy: NameMatchDeskCopy["ways"];
  names: readonly [string, string];
  /** 두 칸의 머리글이다. 「김하늘 먼저」 */
  heads: readonly string[];
  /** 지금 판에서 먼저 놓인 이름의 차례다. 보기 표면 null 이다. */
  now: 0 | 1 | null;
}): JSX.Element {
  const [a, b] = names;
  return (
    <section aria-labelledby="name-ways">
      <h2 id="name-ways" className={KR_BRAND}>
        {copy.title}
      </h2>
      <table translate="no" data-ux-key={nameKey("ways")} className="mt-2 w-full table-fixed border-collapse text-center tabular-nums">
        <thead>
          <tr>
            <th scope="col" className={`${KR_CAPTION} w-[26%] border-b-2 border-(--kr-text) py-2 text-left font-bold`}>
              {copy.way}
            </th>
            {heads.map((head, at) => (
              <th key={at} scope="col" className={`${KR_CAPTION} border-b-2 border-(--kr-text) px-1 py-2 font-bold break-words`}>
                <HeadText text={head} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {STROKE_WAYS.map((way) => (
            <tr key={way}>
              <th scope="row" className={`${KR_LABEL} border-b border-(--kr-seam-line) py-2.5 text-left font-bold!`}>
                {copy[way]}
              </th>
              {([[a, b], [b, a]] as const).map(([first, second], at) => {
                const picked = way === "line" && at === now;
                return (
                  <td key={at} className={`border-b border-(--kr-seam-line) px-1 py-2.5 ${picked ? "bg-(--kr-yeonchija) dark:bg-(--kr-ssuk-night)" : ""}`}>
                    <span className={KR_BRAND}>{matchNames(first, second, way)}%</span>
                    {picked ? <span className={`${KR_CAPTION} block font-bold`}>{copy.now}</span> : null}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>{copy.note}</p>
    </section>
  );
}
