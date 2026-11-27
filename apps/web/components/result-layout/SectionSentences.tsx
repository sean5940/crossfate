import type { JSX } from "react";

import type { SentenceGroupRun, SubtypeRun } from "@/server/result-view/assemble";

import { SHARED_SENTENCES_UX_KEY, type SentenceRun } from "./shared-sentences";
import { fixedJudgmentUxKey, resultUxKey, subtypeUxKey } from "./ux-key";

export interface SectionSentencesProps {
  sentences: readonly string[];
  /** 모양 없는 묶음에 드는 `[start, end)` 구간. 앞에서부터 겹치지 않게 놓인다. */
  groupRuns?: readonly SentenceGroupRun[];
  /** 세부형 문장 묶음 구간(ADR-0039 2.5). 구간 하나는 판정 묶음 구간 하나의 안이나 밖에 통째로 든다. */
  subtypeRuns?: readonly SubtypeRun[];
  /** 유형 페이지와 나누는 공용 문장 묶음 구간(ADR-0053 2.2). 나눌 수 없는 대유형 결과에만 있고 판정 묶음 안쪽에 둔다. */
  sharedRuns?: readonly SentenceRun[];
}

/** 판정 묶음 안쪽에 두는 묶음 하나다. 세부형 묶음과 공용 문장 묶음이 한 결과에 함께 나오지 않는다. */
interface InnerRun extends SentenceRun {
  uxKey: string;
  keyPrefix: string;
}

function sentence(text: string, index: number): JSX.Element {
  return (
    <p key={index} data-ux-key={resultUxKey("02", "section_sentence")}>
      {text}
    </p>
  );
}

/**
 * 문장 구획 본문. 묶음 구간은 `display: contents` 인 `div` 로 감싸 문장 요소·순서·글을 그대로 둔다.
 * contents 자식에게는 `space-y-2` 여백이 걸리지 않아 묶음이 있는 구획만 같은 8px 간격을 flex `gap-2` 로 낸다.
 * 세부형 묶음과 공용 문장 묶음은 판정 묶음 안쪽에 둔다(바깥 판정 묶음, 안쪽 세부형·공용 문장 묶음).
 */
export function SectionSentences({
  sentences,
  groupRuns = [],
  subtypeRuns = [],
  sharedRuns = [],
}: SectionSentencesProps): JSX.Element {
  if (groupRuns.length === 0 && subtypeRuns.length === 0 && sharedRuns.length === 0) {
    return <div className="space-y-2 pb-4">{sentences.map(sentence)}</div>;
  }
  const innerRuns: readonly InnerRun[] = [
    ...subtypeRuns.map((run) => ({ start: run.start, end: run.end, uxKey: subtypeUxKey(run.group), keyPrefix: "subtype" })),
    ...sharedRuns.map((run) => ({ start: run.start, end: run.end, uxKey: SHARED_SENTENCES_UX_KEY, keyPrefix: "shared" })),
  ].sort((a, b) => a.start - b.start);
  const plain = (start: number, end: number): JSX.Element[] =>
    sentences.slice(start, end).map((text, offset) => sentence(text, start + offset));
  // `[start, end)` 안의 문장이다. 이 범위 안에 통째로 든 안쪽 구간은 그 묶음으로 감싼다.
  const between = (start: number, end: number): JSX.Element[] => {
    const out: JSX.Element[] = [];
    let index = start;
    for (const run of innerRuns) {
      if (run.start < start || run.end > end) continue;
      out.push(...plain(index, run.start));
      out.push(
        <div key={`${run.keyPrefix}-${run.start}`} data-ux-key={run.uxKey} className="contents">
          {plain(run.start, run.end)}
        </div>,
      );
      index = run.end;
    }
    out.push(...plain(index, end));
    return out;
  };
  const children: JSX.Element[] = [];
  let index = 0;
  for (const run of groupRuns) {
    children.push(...between(index, run.start));
    children.push(
      <div key={`run-${run.start}`} data-ux-key={fixedJudgmentUxKey(run.group)} className="contents">
        {between(run.start, run.end)}
      </div>,
    );
    index = run.end;
  }
  children.push(...between(index, sentences.length));
  return <div className="flex flex-col gap-2 pb-4">{children}</div>;
}
