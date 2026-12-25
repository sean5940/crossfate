import { expect, it } from "vitest";

import { approximateK, newMoonUtMs } from "../newMoon";

// 미 해군천문대 달 위상표의 값이다. 서울은 2월 7일 0시 56분, 베이징은 6일 23시 56분이라 설날과 춘절이 갈린다.
it("2027년 설의 합삭이 미 해군천문대 값과 2분 안으로 같다", () => {
  const known = Date.UTC(2027, 1, 6, 15, 56);
  const near = approximateK(known / 86_400_000 + 2_440_587.5);
  const gaps = [near, near + 1].map((k) => Math.abs(newMoonUtMs(k) - known));
  expect(Math.min(...gaps)).toBeLessThanOrEqual(120_000);
});
