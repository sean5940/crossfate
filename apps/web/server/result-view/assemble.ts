import type { ResultLayoutMessages } from "@/components/result-layout/messages";
import type { ReactionValue } from "../reactions/reaction-store";
import { pickFortuneSummary } from "./fortune-summary";
import { REACTION_ITEMS_MIN, pickReactionItems } from "./reaction-items";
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
  /** 유료 안내 자리를 렌더 트리에 둘지. 페이지가 판매 제안(`locale_closed` 면 자리 없음)과 구매 여부로 정한다(ADR-0012 2절·ADR-0021). */
  paidSlotShown: boolean;
  typeBlock: ResultReading["typeBlock"];
  reactions: { items: readonly ReactionItem[]; saved: Readonly<Record<string, ReactionValue>> } | null;
  sections: readonly FoldedSectionModel[];
}

export function assembleResultBody(input: {
  reading: ResultReading;
  isCreator: boolean;
  saved: Readonly<Record<string, ReactionValue>>;
  messages: ResultLayoutMessages;
  paidSlotShown: boolean;
}): ResultBodyModel {
  const { reading, isCreator, saved, messages } = input;
  const items = isCreator ? pickReactionItems(reading.personality.features) : [];
  const reactions =
    isCreator && items.length >= REACTION_ITEMS_MIN
      ? {
          items,
          saved: Object.fromEntries(items.filter((i) => i.itemKey in saved).map((i) => [i.itemKey, saved[i.itemKey]!])),
        }
      : null;

  const personalitySentences = [
    ...reading.personality.features.slice(reactions ? items.length : 0),
    ...reading.personality.others,
  ].map((s) => s.text);
  const personality: FoldedSectionModel[] =
    personalitySentences.length > 0
      ? [{ id: PERSONALITY_SECTION_ID, title: messages.personalityTitle, kind: "sentences", sentences: personalitySentences }]
      : [];

  // 문장이 0개인 구획은 제목째 뺀다. custom 은 문장 수를 몰라 그대로 둔다.
  const rest: FoldedSectionModel[] = reading.sections.flatMap((section): FoldedSectionModel[] => {
    if (section.kind === "custom") return [section];
    if (section.sentences.length === 0) return [];
    return [{ id: section.id, title: section.title, kind: "sentences", sentences: section.sentences.map((s) => s.text) }];
  });

  return {
    fortuneSummary: {
      title: messages.fortuneSummaryTitle,
      lines: pickFortuneSummary(reading.yearFortune).lines,
      birthTimeNotice: reading.birthTimeKnown ? null : messages.birthTimeNotice,
    },
    paidSlotShown: input.paidSlotShown,
    typeBlock: reading.typeBlock,
    reactions,
    sections: [...personality, ...rest],
  };
}

/** `afterId` 구획 바로 뒤에 구획을 끼운 사본을 낸다. `afterId` 가 없으면 끝에 붙인다. */
export function insertSectionAfter(
  model: ResultBodyModel,
  afterId: string,
  section: FoldedSectionModel,
): ResultBodyModel {
  const index = model.sections.findIndex((s) => s.id === afterId);
  const at = index === -1 ? model.sections.length : index + 1;
  return { ...model, sections: [...model.sections.slice(0, at), section, ...model.sections.slice(at)] };
}
