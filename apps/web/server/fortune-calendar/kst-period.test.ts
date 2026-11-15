import { kstYear as axesKstYear } from "@crossfate/axes";
import { afterEach, describe, expect, it } from "vitest";
import {
  isWeekKey,
  isYearKey,
  kstDateKey,
  kstWeekKey,
  kstYear,
  nextChangeMonday,
  nextNewYear,
  nextWeekKey,
  previousWeekKey,
  weekDays,
  weekEndsAt,
  weekOrdinal,
  weekStartsAt,
} from "./kst-period";

// 시간대는 테스트에서 정하지 않는다. 서버 시간대와 상관없이 같은 값이 나와야 한다.
describe("kstWeekKey: 일요일 24시(KST)에 주가 바뀐다", () => {
  it("일요일 23시 59분 59초(KST)에는 그 주 월요일을 낸다", () => {
    expect(kstWeekKey(new Date("2026-10-18T14:59:59Z"))).toBe("2026-10-12");
  });

  it("월요일 0시 0분 0초(KST)에는 그날을 주 키로 낸다", () => {
    expect(kstWeekKey(new Date("2026-10-18T15:00:00Z"))).toBe("2026-10-19");
  });
});

describe("kstYear: 12월 31일 24시(KST)에 해가 바뀐다", () => {
  it("12월 31일 23시 59분 59초(KST)에는 그해를 낸다", () => {
    expect(kstYear(new Date("2026-12-31T14:59:59Z"))).toBe(2026);
  });

  it("1월 1일 0시 0분 0초(KST)에는 다음 해를 낸다", () => {
    expect(kstYear(new Date("2026-12-31T15:00:00Z"))).toBe(2027);
  });
});

// 이 묶음만 실행기의 시간대(`TZ`)를 바꿔 본다. 끝나면 원래 값으로 되돌린다.
describe("kstYear: 실행기 시간대와 상관없이 한국 시각의 해를 낸다", () => {
  const originalTz = process.env.TZ;

  afterEach(() => {
    if (originalTz === undefined) delete process.env.TZ;
    else process.env.TZ = originalTz;
  });

  it("축 패키지가 내보내는 kstYear 와 이 모듈의 kstYear 는 해가 바뀌는 순간의 앞뒤에서 같은 해를 낸다", () => {
    const instants = ["2025-12-31T14:59:59.999Z", "2025-12-31T15:00:00Z", "2026-12-31T14:59:59.999Z", "2026-12-31T15:00:00Z"];

    expect(instants.map((iso) => kstYear(new Date(iso)))).toEqual(instants.map((iso) => axesKstYear(new Date(iso))));
  });

  it.each(["UTC", "Asia/Seoul", "Pacific/Kiritimati", "Pacific/Pago_Pago"])(
    "%s 시간대에서도 해가 바뀌는 순간의 1밀리초 앞뒤가 한국 시각의 해를 낸다",
    (tz) => {
      process.env.TZ = tz;

      const years = [
        "2025-12-31T14:59:59.999Z",
        "2025-12-31T15:00:00Z",
        "2026-12-31T14:59:59.999Z",
        "2026-12-31T15:00:00Z",
      ].map((iso) => kstYear(new Date(iso)));

      expect(years).toEqual([2025, 2026, 2026, 2027]);
    },
  );
});

describe("kstDateKey: KST 날짜로 바꾼다", () => {
  it("UTC 로는 전날인 15시 이후의 순간에 KST 날짜를 낸다", () => {
    expect(kstDateKey(new Date("2026-10-14T15:00:00Z"))).toBe("2026-10-15");
  });
});

describe("weekStartsAt·weekEndsAt: 주의 시작과 끝 순간", () => {
  it("월요일 키의 시작은 그 월요일 0시(KST)인 전날 15시(UTC)다", () => {
    expect(weekStartsAt("2026-10-19").toISOString()).toBe("2026-10-18T15:00:00.000Z");
  });

  it("월요일 키의 끝은 다음 월요일 0시(KST)인 일요일 15시(UTC)다", () => {
    expect(weekEndsAt("2026-10-12").toISOString()).toBe("2026-10-18T15:00:00.000Z");
  });
});

describe("weekOrdinal: 1970-01-05 주가 0", () => {
  it("1970-01-05 주는 0번이다", () => {
    expect(weekOrdinal("1970-01-05")).toBe(0);
  });

  it("1970-01-05 의 전 주는 -1번이다", () => {
    expect(weekOrdinal("1969-12-29")).toBe(-1);
  });
});

describe("isWeekKey: 꼴이 맞는 월요일만 참이다", () => {
  it("월요일 날짜는 참이다", () => {
    expect(isWeekKey("2026-10-12")).toBe(true);
  });

  it("화요일 날짜는 거짓이다", () => {
    expect(isWeekKey("2026-10-13")).toBe(false);
  });

  it("없는 날짜(2월 30일)는 거짓이다", () => {
    expect(isWeekKey("2026-02-30")).toBe(false);
  });

  it("월을 한 자리로 쓴 꼴은 거짓이다", () => {
    expect(isWeekKey("2026-1-12")).toBe(false);
  });
});

describe("isYearKey: 네 자리 숫자만 참이다", () => {
  it("네 자리 숫자는 참이다", () => {
    expect(isYearKey("2026")).toBe(true);
  });

  it.each(["202", "20260", "abcd"])("%s 는 거짓이다", (raw) => {
    expect(isYearKey(raw)).toBe(false);
  });
});

describe("주 이동", () => {
  it("해를 넘는 주의 일곱 날은 월요일부터 일요일까지 날짜 순이다", () => {
    expect(weekDays("2026-12-28")).toEqual([
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
    ]);
  });

  it("해를 넘는 주의 다음 주는 다음 해 첫 월요일이다", () => {
    expect(nextWeekKey("2026-12-28")).toBe("2027-01-04");
  });

  it("다음 해 첫 월요일의 이전 주는 해를 넘는 주다", () => {
    expect(previousWeekKey("2027-01-04")).toBe("2026-12-28");
  });

  it("일요일 23시 59분 59초(KST)에서 다음에 바뀌는 월요일은 이튿날이다", () => {
    expect(nextChangeMonday(new Date("2026-10-18T14:59:59Z"))).toBe("2026-10-19");
  });

  it("다음 새해는 지금 KST 해에 하나를 더한 값이다", () => {
    expect(nextNewYear(new Date("2026-12-31T15:00:00Z"))).toBe(2028);
  });
});
