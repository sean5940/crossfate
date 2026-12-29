/** 띠마다 삼재가 드는 세 해를 해 번호로 센다. 단계 표는 신년 화면과 같은 `SAMJAE_TABLE` 이다. */

import { yearGanji } from "../calendar/ganji";
import { samjaeStage, type SamjaeStage } from "../newyear/samjae";

/** 들삼재, 눌삼재, 날삼재 차례의 세 해다. */
export type SamjaeSpan = readonly [deul: number, nul: number, nal: number];

const branchOf = (year: number) => yearGanji(year).branch;

function spanFrom(start: number): SamjaeSpan {
  return [start, start + 1, start + 2];
}

/** 그 해가 삼재면 `current` 에 그 세 해를 담는다. `previous` 와 `next` 는 그 앞뒤의 세 해다. */
export function samjaeSpans(
  signBranch: number,
  year: number,
): { previous: SamjaeSpan; current: SamjaeSpan | null; next: SamjaeSpan } {
  let start = year;
  for (let step = 0; samjaeStage(signBranch, branchOf(start)) !== "deul"; step += 1) {
    if (step === 12) throw new RangeError(`지지 번호가 아니다: ${signBranch}`);
    start -= 1;
  }
  const inside = year - start < 3;
  return {
    previous: spanFrom(inside ? start - 12 : start),
    current: inside ? spanFrom(start) : null,
    next: spanFrom(start + 12),
  };
}

/** 그 해에 삼재인 세 띠를 지지 번호로 낸다. 세 띠의 단계는 늘 같다. */
export function samjaeSignsIn(year: number): { stage: Exclude<SamjaeStage, "none">; branches: readonly number[] } {
  const branch = branchOf(year);
  const branches = Array.from({ length: 12 }, (_, sign) => sign).filter((sign) => samjaeStage(sign, branch) !== "none");
  const stage = samjaeStage(branches[0] ?? -1, branch);
  if (stage === "none") throw new Error(`${year}년의 삼재 띠를 찾지 못했다`);
  return { stage, branches };
}
