/**
 * 궁합 유료 항목(점수·카드·조언)을 그리는 컴포넌트다 (ADR-0001 6절 `MatchPaidItemsView`).
 *
 * 훅이 없는 표시 컴포넌트라 서버와 클라이언트 어디서든 쓴다. 화면은 항상 궁합(`"02"`)이다.
 * 방금 연 화면(`OpenStepReport`)과 다시 방문한 화면(`ReportArea`)이 같은 모양을 내도록 두 곳이 이 컴포넌트를 함께 쓴다.
 * 간격과 색은 기존 궁합 화면(`MatchPanels`·`MatchCard`)의 클래스를 빌렸다. 새 색이나 토큰은 만들지 않았다.
 * 점수 문구는 이름표 틀의 `{score}` 자리에 점수를 끼운 한 문자열이라 `match_score` 요소 하나에 담는다.
 * 조언은 `\n` 으로 이은 한 문자열이라 `<p>` 하나에 `whitespace-pre-line` 으로 줄바꿈만 보인다.
 */

import type { JSX } from "react";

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
    <section className="mt-12" {...keyAttr("match_paid_items")}>
      <p className="font-display text-3xl font-bold text-[var(--color-gold)]" {...keyAttr("match_score")}>
        {labels.score.replace("{score}", String(items.score))}
      </p>
      <div className="mt-5 space-y-3">
        {items.cards.map((card, index) => (
          <article
            key={index}
            className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5"
            {...keyAttr("match_card")}
          >
            <p className="text-[11px] text-[var(--color-gold)]/70" {...keyAttr("match_card_label")}>
              {labels[card.kind]}
            </p>
            <p className="mt-2 text-[16px] leading-relaxed font-semibold break-keep text-[var(--color-gold-soft)]" {...keyAttr("match_card_text")}>
              {card.text}
            </p>
          </article>
        ))}
      </div>
      <h2 className="mt-8 font-display text-2xl font-bold" {...keyAttr("match_advice_heading")}>
        {labels.adviceHeading}
      </h2>
      <p className="mt-3 text-[14px] leading-relaxed whitespace-pre-line break-keep" {...keyAttr("match_advice")}>
        {items.advice}
      </p>
    </section>
  );
}
