/** 그해를 얼마나 두루 꼽는지를 색과 모양으로 함께 보이는 조각이다. 다 찬 칸, 반만 찬 칸, 빈 칸이다. */
import type { JSX } from "react";

import type { CarefulWeight } from "@crossfate/engines/birth-year/careful-years";

export const WEIGHT_FILL: Readonly<Record<CarefulWeight, string>> = {
  full: "bg-(--kr-jjok) dark:bg-(--kr-jagae)",
  part: "bg-(--kr-saemosi) bg-[linear-gradient(135deg,var(--kr-jjok)_50%,transparent_50%)] dark:bg-(--kr-ottchil-raised) dark:bg-[linear-gradient(135deg,var(--kr-jagae)_50%,transparent_50%)]",
  none: "bg-(--kr-saemosi) dark:bg-(--kr-ottchil-raised)",
};

/** 글 곁에 놓는 작은 조각이다. 뜻은 곁의 글이 말한다. */
export function WeightMark({ weight, className = "" }: { weight: CarefulWeight; className?: string }): JSX.Element {
  return <span aria-hidden="true" className={`inline-block size-4 shrink-0 border border-(--kr-text-muted) ${WEIGHT_FILL[weight]} ${className}`} />;
}
