/** 화면이 보기로 드는 지어낸 두 쌍이다. 글은 `content/pair-match` 의 `examples.pairs` 가 같은 차례로 갖는다. 시각은 비우고 서울로 셈한다. */
import type { BirthInput } from "@crossfate/engines";

import { SEOUL } from "@/lib/birth-value";

export const EXAMPLE_PAIRS = [
  ["1986-06-05", "1994-08-27"],
  ["1988-09-06", "1992-06-23"],
] as const;

export const exampleBirth = (date: string): BirthInput => ({ date, ...SEOUL });
