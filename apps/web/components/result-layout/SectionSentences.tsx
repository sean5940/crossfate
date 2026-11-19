import type { JSX } from "react";

import type { SentenceGroupRun, SubtypeRun } from "@/server/result-view/assemble";

import { fixedJudgmentUxKey, resultUxKey } from "./ux-key";

export interface SectionSentencesProps {
  sentences: readonly string[];
  /** 모양 없는 묶음에 드는 `[start, end)` 구간. 앞에서부터 겹치지 않게 놓인다. */
  groupRuns?: readonly SentenceGroupRun[];
  /** 세부형 문장 묶음 구간(ADR-0039 2.5). 지금은 받기만 하고 마크업은 바꾸지 않는다. */
  subtypeRuns?: readonly SubtypeRun[];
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
 */
export function SectionSentences({ sentences, groupRuns = [] }: SectionSentencesProps): JSX.Element {
  if (groupRuns.length === 0) {
    return <div className="space-y-2 pb-4">{sentences.map(sentence)}</div>;
  }
  const between = (start: number, end: number): JSX.Element[] =>
    sentences.slice(start, end).map((text, offset) => sentence(text, start + offset));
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
