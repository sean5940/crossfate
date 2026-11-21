import type { JSX } from "react";

import type { SentenceGroupRun, SubtypeRun } from "@/server/result-view/assemble";

import { fixedJudgmentUxKey, resultUxKey, subtypeUxKey } from "./ux-key";

export interface SectionSentencesProps {
  sentences: readonly string[];
  /** 모양 없는 묶음에 드는 `[start, end)` 구간. 앞에서부터 겹치지 않게 놓인다. */
  groupRuns?: readonly SentenceGroupRun[];
  /** 세부형 문장 묶음 구간(ADR-0039 2.5). 구간 하나는 판정 묶음 구간 하나의 안이나 밖에 통째로 든다. */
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
 * 세부형 묶음은 판정 묶음 안쪽에 둔다(바깥 판정 묶음, 안쪽 세부형 묶음).
 */
export function SectionSentences({ sentences, groupRuns = [], subtypeRuns = [] }: SectionSentencesProps): JSX.Element {
  if (groupRuns.length === 0 && subtypeRuns.length === 0) {
    return <div className="space-y-2 pb-4">{sentences.map(sentence)}</div>;
  }
  const plain = (start: number, end: number): JSX.Element[] =>
    sentences.slice(start, end).map((text, offset) => sentence(text, start + offset));
  // `[start, end)` 안의 문장이다. 이 범위 안에 통째로 든 세부형 구간은 세부형 묶음으로 감싼다.
  const between = (start: number, end: number): JSX.Element[] => {
    const out: JSX.Element[] = [];
    let index = start;
    for (const run of subtypeRuns) {
      if (run.start < start || run.end > end) continue;
      out.push(...plain(index, run.start));
      out.push(
        <div key={`subtype-${run.start}`} data-ux-key={subtypeUxKey(run.group)} className="contents">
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
