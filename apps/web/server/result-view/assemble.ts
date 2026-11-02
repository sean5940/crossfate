// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0016 6절).
import type { ResultLayoutMessages } from "@/components/result-layout/messages";
import type { ReactionValue } from "../reactions/reaction-store";
import type { ReactionItem } from "./reaction-items";
import type { ResultReading } from "./result-reading-source";

// 선택 골든(`selection-snapshot.ts`)이 성격 특징 구획을 이 이름으로 고정했다. 반응 항목 시험이
// 이 상수로 골든 구획을 찾으므로 두 이름을 같게 둔다(ADR-0016 6절 스텁 값 "personality" 에서 바꿈).
export const PERSONALITY_SECTION_ID = "personality_features";

export type FoldedSectionModel =
  | { id: string; title: string; kind: "sentences"; sentences: readonly string[] }
  | { id: string; title: string; kind: "custom" };

export interface ResultBodyModel {
  fortuneSummary: { title: string; lines: readonly string[]; birthTimeNotice: string | null };
  paidSaleOpen: boolean;
  typeBlock: ResultReading["typeBlock"];
  reactions: { items: readonly ReactionItem[]; saved: Readonly<Record<string, ReactionValue>> } | null;
  sections: readonly FoldedSectionModel[];
}

export function assembleResultBody(input: {
  reading: ResultReading;
  isCreator: boolean;
  saved: Readonly<Record<string, ReactionValue>>;
  messages: ResultLayoutMessages;
  paidSaleOpen: boolean;
}): ResultBodyModel {
  return {
    fortuneSummary: { title: "", lines: [], birthTimeNotice: null },
    paidSaleOpen: false,
    typeBlock: input.reading.typeBlock,
    reactions: null,
    sections: [],
  };
}
