"use client";

/**
 * 결과 본문 안에서 특징 문장마다 맞다·아니다를 묻는 반응 항목 묶음이다.
 * 제목 아래에 항목을 차례로 그린다. 결과 페이지에 끼우는 일은 이 컴포넌트가 맡지 않는다.
 */
import type { JSX, ReactNode } from "react";

import { resultUxKey } from "@/components/result-layout/ux-key";
import type { ReactionValue } from "@/server/reactions/reaction-store";
import type { TraitAxis } from "@/server/result-view/timing-item";

import { ReactionItem } from "./ReactionItem";
import type { ReactionMessages } from "./messages";

// ADR-0027 은 `axis`·`timingItem` 을 필수로 두지만 앞 에픽 인수 시험이 두 칸 없이 그려서 선택 칸으로 둔다.
// `timingItem` 은 성격 특징 항목 뒤에 시기 항목으로 그리고 `afterTiming` 은 그 바로 뒤 마지막 자식으로 둔다. `axis` 는 아직 읽지 않는다.
export interface ReactionListItem {
  itemKey: string;
  text: string;
  axis?: TraitAxis;
}

export interface ReactionListProps {
  resultId: string;
  items: readonly ReactionListItem[];
  saved: Readonly<Record<string, ReactionValue>>;
  messages: ReactionMessages;
  endpoint?: string;
  timingItem?: ReactionListItem;
  afterTiming?: ReactNode;
}

export function ReactionList(props: ReactionListProps): JSX.Element {
  return (
    // 시기 항목과 그 뒤 진입은 묶음의 직계 자식이라야 진입이 묶음의 마지막 자식이 된다(ADR-0027 2.4).
    // 그래서 항목을 감싸는 상자 없이 제목 아래로 바로 늘어놓고 간격은 묶음의 세로 간격으로 준다.
    // 제목과 첫 항목 사이는 예전처럼 16px(간격 12px + 제목 아래 4px), 항목 사이와 시기 항목·진입 사이는 12px 다.
    <section className="mt-10 flex flex-col gap-3" data-ux-key={resultUxKey("03", "reaction_list")}>
      <h2 className="mb-1 font-display text-xl font-bold break-keep" data-ux-key={resultUxKey("03", "reaction_heading")}>
        {props.messages.heading}
      </h2>
      {props.items.map((item) => (
        <ReactionItem
          key={item.itemKey}
          resultId={props.resultId}
          itemKey={item.itemKey}
          text={item.text}
          saved={props.saved[item.itemKey] ?? null}
          messages={props.messages}
          endpoint={props.endpoint}
        />
      ))}
      {props.timingItem && (
        <ReactionItem
          key={props.timingItem.itemKey}
          variant="timing"
          resultId={props.resultId}
          itemKey={props.timingItem.itemKey}
          text={props.timingItem.text}
          saved={props.saved[props.timingItem.itemKey] ?? null}
          messages={props.messages}
          endpoint={props.endpoint}
        />
      )}
      {props.afterTiming}
    </section>
  );
}
