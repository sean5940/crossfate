/**
 * 결과를 만들지 않은 브라우저가 보는 시기 블록(서버 컴포넌트, ADR-0027 6절).
 * 선택지 없는 문단 하나를 카드·테두리 없이 바탕에 얹어 반응 항목으로 읽히지 않게 한다(DESIGN.md 「시기 특징 문단」).
 * 문단 아래에 진입(`entry`)이 8px 띄워 붙는다.
 */
import type { JSX } from "react";

import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";

import { timingUxKey } from "./ux-key";

export interface TimingBlockProps {
  text: string;
  entry: JSX.Element | null;
}

export function TimingBlock({ text, entry }: TimingBlockProps): JSX.Element {
  return (
    <section data-ux-key={timingUxKey("01", "timing_block")} className="space-y-2">
      <TrackOnFirstView event="result_section_view" params={{ section: "timing" }}>
        <p data-ux-key={timingUxKey("01", "timing_text")} className="text-base leading-relaxed break-keep text-[var(--color-text)]">
          {text}
        </p>
      </TrackOnFirstView>
      {entry}
    </section>
  );
}
