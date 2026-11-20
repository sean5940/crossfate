/**
 * 필수 게이트(비인수) 시험이다 (ADR-0046 2.1·2.2, TC-omikuji-draw-i5-001·002).
 * 흉 끝맺음 검사가 위반 풀을 실제로 잡는지 본다.
 * 소리 시험은 `omikuji-i5-sound.test.ts` 에 있다.
 * 옛 Key 문자열 시험(`omikuji moved keys leave no old strings`)은 `omikuji-epic-20261119-keys.test.ts` 로 옮겼다.
 */

import { describe, expect, it } from "vitest";

import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";
import { hyungPoolWithClosings } from "@/test-support/omikuji";

import { hyungClosingViolations } from "../verses";

describe("omikuji hyung closing check rejects violations", () => {
  const DISTINCT = ["있어요", "좋아요", "괜찮아요", "쉬어요", "맞아요", "돌아와요", "남아요", "풀려요", "깊어요", "가벼워요", "따뜻해요", "고요해요"];

  it("omikuji hyung closing check rejects violations", () => {
    // 음성: 실제 풀은 위반이 없다.
    expect(hyungClosingViolations(OMIKUJI_VERSES_KO)).toEqual([]);
    // 양성: 같은 어절 4편.
    const sameFour = hyungPoolWithClosings(["와요", "와요", "와요", "와요", ...DISTINCT.slice(0, 5)]);
    expect(hyungClosingViolations(sameFour).length).toBeGreaterThanOrEqual(1);
    // 경계: 같은 어절 3편은 통과한다.
    const sameThree = hyungPoolWithClosings(["와요", "와요", "와요", ...DISTINCT.slice(0, 6)]);
    expect(hyungClosingViolations(sameThree)).toEqual([]);
    // 양성: 걷혀요 1편도 위반이다.
    const oneClear = hyungPoolWithClosings(["걷혀요", ...DISTINCT.slice(0, 8)]);
    expect(hyungClosingViolations(oneClear).length).toBeGreaterThanOrEqual(1);
  });
});
