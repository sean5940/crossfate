/** 화면 글꼴 여섯 벌의 표다. 만드는 스크립트와 시험이 같이 읽는다. */

export type Family = "serif" | "sans";

export interface Face {
  /** 글자 목록과 글꼴 파일의 이름이다. `serif-700.txt`, `serif-700-core.woff2`, `serif-700-rest.woff2` */
  name: `${Family}-${Weight}`;
  family: Family;
  weight: Weight;
  /** `assets/fonts` 안의 원본 */
  source: string;
  /** 가변 글꼴을 이 굵기로 굳힌다. */
  variations?: string;
}

export type Weight = 400 | 500 | 700;
export const WEIGHTS: readonly Weight[] = [400, 500, 700];

export const FACES: readonly Face[] = [
  ...WEIGHTS.map((weight): Face => ({ name: `serif-${weight}`, family: "serif", weight, source: "hahmlet-var.woff2", variations: `wght=${weight}` })),
  ...WEIGHTS.map((weight): Face => ({ name: `sans-${weight}`, family: "sans", weight, source: `gothic-a1-${weight}.woff2` })),
];

/** 핵심 벌 여섯을 더한 크기의 한도(ADR-0157). 여섯 벌을 모두 받는 쪽은 드물어 속도는 아래의 네 벌 한도가 지킨다. */
export const CORE_TOTAL_MAX = 390 * 1024;
/** 보통 쪽이 받는 네 벌(제목 700 과 본문 셋)을 더한 크기의 한도 */
export const COMMON_TOTAL_MAX = 300 * 1024;
export const COMMON_FACES: readonly Face["name"][] = ["serif-700", "sans-400", "sans-500", "sans-700"];

/** 브라우저가 고르는 굵기다. 600 은 더 굵은 700 으로 그린다. */
export function weightOf(used: number): Weight {
  return used <= 400 ? 400 : used <= 500 ? 500 : 700;
}
