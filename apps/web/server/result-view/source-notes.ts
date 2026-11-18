import type { AppLocale } from "@/i18n/config";

import type { ReadingSentence } from "./result-reading-source";

/**
 * 근거 보기 출처 줄 하나의 모델(ADR-0040 6절). 글은 locale 판이다.
 * `judgmentName` 은 판정 이름을 보이지 않을 때 null 이다. 자체 해석 문장과 라벨은 i18n 고정 문구라 모델에 넣지 않는다.
 */
export type SourceNoteModel =
  | { system: string; judgmentName: string | null; kind: "literature"; title: string; gist: string }
  | { system: string; judgmentName: string | null; kind: "none" };

/**
 * 문장 출처 가운데 범위 안 판정마다 출처 줄 하나를 낸다. 스텁이라 늘 빈 배열이다(TASK-1 이 채운다).
 */
export function sourceNotesFor(
  _sentences: readonly ReadingSentence[],
  _locale: AppLocale,
  _options: { showJudgmentName: boolean; sectionOrder?: readonly string[] },
): readonly SourceNoteModel[] {
  return [];
}
