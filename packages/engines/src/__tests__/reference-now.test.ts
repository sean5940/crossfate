import { afterEach, describe, expect, it } from "vitest";

import { computeAll } from "../index";

const INPUT = { date: "1990-05-17", time: "09:30", gender: "female" as const };

const INPUTS = [
  INPUT,
  { date: "1990-05-17", time: "09:30" },
  { date: "1990-05-17", gender: "male" as const },
  { date: "1990-05-17" },
  { date: "1990-01-01", time: "00:00", gender: "female" as const },
  { date: "1990-12-31", time: "23:59", gender: "male" as const },
  { date: "2000-02-29" },
];

const ORIGINAL_TZ = process.env.TZ;

afterEach(() => {
  if (ORIGINAL_TZ === undefined) delete process.env.TZ;
  else process.env.TZ = ORIGINAL_TZ;
});

describe("computeAll 의 기준 시각", () => {
  it("기준 시각은 필수 인자라 인자가 둘이다", () => {
    expect(computeAll.length).toBe(2);
  });

  it("같은 순간을 UTC 표기와 한국 시각 표기로 넘기면 입력 일곱 모두 결과가 같다", () => {
    const utc = new Date("2026-09-06T00:00:00Z");
    const kst = new Date("2026-09-06T00:00:00+09:00");

    for (const input of INPUTS) {
      expect(computeAll(input, utc)).toEqual(computeAll(input, kst));
    }
  });

  it("기준 시각을 다른 해로 넘기면 그 해의 세운과 개인년을 낸다", () => {
    const at2026 = computeAll(INPUT, new Date("2026-09-06T00:00:00+09:00"));
    const at2030 = computeAll(INPUT, new Date("2030-01-01T00:00:00+09:00"));

    expect(at2026.saju.raw.currentYear.year).toBe(2026);
    expect(at2030.saju.raw.currentYear.year).toBe(2030);
    expect(at2030.numerology.raw.personalYear.year).toBe(2030);
    expect(at2030).not.toEqual(at2026);
  });

  it.each(["UTC", "Asia/Seoul", "Pacific/Kiritimati", "Pacific/Pago_Pago"])(
    "한국 시각 12월 31일 24시를 1초 앞뒤로 넘기면 %s 실행기에서도 해가 2026 에서 2027 로 바뀐다",
    (tz) => {
      process.env.TZ = tz;

      const before = computeAll(INPUT, new Date("2026-12-31T14:59:59Z"));
      const after = computeAll(INPUT, new Date("2026-12-31T15:00:00Z"));

      expect(before.saju.raw.currentYear.year).toBe(2026);
      expect(before.numerology.raw.personalYear.year).toBe(2026);
      expect(after.saju.raw.currentYear.year).toBe(2027);
      expect(after.numerology.raw.personalYear.year).toBe(2027);
    },
  );
});
