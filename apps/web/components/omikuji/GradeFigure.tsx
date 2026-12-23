import type { JSX } from "react";

import { KR_CAPTION } from "@/components/newyear/kr-ui";
import type { OmikujiSlipGrade } from "@/content/omikuji/slips.ko";

import { GradeMotion } from "./GradeMotion";
import { gradeFigureSrc } from "./grade-figure";
import { uxKeyE20261119I2 } from "./ux-key";

/** `wide` 는 폭 1100 부터 240 으로 커지고 `narrow` 는 늘 152 다. */
const BOX_CLASS = { narrow: "size-38", wide: "size-38 min-[1100px]:size-60" } as const;

/** 등급 그림이다(ADR-0078 6절). 그림이 오지 않아도 자리와 대체 텍스트가 남는다. 대길만 해가 떠오르는 움직임을 겹친다. */
export function GradeFigure(props: { grade: OmikujiSlipGrade; alt: string; size: "narrow" | "wide" }): JSX.Element {
  const { grade, alt, size } = props;
  return (
    <div data-ux-key={uxKeyE20261119I2("02", "result_art")} className={`relative shrink-0 overflow-hidden ${BOX_CLASS[size]}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- 정적 SVG 라 이미지 최적화를 쓰지 않는다 */}
      <img src={gradeFigureSrc(grade)} alt={alt} width={240} height={240} className={`block size-full object-contain ${KR_CAPTION}`} />
      {grade === "daikichi" ? <GradeMotion /> : null}
    </div>
  );
}
