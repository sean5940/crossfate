"use client";

/**
 * 결과 본문 안에서 특징 문장마다 맞다·아니다를 묻는 반응 항목 묶음이다.
 * 제목 아래에 항목을 차례로 그린다. 결과 페이지에 끼우는 일은 이 컴포넌트가 맡지 않는다.
 */
import type { JSX } from "react";

import { resultUxKey } from "@/components/result-layout/ux-key";
import type { ReactionValue } from "@/server/reactions/reaction-store";

import { ReactionItem } from "./ReactionItem";
import type { ReactionMessages } from "./messages";

export interface ReactionListProps {
  resultId: string;
  items: readonly { itemKey: string; text: string }[];
  saved: Readonly<Record<string, ReactionValue>>;
  messages: ReactionMessages;
  endpoint?: string;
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
