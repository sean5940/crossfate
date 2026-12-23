/**
 * 결과를 만들지 않은 브라우저가 보는 시기 블록(서버 컴포넌트, ADR-0027 6절).
 * 선택지 없는 문단 하나를 모시 조각에 얹는다. 문단 아래에 진입(`entry`)이 8px 띄워 붙는다.
 */
import type { JSX } from "react";

import { patchClass } from "@/components/ui/Patch";

import { SEAM_EDGE_CLASS } from "./seam-edge";
import { TimingSentence } from "./TimingSentence";
import { timingUxKey } from "./ux-key";

export interface TimingBlockProps {
  text: string;
  entry: JSX.Element | null;
}

export function TimingBlock({ text, entry }: TimingBlockProps): JSX.Element {
  return (
    <section
      data-ui="patch"
      data-ux-key={timingUxKey("01", "timing_block")}
      className={`${patchClass("kr-saemosi")} ${SEAM_EDGE_CLASS} space-y-2`}
    >
      <TimingSentence text={text} />
      {entry}
    </section>
  );
}
