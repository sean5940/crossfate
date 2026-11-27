import type { SentenceSource } from "@/server/result-view/result-reading-source";

export const SHARED_SENTENCES_UX_KEY = "ux.epic_20261116_i4.02.shared_sentences" as const;

/** 문장 목록에서 이어진 구간이다. `end` 는 포함하지 않는다. */
export interface SentenceRun {
  start: number;
  end: number;
}

/** 나눌 수 없는 대유형 결과에서 유형 페이지와 문장을 나누는 구간 목록이다. 지금은 빈 목록이다(TASK-1 이 채운다). */
export function sharedSentenceRuns(sentences: readonly { source: SentenceSource }[], undivided: boolean): readonly SentenceRun[] {
  void sentences;
  void undivided;
  return [];
}
