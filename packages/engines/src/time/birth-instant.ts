/** 출생 시각이 가리키는 순간. 한국·빈 출생지는 한국 시계 이력으로, 해외는 입력이 담은 시차로 읽는다. */

import { ALL_CORRECTIONS } from "../corrections";
import type { BirthInput } from "../types";
import { birthInstantWith, type BirthInstant } from "./clock";

export type { BirthInstant } from "./clock";

/** 출생 시각을 모르면 null 이다. */
export function birthInstant(input: BirthInput): BirthInstant | null {
  return birthInstantWith(input, ALL_CORRECTIONS);
}
