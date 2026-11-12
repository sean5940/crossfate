"use client";

/**
 * 시기 블록의 특징 문장(ADR-0027 6절). 문장이 처음 절반 이상 보일 때 `result_section_view` 를 한 번 보낸다.
 * 문장 `<p>` 를 이 클라이언트 컴포넌트 안에서 만든다. 서버 컴포넌트가 만든 요소를 `TrackOnFirstView` 에 넘기면
 * 서버 렌더에서 아직 풀리지 않은 요소로 와서 ref 를 달 수 없다.
 */
import type { JSX } from "react";

import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";

import { timingUxKey } from "./ux-key";

export function TimingSentence({ text }: { text: string }): JSX.Element {
  return (
    <TrackOnFirstView event="result_section_view" params={{ section: "timing" }}>
      <p data-ux-key={timingUxKey("01", "timing_text")} className="text-base leading-relaxed break-keep text-[var(--color-text)]">
        {text}
      </p>
    </TrackOnFirstView>
  );
}
