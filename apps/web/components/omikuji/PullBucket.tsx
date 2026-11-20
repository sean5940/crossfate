"use client";

import type { JSX } from "react";
import type { DrawStage, StageMotion } from "./draw-stage";
import { uxKeyE20261119 } from "./ux-key";

/** 스텁이다. 래퍼 요소만 그린다. 통·산가지 그림과 애니메이션은 구현 task 가 채운다. */
export function PullBucket({ stage, motion }: { stage: DrawStage; motion: StageMotion }): JSX.Element {
  return <div data-ux-key={uxKeyE20261119("01", "bucket")} aria-hidden="true" data-stage={stage} data-motion={motion} />;
}
