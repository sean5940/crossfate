import type { SentenceSource } from "@/server/result-view/result-reading-source";

export const SHARED_SENTENCES_UX_KEY = "ux.epic_20261116_i4.02.shared_sentences" as const;

/** 문장 목록에서 이어진 구간이다. `end` 는 포함하지 않는다. */
export interface SentenceRun {
  start: number;
  end: number;
}

/**
 * 유형 단위 영역 문장의 판정 값이다. 출처가 `domain:<영역>_positive|negative` 이면 유형 페이지 절과 같은 자료다.
 * `<영역>_nuance` 는 체계가 갈릴 때만 붙는 한 줄이라 유형 페이지에 없다.
 */
const TYPE_SENTENCE_VERDICT = /^[A-E]_(positive|negative)$/;

function isSharedSentenceSource(source: SentenceSource): boolean {
  return source.system === "domain" && TYPE_SENTENCE_VERDICT.test(source.verdict);
}

/**
 * 나눌 수 없는 대유형 결과에서 유형 페이지와 문장을 나누는 구간 목록이다(ADR-0053 2.2, UXDR-0049).
 * 유형 단위 영역 문장이 이웃하면 한 구간이고 다른 문장이 끼면 구간이 갈린다.
 * 이웃해도 유형 페이지 순번(slot)이 앞 문장보다 커지지 않으면 새 구간을 연다. 성격 구획은 특징 문장(짚을 점)
 * 뒤에 나머지 문장(제목줄 0 부터)을 잇는데 그 경계가 특징 묶음(`personality_traits`)의 끝이라 묶음 경계를 넘는 구간이 생기지 않는다.
 * `undivided` 가 거짓(나눌 수 있는 대유형)이면 빈 목록이다.
 */
export function sharedSentenceRuns(sentences: readonly { source: SentenceSource }[], undivided: boolean): readonly SentenceRun[] {
  if (!undivided) return [];
  const runs: SentenceRun[] = [];
  sentences.forEach((sentence, index) => {
    if (!isSharedSentenceSource(sentence.source)) return;
    const last = runs[runs.length - 1];
    const previous = sentences[index - 1];
    if (last !== undefined && last.end === index && previous !== undefined && previous.source.slot < sentence.source.slot) {
      last.end = index + 1;
    } else runs.push({ start: index, end: index + 1 });
  });
  return runs;
}
