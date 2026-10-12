import { describe, expect, it } from "vitest";

import { formatKst as tsFormatKst, parseIsoWithOffset as tsParseIsoWithOffset } from "../../apps/web/server/time";
import { formatKst, parseIsoWithOffset } from "./refund-decision.mjs";

// 이 파일은 refund-decision.mjs 가 TS 정본과 같은 결과를 내는지 같은 입력 표로 견준다.
// 정본이 바뀌면 이 표가 빨개지므로 그때 .mjs 도 같이 고친다.

// 두 구현의 오류 클래스가 달라 instanceof 로 견주지 못한다.
// 던졌으면 이름·코드·원문·메시지를, 던지지 않았으면 반환값을 돌려준다.
function outcomeOf(run) {
  try {
    return { returned: run() };
  } catch (caught) {
    return { thrown: { name: caught.name, code: caught.code, raw: caught.raw, message: caught.message } };
  }
}

describe("시각 읽기 사본", () => {
  const cases = [
    { name: "오프셋이 없는 값", raw: "2026-11-02T10:00:00" },
    { name: "달력에 없는 날", raw: "2026-02-30T10:00:00+09:00" },
    { name: "24시", raw: "2026-11-02T24:00:00+09:00" },
    { name: "밀리초 세 자리가 든 값", raw: "2026-11-02T10:00:00.123+09:00" },
    { name: "Z 로 끝나는 값", raw: "2026-11-02T01:00:00Z" },
    { name: "+09:00 오프셋 값", raw: "2026-11-02T10:00:00+09:00" },
    { name: "초를 생략한 값", raw: "2026-11-02T10:00+09:00" },
    { name: "음수 오프셋 값", raw: "2026-11-02T10:00:00-05:30" },
    { name: "연이 0099 인 값", raw: "0099-01-01T00:00:00Z" },
  ];

  it.each(cases)("$name: TS 시각 읽기와 같은 시각이나 오류를 낸다", ({ raw }) => {
    expect(outcomeOf(() => parseIsoWithOffset(raw))).toEqual(outcomeOf(() => tsParseIsoWithOffset(raw)));
  });
});

describe("시각 쓰기 사본", () => {
  const cases = [
    { name: "UTC 15:00 정각", date: new Date("2026-11-01T15:00:00.000Z") },
    { name: "밀리초가 든 시각", date: new Date("2026-11-01T14:59:59.999Z") },
  ];

  it.each(cases)("$name: TS 쓰기와 같은 문자열을 낸다", ({ date }) => {
    expect(formatKst(date)).toBe(tsFormatKst(date));
  });
});
