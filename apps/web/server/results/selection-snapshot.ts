// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0019 6절).
import type { BirthInput } from "@crossfate/engines";
import type { Locale as AppLocale } from "@crossfate/narrate";

import type { SentenceSource } from "../result-view/result-reading-source";

export type BirthFixtureInput = BirthInput;

export interface SelectionSnapshot {
  type32: string;
  scores: Readonly<Record<string, number>>;
  crossVerdicts: readonly string[];
  sections: readonly { sectionId: string; sources: readonly SentenceSource[]; texts: readonly string[] }[];
}

export const SELECTION_REFERENCE_TIME: Date = new Date("2026-09-06T12:00:00+09:00");

export function dumpSelection(
  _input: BirthFixtureInput,
  _locale: AppLocale,
  _referenceTime: Date,
): Promise<SelectionSnapshot> {
  return Promise.resolve({ type32: "", scores: {}, crossVerdicts: [], sections: [] });
}

export const SELECTION_FIXTURE_INPUTS: readonly { id: string; input: BirthFixtureInput }[] = [];
