/**
 * 해에서 이름을 찾는 셈이다. 브라우저가 글자를 칠 때마다 부르므로 엔진 묶음을 가져오지 않는다.
 * 엔진의 `yearGanji` 와 같은지는 `__tests__/year.test.ts` 가 본다.
 */
import { BRANCH_GLYPHS, BRANCHES, STEM_GLYPHS, STEMS } from "@/content/date-tools/codes";

export const SIXTY = Array.from({ length: 60 }, (_, index) => index);

/** 갑자가 0, 계해가 59 다. 갑자년 가운데 가장 이른 해는 서기 4년이다. */
export const ganjiIndex = (year: number): number => (((year - 4) % 60) + 60) % 60;

/** 「임진」 */
export const ganjiName = (index: number): string => `${STEMS[index % 10] ?? ""}${BRANCHES[index % 12] ?? ""}`;
export const ganjiGlyphs = (index: number): string => STEM_GLYPHS.charAt(index % 10) + BRANCH_GLYPHS.charAt(index % 12);

/** 큰 표에서 그 이름이 있는 줄의 id 다. */
export const ganjiRowId = (index: number): string => `g${index + 1}`;

/** 설날 표가 시작하는 해다. 한국천문연구원 날짜가 있는 1940~2030년만 날짜를 말한다. */
export const SEOLLAL_FROM = 1940;
export const SEOLLAL_TO = 2030;
