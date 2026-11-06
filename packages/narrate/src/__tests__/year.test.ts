import { computeAll } from "@crossfate/engines";
import { afterEach, describe, expect, it, vi } from "vitest";

import { thisYearLine } from "../fortune";
import { yearFortuneText } from "../year";

const REFERENCE = new Date("2026-09-06T00:00:00+09:00");

const INPUTS = [
  { date: "1990-05-17", time: "09:30", gender: "female" as const },
  { date: "1990-05-17", time: "09:30" },
  { date: "1990-05-17", gender: "male" as const },
  { date: "1990-05-17" },
  { date: "1990-01-01", time: "00:00", gender: "female" as const },
  { date: "1990-12-31", time: "23:59", gender: "male" as const },
];

const INPUT = INPUTS[0]!;
const LOCALES = ["ko", "en"] as const;
const ORIGINAL_TZ = process.env.TZ;

afterEach(() => {
  vi.useRealTimers();
  if (ORIGINAL_TZ === undefined) delete process.env.TZ;
  else process.env.TZ = ORIGINAL_TZ;
});

describe("yearFortuneText", () => {
  it("기준 시각은 필수 인자라 인자가 셋이다", () => {
    expect(yearFortuneText.length).toBe(3);
  });

  it.each(LOCALES)("%s 로 입력 여섯의 문장이 기존 올해 운세 문장과 같다", (locale) => {
    for (const input of INPUTS) {
      expect(yearFortuneText(input, locale, REFERENCE)).toBe(
        thisYearLine(computeAll(input, REFERENCE), locale),
      );
    }
  });

  it.each(LOCALES)(
    "%s 로 한국 시각 12월 31일 24시를 1초 앞두면 2026년 문장이고 넘기면 2027년 문장이다",
    (locale) => {
      const at2026 = yearFortuneText(INPUT, locale, new Date("2026-07-01T00:00:00+09:00"));
      const at2027 = yearFortuneText(INPUT, locale, new Date("2027-07-01T00:00:00+09:00"));

      expect(yearFortuneText(INPUT, locale, new Date("2026-12-31T14:59:59Z"))).toBe(at2026);
      expect(yearFortuneText(INPUT, locale, new Date("2026-12-31T15:00:00Z"))).toBe(at2027);
      expect(at2027).not.toBe(at2026);
    },
  );

  it.each(["UTC", "Asia/Seoul", "Pacific/Kiritimati", "Pacific/Pago_Pago"])(
    "%s 실행기에서 시스템 시계를 먼 날짜로 옮겨도 넘긴 기준 시각의 문장이 나온다",
    (tz) => {
      const expected = yearFortuneText(INPUT, "ko", REFERENCE);
      process.env.TZ = tz;
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2040-01-01T00:00:00Z"));

      expect(yearFortuneText(INPUT, "ko", REFERENCE)).toBe(expected);
    },
  );
});
