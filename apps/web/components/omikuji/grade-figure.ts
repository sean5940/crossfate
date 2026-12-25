/**
 * 등급 그림의 파일 주소와 대체 텍스트다(ADR-0078 2.9). 그림마다 해의 높이와 산 모양이 다르다.
 * 장면 글은 그 파일에 실제로 그려진 것만 말한다. 그림을 고치면 글도 함께 고친다. 다른 언어의 장면 글은 그 언어 문구의 `foreign.gradeScene` 에 있다.
 */
import type { OmikujiSlipGrade } from "@/content/omikuji/slips.ko";
import type { OmikujiLocale } from "@/server/omikuji/paths";

import { omikujiForeignCopy } from "./copy-by-locale";

export const GRADE_FIGURE_SCENE_KO: Readonly<Record<OmikujiSlipGrade, string>> = {
  daikichi: "조각보 하늘 아래 산마루 위로 해가 떠오르는 그림",
  kichi: "치자빛 하늘 높이 두 산봉우리 위에 둥근 해가 뜬 그림",
  chukichi: "치자빛 하늘에서 큰 산 왼쪽에 둥근 해가 뜬 그림",
  shokichi: "치자빛 하늘에서 낮은 언덕 바로 위에 작은 해가 뜬 그림",
  hankichi: "치자빛 하늘과 쪽빛 하늘이 맞닿은 곳에 해가 걸린 그림",
  suekichi: "왼쪽은 쪽빛 하늘이고 오른쪽 산 너머로 해가 나오는 그림",
  sueshokichi: "평평한 들판 위 옅은 하늘에 해가 낮게 뜬 그림",
  shokyo: "옅은 쪽빛 하늘에서 왼쪽 산봉우리 뒤에 해가 반쯤 가린 그림",
  kyo: "짙은 쪽빛 하늘에서 두 산 사이로 해가 반쯤 가린 그림",
  daikyo: "어두운 쪽빛 하늘에서 큰 산 하나가 해를 반쯤 가린 그림",
};

export function gradeFigureSrc(grade: OmikujiSlipGrade): string {
  return `/omikuji/grade/${grade}.svg`;
}

/** 등급 이름은 발급 때 이름을 받는다. 같은 등급 값도 문구 판마다 이름이 다르다. */
export function gradeFigureAlt(grade: OmikujiSlipGrade, gradeName: string, locale: OmikujiLocale = "ko"): string {
  if (locale !== "ko") return `${gradeName}: ${omikujiForeignCopy(locale).gradeScene[grade]}`;
  return `${gradeName} 그림: ${GRADE_FIGURE_SCENE_KO[grade]}`;
}
