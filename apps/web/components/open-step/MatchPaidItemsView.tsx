/**
 * 궁합 유료 항목(점수·카드·조언)을 그리는 컴포넌트다 (ADR-0001 6절 `MatchPaidItemsView`).
 *
 * 훅이 없는 표시 컴포넌트라 서버와 클라이언트 어디서든 쓴다. 화면은 항상 궁합(`"02"`)이다.
 * 방금 연 화면(`OpenStepReport`)과 다시 방문한 화면(`ReportArea`)이 같은 모양을 내도록 두 곳이 이 컴포넌트를 함께 쓴다.
 * 조각 하나 안에서 카드끼리는 솔기 선으로 나눈다.
 * 점수 문구는 이름표 틀의 `{score}` 자리에 점수를 끼운 한 문자열이라 `match_score` 요소 하나에 담는다.
 * 조언은 `\n` 으로 이은 한 문자열이라 `<p>` 하나에 `whitespace-pre-line` 으로 줄바꿈만 보인다.
 */

import type { JSX } from "react";

import { ROW_CLASS } from "@/components/fortune-calendar/area-style";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE } from "@/components/newyear/kr-ui";
import { patchClass } from "@/components/ui/Patch";
import type { MatchPaidItems } from "@/server/open-step/report-content";

import type { MatchPaidItemsLabels } from "./messages";
import { UX_KEY_ATTR, uxKey, type OpenStepElement } from "./ux-key";

export interface MatchPaidItemsViewProps {
  items: MatchPaidItems;
  labels: MatchPaidItemsLabels;
}

const keyAttr = (element: OpenStepElement) => ({ [UX_KEY_ATTR]: uxKey("02", element) });

export function MatchPaidItemsView(props: MatchPaidItemsViewProps): JSX.Element {
  const { items, labels } = props;

  return (
    <section data-ui="patch" className={patchClass("kr-saemosi")} {...keyAttr("match_paid_items")}>
      <p className={KR_HEADLINE} {...keyAttr("match_score")}>
        {labels.score.replace("{score}", String(items.score))}
      </p>
      <div>
        {items.cards.map((item, index) => (
          <article key={index} className={ROW_CLASS} {...keyAttr("match_card")}>
            <p className={`${KR_CAPTION} text-(--kr-text-muted)`} {...keyAttr("match_card_label")}>
              {labels[item.kind]}
            </p>
            <p className={`${KR_BODY} mt-1 font-bold break-keep`} {...keyAttr("match_card_text")}>
              {item.text}
            </p>
          </article>
        ))}
      </div>
      <h2 className={`${KR_BRAND} mt-8`} {...keyAttr("match_advice_heading")}>
        {labels.adviceHeading}
      </h2>
      <p className={`${KR_BODY} mt-3 whitespace-pre-line break-keep`} {...keyAttr("match_advice")}>
        {items.advice}
      </p>
    </section>
  );
}
