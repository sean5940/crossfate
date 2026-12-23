"use client";

/**
 * 결과 본문 안에서 특징 문장마다 맞다·아니다를 묻는 반응 항목 묶음이다.
 * 제목 아래에 항목을 차례로 그린다. 결과 페이지에 끼우는 일은 이 컴포넌트가 맡지 않는다.
 */
import type { JSX, ReactNode } from "react";

import { KR_BRAND } from "@/components/newyear/kr-ui";
import { SEAM_EDGE_CLASS } from "@/components/result-layout/seam-edge";
import { resultUxKey } from "@/components/result-layout/ux-key";
import { patchClass } from "@/components/ui/Patch";
import type { ReactionValue } from "@/server/reactions/reaction-store";
import type { SubtypeCode } from "@/server/result-view/subtypes";
import type { TraitAxis } from "@/server/result-view/timing-item";

import { ReactionItem } from "./ReactionItem";
import type { ReactionMessages } from "./messages";

// ADR-0027 은 `axis`·`timingItem` 을 필수로 두지만 앞 에픽 인수 시험이 두 칸 없이 그려서 선택 칸으로 둔다.
// `timingItem` 은 성격 특징 항목 뒤에 시기 항목으로 그린다. `afterTiming` 은 시기 항목 다음에 섹션의 마지막 자식으로 그린다.
// `axis` 는 항목에 넘겨 저장 뒤 `trait_feedback` 에 싣는다. 없으면 그 항목은 이벤트를 보내지 않는다.
// `variant` 는 세부형 문장 항목의 세부형 코드다. 있으면 `trait_feedback` 의 `variant` 로 함께 싣는다(ADR-0039 6절).
export interface ReactionListItem {
  itemKey: string;
  text: string;
  axis?: TraitAxis;
  variant?: SubtypeCode;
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
  // 항목을 따로 감싸지 않고 섹션 직계 자식으로 둬야 `afterTiming` 이 섹션의 마지막 자식이 된다.
  // 섹션이 조각 한 장이고 항목은 그 안에서 솔기 선으로만 나눈다.
  return (
    <section
      data-ui="patch"
      className={`${patchClass("kr-saemosi")} ${SEAM_EDGE_CLASS} flex! flex-col`}
      data-ux-key={resultUxKey("03", "reaction_list")}
    >
      <h2 className={`${KR_BRAND} mb-4 break-keep`} data-ux-key={resultUxKey("03", "reaction_heading")}>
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
          axis={item.axis}
          subtypeCode={item.variant}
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
          axis={props.timingItem.axis}
        />
      )}
      {props.afterTiming}
    </section>
  );
}
