"use client";

/** 신살 서른두 가지의 표다. 서버가 다 그려 보내고 답이 나오면 든 줄을 켠다. */
import { Fragment, type JSX } from "react";

import type { SinsalId } from "@crossfate/engines/sinsal";

import { KR_BRAND, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { GROUP_LABELS, SINSAL_KINDS, type SinsalGroup } from "@/content/sinsal/kinds";
import { CARD_ID, CARD_SLUGS, type CardSlug } from "@/lib/sinsal/cards";
import { cardLine, isHeld } from "@/lib/sinsal/explain";
import { sinsalPath } from "@/lib/sinsal/paths";
import { letterLine, signRow, TRIAD_NAMES } from "@/lib/sinsal/rule-table";

import { useSinsal } from "./SinsalProvider";

const CARD_OF = new Map<SinsalId, CardSlug>(CARD_SLUGS.map((slug) => [CARD_ID[slug], slug]));
const IDS = Object.keys(SINSAL_KINDS) as SinsalId[];
/** 「지지 신」 이 줄 끝에서 갈리면 다른 글자로 읽힌다. */
const keepTogether = (text: string): string => text.replace(/(천간|지지) 신/g, "$1\u00a0신");
const HEAD = `${KR_CAPTION} border-b-2 border-(--kr-text) px-1.5 py-2 text-left align-bottom font-bold`;
const CELL = `${KR_LABEL} px-1.5 pt-2.5 pb-2 text-left align-top`;

export function KindTable({ ux }: { ux: string }): JSX.Element {
  const { outcome } = useSinsal();
  const mineOf = (id: SinsalId): string | null => {
    if (outcome === null) return null;
    const result = outcome.reading.results[id];
    return isHeld(result) ? cardLine(result, outcome.chart.pillars) : null;
  };
  return (
    <div data-ux-key={`${ux}.kinds`} className="mt-6 grid max-w-[760px] gap-10">
      {(Object.keys(GROUP_LABELS) as SinsalGroup[]).map((group) => {
        const sign = group === "sign";
        return (
          <section key={group}>
            <h3 className={KR_BRAND}>{GROUP_LABELS[group].name}</h3>
            <p className={`${KR_LABEL} mt-1`}>{GROUP_LABELS[group].note}</p>
            <table className="mt-2 w-full border-collapse">
              <thead>
                <tr>
                  <th scope="col" className={HEAD}>
                    이름
                  </th>
                  {(sign ? TRIAD_NAMES : ["찾는 글자"]).map((name) => (
                    <th key={name} scope="col" className={HEAD}>
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {IDS.filter((id) => SINSAL_KINDS[id].group === group).map((id) => {
                  const { name, rule } = SINSAL_KINDS[id];
                  const slug = CARD_OF.get(id);
                  const mine = mineOf(id);
                  const lit = mine === null ? "" : "bg-(--kr-jagae) text-(--kr-ottchil)";
                  const hasLine = mine !== null || rule !== undefined;
                  return (
                    <Fragment key={id}>
                      <tr data-kind={id} data-mine={mine === null ? undefined : ""} className={`${lit} ${hasLine ? "" : "border-b border-(--kr-seam-line)"}`}>
                        <th scope="row" className={`${CELL} w-[30%] font-bold! min-[560px]:w-[24%]`}>
                          {slug === undefined ? (
                            name
                          ) : (
                            <Link href={sinsalPath(slug)} prefetch={false} data-ux-key={`${ux}.kind.${slug}`} className="-my-2.5 inline-flex min-h-11 items-center underline underline-offset-4">
                              {name}
                            </Link>
                          )}
                        </th>
                        {(sign ? signRow(id) : [letterLine(id)]).map((cell, index) => (
                          <td key={index} className={CELL}>
                            {keepTogether(cell)}
                          </td>
                        ))}
                      </tr>
                      {hasLine ? (
                        <tr className={`${lit} border-b border-(--kr-seam-line)`}>
                          <td colSpan={sign ? 5 : 2} className={`${KR_CAPTION} px-1.5 pb-2.5`}>
                            {mine === null ? null : <span className="mr-2 font-bold">내 사주: {mine}</span>}
                            {rule}
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </section>
        );
      })}
    </div>
  );
}
