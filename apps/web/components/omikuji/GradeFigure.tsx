import type { JSX } from "react";

import type { OmikujiSlipGrade } from "@/content/omikuji/slips.ko";

/** 등급 그림의 자리다(ADR-0078 6절). 아직 아무것도 그리지 않는다. */
export function GradeFigure(props: { grade: OmikujiSlipGrade; alt: string; size: "narrow" | "wide" }): JSX.Element {
  void props;
  return <></>;
}
