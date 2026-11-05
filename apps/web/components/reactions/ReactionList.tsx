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

// ADR-0027 은 `axis`·`timingItem` 을 필수로 두지만 지금 호출부가 넘기지 않아 선택 칸으로 둔다.
// 아래 두 칸과 `axis` 는 아직 그리지 않는다. 시기 항목을 그리는 task 가 필수로 바꾸고 렌더를 더한다.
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
    <section className="mt-10" data-ux-key={resultUxKey("03", "reaction_list")}>
      <h2 className="font-display text-xl font-bold break-keep" data-ux-key={resultUxKey("03", "reaction_heading")}>
        {props.messages.heading}
      </h2>
      <div className="mt-4 space-y-3">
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
      </div>
    </section>
  );
}
