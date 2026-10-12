import { afterEach, describe, expect, it } from "vitest";

import { formatKst, IsoOffsetError, parseIsoWithOffset } from "@/server/time";

// 거절해야 할 값을 넣었을 때 IsoOffsetError 가 나오고 raw 가 입력 그대로인지 본다.
// 던지지 않고 지나가면 error 가 undefined 라 첫 단언에서 실패한다.
function expectRejected(raw: string) {
  let error: unknown;
  try {
    parseIsoWithOffset(raw);
  } catch (caught) {
    error = caught;
  }
  expect(error).toBeInstanceOf(IsoOffsetError);
  expect((error as IsoOffsetError).raw).toBe(raw);
}

describe("오프셋이 든 ISO 시각 읽기", () => {
  // 오프셋을 UTC 로 바꾸는 방향이 틀리면(더해야 할 때 빼는 식) 표기마다 다른 순간이 된다.
  it("Z, +09:00, -05:00 꼴로 쓴 같은 순간은 같은 시각이 된다", () => {
    expect(parseIsoWithOffset("2026-11-02T01:00:00Z").toISOString()).toBe("2026-11-02T01:00:00.000Z");
    expect(parseIsoWithOffset("2026-11-02T10:00:00+09:00").toISOString()).toBe("2026-11-02T01:00:00.000Z");
    expect(parseIsoWithOffset("2026-11-01T20:00:00-05:00").toISOString()).toBe("2026-11-02T01:00:00.000Z");
  });

  // 초를 생략한 값을 오프셋 없는 값처럼 거절하거나 NaN 으로 읽으면 안 된다.
  it("초를 생략한 시각은 0초로 읽는다", () => {
    expect(parseIsoWithOffset("2026-11-02T10:00+09:00").toISOString()).toBe("2026-11-02T01:00:00.000Z");
    expect(parseIsoWithOffset("2026-11-02T10:00:30+09:00").toISOString()).toBe("2026-11-02T01:00:30.000Z");
  });

  it("소수부 세 자리는 밀리초로 읽는다", () => {
    expect(parseIsoWithOffset("2026-11-02T10:00:30.123+09:00").toISOString()).toBe("2026-11-02T01:00:30.123Z");
  });

  // 오프셋이 없는 값을 실행 환경의 시간대로 채워 읽으면 서버마다 다른 순간이 된다.
  it("오프셋이 없는 시각은 IsoOffsetError 를 던지고 raw 에 입력 원문이 담긴다", () => {
    expectRejected("2026-11-02T10:00:00");
    expectRejected("2026-11-02T10:00");
  });

  it("날짜만 있는 값이나 콜론 없는 +0900 오프셋은 IsoOffsetError 를 던진다", () => {
    expectRejected("2026-11-02");
    expectRejected("2026-11-02T10:00:00+0900");
  });

  // 2월 30일을 3월 2일로 굴려 읽거나 24시를 다음 날 0시로 읽으면 잘못된 입력이 조용히 통과한다.
  it("달력에 없는 날짜(2월 30일)나 24시는 IsoOffsetError 를 던진다", () => {
    expectRejected("2026-02-30T00:00:00Z");
    expectRejected("2026-11-02T24:00:00Z");
  });
});

describe("한국 시각 쓰기", () => {
  const originalTz = process.env.TZ;

  afterEach(() => {
    if (originalTz === undefined) {
      delete process.env.TZ;
    } else {
      process.env.TZ = originalTz;
    }
  });

  // 로컬 시간대 함수를 쓰면 개발 기기(한국)에서만 맞고 시간대가 다른 서버에서 어긋난다.
  it("실행 환경의 시간대가 UTC 든 뉴욕이든 같은 한국 시각을 쓴다", () => {
    const date = new Date("2026-11-02T01:00:00Z");
    for (const tz of ["UTC", "America/New_York"]) {
      process.env.TZ = tz;
      expect(formatKst(date)).toBe("2026-11-02T10:00:00+09:00");
    }
  });

  // 9시간을 더한 결과가 자정을 넘을 때 날짜까지 함께 넘어가야 한다.
  it("UTC 15시 정각부터 한국 날짜가 다음 날로 바뀐다", () => {
    expect(formatKst(new Date("2026-11-01T14:59:59Z"))).toBe("2026-11-01T23:59:59+09:00");
    expect(formatKst(new Date("2026-11-01T15:00:00Z"))).toBe("2026-11-02T00:00:00+09:00");
  });

  // 쓰는 꼴이 'YYYY-MM-DDTHH:mm:ss+09:00' 으로 정해져 있어서 소수부가 붙으면 그 꼴이 깨진다.
  it("밀리초는 버리고 초까지만 쓴다", () => {
    expect(formatKst(new Date("2026-11-02T01:00:00.999Z"))).toBe("2026-11-02T10:00:00+09:00");
  });
});
