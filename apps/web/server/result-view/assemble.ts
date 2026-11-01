// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0016 6절).
import type { ResultLayoutMessages } from "@/components/result-layout/messages";
import type { ReactionValue } from "../reactions/reaction-store";
import type { ReactionItem } from "./reaction-items";
import type { ResultReading } from "./result-reading-source";

export const PERSONALITY_SECTION_ID = "personality";

export type FoldedSectionModel =
  | { id: string; title: string; kind: "sentences"; sentences: readonly string[] }
  | { id: string; title: string; kind: "custom" };

export interface ResultBodyModel {
  fortuneSummary: { title: string; lines: readonly string[] };
  typeBlock: ResultReading["typeBlock"];
  reactions: { items: readonly ReactionItem[]; saved: Readonly<Record<string, ReactionValue>> } | null;
  sections: readonly FoldedSectionModel[];
}

export function assembleResultBody(input: {
  reading: ResultReading;
  isCreator: boolean;
  saved: Readonly<Record<string, ReactionValue>>;
  messages: ResultLayoutMessages;
}): ResultBodyModel {
  return {
    fortuneSummary: { title: "", lines: [] },
    typeBlock: input.reading.typeBlock,
    reactions: null,
    sections: [],
  };
}
